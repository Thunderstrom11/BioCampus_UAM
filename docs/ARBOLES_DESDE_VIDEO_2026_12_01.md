# Colocación desde el video · 1 de diciembre de 2026

> Informe histórico de una fase anterior. El estado ACTUAL es 544 registros (532 originales + 12 altas visuales), 55 ubicados y 489 originales pendientes: [ampliación actual](AMPLIACION_VIDEO_ESTUDIO_2026_12_01.md).

Se añadieron **16 ubicaciones a registros existentes** y se guardaron tanto en la base local como en Blender. El inventario conserva **532 árboles: 21 ubicados y 511 por colocar**. Los cinco emplazamientos anteriores y sus fichas se conservaron. No se crearon ni eliminaron registros.

## Precisión de estas colocaciones

Los troncos y su relación con fachadas y pasos permiten proponer zonas y posiciones aproximadas. **El video no permite leer números de inventario ni confirmar científicamente las especies.** La selección de los 16 registros se hizo como asociación de trabajo por porte y talla disponibles: nueve Neem, cuatro Laurel y tres Por clasificar. Estos nombres y alturas proceden del inventario; no son identificaciones obtenidas del video. Las 16 asociaciones individuales quedan expresamente **provisionales** y deberán corregirse con el mapa numerado o el cotejo de campo. Las coordenadas guardadas con seis decimales no implican precisión topográfica.

La ficha 3D muestra «Posición estimada» y «Registro asociado provisionalmente. Especie sin confirmar en video». El aviso se limita a la proximidad de la posición estimada (0,8 m), para no atribuir al video un punto que después se haya movido. La procedencia de trabajo permanece en el manifiesto y en las propiedades del objeto Blender.

## Qué se colocó y con qué referencia

| Observación | Registro provisional | Datos conservados | Zona aproximada | Tiempo y fotograma fuente |
|---|---|---|---|---|
| E-01 | #201 | Neem · 10 m | Lateral exterior del edificio E | [00:04.892 · f147](arboles-desde-video/E-01-f0000147.jpg) |
| E-02 | #325 | Neem · 12 m | Lateral exterior del edificio E | [01:00.506 · f1816](arboles-desde-video/E-02-f0001816.jpg) |
| M-01 | #16 | Laurel · 8 m | Franja del patio entre M y 0724 | [05:04.770 · f9072](arboles-desde-video/M-01-f0009072.jpg) |
| M-02 | #17 | Laurel · 6 m | Franja del patio entre M y 0724 | [05:07.168 · f9144](arboles-desde-video/M-02-f0009144.jpg) |
| M-03 | #18 | Laurel · 7 m | Franja del patio entre M y 0724 | [05:09.503 · f9214](arboles-desde-video/M-03-f0009214.jpg) |
| M-04 | #475 | Laurel · 6 m | Franja del patio entre M y 0724 | [05:10.903 · f9256](arboles-desde-video/M-04-f0009256.jpg) |
| P-01 | #309 | Por clasificar · 8 m | Plaza y extremo occidental del M | [02:48.215 · f5030](arboles-desde-video/P-01-f0005030.jpg) |
| P-02 | #445 | Por clasificar · 5 m | Plaza y extremo occidental del M | [03:20.302 · f5992](arboles-desde-video/P-02-f0005992.jpg) |
| P-03 | #501 | Por clasificar · 12 m | Plaza y extremo occidental del M | [03:50.321 · f6893](arboles-desde-video/P-03-f0006893.jpg) |
| J-01 | #94 | Neem · 6 m | Jardín del paso occidental y zona de servicios | [06:02.033 · f10772](arboles-desde-video/J-01-f0010772.jpg) |
| J-02 | #95 | Neem · 6 m | Jardín del paso occidental y zona de servicios | [06:03.699 · f10822](arboles-desde-video/J-02-f0010822.jpg) |
| J-03 | #159 | Neem · 7 m | Jardín del paso occidental y zona de servicios | [06:07.036 · f10922](arboles-desde-video/J-03-f0010922.jpg) |
| J-04 | #245 | Neem · 8 m | Jardín del paso occidental y zona de servicios | [06:08.469 · f10965](arboles-desde-video/J-04-f0010965.jpg) |
| N-01 | #202 | Neem · 10 m | Franja de árboles junto al estacionamiento del recorrido | [07:32.440 · f13485](arboles-desde-video/N-01-f0013485.jpg) |
| N-02 | #248 | Neem · 8 m | Franja de árboles junto al estacionamiento del recorrido | [08:12.273 · f14681](arboles-desde-video/N-02-f0014681.jpg) |
| N-03 | #506 | Neem · 12 m | Franja de árboles junto al estacionamiento del recorrido | [08:16.866 · f14819](arboles-desde-video/N-03-f0014819.jpg) |

