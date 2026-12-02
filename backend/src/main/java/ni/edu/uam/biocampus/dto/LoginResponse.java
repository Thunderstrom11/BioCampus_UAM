package ni.edu.uam.biocampus.dto;

public record LoginResponse(String token, String expira, UsuarioDto usuario) {
}
