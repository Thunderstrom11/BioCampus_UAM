package ni.edu.uam.biocampus.dto;

import ni.edu.uam.biocampus.model.Arbol;

import java.math.BigDecimal;
import java.time.LocalDate;

public record ArbolAdminDto(
        Long id,
        Integer numero,
        Long especieId,
        String nombreComun,
        String nombreCientifico,
        String nombrePersonalizado,
        BigDecimal latitud,
        BigDecimal longitud,
        BigDecimal dapCm,
        BigDecimal alturaM,
        BigDecimal areaBasalM2,
        BigDecimal volumenM3,
        String estado,
        String color,
        String fotoUrl,
        String dueno,
        LocalDate fechaAdquisicion,
        LocalDate fechaSiembra,
        String notas,
        String modelo3dUrl) {

    public static ArbolAdminDto de(Arbol a) {
        return new ArbolAdminDto(a.getId(), a.getNumeroInventario(),
                a.getEspecie().getId(), a.getEspecie().getNombreComun(),
                a.getEspecie().getNombreCientifico(), a.getNombrePersonalizado(),
                a.getLatitud(), a.getLongitud(), a.getDapCm(), a.getAlturaM(),
                a.getAreaBasalM2(), a.getVolumenM3(), a.getEstado().name(), a.getColor(),
                a.getFotoUrl(), a.getDueno(), a.getFechaAdquisicion(),
                a.getFechaSiembra(), a.getNotas(), a.getEspecie().getModelo3dUrl());
    }
}