Cada enlace abre el fotograma de referencia copiado del recorrido. Los tiempos proceden del índice PTS del archivo `Video Ambiental.mp4` (duración 08:45.750), no de las etiquetas dibujadas sobre la imagen del recorrido. Las tomas de regreso se cotejaron para evitar repetir troncos. **Estos 16 ejemplares no constituyen un recuento exhaustivo de todos los árboles visibles en el video.**

![Esquema de posiciones finales](arboles-desde-video/plano-posiciones-estimadas.png)

## Trabajo en Blender y en el sitio

Se instanciaron 16 árboles desde los portes existentes y sus registros, conservando las alturas del inventario. Los 21 del archivo Blender coinciden con los IDs y coordenadas devueltos por la API. Se comprobó apoyo sobre la superficie con separación técnica de 5 mm; los 16 nuevos quedan en zonas verdes del modelo. En la vista previa se corrigieron tres apoyos: M-04 se desplazó 0,553 m al borde verde, N-01 4,978 m y N-02 3,048 m. Estos ajustes son de encaje en la maqueta, no mediciones deducidas del video.

Las 35 mallas arquitectónicas conservaron sus vértices e índices respecto a la revisión integral anterior. **Esta ronda no cambió edificios, pisos ni fachadas.** Continúan M paralelo de tres niveles, 0724 de dos, e I y el pabellón deportivo en L de uno. Los cinco emplazamientos heredados siguen pendientes de confirmación individual; algunas copas ilustrativas grandes contactan visualmente con edificios y no se redujeron arbitrariamente para ocultarlo.

Las ubicaciones se guardaron mediante la API de coordenadas, no mediante una nueva distribución aleatoria. Se verificaron los 532 registros antes/después: solo 16 pares de coordenadas y sus fechas de actualización cambiaron; se conservaron especies, alturas, estado biológico y demás campos de las fichas. Se actualizaron la caché de 21 posiciones y los manifiestos de procedencia. Los GLB del campus y de los nueve portes no necesitan reexportación: los árboles del navegador se instancian con los datos de la API.

## Evidencia y comprobaciones

- [Vista final del patio M en Blender](arboles-desde-video/04-final-patio-M.png), [franja occidental](arboles-desde-video/05-final-franja-oeste.png) y [conjunto](arboles-desde-video/06-final-conjunto.png). Las capturas 01–03 documentan una vista previa anterior a los tres ajustes; las 04–06 son finales.
- [Ficha compacta junto al árbol](arboles-desde-video/07-web-ficha-estimada.jpg) y [conjunto en el navegador](arboles-desde-video/08-web-conjunto.jpg), capturados en el visor real de 499 × 461 px. Se revisaron las fichas de los 16 registros; la selección conserva el contorno amarillo y muestra el aviso de procedencia. [Registro de comprobación de fichas](arboles-desde-video/pruebas-fichas-video.json).
- [Auditoría final de Blender](arboles-desde-video/verificacion-blender-final.json), [comparación de datos](arboles-desde-video/verificacion-datos.json), [ajustes de apoyo](arboles-desde-video/ajustes-previsualizacion.json) y [operaciones confirmadas](arboles-desde-video/operaciones-ubicacion.json).
- [Compilación TypeScript y producción](arboles-desde-video/build-frontend.log) correcta. Permanece la advertencia conocida de tamaño del módulo diferido del visor; no es un fallo de compilación. La [consola de la comprobación final](arboles-desde-video/consola-web.json) no registró errores ni advertencias.
- [Manifiesto final de 16 ubicaciones](arboles-desde-video/ubicaciones-video-provisionales.json), con coordenadas, tiempos, fotogramas y carácter provisional. Es la referencia para cotejar el mapa pendiente.

## Archivos actuales

- Editable: `modelado/BioCampus_UAM.blend` en el proyecto; [copia actual](../modelado/BioCampus_UAM.blend) de **768,565 bytes**. SHA-256: `d1983c91f54ef09c443ac663ec48c7f194a8c9ceae3add505cdcf75772a15822`. Se verificó igualdad byte a byte por hash con el archivo del proyecto.
- [Volcado actual de la base](../data/biocampus_video_provisional_2026-12-01.dump), también en `data/` del proyecto. SHA-256: `d8526d00e7a33e4cb7c10c36ff064a8a5b96e531f2f292a907332bc457f893b8`. Exportación completada y listado interno leído correctamente; **no se restauró sobre ninguna base** ni se repitió la prueba de restauración de rondas anteriores. El volcado `biocampus_revision_2026-12-01.dump` queda como histórico de cinco ubicaciones.

## Qué falta

Colocar los 511 registros restantes y confirmar o corregir estas asociaciones con el mapa que aportará el usuario. No se añadieron las palmeras visibles en el recorrido porque el inventario actual no contiene registros de palmeras; tampoco se convirtieron copas del fondo sin tronco distinguible en ejemplares adicionales. Los portes son ilustrativos. La especie, el número de inventario, la geometría exacta de copa y las coordenadas requieren cotejo individual. No se distribuyeron al azar los pendientes.
