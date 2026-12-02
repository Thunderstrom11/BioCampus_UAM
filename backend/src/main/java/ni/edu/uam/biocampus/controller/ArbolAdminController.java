package ni.edu.uam.biocampus.controller;

import ni.edu.uam.biocampus.config.ApiException;
import ni.edu.uam.biocampus.dto.ArbolAdminDto;
import ni.edu.uam.biocampus.dto.ArbolAdminRequest;
import ni.edu.uam.biocampus.dto.UbicacionArbolRequest;
import ni.edu.uam.biocampus.model.Arbol;
import ni.edu.uam.biocampus.model.Especie;
import ni.edu.uam.biocampus.model.EstadoArbol;
import ni.edu.uam.biocampus.repository.ArbolRepository;
import ni.edu.uam.biocampus.repository.EspecieRepository;
import ni.edu.uam.biocampus.service.ArchivoService;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import jakarta.validation.Valid;
import java.time.LocalDateTime;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.Locale;

@RestController
@RequestMapping("/api/admin/arboles")
public class ArbolAdminController {

    private final ArbolRepository arboles;
    private final EspecieRepository especies;
    private final ArchivoService archivos;

    public ArbolAdminController(ArbolRepository arboles, EspecieRepository especies, ArchivoService archivos) {
        this.arboles = arboles;
        this.especies = especies;
        this.archivos = archivos;
    }

    @GetMapping
    @Transactional(readOnly = true)
    public List<ArbolAdminDto> listar(@RequestParam(required = false) String texto,
                                      @RequestParam(required = false) String estado) {
        return arboles.todosConEspecie().stream()
                .filter(a -> estado == null || estado.isBlank()
                        || a.getEstado().name().equalsIgnoreCase(estado.trim()))
                .filter(a -> coincide(a, texto))
                .map(ArbolAdminDto::de)
                .toList();
    }

    @PostMapping
    @Transactional
    public ArbolAdminDto crear(@Valid @RequestBody ArbolAdminRequest solicitud) {
        Especie especie = especie(solicitud.especieId());
        Arbol arbol = new Arbol();
        arbol.setEspecie(especie);
        Integer numero = solicitud.numeroInventario();
        if (numero == null) {
            Integer max = arboles.maxNumeroInventario();
            numero = max == null ? 1 : max + 1;
        }
        arbol.setNumeroInventario(numero);
        aplicar(arbol, solicitud, true);
        return ArbolAdminDto.de(arboles.save(arbol));
    }

    @PutMapping("/{id}")
    @Transactional
    public ArbolAdminDto actualizar(@PathVariable Long id, @Valid @RequestBody ArbolAdminRequest solicitud) {
        Arbol arbol = buscar(id);
        arbol.setEspecie(especie(solicitud.especieId()));
        aplicar(arbol, solicitud, false);
        arbol.setActualizadoEn(LocalDateTime.now());
        return ArbolAdminDto.de(arboles.save(arbol));
    }

