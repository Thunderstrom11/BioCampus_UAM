package ni.edu.uam.biocampus.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "especies")
public class Especie {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "nombre_comun", nullable = false, length = 120)
    private String nombreComun;

    @Column(name = "nombre_cientifico", nullable = false, length = 160)
    private String nombreCientifico;

    @Column(length = 120)
    private String familia;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Origen origen = Origen.DESCONOCIDA;

    @Column(columnDefinition = "text")
    private String descripcion;

    @Column(name = "foto_url", length = 500)
    private String fotoUrl;

    @Column(name = "modelo3d_url", length = 500)
    private String modelo3dUrl;

    @Column(name = "densidad_madera", nullable = false, precision = 4, scale = 2)
    private BigDecimal densidadMadera = new BigDecimal("0.55");

    @Column(name = "wiki_resumen", columnDefinition = "text")
    private String wikiResumen;

    @Column(name = "wiki_url", length = 500)
    private String wikiUrl;

    @Column(name = "gbif_url", length = 500)
    private String gbifUrl;

    @Column(name = "datos_externos_en")
    private LocalDateTime datosExternosEn;

    @Column(name = "foto_credito", length = 160)
    private String fotoCredito;

    @Column(name = "foto_fuente_url", length = 500)
    private String fotoFuenteUrl;

    @Column(name = "creado_en", nullable = false)
    private LocalDateTime creadoEn = LocalDateTime.now();

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getNombreComun() { return nombreComun; }
    public void setNombreComun(String nombreComun) { this.nombreComun = nombreComun; }
    public String getNombreCientifico() { return nombreCientifico; }
    public void setNombreCientifico(String nombreCientifico) { this.nombreCientifico = nombreCientifico; }
    public String getFamilia() { return familia; }
    public void setFamilia(String familia) { this.familia = familia; }
    public Origen getOrigen() { return origen; }
    public void setOrigen(Origen origen) { this.origen = origen; }
    public String getDescripcion() { return descripcion; }
    public void setDescripcion(String descripcion) { this.descripcion = descripcion; }
    public String getFotoUrl() { return fotoUrl; }
    public void setFotoUrl(String fotoUrl) { this.fotoUrl = fotoUrl; }
    public String getModelo3dUrl() { return modelo3dUrl; }
    public void setModelo3dUrl(String modelo3dUrl) { this.modelo3dUrl = modelo3dUrl; }
    public BigDecimal getDensidadMadera() { return densidadMadera; }
    public void setDensidadMadera(BigDecimal densidadMadera) { this.densidadMadera = densidadMadera; }
    public String getWikiResumen() { return wikiResumen; }
    public void setWikiResumen(String wikiResumen) { this.wikiResumen = wikiResumen; }
    public String getWikiUrl() { return wikiUrl; }
    public void setWikiUrl(String wikiUrl) { this.wikiUrl = wikiUrl; }
    public String getGbifUrl() { return gbifUrl; }
    public void setGbifUrl(String gbifUrl) { this.gbifUrl = gbifUrl; }
    public LocalDateTime getDatosExternosEn() { return datosExternosEn; }
    public void setDatosExternosEn(LocalDateTime datosExternosEn) { this.datosExternosEn = datosExternosEn; }
    public String getFotoCredito() { return fotoCredito; }
    public void setFotoCredito(String fotoCredito) { this.fotoCredito = fotoCredito; }
    public String getFotoFuenteUrl() { return fotoFuenteUrl; }
    public void setFotoFuenteUrl(String fotoFuenteUrl) { this.fotoFuenteUrl = fotoFuenteUrl; }
    public LocalDateTime getCreadoEn() { return creadoEn; }
    public void setCreadoEn(LocalDateTime creadoEn) { this.creadoEn = creadoEn; }
}
