package ni.edu.uam.biocampus.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "arboles")
public class Arbol {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "numero_inventario", nullable = false, unique = true)
    private Integer numeroInventario;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "especie_id", nullable = false)
    private Especie especie;

    @Column(name = "nombre_personalizado", length = 120)
    private String nombrePersonalizado;

    @Column(precision = 9, scale = 6)
    private BigDecimal latitud;

    @Column(precision = 9, scale = 6)
    private BigDecimal longitud;

    @Column(name = "dap_cm", precision = 6, scale = 1)
    private BigDecimal dapCm;

    @Column(name = "altura_m", precision = 5, scale = 1)
    private BigDecimal alturaM;

    @Column(name = "area_basal_m2", precision = 8, scale = 3)
    private BigDecimal areaBasalM2;

    @Column(name = "volumen_m3", precision = 10, scale = 3)
    private BigDecimal volumenM3;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private EstadoArbol estado = EstadoArbol.SIN_UBICAR;

    @Column(length = 7)
    private String color;

    @Column(name = "foto_url", length = 500)
    private String fotoUrl;

    @Column(length = 160)
    private String dueno;

    @Column(name = "fecha_adquisicion")
    private LocalDate fechaAdquisicion;

    @Column(name = "fecha_siembra")
    private LocalDate fechaSiembra;

    @Column(columnDefinition = "text")
    private String notas;

    @Column(name = "creado_en", nullable = false)
    private LocalDateTime creadoEn = LocalDateTime.now();

    @Column(name = "actualizado_en")
    private LocalDateTime actualizadoEn;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Integer getNumeroInventario() { return numeroInventario; }
    public void setNumeroInventario(Integer numeroInventario) { this.numeroInventario = numeroInventario; }
    public Especie getEspecie() { return especie; }
    public void setEspecie(Especie especie) { this.especie = especie; }
    public String getNombrePersonalizado() { return nombrePersonalizado; }
    public void setNombrePersonalizado(String nombrePersonalizado) { this.nombrePersonalizado = nombrePersonalizado; }
    public BigDecimal getLatitud() { return latitud; }
    public void setLatitud(BigDecimal latitud) { this.latitud = latitud; }
    public BigDecimal getLongitud() { return longitud; }
    public void setLongitud(BigDecimal longitud) { this.longitud = longitud; }
    public BigDecimal getDapCm() { return dapCm; }
    public void setDapCm(BigDecimal dapCm) { this.dapCm = dapCm; }
    public BigDecimal getAlturaM() { return alturaM; }
    public void setAlturaM(BigDecimal alturaM) { this.alturaM = alturaM; }
    public BigDecimal getAreaBasalM2() { return areaBasalM2; }
    public void setAreaBasalM2(BigDecimal areaBasalM2) { this.areaBasalM2 = areaBasalM2; }
    public BigDecimal getVolumenM3() { return volumenM3; }
    public void setVolumenM3(BigDecimal volumenM3) { this.volumenM3 = volumenM3; }
    public EstadoArbol getEstado() { return estado; }
    public void setEstado(EstadoArbol estado) { this.estado = estado; }
    public String getColor() { return color; }
    public void setColor(String color) { this.color = color; }
    public String getFotoUrl() { return fotoUrl; }
    public void setFotoUrl(String fotoUrl) { this.fotoUrl = fotoUrl; }
    public String getDueno() { return dueno; }
    public void setDueno(String dueno) { this.dueno = dueno; }
    public LocalDate getFechaAdquisicion() { return fechaAdquisicion; }
    public void setFechaAdquisicion(LocalDate fechaAdquisicion) { this.fechaAdquisicion = fechaAdquisicion; }
    public LocalDate getFechaSiembra() { return fechaSiembra; }
    public void setFechaSiembra(LocalDate fechaSiembra) { this.fechaSiembra = fechaSiembra; }
    public String getNotas() { return notas; }
    public void setNotas(String notas) { this.notas = notas; }
    public LocalDateTime getCreadoEn() { return creadoEn; }
    public void setCreadoEn(LocalDateTime creadoEn) { this.creadoEn = creadoEn; }
    public LocalDateTime getActualizadoEn() { return actualizadoEn; }
    public void setActualizadoEn(LocalDateTime actualizadoEn) { this.actualizadoEn = actualizadoEn; }
}
