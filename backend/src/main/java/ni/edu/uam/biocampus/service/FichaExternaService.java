package ni.edu.uam.biocampus.service;

import tools.jackson.databind.JsonNode;
import ni.edu.uam.biocampus.model.Especie;
import ni.edu.uam.biocampus.repository.EspecieRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;
import org.springframework.web.util.UriUtils;

import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.function.Supplier;

/**
 * Enriquecer la ficha de una especie con datos de GBIF (taxonomia y enlace)
 * y Wikipedia (resumen en espanol, con respaldo en ingles). Se cachea en la
 * propia tabla especies y se refresca cada 30 dias; si las APIs fallan o
 * limitan las peticiones la ficha sigue funcionando y se reintenta despues.
 */
@Service
public class FichaExternaService {

    private static final Logger log = LoggerFactory.getLogger(FichaExternaService.class);
    private static final Duration VIGENCIA = Duration.ofDays(30);
    private static final String[] WIKIS = {"es.wikipedia.org", "en.wikipedia.org"};

    private final EspecieRepository especies;
    private final RestClient http;

    public FichaExternaService(EspecieRepository especies) {
        this.especies = especies;
        SimpleClientHttpRequestFactory fabrica = new SimpleClientHttpRequestFactory();
        fabrica.setConnectTimeout(Duration.ofSeconds(3));
        fabrica.setReadTimeout(Duration.ofSeconds(6));
        this.http = RestClient.builder()
                .requestFactory(fabrica)
                .defaultHeader("User-Agent",
                        "BioCampusUAM/1.0 (https://biocampus-uam.vercel.app; proyecto academico UAM)")
                .build();
    }

    public void actualizarSiHaceFalta(Especie especie) {
        if (especie == null || especie.getNombreCientifico() == null
                || especie.getNombreCientifico().isBlank()) {
            return;
        }
        String cientifico = especie.getNombreCientifico().toLowerCase();
        String comun = especie.getNombreComun() == null ? "" : especie.getNombreComun().toLowerCase();
        if (cientifico.contains("por identificar") || comun.contains("por clasificar")) {
            return;
        }
        if (especie.getDatosExternosEn() != null
                && especie.getDatosExternosEn().isAfter(LocalDateTime.now().minus(VIGENCIA))) {
            return;
        }
        boolean falloTransitorio = false;
        try {
            gbif(especie);
        } catch (Exception e) {
            falloTransitorio = true;
            log.warn("GBIF no respondio para {}: {}", especie.getNombreCientifico(), e.getMessage());
        }
        try {
            wikipedia(especie);
        } catch (Exception e) {
            falloTransitorio = true;
            log.warn("Wikipedia no respondio para {}: {}", especie.getNombreCientifico(), e.getMessage());
        }
        if (!falloTransitorio) {
            especie.setDatosExternosEn(LocalDateTime.now());
        }
        especies.save(especie);
    }

    private void gbif(Especie especie) {
        JsonNode match = conReintentos(() -> http.get()
                .uri(b -> b.scheme("https").host("api.gbif.org").path("/v1/species/match")
                        .queryParam("name", especie.getNombreCientifico()).build())
                .retrieve()
                .body(JsonNode.class), "GBIF");
        if (match == null || !match.hasNonNull("usageKey")) {
            return;
        }
        especie.setGbifUrl("https://www.gbif.org/species/" + match.get("usageKey").asLong());
        if ((especie.getFamilia() == null || especie.getFamilia().isBlank())
                && match.hasNonNull("family")) {
            especie.setFamilia(match.get("family").asText());
        }
    }

    private void wikipedia(Especie especie) {
        JsonNode resumen = null;
        for (String host : WIKIS) {
            resumen = buscarResumenValido(host, especie.getNombreCientifico(), especie);
            if (resumen == null && especie.getNombreComun() != null) {
                resumen = buscarResumenValido(host, especie.getNombreComun(), especie);
            }
            if (resumen != null) break;
        }
        if (resumen == null) {
            return;
        }
        String extracto = resumen.path("extract").asText("");
        if (extracto.length() > 3500) {
            extracto = extracto.substring(0, 3500).strip() + "...";
        }
        especie.setWikiResumen(extracto);
        String url = resumen.path("content_urls").path("desktop").path("page").asText("");
        if (!url.isBlank()) {
            especie.setWikiUrl(url);
        }
    }

