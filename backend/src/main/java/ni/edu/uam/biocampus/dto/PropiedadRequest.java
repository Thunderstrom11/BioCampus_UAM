package ni.edu.uam.biocampus.dto;

import java.math.BigDecimal;

public record PropiedadRequest(
        String nombrePersonalizado,
        String dueno,
        java.time.LocalDate fechaAdquisicion,
        String color) {
}
