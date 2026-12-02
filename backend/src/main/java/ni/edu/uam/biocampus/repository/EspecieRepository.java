package ni.edu.uam.biocampus.repository;

import ni.edu.uam.biocampus.model.Especie;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface EspecieRepository extends JpaRepository<Especie, Long> {
    List<Especie> findAllByOrderByNombreComunAsc();
}