    private JsonNode buscarResumenValido(String host, String consulta, Especie especie) {
        JsonNode cuerpo = resumen(host, consulta);
        if (cuerpo != null && resumenValido(cuerpo, especie, consulta)) {
            return cuerpo;
        }
        for (String titulo : buscarTitulos(host, consulta)) {
            cuerpo = resumen(host, titulo);
            if (cuerpo != null && resumenValido(cuerpo, especie, consulta)) {
                return cuerpo;
            }
        }
        return null;
    }

    /**
     * Evita aceptar articulos ajenos (canciones, series, homonimos) cuando la
     * busqueda por nombre comun devuelve la primera pagina con esa palabra.
     */
    private boolean resumenValido(JsonNode cuerpo, Especie especie, String consulta) {
        String cientifico = normalizar(especie.getNombreCientifico());
        String comun = normalizar(especie.getNombreComun() == null ? "" : especie.getNombreComun());
        String titulo = normalizar(cuerpo.path("title").asText(""));
        String extracto = normalizar(cuerpo.path("extract").asText(""));
        if (titulo.contains(cientifico) || extracto.contains(cientifico)) {
            return true;
        }
        String[] partes = cientifico.split("\\s+");
        if (partes.length > 1) {
            String epiteto = partes[partes.length - 1];
            if (!epiteto.isBlank() && titulo.contains(epiteto)
                    && (extracto.contains(partes[0]) || extracto.contains(cientifico))) {
                return true;
            }
        }
        String consultaNorm = normalizar(consulta);
        return !comun.isBlank() && consultaNorm.equals(comun) && titulo.contains(comun);
    }

    private String normalizar(String texto) {
        String base = java.text.Normalizer.normalize(
                texto == null ? "" : texto.toLowerCase(), java.text.Normalizer.Form.NFD);
        return base.replaceAll("\\p{M}", "").replace('_', ' ').trim();
    }

    private JsonNode resumen(String host, String titulo) {
        String path = "/api/rest_v1/page/summary/" + UriUtils.encodePathSegment(
                titulo.trim().replace(' ', '_'), StandardCharsets.UTF_8);
        JsonNode cuerpo = conReintentos(() -> {
            try {
                return http.get()
                        .uri(b -> b.scheme("https").host(host).path(path).build())
                        .retrieve()
                        .body(JsonNode.class);
            } catch (RestClientResponseException e) {
                if (e.getStatusCode().value() == 404) {
                    return null;
                }
                throw e;
            }
        }, "Wikipedia " + host);
        if (cuerpo == null || !"standard".equals(cuerpo.path("type").asText("standard"))) {
            return null;
        }
        return cuerpo.path("extract").asText("").length() >= 60 ? cuerpo : null;
    }

    private List<String> buscarTitulos(String host, String consulta) {
        JsonNode resultado = conReintentos(() -> http.get()
                .uri(b -> b.scheme("https").host(host).path("/w/api.php")
                        .queryParam("action", "query")
                        .queryParam("list", "search")
                        .queryParam("srsearch", consulta)
                        .queryParam("srlimit", 3)
                        .queryParam("format", "json")
                        .build())
                .retrieve()
                .body(JsonNode.class), "busqueda Wikipedia " + host);
        List<String> titulos = new ArrayList<>();
        if (resultado == null) {
            return titulos;
        }
        for (JsonNode item : resultado.path("query").path("search")) {
            String titulo = item.path("title").asText("");
            if (!titulo.isBlank()) {
                titulos.add(titulo);
            }
        }
        return titulos;
    }

    private JsonNode conReintentos(Supplier<JsonNode> llamada, String etiqueta) {
        RuntimeException ultimo = null;
        for (int intento = 0; intento < 3; intento++) {
            if (intento > 0) {
                esperar(10L * intento);
            }
            try {
                return llamada.get();
            } catch (RestClientResponseException e) {
                int codigo = e.getStatusCode().value();
                if (codigo == 429 || codigo >= 500) {
                    ultimo = e;
                    log.warn("{} respondio {}; reintento {}/2", etiqueta, codigo, intento + 1);
                    continue;
                }
                throw e;
            }
        }
        throw ultimo == null ? new IllegalStateException("Sin respuesta de " + etiqueta) : ultimo;
    }

    private void esperar(long segundos) {
        try {
            Thread.sleep(segundos * 1000L);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}
