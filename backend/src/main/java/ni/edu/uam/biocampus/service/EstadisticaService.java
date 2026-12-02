package ni.edu.uam.biocampus.service;

import ni.edu.uam.biocampus.dto.EspecieEstadistica;
import ni.edu.uam.biocampus.dto.EstadisticasDto;
import ni.edu.uam.biocampus.model.Arbol;
import ni.edu.uam.biocampus.repository.ArbolRepository;
import ni.edu.uam.biocampus.repository.EspecieRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@Transactional(readOnly = true)
public class EstadisticaService {

    private final ArbolRepository arboles;
    private final EspecieRepository especies;
    private final CarbonoService carbono;

    public EstadisticaService(ArbolRepository arboles, EspecieRepository especies, CarbonoService carbono) {
        this.arboles = arboles;
        this.especies = especies;
        this.carbono = carbono;
    }

    public EstadisticasDto resumen() {
        List<Arbol> todos = arboles.todosConEspecie();
        Map<Long, double[]> acumulado = new LinkedHashMap<>();
        Map<Long, Long> conteo = new LinkedHashMap<>();
        double co2Total = 0;
        double co2Anual = 0;
        for (Arbol arbol : todos) {
            Long especieId = arbol.getEspecie().getId();
            double total = carbono.co2AlmacenadoKg(arbol);
            double anual = carbono.capturaAnualKg(arbol);
            co2Total += total;
            co2Anual += anual;
            conteo.merge(especieId, 1L, Long::sum);
            double[] valores = acumulado.computeIfAbsent(especieId, id -> new double[2]);
            valores[0] += total;
            valores[1] += anual;
        }
        List<EspecieEstadistica> porEspecie = new ArrayList<>();
        for (var especie : especies.findAllByOrderByNombreComunAsc()) {
            double[] valores = acumulado.getOrDefault(especie.getId(), new double[2]);
            porEspecie.add(new EspecieEstadistica(
                    especie.getId(), especie.getNombreComun(), especie.getNombreCientifico(),
                    especie.getOrigen().name(), conteo.getOrDefault(especie.getId(), 0L),
                    redondear(valores[0]), redondear(valores[1])));
        }
        double meta = carbono.metaAnualKg();
        double faltante = meta <= 0 ? 0 : Math.max(0, meta - co2Anual) / meta * 100;
        long ubicados = arboles.countByLatitudIsNotNullAndLongitudIsNotNull();
        return new EstadisticasDto(todos.size(), ubicados, porEspecie.size(),
                redondear(co2Total), redondear(co2Anual), redondear(meta),
                redondear(faltante), porEspecie);
    }

    private double redondear(double valor) {
        return Math.round(valor * 100d) / 100d;
    }
}
