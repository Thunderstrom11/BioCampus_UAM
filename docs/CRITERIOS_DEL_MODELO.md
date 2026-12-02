# Cómo se construyó y contrastó la maqueta

La figura 1 (página 23) y el plano recibido muestran la distribución del arbolado en agosto de 2024. No identifican individualmente los ejemplares. Se compararon el perímetro, los quiebres del lindero, las canchas y los pabellones con el [recinto de OpenStreetMap](https://www.openstreetmap.org/way/70193885) y la imagen aérea de Esri. Las fuentes no tienen la misma fecha.

## Ubicaciones · revisión del 1 de diciembre de 2026

La base activa conserva 532 registros originales y añade 12 observaciones visuales de palmeras por clasificar: **544 registros, 55 ubicados y 489 originales por colocar**. Las 50 ubicaciones de video son estimadas: 38 asociaciones provisionales por porte/talla con fichas originales y 12 altas visuales fuera del censo de 2024. Ningún ID ni especie se confirmó con etiquetas legibles. Las alturas originales se conservaron; las doce palmeras usan 7 m ilustrativos estimados.

La figura 1 del estudio, página PDF 23, permite cotejo zonal, no identificación individual. No se aplicó el CSV de distribución orientativa ni se colocaron pendientes al azar. Los 34 nuevos ejes están en césped fuera de edificios; doce ajustes de encaje alcanzan hasta 11,974 m y no son mediciones topográficas. Se mantuvieron las 21 posiciones anteriores y las 35 mallas arquitectónicas. La copa ilustrativa del Guanacaste heredado #21 roza un edificio y queda pendiente de validación. Ver [informe actual y evidencia](AMPLIACION_VIDEO_ESTUDIO_2026_12_01.md) y [fase previa de 16 colocaciones](ARBOLES_DESDE_VIDEO_2026_12_01.md).

## Arquitectura y vegetación

**Actualización:** M de tres pisos en el ala paralela 730964041; 0724 restaurado a dos. I y pabellón deportivo en L de un nivel según la marca celeste del usuario. Sendero interior y mesa circular del M según video 02:20.524300 y 03:43.791856. En la revisión visual se recortaron aulas y galerías a los entrantes de la huella original del M, se retiró una losa coplanar duplicada y se repusieron sus filas de ventanas exteriores tomando como referencia el modelo previo. Esta última fachada no se atribuye a una vista inexistente del video. Las dimensiones siguen siendo aproximadas.

- **Copérnico:** galerías largas de tres niveles, torre en un extremo, cúpula del observatorio, celosía de cubierta y marquesinas solares en paralelo. Se consultaron vistas laterales y oblicuas; no se conocen medidas de obra.
- **Complejo deportivo:** relación espacial entre el Jaguar Center, el campo de fútbol y el Jaguar Stadium. Se modelaron la cubierta curva y laterales abiertos, el diamante de tierra, las porterías, las gradas, el marcador y los colores del cerramiento. Fotografías de otros estadios de Managua se descartaron.
- **Acceso:** se conserva el muro marfil, el texto de bronce, el medallón y los setos bajos de la entrega anterior. Se retiraron las cinco palmeras decorativas porque no tenían número de inventario.
- **Terreno:** los límites conservan los quiebres del campus. Los colores de cobertura y las masas de vegetación son una interpretación; ninguna fotografía institucional ni del estudio se proyecta como textura. Algunas huellas recientes del sur difieren del estudio y de la imagen de contraste: no se representaron como edificios o superficies pavimentadas confirmadas.
- **Árboles:** cada ejemplar visible tiene un ID único de la API y una altura positiva del registro, o 7 m de referencia si falta. Los portes son ilustrativos, no modelos botánicos individuales de identificación. Un GLB de especie sustituye el porte genérico. No hay dosel de contexto ni palmeras sin registro; los nueve prototipos de la biblioteca están ocultos hasta que un registro los utiliza.

## Reparaciones de la revisión integral del 3D

Se apoyaron los cinco árboles existentes sobre la superficie real con 5 mm de separación técnica, conservando coordenadas XY y alturas inventariadas. Se cerraron dorso, extremos y base del muro curvo del acceso y se corrigió el tramo del tronco del Pino que sobresalía de la copa. Estas reparaciones se verificaron en Blender y en la exportación web; las 35 mallas arquitectónicas conservaron sus vértices e índices. No son nuevas medidas atribuidas al video. Las copas genéricas que contactan visualmente con edificios requieren comprobación de campo y no se redujeron para ocultar esa incertidumbre. [Informe integral y capturas](REVISION_INTEGRAL_3D_2026_12_01.md).

## Sistema de coordenadas

La base editable está en metros: X este, Y norte y Z arriba. La exportación glTF emplea Y arriba. El visor coloca las coordenadas respecto al centro definido en `modelado/base_cartografica.json`, con factores locales de 108 855 m por grado de longitud y 110 623 m por grado de latitud. La proyección plana local es adecuada para recorrer el recinto, no para deslindes.

## Reproducir

Abre `modelado/BioCampus_UAM.blend` para editar. Para reconstruir desde los datos, usa Blender 5.3 con una escena de inicio vacía, indicando la carpeta raíz como argumento después de `--`:

```text
blender --background --factory-startup --python modelado/construir_campus.py -- RUTA_ABSOLUTA_A_BioCampus_UAM
blender --background modelado/BioCampus_UAM.blend --python modelado/renderizar_vistas.py
```

La reconstrucción lee únicamente los registros ubicados de la API local o, si no está disponible, su caché `inventario_ubicado.json`. No utiliza las posiciones del CSV histórico ni genera árboles decorativos. La reconstrucción vuelve a exportar GLB sin la compresión final. En `modelado/optimizacion`, ejecuta `npm ci` y `npm run optimizar` y vuelve a compilar el cliente. Se agrupan objetos en la copia web; los edificios se conservan por separado en el archivo editable. Si cambian las vías vectoriales, `preparar_viales.py` puede recalcular sus superficies con Shapely 2.1 o superior; los datos procesados ya vienen incluidos. Las posiciones de árboles en el archivo Blender documentan la entrega; en la web, prevalece la API en cada visita.

Cartografía derivada: © colaboradores de OpenStreetMap, [ODbL 1.0](https://www.openstreetmap.org/copyright). Fotografías: titulares indicados en [el catálogo](referencias/GALERIA.html). Consulta [la lámina comparativa](COMPARACION_VISUAL.jpg) y las [vistas renderizadas](vistas/).
