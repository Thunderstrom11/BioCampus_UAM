package ni.edu.uam.biocampus.security;

import ni.edu.uam.biocampus.model.RolUsuario;

import java.time.Instant;

public record Sesion(
        String token,
        Long idUsuario,
        String username,
        String nombre,
        RolUsuario rol,
        Instant expira) {

    public Sesion renovar(Instant nuevaExpiracion) {
        return new Sesion(token, idUsuario, username, nombre, rol, nuevaExpiracion);
    }
}
