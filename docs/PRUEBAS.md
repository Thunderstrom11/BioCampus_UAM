# Verificación actual · 1 de diciembre de 2026

Ver [ampliación desde video y estudio](AMPLIACION_VIDEO_ESTUDIO_2026_12_01.md): 34 emplazamientos adicionales (22 registros originales y 12 altas visuales), 544 registros totales, 55 ubicados y 489 originales pendientes. Las identidades y coordenadas siguen siendo provisionales. Los 532 registros anteriores conservaron todos los campos no espaciales; las 21 posiciones previas no cambiaron.

Blender MCP: 55 objetos coinciden con API y alturas, apoyo técnico de 5 mm; 34 nuevos en césped y fuera de edificios, 35 mallas arquitectónicas sin cambios. Siete capturas de conjunto y sectores revisadas. El Guanacaste heredado #21 tiene una copa ilustrativa que roza un edificio, pendiente de cotejo antes de alterar sus datos.

Navegador real a 499 × 461 px: se abrieron las 34 fichas nuevas y sus advertencias; las doce palmeras indican alta visual fuera del censo, especie pendiente y altura estimada. Dos fichas y conjunto revisados visualmente. Consola de esta comprobación sin errores ni advertencias. TypeScript/build de producción correctos; advertencia conocida de tamaño del módulo diferido. No se repitieron aquí todas las pruebas del editor, backend, alternativas sin WebGL o móviles de las fases históricas.

El dump ACTUAL es data/biocampus_video_estudio_2026-12-01.dump, exportado desde la base aislada 5433 e indexado con pg_restore --list. No se probó una restauración nueva ni se restauró sobre la base en uso. Copia de Blender actual comprobada por SHA-256. El RAR se verifica después con la prueba nativa de integridad y comparación de archivos críticos extraídos.

Lo que sigue documenta la entrega anterior y **no describe el estado actual de coordenadas, vegetación ni geometría**.

# Pruebas históricas de la entrega inicial

Se trabajó en Windows con Blender 5.3.0, su complemento MCP operativo (protocolo 16), JDK 21, Maven Wrapper, PostgreSQL 18 y Node 26. Las pruebas usaron una restauración local aislada. No se probaron cambios sobre el sitio público ni sobre la base del responsable.

| Verificación | Resultado observado |
|---|---|
| Compilación | `frontend: npm ci` y `npm run build` completados, incluido TypeScript estricto. `backend: .\mvnw.cmd -DskipTests package` completado. Maven no ejecutó pruebas unitarias en ese comando; los flujos de abajo se ejercitaron contra la aplicación en ejecución. Vite advierte del tamaño del módulo diferido del visor. |
| Restauración | El volcado de entrega se restauró en otra base vacía con `pg_restore --exit-on-error`. El servidor arrancó con Flyway, versiones 1–7 correctas, y salud y base de datos en estado `ok`. |
| Comparación de datos | Contraste fila por fila con una segunda restauración del volcado original: iguales los árboles salvo coordenadas y fecha de actualización, las especies salvo descripción, las cuentas, solicitudes, objetos, configuración e historial V1–V6. |
| Colocación | 532 árboles totales, 34 ubicados, 33 tipos; las 34 coordenadas de la API coinciden con el CSV y quedan dentro del perímetro y fuera de las huellas comprobadas. En una copia aparte se colocó un árbol antes sin ubicar, se movió y se comprobó el cambio automático a SEMBRADO. Una coordenada incompleta o fuera de límites se rechaza. |
| Ficha de Aguacate | Se abrió desde el mapa: *Persea americana*, fotografía cargada, crédito enlazado, Wikipedia y GBIF. También se abrió por número desde el recorrido 3D. |
| Adopción | Envío de una solicitud desde el formulario real, confirmación con número, visualización en la bandeja del botánico y aprobación. Los datos de demostración de las capturas son ficticios. |
| Acceso y cuenta | Inicio de sesión de los dos roles. Se verificó 403 al cruzar permisos. Cambio de contraseña del botánico por la interfaz: sesión anterior rechazada con 401, contraseña anterior rechazada y acceso correcto con la nueva. El gestor también tiene el diálogo. |
| Gestor | Búsqueda del árbol, cambio de dueño y actualización de la meta por la interfaz. Solo se modificó la base separada para pruebas. |
| Objetos 3D | Con un ADMIN temporal: subida de un GLB real por formulario, URL disponible, presencia en el listado público, edición para ocultarlo y retirada. Botánico y gestor recibieron 403 en la gestión de objetos independientes. El usuario ADMIN temporal no forma parte del volcado entregado. |
| Escritorio | Edge, 1440 × 900. Se comprobaron el mapa, vistas de conjunto/Copérnico/deportes/arboretum, movimiento de cámara, acercamiento, selección, ficha y dos aperturas del modo 3D seguidas de regreso al mapa. No se produjeron excepciones JavaScript sin gestionar ni errores de carga en ese recorrido. |
| Teléfono y alternativa | En una ventana móvil emulada de 390 × 844: formulario, controles táctiles, guía de paradas, 3D y regreso sin desbordamiento horizontal. Al deshabilitar WebGL en otro contexto del navegador, el plano mantuvo 34 árboles consultables. No es una medición de rendimiento en un teléfono físico. |
| Peso | `campus.glb`: 2 574 424 bytes, siete mallas, 119 994 triángulos estáticos. `portes.glb`: 149 456 bytes, nueve mallas de referencia, 3 188 triángulos en la biblioteca. Se verificó la lectura de ambos GLB tras su compresión y su carga real en el navegador. Antes de abrir el modo 3D, el mapa no solicitó ninguno de los dos archivos. |

## Evidencia visual

[Vistas renderizadas](vistas/): maqueta general, vista cenital orientada al norte, Copérnico, Jaguar Stadium, Jaguar Center y acceso. Se revisaron vistas sucesivas y se corrigieron una edificación ajena al perímetro, los cruces de caminos, el dosel del sector sur, la forma del observatorio, las galerías, las gradas, la señalización y el encuadre. La [lámina comparativa](COMPARACION_VISUAL.jpg) muestra tres comprobaciones junto a las fotografías de referencia.

[Capturas reales del navegador](capturas/): 01 mapa, 02 conjunto 3D, 03 Copérnico, 04 ficha de Aguacate, 05 formulario, 06 aprobación, 07 gestor, 08 cambio de contraseña, 09 deportes, 10 arboretum, 11 formulario móvil, 12 maqueta móvil y 13 alternativa sin WebGL.

El 29 de noviembre se comprobó el aviso de precisión en el pie del recorrido: ocupa una línea en escritorio (1440 × 900) y se ajusta a dos o tres líneas en las vistas móviles emuladas (390 × 844 y 320 × 568). La guía abierta no lo cubre. El aviso también aparece en el plano alternativo sin WebGL y desaparece al volver al mapa principal. Se actualizaron las capturas 02, 03, 09, 10, 12 y 13.

No se han medido dimensiones con instrumental ni se certifica una tasa de fotogramas para todos los dispositivos. Los modelos personalizados, el número de objetos añadidos y el equipo del visitante afectan el rendimiento.
