package ni.edu.uam.biocampus.security;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import ni.edu.uam.biocampus.model.RolUsuario;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.Optional;
import java.util.Set;

@Component
public class AuthInterceptor implements HandlerInterceptor {

    private final SesionService sesiones;

    public AuthInterceptor(SesionService sesiones) {
        this.sesiones = sesiones;
    }

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler)
            throws IOException {
        Optional<Sesion> sesion = sesiones.buscar(request.getHeader("Authorization"));
        if (sesion.isEmpty()) {
            escribir(response, HttpServletResponse.SC_UNAUTHORIZED, "Inicia sesión para continuar.");
            return false;
        }
        String ruta = request.getRequestURI();
        Set<RolUsuario> permitidos = null;
        if (ruta.startsWith("/api/admin/objetos-3d")) {
            permitidos = Set.of(RolUsuario.ADMIN);
        } else if (ruta.startsWith("/api/admin")) {
            permitidos = Set.of(RolUsuario.ADMIN, RolUsuario.BOTANICO);
        } else if (ruta.startsWith("/api/gestor")) {
            permitidos = Set.of(RolUsuario.ADMIN, RolUsuario.GESTOR);
        }
        if (permitidos != null && !permitidos.contains(sesion.get().rol())) {
            escribir(response, HttpServletResponse.SC_FORBIDDEN, "Tu cuenta no tiene permiso para esta sección.");
            return false;
        }
        request.setAttribute(SesionService.ATRIBUTO, sesion.get());
        return true;
    }

    private void escribir(HttpServletResponse response, int estado, String mensaje) throws IOException {
        response.setStatus(estado);
        response.setCharacterEncoding(StandardCharsets.UTF_8.name());
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.getWriter().write("{\"mensaje\":\"" + mensaje + "\"}");
    }
}
