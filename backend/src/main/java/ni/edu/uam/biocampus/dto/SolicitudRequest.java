package ni.edu.uam.biocampus.dto;

import jakarta.validation.constraints.NotBlank;

public record SolicitudRequest(
        @NotBlank(message = "Escribe tu nombre.") @jakarta.validation.constraints.Size(max=160) String nombreSolicitante,
        @NotBlank(message = "Indica cómo podemos contactarte.") @jakarta.validation.constraints.Size(max=160) String contacto,
        Long especieId,
        @NotBlank(message = "Cuéntanos qué quieres sembrar.") @jakarta.validation.constraints.Size(max=2000) String mensaje) {
}
