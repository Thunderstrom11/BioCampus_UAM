package ni.edu.uam.biocampus.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CambioClaveRequest(
        @NotBlank(message = "Escribe tu contraseña actual.") @Size(max = 100) String actual,
        @NotBlank(message = "Escribe la nueva contraseña.")
        @Size(min = 12, max = 72, message = "Usa entre 12 y 72 caracteres.") String nueva) {}
