package ni.edu.uam.biocampus.service;

import ni.edu.uam.biocampus.config.ApiException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

@Service
public class ArchivoService {

    private static final Set<String> IMAGENES = Set.of("jpg", "jpeg", "png", "webp");
    private static final Set<String> MODELOS = Set.of("glb");

    private final Path raiz;

    public ArchivoService(@Value("${biocampus.uploads:./uploads}") String ruta) {
        this.raiz = Path.of(ruta).toAbsolutePath().normalize();
    }

    public Path raiz() {
        return raiz;
    }

    public String guardarImagen(MultipartFile archivo, String carpeta) {
        return guardar(archivo, carpeta, IMAGENES, "La foto debe ser JPG, PNG o WebP.");
    }

    public String guardarModelo(MultipartFile archivo, String carpeta) {
        // Lee solo la primera sección. Un GLB portátil incorpora sus imágenes y su búfer binario.
        String error = "Selecciona un GLB 2.0 autónomo de hasta 15 MB, con sus recursos incorporados.";
        if (archivo == null || archivo.getSize() < 20 || archivo.getSize() > 15L * 1024 * 1024)
            throw new ApiException(HttpStatus.BAD_REQUEST, error);
        try (var entrada = archivo.getInputStream()) {
            var cab = java.nio.ByteBuffer.wrap(entrada.readNBytes(20)).order(java.nio.ByteOrder.LITTLE_ENDIAN);
            if (cab.getInt() != 0x46546C67 || cab.getInt() != 2 || cab.getInt() != archivo.getSize())
                throw new IllegalArgumentException();
            int longitud = cab.getInt();
            if (longitud < 2 || longitud > archivo.getSize()-20 || cab.getInt() != 0x4E4F534A)
                throw new IllegalArgumentException();
            var gltf = new tools.jackson.databind.ObjectMapper().readTree(entrada.readNBytes(longitud));
            if (!"2.0".equals(gltf.path("asset").path("version").asString("")) || !gltf.path("meshes").isArray())
                throw new IllegalArgumentException();
            for (String seccion : java.util.List.of("buffers", "images")) {
                for (var item : gltf.path(seccion)) {
                    var uri = item.path("uri");
                    if (uri.isString() && !uri.asString().startsWith("data:")) throw new IllegalArgumentException();
                }
            }
        } catch (Exception e) {
            throw new ApiException(HttpStatus.BAD_REQUEST, error);
        }
        return guardar(archivo, carpeta, MODELOS, error);
    }

    private String guardar(MultipartFile archivo, String carpeta, Set<String> permitidas, String mensaje) {
        if (archivo == null || archivo.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Selecciona un archivo.");
        }
        String nombre = archivo.getOriginalFilename() == null ? "archivo" : archivo.getOriginalFilename();
        String extension = nombre.contains(".")
                ? nombre.substring(nombre.lastIndexOf('.') + 1).toLowerCase(Locale.ROOT)
                : "";
        if (!permitidas.contains(extension)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, mensaje);
        }
        try {
            Path destino = raiz.resolve(carpeta).normalize();
            if (!destino.startsWith(raiz)) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "Carpeta no válida.");
            }
            Files.createDirectories(destino);
            String archivoFinal = UUID.randomUUID() + "." + extension;
            archivo.transferTo(destino.resolve(archivoFinal));
            return "/uploads/" + carpeta + "/" + archivoFinal;
        } catch (IOException e) {
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "No se pudo guardar el archivo.");
        }
    }
}
