# BioCampus UAM · Revisión visual final

**Fecha: 1 de diciembre de 2026 · Proyecto local de Managua.**

Este informe reúne la revisión funcional del modo 3D y las correcciones posteriores a la indicación «hay varias cosas que se ven mal. verifica visualmente». La geometría se editó en Blender 5.3 abierto mediante Blender MCP y se exportó al sitio. Las imágenes enlazadas son capturas reales del modelo y de la aplicación.

## Estado entregado

| Comprobación | Resultado |
|---|---:|
| Registros del inventario conservados | **532** |
| Árboles ubicados en la base, el sitio y Blender | **5** |
| Registros en «Por colocar» | **527** |
| Árboles decorativos añadidos al inventario | **0** |
| Ubicaciones nuevas asignadas sin identificación | **0** |
| Registros con cambios en campos no espaciales | **0** |

Los cinco números ubicados son **1, 2, 21, 298 y 363**. Sus ID, coordenadas y alturas coinciden entre la API, el caché de reconstrucción y Blender. Son posiciones heredadas, todavía pendientes de cotejo individual en campo: la ausencia de colisión en la maqueta no demuestra que cada registro corresponda a ese árbol real.

De las 34 coordenadas iniciales se retiraron 29: 26 fuera del recinto, las de los números 3 y 310 dentro del pabellón 527270731, y la del **69**, que atravesaba una galería del pabellón 0724. Este último caso se detectó en la revisión visual. Los 498 registros que ya no tenían coordenadas, más esos 29, componen los 527 pendientes. Se conservaron fichas, especies, alturas, diámetros, estados biológicos y demás campos; solo cambiaron coordenadas y las fechas de actualización correspondientes. Las posiciones anteriores quedan registradas en el [CSV de las 29 retiradas](revision-visual/coordenadas-retiradas.csv).

Se retiraron 326 árboles de contexto y cinco palmeras decorativas sin número. Los setos bajos siguen siendo jardinería. Los nueve prototipos de copa permanecen ocultos en Blender y se utilizan únicamente cuando un registro los necesita. El GLB estático del campus no contiene árboles incrustados.

## Arquitectura: qué cambió y con qué referencia

| Zona | Cambio aplicado | Fuente y tiempo del video | Alcance |
|---|---|---|---|
| **Ala M paralela correcta**, ID cartográfico 730964041 | Tres niveles, galerías hacia el patio, columnas, barandales, aleros y rótulo del M. | Corrección expresa del usuario; niveles y rótulo entre 03:36 y 03:46. Referencia principal **03:43.791856, fotograma 6697**. | La primera intervención se hizo en el ala equivocada; esta versión recoge la corrección del usuario. Alturas métricas y módulos aproximados. |
| Ala paralela **0724**, ID 527270724 | Restituida a **dos niveles** desde su copia previa. | Captura y corrección del usuario. No se atribuye un minuto de video a esta restitución. | Se conserva como objeto independiente del M. |
| Zona celeste: **I**, ID 527270732, y pabellón deportivo en **L**, ID 1333922793 | **Un nivel** en ambos. | Marca celeste e instrucción del usuario. | El video no documenta completos estos volúmenes; las medidas siguen siendo aproximadas. |
| Patio entre las alas del M | Sendero de adoquín hexagonal, de unos 2,1 m de ancho. | **02:20.524300, fotograma 4199**. | Material y relación con el patio visibles; ancho y trazado interpretados, sin medición de campo. |
| Extremo del patio del M | Mesa circular con tres sectores de banco curvo. | **03:43.791856, fotograma 6697**. | Forma y emplazamiento aproximados a partir de la perspectiva. |
| Huella y entrantes del M | Aulas y galerías recortadas a la huella original; retirada una losa coplanar duplicada. | Huella original del proyecto y diagnóstico visual posterior. | Evita que el volumen nuevo cierre entrantes o aparezca bajo el tronco del 21. No cambió la ubicación ni la altura de ese árbol. |
| Fachada exterior larga del M | Repuestas tres filas de ventanas y sus divisiones. | Geometría previa respaldada del modelo. | Esta fachada no se presenta como una reconstrucción confirmada por una toma exterior inexistente del video. |

No se añadieron otras alturas o estructuras sin una referencia indicada. Se mantienen las huellas del resto del campus, las instalaciones deportivas y los estacionamientos solares de la entrega anterior.

![Vista final del M y su pabellón paralelo](revision-visual/10-final-edificio-M.jpg)

Referencias originales: [sendero, f4199](revision-visual/t_00140_f0004199.jpg), [entrada y galerías, f6475](revision-visual/t_00216_f0006475.jpg), [M y mobiliario, f6697](revision-visual/t_00224_f0006697.jpg).

