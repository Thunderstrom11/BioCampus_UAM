package ni.edu.uam.biocampus.service;

import ni.edu.uam.biocampus.config.ApiException;
import ni.edu.uam.biocampus.dto.LoginRequest;
import ni.edu.uam.biocampus.dto.LoginResponse;
import ni.edu.uam.biocampus.dto.UsuarioDto;
import ni.edu.uam.biocampus.model.Usuario;
import ni.edu.uam.biocampus.repository.UsuarioRepository;
import ni.edu.uam.biocampus.security.LoginAttemptService;
import ni.edu.uam.biocampus.security.Sesion;
import ni.edu.uam.biocampus.security.SesionService;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UsuarioRepository usuarios;
    private final SesionService sesiones;
    private final LoginAttemptService intentos;
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

    public AuthService(UsuarioRepository usuarios, SesionService sesiones, LoginAttemptService intentos) {
        this.usuarios = usuarios;
        this.sesiones = sesiones;
        this.intentos = intentos;
    }

    @Transactional
    public void cambiarClave(Sesion sesion, ni.edu.uam.biocampus.dto.CambioClaveRequest cambio) {
        Usuario usuario = usuarios.findByUsername(sesion.username())
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Inicia sesión de nuevo."));
        if (intentos.bloqueado(usuario.getUsername())) {
            throw new ApiException(HttpStatus.TOO_MANY_REQUESTS, "Espera unos minutos antes de volver a intentarlo.");
        }
        if (!encoder.matches(cambio.actual(), usuario.getPasswordHash())) {
            intentos.fallo(usuario.getUsername());
            throw new ApiException(HttpStatus.UNAUTHORIZED, "La contraseña actual es incorrecta. Vuelve a iniciar sesión.");
        }
        if (cambio.nueva().getBytes(java.nio.charset.StandardCharsets.UTF_8).length > 72
                || cambio.nueva().equals(cambio.actual())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Elige una contraseña distinta, de hasta 72 bytes.");
        }
        usuario.setPasswordHash(encoder.encode(cambio.nueva()));
        usuarios.saveAndFlush(usuario);
        sesiones.cerrarTodas(usuario.getId());
        intentos.exito(usuario.getUsername());
    }

    @Transactional
    public LoginResponse login(LoginRequest solicitud) {
        String username = solicitud.usuario() == null ? "" : solicitud.usuario().trim();
        if (intentos.bloqueado(username)) {
            throw new ApiException(HttpStatus.TOO_MANY_REQUESTS,
                    "Demasiados intentos fallidos. Espera unos minutos e inténtalo de nuevo.");
        }
        Usuario usuario = usuarios.findByUsername(username).orElse(null);
        boolean valido = usuario != null
                && Boolean.TRUE.equals(usuario.getActivo())
                && encoder.matches(solicitud.password(), usuario.getPasswordHash());
        if (!valido) {
            intentos.fallo(username);
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Usuario o contraseña incorrectos.");
        }
        intentos.exito(username);
        Sesion sesion = sesiones.crear(usuario.getId(), usuario.getUsername(),
                usuario.getNombre(), usuario.getRol());
        return new LoginResponse(sesion.token(), sesion.expira().toString(),
                new UsuarioDto(usuario.getId(), usuario.getUsername(), usuario.getNombre(),
                        usuario.getRol().name()));
    }
}
