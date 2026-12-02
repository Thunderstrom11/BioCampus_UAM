package ni.edu.uam.biocampus.service;

import ni.edu.uam.biocampus.model.Configuracion;
import ni.edu.uam.biocampus.repository.ConfiguracionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
public class ConfiguracionService {

    private final ConfiguracionRepository repo;

    public ConfiguracionService(ConfiguracionRepository repo) {
        this.repo = repo;
    }

    @Transactional(readOnly = true)
    public double numero(String clave, double defecto) {
        return repo.findById(clave)
                .map(Configuracion::getValor)
                .map(valor -> {
                    try {
                        return Double.parseDouble(valor.trim());
                    } catch (NumberFormatException e) {
                        return defecto;
                    }
                })
                .orElse(defecto);
    }

    @Transactional
    public void guardar(String clave, String valor) {
        Configuracion configuracion = repo.findById(clave).orElseGet(() -> {
            Configuracion nueva = new Configuracion();
            nueva.setClave(clave);
            return nueva;
        });
        configuracion.setValor(valor);
        configuracion.setActualizadoEn(LocalDateTime.now());
        repo.save(configuracion);
    }

    public double metaAnualKg() {
        return numero("meta_co2_anual_kg", 30000);
    }

    public void actualizarMeta(double valor) {
        if (valor <= 0) {
            throw new IllegalArgumentException("La meta de captura debe ser mayor que cero.");
        }
        guardar("meta_co2_anual_kg", String.valueOf(Math.round(valor)));
    }
}
