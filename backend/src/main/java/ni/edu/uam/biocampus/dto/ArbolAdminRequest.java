package ni.edu.uam.biocampus.dto;

import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

public record ArbolAdminRequest(
        @NotNull(message = "Selecciona una especie.") Long especieId,
        Integer numeroInventario,
        String nombrePersonalizado,
        @jakarta.validation.constraints.DecimalMin(value="12.1050", message="Latitud fuera del campus.")
        @jakarta.validation.constraints.DecimalMax(value="12.1116", message="Latitud fuera del campus.") BigDecimal latitud,
        @jakarta.validation.constraints.DecimalMin(value="-86.2604", message="Longitud fuera del campus.")
        @jakarta.validation.constraints.DecimalMax(value="-86.2538", message="Longitud fuera del campus.") BigDecimal longitud,
        BigDecimal dapCm,
        BigDecimal alturaM,
        BigDecimal areaBasalM2,
        BigDecimal volumenM3,
        String estado,
        String color,
        String fotoUrl,
        String notas) {
}
