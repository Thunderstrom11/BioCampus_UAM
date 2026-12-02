package ni.edu.uam.biocampus.service;

import ni.edu.uam.biocampus.model.Arbol;
import ni.edu.uam.biocampus.model.Configuracion;
import ni.edu.uam.biocampus.repository.ConfiguracionRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;

/**
 * Calculo de biomasa y carbono con la ecuacion pan-tropical de Chave et al. (2014):
 * AGB = 0.0673 * (rho * D^2 * H)^0.976  [kg], D en cm, H en m, rho en g/cm3.
 * CO2 = AGB * 0.47 * 3.667.
 */
@Service
public class CarbonoService {

    public static final double FACTOR_CARBONO = 0.47;
    public static final double FACTOR_CO2 = 3.667;

    private final ConfiguracionRepository configuracion;

    public CarbonoService(ConfiguracionRepository configuracion) {
        this.configuracion = configuracion;
    }

    public double agbKg(Arbol arbol) {
        return agbKg(arbol.getDapCm(), arbol.getAlturaM(), arbol.getEspecie().getDensidadMadera());
    }

    public double agbKg(BigDecimal dapCm, BigDecimal alturaM, BigDecimal densidad) {
        if (dapCm == null || alturaM == null || densidad == null) {
            return 0;
        }
        double d = dapCm.doubleValue();
        double h = alturaM.doubleValue();
        double rho = densidad.doubleValue();
        if (d <= 0 || h <= 0 || rho <= 0) {
            return 0;
        }
        return 0.0673 * Math.pow(rho * d * d * h, 0.976);
    }

    public double co2AlmacenadoKg(Arbol arbol) {
        return agbKg(arbol) * FACTOR_CARBONO * FACTOR_CO2;
    }

    /** Captura anual estimada: diferencia de CO2 al crecer un incremento anual configurable. */
    public double capturaAnualKg(Arbol arbol) {
        if (arbol.getDapCm() == null || arbol.getAlturaM() == null) {
            return 0;
        }
        double d = arbol.getDapCm().doubleValue();
        double h = arbol.getAlturaM().doubleValue();
        BigDecimal densidad = arbol.getEspecie().getDensidadMadera();
        double crecimientoDap = numero("crecimiento_dap_anual_cm", 0.5);
        double crecimientoAltura = numero("crecimiento_altura_anual_m", 0.3);
        double actual = agbKg(BigDecimal.valueOf(d), BigDecimal.valueOf(h), densidad);
        double siguiente = agbKg(BigDecimal.valueOf(d + crecimientoDap),
                BigDecimal.valueOf(h + crecimientoAltura), densidad);
        return Math.max(0, siguiente - actual) * FACTOR_CARBONO * FACTOR_CO2;
    }

    public double metaAnualKg() {
        return numero("meta_co2_anual_kg", 5000);
    }

    private double numero(String clave, double defecto) {
        return configuracion.findById(clave)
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
}