## Selección, fichas, cámara y colocación

- Cada árbol visible corresponde a un ID de inventario. Se puede seleccionar mediante clic en la copa o por su número.
- La selección muestra un contorno amarillo tenue. La ficha acompaña la posición proyectada del árbol al mover la cámara y busca quedar al costado de la copa, con límites para no salir del lienzo.
- Se redujeron el título, la fotografía y la anchura de la ficha: 246 px en escritorio y 216 px en la vista compacta comprobada. Los datos ampliados siguen disponibles.
- Al activar un movimiento, la ficha se oculta para dejar libres las flechas X/Z y el plano de arrastre; vuelve al guardar o cancelar.
- Se mejoró el enfoque para considerar base, tronco y copa, evitando vistas donde solo se veía la copa sobre un edificio.
- Se corrigieron franjas y manchas de sombra en cubiertas mediante ajustes de iluminación, exposición y sesgo de sombras, manteniendo las sombras activas.
- El editor permite tomar un registro existente de la caja, elegir terreno y guardar, cancelar, deshacer o devolverlo a la caja. No duplica registros. G activa movimiento libre; X/Z limita eje; las flechas desplazan 0,5 m y Shift más flecha 0,1 m, con el lienzo enfocado.
- Se añadió una separación mínima de 1,15 m respecto a las huellas de edificios para evitar nuevos troncos bajo galerías. Se comprobó con la función real de límites: las cinco posiciones conservadas se aceptan y la anterior del 69 se rechaza.
- Al salir del 3D se refrescan el mapa 2D y sus estadísticas. Se corrigió también la carga rápida del inventario al entrar al recorrido.

![Ficha lateral y base del guanacaste visibles](revision-visual/11-final-guanacaste.jpg)

![Movimiento con los controles libres de la ficha](revision-visual/15-final-mover-sin-obstrucciones.jpg)

La ficha conserva los valores de la base. Por ejemplo, el número 21 tiene 24 m de altura en el registro; no se redujo para que cupiera en una imagen. Las copas representan portes ilustrativos, no reconstrucciones botánicas individuales. Una rama puede tocar una fachada aunque el eje del tronco esté libre.

## Qué permite ubicar el video y qué requiere el nuevo mapa

**Sí permite reconocer posiciones relativas en algunos tramos**, tomando como anclas aceras, fachadas, galerías, arriates y mobiliario. Esto permite preparar y contrastar una ubicación dentro de una zona. Para elegir con certeza un número de la caja hace falta relacionar ese ejemplar visible con su registro.

| Tramo observado | Referencias útiles | Qué puede hacerse con esa evidencia |
|---|---|---|
| Inicio del recorrido, aproximadamente **00:04.89–00:29.99**; f147–f900 en la hoja 01 | Acera, fachada, franja plantada, palmas y árbol de copa grande junto al área de estancia. | Reconocer alineaciones y posiciones relativas. El encaje exacto en planta y los números deben contrastarse con el nuevo mapa. |
| Sendero del patio, **02:20.524300**, f4199 | Adoquín y relación entre alas paralelas. | Alinear el recorrido con el patio. Este fotograma por sí solo no basta para identificar ni contar árboles. |
| Frente y lateral del **M**, aproximadamente **03:20.30–03:55.88**; f5992–f7060 en la hoja 06 | Rótulo, galerías, mesa circular, arriates y tronco grande junto a la fachada. | Reconocer posiciones relativas de los troncos visibles y comprobarlas desde tomas sucesivas. Falta la asociación individual con el inventario. |

Se incluyen las [hojas de contacto 01](revision-visual/contacto_01.jpg) y [06](revision-visual/contacto_06.jpg), además del [listado de zonas observables](revision-visual/zonas-observables-video.csv). Este listado no es un inventario adicional ni añade árboles al mapa.

El video de Descargas dura **8:45.75**, tiene resolución 1080 × 1920 y 15.686 fotogramas. El análisis previo decodificó todos los fotogramas y midió detalle/movimiento; retuvo una imagen representativa por segundo y revisó el recorrido en 14 hojas de contacto con muestras cada dos segundos y ampliaciones. Eso no equivale a identificar botánicamente todos los individuos de cada fotograma. Las repeticiones, las oclusiones y las etiquetas ilegibles impiden certificar el total de ejemplares únicos por especie y zona.

Los tiempos precisos de las referencias principales se obtuvieron de las marcas PTS. La marca 08:53 del croquis del usuario queda fuera del archivo recibido y no se usó como evidencia.

El PDF extraído del RAR contiene 28 páginas; la figura 1 de la página 23 es un mapa de agosto de 2024, INAFOR / Ing. Emilio Romero. El [mapa del estudio](revision-visual/mapa-estudio-inventario.png) distingue distribución por zonas, pero no numera cada símbolo ni lo enlaza con uno de los 532 registros. El video tampoco permite leer esa correspondencia. **No se han colocado registros nuevos eligiendo números o especies al azar.**

