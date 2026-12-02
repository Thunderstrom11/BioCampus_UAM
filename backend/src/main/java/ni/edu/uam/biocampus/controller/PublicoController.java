package ni.edu.uam.biocampus.controller;

import ni.edu.uam.biocampus.config.ApiException;
import ni.edu.uam.biocampus.dto.ArbolDetalleDto;
import ni.edu.uam.biocampus.dto.ArbolMapaDto;
import ni.edu.uam.biocampus.dto.EstadisticasDto;
import ni.edu.uam.biocampus.dto.SolicitudRequest;
import ni.edu.uam.biocampus.model.Arbol;
import ni.edu.uam.biocampus.model.Especie;
import ni.edu.uam.biocampus.model.SolicitudAdopcion;
import ni.edu.uam.biocampus.repository.ArbolRepository;
import ni.edu.uam.biocampus.repository.EspecieRepository;
import ni.edu.uam.biocampus.repository.SolicitudAdopcionRepository;
import ni.edu.uam.biocampus.service.CarbonoService;
import ni.edu.uam.biocampus.service.EstadisticaService;
import ni.edu.uam.biocampus.service.FichaExternaService;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/publico")
public class PublicoController {

    private final ArbolRepository arboles;
    private final EspecieRepository especies;
    private final SolicitudAdopcionRepository solicitudes;
    private final EstadisticaService estadisticas;
    private final CarbonoService carbono;
    private final FichaExternaService fichaExterna;

    public PublicoController(ArbolRepository arboles, EspecieRepository especies,
                             SolicitudAdopcionRepository solicitudes,
                             EstadisticaService estadisticas, CarbonoService carbono,
                             FichaExternaService fichaExterna) {
        this.arboles = arboles;
        this.especies = especies;
        this.solicitudes = solicitudes;
        this.estadisticas = estadisticas;
        this.carbono = carbono;
        this.fichaExterna = fichaExterna;
    }

    @GetMapping("/estadisticas")
    public EstadisticasDto estadisticas() {
        return estadisticas.resumen();
    }

    @GetMapping("/especies")
    public List<ni.edu.uam.biocampus.dto.EspecieEstadistica> especies() {
        return estadisticas.resumen().especies();
    }

    @GetMapping("/arboles")
    public List<ArbolMapaDto> arboles() {
        return arboles.ubicadosConEspecie().stream()
                .map(a -> new ArbolMapaDto(a.getId(), a.getNumeroInventario(),
                        a.getEspecie().getNombreComun(), a.getEspecie().getNombreCientifico(),
                        a.getNombrePersonalizado(),
                        a.getLatitud().doubleValue(), a.getLongitud().doubleValue(),
                        a.getEstado().name(), a.getColor(), a.getDueno(), a.getFechaAdquisicion(),
                        a.getAlturaM(), a.getEspecie().getModelo3dUrl()))
                .toList();
    }

    @GetMapping("/arboles/{id}")
    public ArbolDetalleDto arbol(@PathVariable Long id) {
        Arbol a = arboles.detalle(id);
        if (a == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "El arbol no existe.");
        }
        fichaExterna.actualizarSiHaceFalta(a.getEspecie());
        return new ArbolDetalleDto(a.getId(), a.getNumeroInventario(),
                a.getEspecie().getNombreComun(), a.getEspecie().getNombreCientifico(),
                a.getEspecie().getFamilia(), a.getEspecie().getOrigen().name(),
                a.getEspecie().getDescripcion(), a.getEspecie().getFotoUrl(),
                a.getNombrePersonalizado(), a.getLatitud(), a.getLongitud(),
                a.getDapCm(), a.getAlturaM(), a.getAreaBasalM2(), a.getVolumenM3(),
                a.getEstado().name(), a.getColor(), a.getFotoUrl(), a.getDueno(),
                a.getFechaAdquisicion(), a.getFechaSiembra(), a.getNotas(),
                Math.round(carbono.co2AlmacenadoKg(a) * 100d) / 100d,
                Math.round(carbono.capturaAnualKg(a) * 100d) / 100d,
                a.getEspecie().getWikiResumen(), a.getEspecie().getWikiUrl(),
                a.getEspecie().getGbifUrl(), a.getEspecie().getFotoCredito(),
                a.getEspecie().getFotoFuenteUrl());
    }

    @PostMapping("/solicitudes")
    @Transactional
    public Map<String, Object> solicitar(@Valid @RequestBody SolicitudRequest peticion) {
        SolicitudAdopcion solicitud = new SolicitudAdopcion();
        solicitud.setNombreSolicitante(peticion.nombreSolicitante().trim());
        solicitud.setContacto(peticion.contacto() == null || peticion.contacto().isBlank()
                ? null : peticion.contacto().trim());
        solicitud.setMensaje(peticion.mensaje() == null || peticion.mensaje().isBlank()
                ? null : peticion.mensaje().trim());
        if (peticion.especieId() != null) {
            Especie especie = especies.findById(peticion.especieId())
                    .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "La especie no existe."));
            solicitud.setEspecie(especie);
        }
        SolicitudAdopcion guardada = solicitudes.save(solicitud);
        return Map.of("id", guardada.getId(), "estado", guardada.getEstado().name(),
                "mensaje", "Recibimos tu solicitud. La universidad coordinará la siembra contigo.");
    }
}
