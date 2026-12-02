# Revisión integral del modo 3D · 1 de diciembre de 2026

> Informe histórico de una fase anterior. El estado ACTUAL es 544 registros (532 originales + 12 altas visuales), 55 ubicados y 489 originales pendientes: [ampliación actual](AMPLIACION_VIDEO_ESTUDIO_2026_12_01.md).

> Fase anterior a las 16 colocaciones desde el video. Sus recuentos de cinco ubicados y 527 pendientes son históricos; consulta el [fase posterior histórica de 21 y 511](ARBOLES_DESDE_VIDEO_2026_12_01.md).

Se revisó el modelo nativo en Blender mediante su MCP y la exportación real en el navegador, con vistas generales, fachadas opuestas, acercamientos por sector y los nueve portes de la biblioteca. Se repararon cinco defectos confirmados. Esta revisión no añadió ubicaciones ni modificó registros del inventario.

## Errores reparados

| Defecto observado | Reparación y comprobación | Evidencia |
|---|---|---|
| Los cinco árboles flotaban aproximadamente 13–18 cm sobre la superficie. | Apoyo sobre la superficie real con una separación técnica de 5 mm; se conservaron XY y las alturas de 4, 6, 24, 10 y 7 m. La colocación nueva usa el mismo apoyo. | [Antes](revision-integral-3d/02-antes-arbol-apoyo.png) · [Después](revision-integral-3d/12-despues-arbol-apoyo.png) · [Auditoría](revision-integral-3d/auditoria-apoyo-reconstruccion.json) |
| El muro curvo del acceso tenía dorso y extremos abiertos y una separación inferior visible. | Se cerró su volumen, conservando ancho, curvatura y coronamiento; borde inferior de 30 a 2 cm. Sus 52 caras pasaron a 106; las otras 2275 caras del mobiliario se conservaron. Es una reparación de la malla existente, no una nueva medida atribuida al video. | [Dorso antes](revision-integral-3d/05-acceso-reverso.png) · [Dorso después](revision-integral-3d/14-despues-acceso-reverso.png) · [Frente después](revision-integral-3d/13-despues-acceso-frente.png) |
| Cambiar altura o porte de un mismo registro no reconstruía su geometría. | El visor compara la firma de los datos y actualiza solo el ejemplar afectado. Prueba real de 4 a 8 m y cambio de Tiguilote a Pino; los datos recibidos durante un movimiento se aplican al terminarlo. | [Pruebas antes](revision-integral-3d/pruebas-web-antes.json) · [Pruebas después](revision-integral-3d/pruebas-web-despues.json) |
| Al pasar de movimiento libre G a las flechas del gizmo, la cámara podía quedar desconectada y el cursor en cruz. | Se restablecen cámara y cursor al cambiar de modo; los bloqueos usan los ejes X/Z anunciados. Se comprobaron pasos de 0,5 m, ajuste de 0,1 m y cancelación. | [Editor real](revision-integral-3d/27-web-editor-gizmo.png) · [Pruebas](revision-integral-3d/pruebas-web-despues.json) |
| El tronco del prototipo Pino sobresalía por la punta de la copa. | Se acortó y afinó solo el tramo superior del tronco, conservando copa y altura total. Se verificó el modelo nativo y su GLB cargado por el visor real. | [Antes](revision-integral-3d/32-porte-Pino.png) · [Después](revision-integral-3d/39-porte-Pino-corregido.png) · [Web](revision-integral-3d/44-web-pino-corregido.png) |

## Recorrido visual por sectores

| Sector | Capturas verificadas |
|---|---|
| Conjunto y perímetro | [Blender final](revision-integral-3d/43-campus-final-blender.png) · [Web general](revision-integral-3d/15-web-campus-general.png) |
| Copérnico, torre, galerías y cubiertas solares | [Frente web](revision-integral-3d/17-web-copernico.png) · [Fachada opuesta Blender](revision-integral-3d/41-copernico-reverso.png) |
| M, patio y pabellones del centro/este | [M y patio](revision-integral-3d/08-M-y-patio.png) · [Este](revision-integral-3d/06-pabellones-este.png) · [Centro/norte](revision-integral-3d/07-pabellones-centro-norte.png) · [M web](revision-integral-3d/18-web-edificio-M.png) |
| Noroeste, Jaguar Center, I, pabellón en L y pabellones del perímetro | [Complejo](revision-integral-3d/40-complejo-noroeste.png) · [Detalle del perímetro](revision-integral-3d/42-pabellones-perimetro-noroeste.png) |
| Estacionamiento y marquesinas solares | [Acercamiento Blender](revision-integral-3d/03-aparcamiento-solar.png) |
| Béisbol, fútbol, gradas y cerramiento | [Béisbol](revision-integral-3d/10-beisbol-y-cerramiento.png) · [Fútbol](revision-integral-3d/11-futbol-y-mobiliario.png) · [Deportes web](revision-integral-3d/19-web-deportes.png) |
| Acceso y mobiliario | [Frente corregido](revision-integral-3d/13-despues-acceso-frente.png) · [Reverso corregido](revision-integral-3d/14-despues-acceso-reverso.png) · [Web](revision-integral-3d/20-web-acceso.png) |
| Terreno, caminos, sur y arboretum | [Terreno y senderos](revision-integral-3d/09-senderos-y-terreno-sur.png) · [Arboretum web](revision-integral-3d/16-web-arboretum.png) |

