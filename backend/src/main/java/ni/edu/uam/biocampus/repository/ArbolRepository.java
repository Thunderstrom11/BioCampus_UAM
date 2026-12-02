package ni.edu.uam.biocampus.repository;

import ni.edu.uam.biocampus.model.Arbol;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.Lock;

public interface ArbolRepository extends JpaRepository<Arbol, Long> {
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select a from Arbol a join fetch a.especie where a.id = :id")
    Optional<Arbol> paraEditarUbicacion(@Param("id") Long id);

    long countByLatitudIsNotNullAndLongitudIsNotNull();

    long countByEspecieId(Long especieId);

    @org.springframework.data.jpa.repository.Query("select max(a.numeroInventario) from Arbol a")
    Integer maxNumeroInventario();

    @Query("select a from Arbol a join fetch a.especie where a.latitud is not null and a.longitud is not null")
    List<Arbol> ubicadosConEspecie();

    @Query("select a from Arbol a join fetch a.especie order by a.numeroInventario")
    List<Arbol> todosConEspecie();

    @Query("select a from Arbol a join fetch a.especie where a.id = :id")
    Arbol detalle(@Param("id") Long id);
}
