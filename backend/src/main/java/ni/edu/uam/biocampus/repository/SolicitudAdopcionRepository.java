package ni.edu.uam.biocampus.repository;

import ni.edu.uam.biocampus.model.SolicitudAdopcion;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SolicitudAdopcionRepository extends JpaRepository<SolicitudAdopcion, Long> {
    List<SolicitudAdopcion> findAllByOrderByCreadoEnDesc();
}