Se inspeccionaron por separado Frondosa, Aparasolada, Pino, Frutal, Columnar, FlorRosada, FlorDorada, Pionera y Palmera. Palmera es un prototipo oculto de la biblioteca, no una palmera plantada sin inventario. Las capturas 30–39 documentan esta revisión.

## Integridad y pruebas

- Las 35 mallas arquitectónicas coinciden, por hash de vértices e índices, con el inicio de esta revisión. Se mantienen M paralelo 730964041 de tres niveles, 0724 de dos, I de uno y pabellón deportivo en L de uno. No se alteraron plantas ni fachadas en esta ronda.
- Entre las 56 mallas no se detectaron vértices no finitos ni polígonos de área cero. Las únicas geometrías modificadas fueron Mobiliario y Pino; los cinco ejemplares cambiaron su apoyo vertical.
- Se compararon los 532 registros completos con la verificación anterior: cero diferencias en cualquier campo. Permanecen cinco ubicados (1, 2, 21, 298 y 363) y 527 por colocar, con 33 categorías. No hubo escrituras de árboles durante estas pruebas.
- Se comprobó clic directo y contorno del árbol 1, y se abrieron las fichas de los cinco ejemplares desde la guía. Se verificaron escritorio (capturas de 1280 × 780), móvil emulado de 390 px de ancho (capturas de 390 × 780) y vista compacta de 499 × 461. La ficha móvil no desbordó horizontalmente. Los tamaños solicitados de 1280 × 800 y 390 × 844 quedaron limitados por la altura de captura del navegador integrado; no se presentan como imágenes de esa altura.
- En el editor real se movió un ejemplar como vista previa y se canceló. También se tomó el registro 3 de la caja, se colocó temporalmente sobre terreno y se canceló con Escape. No se pulsó Guardar en estos ensayos.
- TypeScript y compilación de producción correctos. Vite conserva una advertencia de módulo grande del visor (aproximadamente 1,79 MB minificado); no es un error de compilación. No se midió rendimiento en un teléfono físico.
- La recarga final registró cero mensajes de error o advertencia en consola. Esto describe esa recarga; no equivale a una garantía de ausencia de fallos en todos los equipos.
- La página temporal de pruebas se retiró del producto y se conserva solo en la carpeta de trabajo. Los GLB de dist coinciden con los de public. El volcado previo de la base se conservó sin cambios.

| Modelo web | Mallas | Bytes |
|---|---:|---:|
| campus.glb | 6 | 399,428 |
| portes.glb | 9 | 149,560 |

Ambos archivos mantienen compresión meshopt; el campus no contiene arbolado decorativo incrustado.

## Límites y trabajo pendiente

Las cinco posiciones conservadas son heredadas y necesitan confirmación individual en campo. Las copas son ilustrativas y todavía pueden rozar o superponerse visualmente con edificios, especialmente las de los registros 21, 298 y 363. No se redujeron alturas inventariadas ni se desplazaron ejemplares para disimular esos contactos: se necesitan coordenadas y dimensiones reales.

El video ayuda a reconocer zonas, ejemplares visibles y relaciones con edificios, pero no permite enlazar de forma fiable los 532 números del inventario. El plano del PDF (página 23) tampoco los numera individualmente. Cuando llegue el mapa identificado, se podrán colocar los registros correspondientes. No se distribuyeron aleatoriamente los 527 pendientes.

Esta revisión no atribuye reparaciones a minutos de video inexistentes. Se conservaron las referencias anteriores del sendero 02:20.524300 y del mobiliario del M 03:43.791856; los arreglos actuales del muro y el Pino responden a defectos visibles de las mallas, no a nuevas mediciones del campus.

Se detectaron caras internas compartidas entre componentes adyacentes en algunos objetos. No se confundieron con superficies exteriores duplicadas ni se eliminó geometría sin un defecto visible confirmado. Las alturas y detalles arquitectónicos siguen siendo aproximados donde no hay plano de obra.

## Archivos y evidencia

