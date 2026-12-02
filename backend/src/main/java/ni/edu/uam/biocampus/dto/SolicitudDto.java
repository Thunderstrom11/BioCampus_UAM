package ni.edu.uam.biocampus.dto;

import ni.edu.uam.biocampus.model.SolicitudAdopcion;

import java.time.LocalDateTime;

public record SolicitudDto(
        Long id,
        String nombreSolicitante,
        String contacto,
        String especie,
        String mensaje,
        String estado,
        LocalDateTime creadoEn,
        LocalDateTime resueltoEn) {

    public static SolicitudDto de(SolicitudAdopcion s) {
        return new SolicitudDto(s.getId(), s.getNombreSolicitante(), s.getContacto(),
                s.getEspecie() == null ? null : s.getEspecie().getNombreComun(),
                s.getMensaje(), s.getEstado().name(), s.getCreadoEn(), s.getResueltoEn());
    }
}
