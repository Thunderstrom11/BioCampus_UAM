package ni.edu.uam.biocampus.dto;

public record EspecieEstadistica(
        Long id,
        String nombreComun,
        String nombreCientifico,
        String origen,
        long arboles,
        double co2TotalKg,
        double co2AnualKg) {
}
