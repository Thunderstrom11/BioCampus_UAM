package ni.edu.uam.biocampus.dto;

import java.time.LocalDate;

public record ArbolMapaDto(
        Long id,
        int numero,
        String nombreComun,
        String nombreCientifico,
        String nombrePersonalizado,
        double latitud,
        double longitud,
        String estado,
        String color,
        String dueno,
        LocalDate fechaAdquisicion,
        java.math.BigDecimal alturaM,
        String modelo3dUrl) {
}