    @PatchMapping("/{id}/ubicacion")
    @Transactional
    public ArbolAdminDto ubicar(@PathVariable Long id, @Valid @RequestBody UbicacionArbolRequest solicitud) {
        if ((solicitud.latitud() == null) != (solicitud.longitud() == null)
                || (solicitud.latitudAnterior() == null) != (solicitud.longitudAnterior() == null)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Indica juntas la latitud y la longitud.");
        }
        Arbol arbol = arboles.paraEditarUbicacion(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "El árbol no existe."));
        if (!mismaCoordenada(arbol.getLatitud(), solicitud.latitudAnterior())
                || !mismaCoordenada(arbol.getLongitud(), solicitud.longitudAnterior())) {
            throw new ApiException(HttpStatus.CONFLICT,
                    "La ubicación cambió en otra sesión. Recarga el inventario antes de volver a mover este árbol.");
        }
        // Quitar del mapa conserva el registro, su estado biológico y todas sus medidas.
        arbol.setLatitud(solicitud.latitud() == null ? null : solicitud.latitud().setScale(6, RoundingMode.HALF_UP));
        arbol.setLongitud(solicitud.longitud() == null ? null : solicitud.longitud().setScale(6, RoundingMode.HALF_UP));
        arbol.setActualizadoEn(LocalDateTime.now());
        return ArbolAdminDto.de(arboles.saveAndFlush(arbol));
    }

    private boolean mismaCoordenada(BigDecimal primera, BigDecimal segunda) {
        return primera == null ? segunda == null : segunda != null && primera.compareTo(segunda) == 0;
    }

    @DeleteMapping("/{id}")
    @Transactional
    public void eliminar(@PathVariable Long id) {
        arboles.delete(buscar(id));
    }

    @PostMapping("/{id}/foto")
    @Transactional
    public ArbolAdminDto subirFoto(@PathVariable Long id, @RequestParam("archivo") MultipartFile archivo) {
        Arbol arbol = buscar(id);
        arbol.setFotoUrl(archivos.guardarImagen(archivo, "arboles"));
        arbol.setActualizadoEn(LocalDateTime.now());
        return ArbolAdminDto.de(arboles.save(arbol));
    }

    private void aplicar(Arbol arbol, ArbolAdminRequest solicitud, boolean creando) {
        if ((solicitud.latitud() == null) != (solicitud.longitud() == null)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Indica juntas la latitud y la longitud.");
        }
        if (solicitud.numeroInventario() != null) {
            arbol.setNumeroInventario(solicitud.numeroInventario());
        }
        arbol.setNombrePersonalizado(texto(solicitud.nombrePersonalizado()));
        if (solicitud.latitud() != null) {
            arbol.setLatitud(solicitud.latitud());
        }
        if (solicitud.longitud() != null) {
            arbol.setLongitud(solicitud.longitud());
        }
        arbol.setDapCm(solicitud.dapCm());
        arbol.setAlturaM(solicitud.alturaM());
        arbol.setAreaBasalM2(solicitud.areaBasalM2());
        arbol.setVolumenM3(solicitud.volumenM3());
        arbol.setColor(color(solicitud.color()));
        if (solicitud.fotoUrl() != null) {
            arbol.setFotoUrl(texto(solicitud.fotoUrl()));
        }
        arbol.setNotas(texto(solicitud.notas()));
        if (solicitud.estado() != null && !solicitud.estado().isBlank()) {
            arbol.setEstado(estado(solicitud.estado()));
        } else if (creando) {
            arbol.setEstado(arbol.getLatitud() != null && arbol.getLongitud() != null
                    ? EstadoArbol.SEMBRADO : EstadoArbol.SIN_UBICAR);
        }
        if (arbol.getEstado() == EstadoArbol.SIN_UBICAR
                && arbol.getLatitud() != null && arbol.getLongitud() != null) {
            arbol.setEstado(EstadoArbol.SEMBRADO);
        }
    }

    private boolean coincide(Arbol arbol, String texto) {
        if (texto == null || texto.isBlank()) {
            return true;
        }
        String filtro = texto.trim().toLowerCase(Locale.ROOT);
        return String.valueOf(arbol.getNumeroInventario()).contains(filtro)
                || contiene(arbol.getNombrePersonalizado(), filtro)
                || contiene(arbol.getEspecie().getNombreComun(), filtro)
                || contiene(arbol.getEspecie().getNombreCientifico(), filtro)
                || contiene(arbol.getDueno(), filtro)
                || arbol.getEstado().name().toLowerCase(Locale.ROOT).contains(filtro);
    }

    private boolean contiene(String valor, String filtro) {
        return valor != null && valor.toLowerCase(Locale.ROOT).contains(filtro);
    }

    private Especie especie(Long id) {
        return especies.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "La especie no existe."));
    }

    private Arbol buscar(Long id) {
        return arboles.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "El árbol no existe."));
    }

    private String texto(String valor) {
        return valor == null || valor.isBlank() ? null : valor.trim();
    }

    private String color(String valor) {
        return valor != null && valor.matches("^#[0-9A-Fa-f]{6}$") ? valor : null;
    }

    private EstadoArbol estado(String valor) {
        try {
            return EstadoArbol.valueOf(valor.trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException e) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Estado del árbol no válido.");
        }
    }
}
