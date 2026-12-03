# Ajustes de Monjes, palmeras y Administración · 2 de diciembre de 2026

Estado local guardado en la API, los manifiestos, los GLB del sitio y el archivo editable `modelado/BioCampus_UAM.blend`. No se publicó esta revisión en Vercel ni se configuraron servicios externos.

## Cambios realizados

- Fichas en el mapa y en 3D: referencia botánica de Monje, familia, origen, porte, hojas, flores, frutos y datos que deben verificarse. Las palmeras se describen como Arecaceae, con especie por identificar. Se ocultan fotografías, DAP y carbono de especies asociadas provisionalmente. Se conservan los datos originales del censo para cotejarlos.
- 13 Monjes: nuevo porte estrecho con ramas péndulas, diferente de Columnar. Altura de representación de 10,7 m, al nivel del tercer piso adyacente. No se sustituyeron sus alturas originales por una medida inventada. Nueve integran la hilera interior y cuatro el tramo exterior indicado anteriormente.
- Hilera paralela: nueve palmeras esbeltas propuestas (IDs 545–553) al otro lado del sendero interior. Tienen ficha, selección, contorno y coordenadas en 2D y 3D. Sus fichas advierten que existencia individual, cantidad y especie están pendientes de cotejo. La altura de campo, DAP, volumen y área basal quedan vacíos; 7 m es únicamente una escala visual. El valor técnico SEMBRADO de la base no certifica una plantación.
- Chilamate mayor: registro 340, altura original 30 m, trasladado aproximadamente a 12.107786, -86.256567, en la copa junto al costado este del conjunto central, según la marca roja brillante del usuario. La asociación de ese registro con el ejemplar sigue siendo provisional. Se usó un porte aparasolado con ancho reducido para evitar una copa desproporcionada; ese ancho tampoco es una medición.
- Administración: bloque A, ID cartográfico 730964040, identificado como el conector junto a B y C en el plano oficial de emergencias de la UAM, anexo 9, página impresa 61. Se añadieron el tercer nivel, su franja de ventanas y la cubierta correspondiente, conservando planta, entrada y escalinata. La cantidad de pisos procede de la indicación del usuario.
- Huella dudosa 1553720162: el antiguo volumen genérico Pabellón 0162 coincidía con el área de la copa marcada. Su malla se conserva intacta en la colección oculta `98 · Geometría sin confirmar` y queda excluida del GLB visible. La fotografía no demuestra que no haya pequeñas construcciones bajo el dosel; se requiere cotejo antes de reconstruir esa huella.

## Cotejo espacial y alcance

Se guardaron 52 cambios de posición sobre registros existentes: 38 correcciones locales por contraste satelital, 13 alineaciones de Monje y el chilamate. Los 38 ajustes se limitaron a 12 m, hacia copas o vegetación visible y fuera de los volúmenes arquitectónicos del modelo. Las láminas de comparación muestran punto anterior rojo y nuevo cian. No son un levantamiento topográfico ni identifican individualmente los números del censo.

Sobre las 544 posiciones previas, el cribado de cobertura y color satelital distinguió 336 con copa o vegetación visible cerca del punto, 38 con ajuste local propuesto y 170 con cobertura baja o no resuelta. Los 170 casos ambiguos no se eliminaron ni se declararon árboles inexistentes. La sombra o la baja resolución no prueban ausencia. Tampoco se generaron nuevas observaciones de video en esta ronda.

La escena contiene 553 registros seleccionables: 532 del inventario original, 12 observaciones previas de palmeras y 9 propuestas de la hilera nueva. El censo original no pasó a ser de 553 árboles confirmados. Las especies originales de los 544 registros previos y todos sus campos no espaciales permanecen idénticos. Las 13 asociaciones con el nombre Monje son provisionales y no constituyen una reclasificación científica.