- [Modelo editable final](../modelado/BioCampus_UAM.blend). SHA-256: `59dec1f7129bcbc25c203c903e71e2efcfd07c948f60615b8a50316bc421bbf1`.
- [Auditoría final de inventario, archivos y compilación](revision-integral-3d/auditoria-final.json).
- [Auditoría nativa de Blender](revision-integral-3d/auditoria-blender-final.json).
- [Registro de reparaciones del mobiliario y apoyos](revision-integral-3d/reparaciones-blender.json) y [Pino](revision-integral-3d/reparacion-pino.json).
- [Salida de la compilación](revision-integral-3d/build-frontend.log) y [formatos y dimensiones reales de las capturas](revision-integral-3d/formatos-capturas.json). Las capturas web originalmente JPEG se conservaron en la carpeta de trabajo y se recodificaron a PNG sin alterar el contenido visual.

Fuentes modificadas: `modelado/apoyos.py` (nuevo), `construir_campus.py`, `acabado.py`, `hitos.py`, `arbolado.py` y `frontend/src/map/visorInventario.ts`. La documentación actual se actualizó sin reescribir los resultados históricos.

## Índice de las 44 capturas

- [01-antes-pabellon-apoyo](revision-integral-3d/01-antes-pabellon-apoyo.png)
- [02-antes-arbol-apoyo](revision-integral-3d/02-antes-arbol-apoyo.png)
- [03-aparcamiento-solar](revision-integral-3d/03-aparcamiento-solar.png)
- [04-acceso-frente](revision-integral-3d/04-acceso-frente.png)
- [05-acceso-reverso](revision-integral-3d/05-acceso-reverso.png)
- [06-pabellones-este](revision-integral-3d/06-pabellones-este.png)
- [07-pabellones-centro-norte](revision-integral-3d/07-pabellones-centro-norte.png)
- [08-M-y-patio](revision-integral-3d/08-M-y-patio.png)
- [09-senderos-y-terreno-sur](revision-integral-3d/09-senderos-y-terreno-sur.png)
- [10-beisbol-y-cerramiento](revision-integral-3d/10-beisbol-y-cerramiento.png)
- [11-futbol-y-mobiliario](revision-integral-3d/11-futbol-y-mobiliario.png)
- [12-despues-arbol-apoyo](revision-integral-3d/12-despues-arbol-apoyo.png)
- [13-despues-acceso-frente](revision-integral-3d/13-despues-acceso-frente.png)
- [14-despues-acceso-reverso](revision-integral-3d/14-despues-acceso-reverso.png)
- [15-web-campus-general](revision-integral-3d/15-web-campus-general.png)
- [16-web-arboretum](revision-integral-3d/16-web-arboretum.png)
- [17-web-copernico](revision-integral-3d/17-web-copernico.png)
- [18-web-edificio-M](revision-integral-3d/18-web-edificio-M.png)
- [19-web-deportes](revision-integral-3d/19-web-deportes.png)
- [20-web-acceso](revision-integral-3d/20-web-acceso.png)
- [21-web-click-arbol-1](revision-integral-3d/21-web-click-arbol-1.png)
- [22-web-arbol-2](revision-integral-3d/22-web-arbol-2.png)
- [23-web-arbol-21](revision-integral-3d/23-web-arbol-21.png)
- [24-web-arbol-298](revision-integral-3d/24-web-arbol-298.png)
- [25-web-arbol-363](revision-integral-3d/25-web-arbol-363.png)
- [26-web-movil-390](revision-integral-3d/26-web-movil-390.png)
- [27-web-editor-gizmo](revision-integral-3d/27-web-editor-gizmo.png)
- [28-web-colocacion-preview](revision-integral-3d/28-web-colocacion-preview.png)
- [29-web-final](revision-integral-3d/29-web-final.png)
- [30-porte-Frondosa](revision-integral-3d/30-porte-Frondosa.png)
- [31-porte-Aparasolada](revision-integral-3d/31-porte-Aparasolada.png)
- [32-porte-Pino](revision-integral-3d/32-porte-Pino.png)
- [33-porte-Frutal](revision-integral-3d/33-porte-Frutal.png)
- [34-porte-Columnar](revision-integral-3d/34-porte-Columnar.png)
- [35-porte-FlorRosada](revision-integral-3d/35-porte-FlorRosada.png)
- [36-porte-FlorDorada](revision-integral-3d/36-porte-FlorDorada.png)
- [37-porte-Pionera](revision-integral-3d/37-porte-Pionera.png)
- [38-porte-Palmera](revision-integral-3d/38-porte-Palmera.png)
- [39-porte-Pino-corregido](revision-integral-3d/39-porte-Pino-corregido.png)
- [40-complejo-noroeste](revision-integral-3d/40-complejo-noroeste.png)
- [41-copernico-reverso](revision-integral-3d/41-copernico-reverso.png)
- [42-pabellones-perimetro-noroeste](revision-integral-3d/42-pabellones-perimetro-noroeste.png)
- [43-campus-final-blender](revision-integral-3d/43-campus-final-blender.png)
- [44-web-pino-corregido](revision-integral-3d/44-web-pino-corregido.png)
