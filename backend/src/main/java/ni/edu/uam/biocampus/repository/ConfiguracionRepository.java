package ni.edu.uam.biocampus.repository;

import ni.edu.uam.biocampus.model.Configuracion;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ConfiguracionRepository extends JpaRepository<Configuracion, String> {
}
