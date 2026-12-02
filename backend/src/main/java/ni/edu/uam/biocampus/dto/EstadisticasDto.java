package ni.edu.uam.biocampus.dto;

import java.util.List;

public record EstadisticasDto(
        long totalArboles,
        long ubicados,
        int totalEspecies,
        double co2TotalKg,
        double co2AnualKg,
        double metaCo2AnualKg,
        double porcentajeFaltante,
        List<EspecieEstadistica> especies) {
}
