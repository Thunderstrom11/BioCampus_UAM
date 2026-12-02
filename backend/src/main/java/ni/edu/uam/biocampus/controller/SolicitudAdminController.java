package ni.edu.uam.biocampus.controller;

import ni.edu.uam.biocampus.config.ApiException;
import ni.edu.uam.biocampus.dto.SolicitudDto;
import ni.edu.uam.biocampus.model.EstadoSolicitud;
import ni.edu.uam.biocampus.model.SolicitudAdopcion;
import ni.edu.uam.biocampus.repository.SolicitudAdopcionRepository;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/solicitudes")
public class SolicitudAdminController {

    private final SolicitudAdopcionRepository solicitudes;

    public SolicitudAdminController(SolicitudAdopcionRepository solicitudes) {
        this.solicitudes = solicitudes;
    }

    @GetMapping
    @Transactional(readOnly = true)
    public List<SolicitudDto> listar() {
        return solicitudes.findAllByOrderByCreadoEnDesc().stream()
                .map(SolicitudDto::de)
                .toList();
    }

    @PatchMapping("/{id}")
    @Transactional
    public SolicitudDto cambiarEstado(@PathVariable Long id, @RequestBody Map<String, String> cuerpo) {
        SolicitudAdopcion solicitud = solicitudes.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "La solicitud no existe."));
        String estado = cuerpo.getOrDefault("estado", "").trim().toUpperCase(Locale.ROOT);
        try {
            EstadoSolicitud nuevo = EstadoSolicitud.valueOf(estado);
            solicitud.setEstado(nuevo);
            if (nuevo != EstadoSolicitud.PENDIENTE) {
                solicitud.setResueltoEn(LocalDateTime.now());
            }
        } catch (IllegalArgumentException e) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Estado de solicitud no válido.");
        }
        return SolicitudDto.de(solicitudes.save(solicitud));
    }
}