La separación mínima actual entre ejes es 3,773 m (entre hileras estrechas). La antigua cifra de 5,994 m pertenece a la distribución previa y ya no describe este estado. La separación de troncos no garantiza que ninguna copa ilustrativa grande se superponga a otra.

## Verificaciones

- 553 IDs únicos y coordenadas coincidentes entre API, manifiestos y objetos nativos de Blender; nueve propuestas identificadas expresamente.
- Apoyo de los 553 árboles a 5 mm del terreno; ningún cruce vertical con arquitectura en los primeros cinco metros de los troncos. Esta prueba no acredita ausencia de toda intersección entre copas y edificios.
- 34 mallas arquitectónicas anteriores conservadas sin cambios geométricos; solo se reconstruyó A. De esas 34, Pabellón 0162 permanece oculto. Hay 34 objetos de arquitectura visibles en total. Se mantuvieron M de tres niveles, 0724 de dos y los pabellones acordados de un nivel.
- 11 portes nativos exportados, GLB reabiertos después de comprimir y sin arbolado duplicado dentro de campus.glb. campus.glb: 393.912 bytes; portes.glb: 320.772 bytes.
- Revisión visual de cinco vistas de Blender: corredor desde ambos lados, Administración, chilamate y conjunto. Fichas de Monje y palmera comprobadas en el mapa y el visor; contorno amarillo, anclaje y desplazamiento interior de tarjetas comprobados en la vista estrecha.
- Se corrigió la etiqueta SIN UBICAR cuando hay coordenadas propuestas, el contador que confundía propuestas con árboles y el detalle técnico que quedaba expandido al cambiar de ejemplar. Compilación TypeScript y producción Vite correctas; permanece el aviso de tamaño del lote Babylon. El navegador de pruebas registró un aviso de transporte WebSocket de Vite, sin impedir la carga HTTP del sitio; no se presenta como prueba de un fallo en producción.
- Volcado actual `data/biocampus_ajustes_2026-12-02.dump`, cuya tabla de contenido fue validada con pg_restore --list. No se restauró sobre la base activa.

## Fuentes y límites

1. Captura marcada por el usuario, conservada en `evidencias/ajustes-monjes-palmeras/chilamate-marca-usuario.png`. La marca roja brillante del lado este es la referencia principal; la otra línea rojiza inferior no se tomó como segundo emplazamiento.
2. [UAM, Plan de Emergencia](https://uam.edu.ni/wp-content/uploads/2025/11/PLAN_DE_EMERGENCIA_ANTE_INCIDENTES_EMERGENCIAS_Y_DESASTRES.pdf), anexo 9, página 61. Copia de esa página en las evidencias. El plano está girado respecto del norte habitual; se cotejó el conector A junto a B y C. No se utiliza para afirmar coordenadas de un árbol específico.
3. [NParks, Monoon longifolium](https://www.nparks.gov.sg/florafaunaweb/flora/3/0/3079): referencia del porte y la ficha de Monje. [GBIF, Arecaceae](https://www.gbif.org/species/7681): familia de las palmeras. Estas fuentes no identifican por sí solas los ejemplares de la UAM.
4. World Imagery, misma capa satelital del sitio, teselas de nivel 19 consultadas el 2 de diciembre de 2026. Imágenes © Esri y proveedores de World Imagery. Fecha de adquisición de las imágenes no verificada. Se usaron para contraste visual local; ni su verde ni sus sombras permiten contar con certeza todos los troncos.
5. La búsqueda pública no proporcionó una localización inequívoca del chilamate concreto de la captura. Su ubicación se basa en la marca del usuario y la copa visible, no en una supuesta confirmación en internet.

Pendiente: confirmar en campo los 170 casos ambiguos y las identidades de Monjes/palmeras, cotejar la hilera propuesta, verificar pequeñas construcciones bajo el chilamate y recibir credenciales de los servicios para una integración posterior. No ejecutar de nuevo los scripts históricos de colocación.
