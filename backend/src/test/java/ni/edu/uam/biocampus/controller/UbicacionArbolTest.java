package ni.edu.uam.biocampus.controller;

import ni.edu.uam.biocampus.config.ApiException;
import ni.edu.uam.biocampus.dto.UbicacionArbolRequest;
import ni.edu.uam.biocampus.model.Arbol;
import ni.edu.uam.biocampus.model.Especie;
import ni.edu.uam.biocampus.model.EstadoArbol;
import ni.edu.uam.biocampus.repository.ArbolRepository;
import ni.edu.uam.biocampus.repository.EspecieRepository;
import ni.edu.uam.biocampus.service.ArchivoService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class UbicacionArbolTest {
    private ArbolRepository repositorio;
    private ArbolAdminController controller;
    private Arbol arbol;
    private static BigDecimal d(String s) { return s == null ? null : new BigDecimal(s); }
    @BeforeEach
    void preparar() {
        repositorio = mock(ArbolRepository.class);
        controller = new ArbolAdminController(repositorio, mock(EspecieRepository.class), mock(ArchivoService.class));
        Especie especie = new Especie();
        especie.setId(3L); especie.setNombreComun("Ejemplar de prueba"); especie.setNombreCientifico("Especie de prueba");
        arbol = new Arbol();
        arbol.setId(1L); arbol.setNumeroInventario(17); arbol.setEspecie(especie);
        arbol.setLatitud(d("12.108100")); arbol.setLongitud(d("-86.257200"));
        arbol.setEstado(EstadoArbol.MADURO); arbol.setAlturaM(d("12.4")); arbol.setDapCm(d("38.2"));
        arbol.setDueno("Responsable de prueba"); arbol.setFechaAdquisicion(LocalDate.of(2026, 11, 1));
        arbol.setNotas("Conservar ficha y número"); arbol.setFotoUrl("/uploads/arboles/prueba.jpg");
        when(repositorio.paraEditarUbicacion(1L)).thenReturn(Optional.of(arbol));
        when(repositorio.saveAndFlush(any())).thenAnswer(a -> a.getArgument(0));
    }
    @Test void moverSoloCambiaCoordenadasYFechaDeActualizacion() {
        var especie = arbol.getEspecie();
        var r = controller.ubicar(1L, new UbicacionArbolRequest(d("12.1081014"),d("-86.2572026"),d("12.108100"),d("-86.257200")));
        assertEquals(d("12.108101"),r.latitud()); assertEquals(d("-86.257203"),r.longitud());
        assertSame(especie,arbol.getEspecie()); assertEquals(17,arbol.getNumeroInventario());
        assertEquals(EstadoArbol.MADURO,arbol.getEstado()); assertEquals(d("12.4"),arbol.getAlturaM());
        assertEquals(d("38.2"),arbol.getDapCm()); assertEquals("Responsable de prueba",arbol.getDueno());
        assertEquals(LocalDate.of(2026,11,1),arbol.getFechaAdquisicion());
        assertEquals("Conservar ficha y número",arbol.getNotas()); assertEquals("/uploads/arboles/prueba.jpg",arbol.getFotoUrl());
        assertNotNull(arbol.getActualizadoEn());
        verify(repositorio).saveAndFlush(arbol);
    }
    @Test void quitarDelMapaConservaElRegistro() {
        controller.ubicar(1L,new UbicacionArbolRequest(null,null,d("12.108100"),d("-86.257200")));
        assertNull(arbol.getLatitud()); assertNull(arbol.getLongitud());
        assertEquals(EstadoArbol.MADURO,arbol.getEstado()); assertEquals(17,arbol.getNumeroInventario());
        verify(repositorio,never()).delete(any()); verify(repositorio,never()).deleteById(any());
    }
    @Test void unCambioAjenoProduceConflictoSinGuardar() {
        var e=assertThrows(ApiException.class,()->controller.ubicar(1L,new UbicacionArbolRequest(d("12.108102"),d("-86.257202"),d("12.108099"),d("-86.257200"))));
        assertEquals(HttpStatus.CONFLICT,e.getEstado()); assertEquals(d("12.108100"),arbol.getLatitud());
        verify(repositorio,never()).saveAndFlush(any());
    }
    @Test void rechazaCoordenadasIncompletas() {
        var e=assertThrows(ApiException.class,()->controller.ubicar(1L,new UbicacionArbolRequest(d("12.108102"),null,null,null)));
        assertEquals(HttpStatus.BAD_REQUEST,e.getEstado()); verifyNoInteractions(repositorio);
    }
    @Test void unaEscalaDecimalDistintaNoEsUnConflicto() {
        assertDoesNotThrow(()->controller.ubicar(1L,new UbicacionArbolRequest(d("12.108102"),d("-86.257202"),d("12.1081"),d("-86.2572"))));
    }
    @Test void colocaUnRegistroSinUbicacionSinCambiarSuEstadoBiologico() {
        arbol.setLatitud(null);arbol.setLongitud(null);arbol.setEstado(EstadoArbol.SIN_UBICAR);
        controller.ubicar(1L,new UbicacionArbolRequest(d("12.108102"),d("-86.257202"),null,null));
        assertEquals(d("12.108102"),arbol.getLatitud()); assertEquals(EstadoArbol.SIN_UBICAR,arbol.getEstado());
        assertEquals(17,arbol.getNumeroInventario());verify(repositorio).saveAndFlush(arbol);
    }
}
