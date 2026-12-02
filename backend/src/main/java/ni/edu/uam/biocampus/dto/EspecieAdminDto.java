package ni.edu.uam.biocampus.dto;

import java.math.BigDecimal;

public record EspecieAdminDto(
        Long id,
        String nombreComun,
        String nombreCientifico,
        String familia,
        String origen,
        String descripcion,
        String fotoUrl,
        String modelo3dUrl,
        BigDecimal densidadMadera,
        long arboles) {
}
