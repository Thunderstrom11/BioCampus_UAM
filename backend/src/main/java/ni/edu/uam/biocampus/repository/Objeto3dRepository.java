package ni.edu.uam.biocampus.repository;

import ni.edu.uam.biocampus.model.Objeto3d;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface Objeto3dRepository extends JpaRepository<Objeto3d, Long> {
    List<Objeto3d> findByActivoTrueOrderByNombreAsc();
}
