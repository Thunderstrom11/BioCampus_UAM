package ni.edu.uam.biocampus.controller;

import ni.edu.uam.biocampus.config.ApiException;
import ni.edu.uam.biocampus.dto.EspecieAdminDto;
import ni.edu.uam.biocampus.dto.EspecieRequest;
import ni.edu.uam.biocampus.model.Especie;
import ni.edu.uam.biocampus.model.Origen;
import ni.edu.uam.biocampus.repository.ArbolRepository;
import ni.edu.uam.biocampus.repository.EspecieRepository;
import ni.edu.uam.biocampus.service.ArchivoService;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import jakarta.validation.Valid;
import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/admin/especies")
public class EspecieAdminController {

    private final EspecieRepository especies;
    private final ArbolRepository arboles;
    private final ArchivoService archivos;

    public EspecieAdminController(EspecieRepository especies, ArbolRepository arboles, ArchivoService archivos) {
        this.especies = especies;
        this.arboles = arboles;
        this.archivos = archivos;
    }

    @GetMapping
    @Transactional(readOnly = true)
    public List<EspecieAdminDto> listar() {
        return especies.findAllByOrderByNombreComunAsc().stream()
                .map(e -> new EspecieAdminDto(e.getId(), e.getNombreComun(), e.getNombreCientifico(),
                        e.getFamilia(), e.getOrigen().name(), e.getDescripcion(), e.getFotoUrl(),
                        e.getModelo3dUrl(), e.getDensidadMadera(), arboles.countByEspecieId(e.getId())))
                .toList();
    }

    @PostMapping
    @Transactional
    public EspecieAdminDto crear(@Valid @RequestBody EspecieRequest solicitud) {
        Especie especie = new Especie();
        aplicar(especie, solicitud);
        return aDto(especies.save(especie));
    }

    @PutMapping("/{id}")
    @Transactional
    public EspecieAdminDto actualizar(@PathVariable Long id, @Valid @RequestBody EspecieRequest solicitud) {
        Especie especie = buscar(id);
        aplicar(especie, solicitud);
        return aDto(especies.save(especie));
    }

    @DeleteMapping("/{id}")
    @Transactional
    public void eliminar(@PathVariable Long id) {
        Especie especie = buscar(id);
        if (arboles.countByEspecieId(id) > 0) {
            throw new ApiException(HttpStatus.CONFLICT,
                    "No se puede eliminar una especie que tiene árboles registrados.");
        }
        especies.delete(especie);
    }

    @PostMapping("/{id}/foto")
    @Transactional
    public EspecieAdminDto subirFoto(@PathVariable Long id,
                                     @RequestParam("archivo") MultipartFile archivo,
                                     @RequestParam(required = false) String credito,
                                     @RequestParam(required = false) String fuente) {
        Especie especie = buscar(id);
        especie.setFotoUrl(archivos.guardarImagen(archivo, "especies"));
        especie.setFotoCredito(texto(credito));
        especie.setFotoFuenteUrl(texto(fuente));
        return aDto(especies.save(especie));
    }

    @PostMapping("/{id}/modelo")
    @Transactional
    public EspecieAdminDto subirModelo(@PathVariable Long id, @RequestParam("archivo") MultipartFile archivo) {
        Especie especie = buscar(id);
        especie.setModelo3dUrl(archivos.guardarModelo(archivo, "modelos"));
        return aDto(especies.save(especie));
    }

    private Especie buscar(Long id) {
        return especies.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "La especie no existe."));
    }

    private void aplicar(Especie especie, EspecieRequest solicitud) {
        especie.setNombreComun(solicitud.nombreComun().trim());
        especie.setNombreCientifico(solicitud.nombreCientifico().trim());
        especie.setFamilia(texto(solicitud.familia()));
        especie.setOrigen(origen(solicitud.origen()));
        especie.setDescripcion(texto(solicitud.descripcion()));
        if (solicitud.fotoUrl() != null) {
            especie.setFotoUrl(texto(solicitud.fotoUrl()));
        }
        if (solicitud.modelo3dUrl() != null) {
            especie.setModelo3dUrl(texto(solicitud.modelo3dUrl()));
        }
        BigDecimal densidad = solicitud.densidadMadera();
        especie.setDensidadMadera(densidad == null ? new BigDecimal("0.55") : densidad);
    }

    private String texto(String valor) {
        return valor == null || valor.isBlank() ? null : valor.trim();
    }

    private Origen origen(String valor) {
        if (valor == null || valor.isBlank()) {
            return Origen.DESCONOCIDA;
        }
        try {
            return Origen.valueOf(valor.trim().toUpperCase());
        } catch (IllegalArgumentException e) {
            return Origen.DESCONOCIDA;
        }
    }

    private EspecieAdminDto aDto(Especie e) {
        return new EspecieAdminDto(e.getId(), e.getNombreComun(), e.getNombreCientifico(),
                e.getFamilia(), e.getOrigen().name(), e.getDescripcion(), e.getFotoUrl(),
                e.getModelo3dUrl(), e.getDensidadMadera(), arboles.countByEspecieId(e.getId()));
    }
}
