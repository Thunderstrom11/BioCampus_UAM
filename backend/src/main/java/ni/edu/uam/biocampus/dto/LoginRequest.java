package ni.edu.uam.biocampus.dto;

import jakarta.validation.constraints.NotBlank;

public record LoginRequest(
        @NotBlank(message = "Escribe tu usuario.") String usuario,
        @NotBlank(message = "Escribe tu contraseña.") String password) {
}
