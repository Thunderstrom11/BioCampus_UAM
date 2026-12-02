package ni.edu.uam.biocampus.controller;

import ni.edu.uam.biocampus.dto.LoginRequest;
import ni.edu.uam.biocampus.dto.LoginResponse;
import ni.edu.uam.biocampus.dto.UsuarioDto;
import ni.edu.uam.biocampus.security.Sesion;
import ni.edu.uam.biocampus.security.SesionService;
import ni.edu.uam.biocampus.service.AuthService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestAttribute;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final SesionService sesiones;

    public AuthController(AuthService authService, SesionService sesiones) {
        this.authService = authService;
        this.sesiones = sesiones;
    }

    @PostMapping("/login")
    public LoginResponse login(@Valid @RequestBody LoginRequest solicitud) {
        return authService.login(solicitud);
    }

    @PostMapping("/logout")
    public void logout(@RequestHeader(value = "Authorization", required = false) String authorization) {
        sesiones.cerrar(authorization);
    }

    @PostMapping("/password")
    @org.springframework.web.bind.annotation.ResponseStatus(org.springframework.http.HttpStatus.NO_CONTENT)
    public void cambiarClave(@RequestAttribute(SesionService.ATRIBUTO) Sesion sesion,
                             @Valid @RequestBody ni.edu.uam.biocampus.dto.CambioClaveRequest cambio) {
        authService.cambiarClave(sesion, cambio);
    }

    @GetMapping("/yo")
    public UsuarioDto yo(@RequestAttribute(SesionService.ATRIBUTO) Sesion sesion) {
        return new UsuarioDto(sesion.idUsuario(), sesion.username(), sesion.nombre(), sesion.rol().name());
    }
}
