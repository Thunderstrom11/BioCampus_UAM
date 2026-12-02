package ni.edu.uam.biocampus.controller;

import jakarta.validation.Valid;
import ni.edu.uam.biocampus.config.ApiException;
import ni.edu.uam.biocampus.dto.Objeto3dRequest;
import ni.edu.uam.biocampus.model.Objeto3d;
import ni.edu.uam.biocampus.repository.Objeto3dRepository;
import ni.edu.uam.biocampus.service.ArchivoService;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;

@RestController
public class Objetos3dController {
    private final Objeto3dRepository objetos;
    private final ArchivoService archivos;
    public Objetos3dController(Objeto3dRepository objetos, ArchivoService archivos) {
        this.objetos = objetos; this.archivos = archivos;
    }
    @GetMapping("/api/publico/objetos-3d")
    public List<Objeto3d> visibles() { return objetos.findByActivoTrueOrderByNombreAsc(); }

    @GetMapping("/api/admin/objetos-3d")
    public List<Objeto3d> todos() { return objetos.findAll(org.springframework.data.domain.Sort.by("nombre")); }

    @PostMapping("/api/admin/objetos-3d")
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    public Objeto3d crear(@Valid @RequestPart("datos") Objeto3dRequest datos,
                          @RequestPart("archivo") MultipartFile archivo) {
        var objeto = new Objeto3d();
        aplicar(objeto, datos);
        objeto.setTipo("MODELO");
        objeto.setModeloUrl(archivos.guardarModelo(archivo, "objetos"));
        return objetos.save(objeto);
    }
    @PutMapping("/api/admin/objetos-3d/{id}")
    @Transactional
    public Objeto3d editar(@PathVariable Long id, @Valid @RequestBody Objeto3dRequest datos) {
        var objeto = buscar(id); aplicar(objeto, datos); return objetos.save(objeto);
    }
    @DeleteMapping("/api/admin/objetos-3d/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Transactional
    public void retirar(@PathVariable Long id) { objetos.delete(buscar(id)); }
    private Objeto3d buscar(Long id) {
        return objetos.findById(id).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "El objeto no existe."));
    }
    private void aplicar(Objeto3d o, Objeto3dRequest d) {
        o.setNombre(d.nombre().trim()); o.setLatitud(d.latitud()); o.setLongitud(d.longitud());
        o.setAlturaM(d.alturaM()); o.setRotacion(d.rotacion()); o.setEscala(d.escala()); o.setActivo(d.activo());
    }
}
