package ni.edu.uam.biocampus.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public record ArbolDetalleDto(
        Long id,
        int numero,
        String nombreComun,
        String nombreCientifico,
        String familia,
        String origen,
        String descripcionEspecie,
        String fotoEspecie,
        String nombrePersonalizado,
        BigDecimal latitud,
        BigDecimal longitud,
        BigDecimal dapCm,
        BigDecimal alturaM,
        BigDecimal areaBasalM2,
        BigDecimal volumenM3,
        String estado,
        String color,
        String fotoUrl,
        String dueno,
        LocalDate fechaAdquisicion,
        LocalDate fechaSiembra,
        String notas,
        double co2TotalKg,
        double co2AnualKg,
        String wikiResumen,
        String wikiUrl,
        String gbifUrl,
        String fotoCredito,
        String fotoFuenteUrl) {
}
