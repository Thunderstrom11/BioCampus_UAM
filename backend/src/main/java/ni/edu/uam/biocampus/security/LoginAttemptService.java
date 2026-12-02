package ni.edu.uam.biocampus.security;

import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class LoginAttemptService {

    private static final int MAXIMO_FALLOS = 5;
    private static final Duration VENTANA = Duration.ofMinutes(10);
    private static final Duration BLOQUEO = Duration.ofMinutes(10);

    private final Map<String, Registro> registros = new ConcurrentHashMap<>();

    public boolean bloqueado(String username) {
        Registro registro = registros.get(username);
        if (registro == null || registro.bloqueadoHasta == null) {
            return false;
        }
        return Instant.now().isBefore(registro.bloqueadoHasta);
    }

    public void fallo(String username) {
        Registro registro = registros.computeIfAbsent(username, k -> new Registro());
        synchronized (registro) {
            Instant ahora = Instant.now();
            if (registro.ventanaInicio == null || ahora.isAfter(registro.ventanaInicio.plus(VENTANA))) {
                registro.ventanaInicio = ahora;
                registro.fallos = 0;
            }
            registro.fallos++;
            if (registro.fallos >= MAXIMO_FALLOS) {
                registro.bloqueadoHasta = ahora.plus(BLOQUEO);
            }
        }
    }

    public void exito(String username) {
        registros.remove(username);
    }

    private static final class Registro {
        private Instant ventanaInicio;
        private int fallos;
        private Instant bloqueadoHasta;
    }
}
