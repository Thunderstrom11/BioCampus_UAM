package ni.edu.uam.biocampus.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "objetos_3d")
public class Objeto3d {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 120)
    private String nombre;

    @Column(nullable = false, length = 40)
    private String tipo;

    @Column(name = "modelo_url", nullable = false, length = 500)
    private String modeloUrl;

    @Column(nullable = false, precision = 9, scale = 6)
    private BigDecimal latitud;

    @Column(nullable = false, precision = 9, scale = 6)
    private BigDecimal longitud;

    @Column(name = "altura_m", nullable = false, precision = 6, scale = 2)
    private BigDecimal alturaM = BigDecimal.ZERO;

    @Column(nullable = false, precision = 6, scale = 1)
    private BigDecimal rotacion = BigDecimal.ZERO;

    @Column(nullable = false, precision = 5, scale = 2)
    private BigDecimal escala = BigDecimal.ONE;

    @Column(nullable = false)
    private Boolean activo = true;

    @Column(name = "creado_en", nullable = false)
    private LocalDateTime creadoEn = LocalDateTime.now();

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getNombre() { return nombre; }
    public void setNombre(String nombre) { this.nombre = nombre; }
    public String getTipo() { return tipo; }
    public void setTipo(String tipo) { this.tipo = tipo; }
    public String getModeloUrl() { return modeloUrl; }
    public void setModeloUrl(String modeloUrl) { this.modeloUrl = modeloUrl; }
    public BigDecimal getLatitud() { return latitud; }
    public void setLatitud(BigDecimal latitud) { this.latitud = latitud; }
    public BigDecimal getLongitud() { return longitud; }
    public void setLongitud(BigDecimal longitud) { this.longitud = longitud; }
    public BigDecimal getAlturaM() { return alturaM; }
    public void setAlturaM(BigDecimal alturaM) { this.alturaM = alturaM; }
    public BigDecimal getRotacion() { return rotacion; }
    public void setRotacion(BigDecimal rotacion) { this.rotacion = rotacion; }
    public BigDecimal getEscala() { return escala; }
    public void setEscala(BigDecimal escala) { this.escala = escala; }
    public Boolean getActivo() { return activo; }
    public void setActivo(Boolean activo) { this.activo = activo; }
    public LocalDateTime getCreadoEn() { return creadoEn; }
    public void setCreadoEn(LocalDateTime creadoEn) { this.creadoEn = creadoEn; }
}
