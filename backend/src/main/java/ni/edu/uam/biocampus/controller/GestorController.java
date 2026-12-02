package ni.edu.uam.biocampus.controller;

import ni.edu.uam.biocampus.config.ApiException;
import ni.edu.uam.biocampus.dto.ArbolAdminDto;
import ni.edu.uam.biocampus.dto.MetaRequest;
import ni.edu.uam.biocampus.dto.PropiedadRequest;
import ni.edu.uam.biocampus.model.Arbol;
import ni.edu.uam.biocampus.repository.ArbolRepository;
import ni.edu.uam.biocampus.service.ConfiguracionService;
import ni.edu.uam.biocampus.service.EstadisticaService;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;

@RestController
@RequestMapping("/api/gestor")
public class GestorController {

    private final ArbolRepository arboles;
    private final ConfiguracionService configuracion;
    private final EstadisticaService estadisticas;

    public GestorController(ArbolRepository arboles, ConfiguracionService configuracion,
                            EstadisticaService estadisticas) {
        this.arboles = arboles;
        this.configuracion = configuracion;
        this.estadisticas = estadisticas;
    }

    @GetMapping("/arboles")
    @Transactional(readOnly = true)
    public List<ArbolAdminDto> buscar(@RequestParam(required = false) String texto) {
        String filtro = texto == null ? "" : texto.trim().toLowerCase(Locale.ROOT);
        return arboles.todosConEspecie().stream()
                .filter(a -> filtro.isBlank()
                        || String.valueOf(a.getNumeroInventario()).contains(filtro)
                        || contiene(a.getNombrePersonalizado(), filtro)
                        || contiene(a.getEspecie().getNombreComun(), filtro)
                        || contiene(a.getEspecie().getNombreCientifico(), filtro)
                        || contiene(a.getDueno(), filtro))
                .map(ArbolAdminDto::de)
                .toList();
    }

    @PatchMapping("/arboles/{id}")
    @Transactional
    public ArbolAdminDto actualizarPropiedad(@PathVariable Long id, @RequestBody PropiedadRequest solicitud) {
        Arbol arbol = arboles.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "El árbol no existe."));
        arbol.setNombrePersonalizado(texto(solicitud.nombrePersonalizado()));
        arbol.setDueno(texto(solicitud.dueno()));
        arbol.setFechaAdquisicion(solicitud.fechaAdquisicion());
        if (solicitud.color() != null) {
            arbol.setColor(solicitud.color().matches("^#[0-9A-Fa-f]{6}$") ? solicitud.color() : null);
        }
        arbol.setActualizadoEn(LocalDateTime.now());
        return ArbolAdminDto.de(arboles.save(arbol));
    }

    @GetMapping("/configuracion")
    public java.util.Map<String, Double> configuracion() {
        var resumen = estadisticas.resumen();
        return java.util.Map.of(
                "metaCo2AnualKg", resumen.metaCo2AnualKg(),
                "co2AnualKg", resumen.co2AnualKg(),
                "porcentajeFaltante", resumen.porcentajeFaltante());
    }

    @PutMapping("/configuracion/meta")
    @Transactional
    public java.util.Map<String, Double> actualizarMeta(@Valid @RequestBody MetaRequest solicitud) {
        configuracion.actualizarMeta(solicitud.valor().doubleValue());
        var resumen = estadisticas.resumen();
        return java.util.Map.of(
                "metaCo2AnualKg", resumen.metaCo2AnualKg(),
                "co2AnualKg", resumen.co2AnualKg(),
                "porcentajeFaltante", resumen.porcentajeFaltante());
    }

    private boolean contiene(String valor, String filtro) {
        return valor != null && valor.toLowerCase(Locale.ROOT).contains(filtro);
    }

    private String texto(String valor) {
        return valor == null || valor.isBlank() ? null : valor.trim();
    }
}
