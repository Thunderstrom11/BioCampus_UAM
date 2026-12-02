package ni.edu.uam.biocampus.controller;

import ni.edu.uam.biocampus.repository.EspecieRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.OffsetDateTime;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class SaludController {

    private final EspecieRepository especies;

    public SaludController(EspecieRepository especies) {
        this.especies = especies;
    }

    @GetMapping("/salud")
    public Map<String, String> salud() {
        String base;
        try {
            especies.count();
            base = "ok";
        } catch (Exception e) {
            base = "error";
        }
        return Map.of(
                "hora", OffsetDateTime.now().toString(),
                "estado", "ok",
                "baseDatos", base);
    }
}
