package ni.edu.uam.biocampus.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;

public record MetaRequest(
        @NotNull(message = "Indica la meta anual en kg de CO2.")
        @Positive(message = "La meta debe ser mayor que cero.")
        BigDecimal valor) {
}
