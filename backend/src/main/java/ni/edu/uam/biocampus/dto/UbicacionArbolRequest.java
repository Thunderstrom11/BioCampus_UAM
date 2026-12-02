package ni.edu.uam.biocampus.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import java.math.BigDecimal;

/** Traslada un registro existente sin reescribir su ficha botánica. */
public record UbicacionArbolRequest(
        @DecimalMin(value="12.1050", message="Latitud fuera del campus.")
        @DecimalMax(value="12.1116", message="Latitud fuera del campus.") BigDecimal latitud,
        @DecimalMin(value="-86.2604", message="Longitud fuera del campus.")
        @DecimalMax(value="-86.2538", message="Longitud fuera del campus.") BigDecimal longitud,
        BigDecimal latitudAnterior,
        BigDecimal longitudAnterior) {
}
