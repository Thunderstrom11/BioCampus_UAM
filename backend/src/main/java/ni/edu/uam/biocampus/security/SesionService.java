package ni.edu.uam.biocampus.security;

import ni.edu.uam.biocampus.model.RolUsuario;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class SesionService {

    public static final String ATRIBUTO = "sesion";
    private static final Duration DURACION = Duration.ofHours(24);

    private final SecureRandom aleatorio = new SecureRandom();
    private final Map<String, Sesion> sesiones = new ConcurrentHashMap<>();

    public Sesion crear(Long idUsuario, String username, String nombre, RolUsuario rol) {
        byte[] bytes = new byte[32];
        aleatorio.nextBytes(bytes);
        String token = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        Sesion sesion = new Sesion(token, idUsuario, username, nombre, rol, Instant.now().plus(DURACION));
        sesiones.put(token, sesion);
        return sesion;
    }

    public Optional<Sesion> buscar(String authorization) {
        String token = token(authorization);
        if (token == null) {
            return Optional.empty();
        }
        Instant ahora = Instant.now();
        return Optional.ofNullable(sesiones.computeIfPresent(token, (clave, actual) ->
                actual.expira().isAfter(ahora) ? actual.renovar(ahora.plus(DURACION)) : null));
    }

    public void cerrarTodas(Long idUsuario) {
        sesiones.entrySet().removeIf(e -> e.getValue().idUsuario().equals(idUsuario));
    }

    public void cerrar(String authorization) {
        String token = token(authorization);
        if (token != null) {
            sesiones.remove(token);
        }
    }

    private String token(String authorization) {
        if (authorization == null || !authorization.startsWith("Bearer ")) {
            return null;
        }
        String token = authorization.substring(7).trim();
        return token.isEmpty() ? null : token;
    }
}
