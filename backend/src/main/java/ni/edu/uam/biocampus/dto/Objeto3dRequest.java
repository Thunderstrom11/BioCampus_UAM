package ni.edu.uam.biocampus.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public record Objeto3dRequest(
        @NotBlank @Size(max=120) String nombre,
        @NotNull @DecimalMin("12.1050") @DecimalMax("12.1116") BigDecimal latitud,
        @NotNull @DecimalMin("-86.2604") @DecimalMax("-86.2538") BigDecimal longitud,
        @NotNull @DecimalMin("0") @DecimalMax("100") BigDecimal alturaM,
        @NotNull @DecimalMin("-360") @DecimalMax("360") BigDecimal rotacion,
        @NotNull @DecimalMin("0.01") @DecimalMax("100") BigDecimal escala,
        @NotNull Boolean activo) {}
