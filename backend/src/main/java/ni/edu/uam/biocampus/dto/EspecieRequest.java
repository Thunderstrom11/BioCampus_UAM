package ni.edu.uam.biocampus.dto;

import jakarta.validation.constraints.NotBlank;

import java.math.BigDecimal;

public record EspecieRequest(
        @NotBlank(message = "Escribe el nombre común.") String nombreComun,
        @NotBlank(message = "Escribe el nombre científico.") String nombreCientifico,
        String familia,
        String origen,
        String descripcion,
        BigDecimal densidadMadera,
        String fotoUrl,
        String modelo3dUrl) {
}