Con el nuevo mapa se puede continuar por zonas: relacionar símbolos o números con registros, contrastar los ejemplares visibles en el video, colocarlos desde la caja y comprobar duplicados, límites y colisiones. Si el mapa solo define áreas y el usuario autoriza una distribución aproximada para los restantes, esas posiciones deberán quedar identificadas como aproximadas. La fecha del mapa y del recorrido también debe considerarse antes de tratarlos como un censo actual.

## Verificación y límites

| Comprobación | Resultado observado |
|---|---|
| Datos | Comparados los 532 registros con el original y con la copia anterior a esta revisión visual. Cero cambios no espaciales; en esta segunda etapa solo se retiró la coordenada del 69. |
| Blender | Cinco objetos de inventario con ID únicos y alturas coincidentes. Los cinco ejes verticales de tronco no intersectan ninguna de las 35 mallas de arquitectura comprobadas. No se certifica la ausencia de contacto de toda la copa ni la ubicación real de campo. |
| Pisos | M: 3; 0724: 2; I: 1; pabellón deportivo en L: 1. |
| Interfaz | Comprobados escritorio 1280 × 800 y vista compacta 499 × 461. Fichas de 1, 2, 21, 298 y 363; cámara, controles de movimiento, caja y retorno al mapa. |
| Persistencia | En la fase funcional se probó colocar, guardar y deshacer el 4; volvió a la caja. En la revisión visual se arrastró el 1 y se canceló; la API confirmó su posición original. |
| Endpoint espacial | Seis pruebas unitarias correctas. Solicitudes reales sin autenticación: 401; coordenadas inválidas: 400; conflicto con coordenada previa: 409. La operación mantiene estado biológico y ficha. |
| Compilación | TypeScript y build de producción correctos después de los cambios de código. Permanece el aviso de tamaño del módulo Babylon de Vite. |
| Recursos web | Campus GLB: 398.268 bytes, seis mallas funcionales sin árboles incrustados. Portes: 149.456 bytes, nueve prototipos. Archivos comprimidos leídos y cargados por la aplicación. |
| Servicios | API y PostgreSQL respondieron ok. Tras reiniciar servicios, se recargó el sitio, se abrió 3D y se seleccionó el 21: cinco árboles, ficha de 216 px, sin desbordamiento horizontal en 499 × 461. |
| Respaldo | Volcado actualizado de 34.180 bytes para instalaciones nuevas. Índice comprobado con pg_restore; no se restauró sobre ninguna base existente. |

En la recarga final del navegador integrado se registró un fallo de conexión del WebSocket de Vite y un segundo mensaje de su cliente al intentar comunicar el error. La maqueta, las fichas y los datos cargaron correctamente mediante la recarga manual. La reconexión de la recarga en caliente queda sin verificar; no se presenta la consola final como libre de errores.

![Sesión de Blender con la maqueta guardada](revision-visual/16-blender-verificado.png)

La [captura de la recarga final](revision-visual/17-final-sitio-reiniciado.png) documenta el estado compacto. También se conservan las vistas finales de [Madroño](revision-visual/13-final-madrono.jpg), [Ceiba](revision-visual/14-final-ceiba.jpg) y [Tiguilote en vista compacta](revision-visual/12-final-vista-compacta.jpg).

## Archivos actuales y siguiente paso

- Editable del proyecto: **modelado/BioCampus_UAM.blend**. La copia entregada en la carpeta de evidencias es **BioCampus_UAM-revision-visual.blend** y su huella SHA-256 figura en la auditoría final.
- Modelo web: **frontend/public/modelos/campus.glb**. Fuente de las correcciones de arquitectura: **modelado/revision_video_geometria.py**.
- Caché actual de reconstrucción: **modelado/inventario_ubicado.json**, con cinco registros.
- Respaldo actual para instalaciones nuevas: **data/biocampus_revision_2026-12-01.dump**. El volcado de la raíz y el CSV de distribución orientativa son históricos.
- Evidencias verificables: [auditoría final](revision-visual/auditoria-final.json), [auditoría de Blender](revision-visual/auditoria-blender.json), [límites](revision-visual/auditoria-limites.json) y [coordenadas retiradas](revision-visual/coordenadas-retiradas.csv).

Se actualizaron README, criterios del modelo y pruebas al estado 5/527. El informe anterior de 6/526 se conserva con una advertencia histórica. El siguiente paso de colocación depende del nuevo mapa o de correspondencias de campo que permitan asociar cada árbol con su registro; no queda terminado el levantamiento individual de los 532 árboles.
