# Revisión actual · 1 de diciembre de 2026

- Edificio M de tres pisos corregido al ala paralela 730964041; el pabellón 0724 se restauró a dos. Dos pabellones de la zona celeste quedaron en un nivel.
- Sendero interior, mesa y bancos del M según el video; [tabla exacta de zonas, tiempos y fotogramas](docs/REVISION_2026_12_01.md).
- Eliminados 326 árboles de contexto y cinco palmeras sin registro. Cada árbol visible corresponde a un ID real.
- Contorno amarillo tenue y ficha compacta anclada a la copa. Editor 3D con gizmo, G/X/Z, caja de registros por colocar, ajuste, cancelar, guardar y deshacer.
- Se conservan 532 registros. Se retiraron 28 coordenadas incoherentes: 26 fuera del campus y dos dentro de un edificio. Quedan seis ubicaciones heredadas por validar y 526 por colocar, sin distribución aleatoria.
- API de ubicación con protección frente a cambios simultáneos y sin alteración de otros campos. Seis pruebas unitarias correctas y flujos reales del navegador comprobados.
- Nuevo volcado actual en `data/biocampus_revision_2026-12-01.dump`; el volcado de la raíz y las capturas siguientes son históricos.

## Historial de la entrega inicial

**Entrega del 28 de noviembre de 2026.** El sitio conserva el mapa y las fichas existentes y ahora permite recorrer una maqueta de la UAM, solicitar una siembra y cambiar la contraseña desde los paneles privados.

**Actualización del 29 de noviembre de 2026.** El pie del recorrido 3D aclara que la maqueta es una referencia visual y que algunos detalles y ubicaciones pueden diferir del campus real. El aviso permanece visible tanto con la guía abierta como cerrada. [Ver en escritorio](docs/capturas/02-maqueta-web.png) · [Ver en móvil](docs/capturas/12-maqueta-movil.png).

| Área | Cambio principal | Dónde revisarlo |
|---|---|---|
| Campus en 3D | Maqueta elaborada en Blender 5.3 con el MCP de ahujasid, exportada a GLB. Incluye Copérnico con su observatorio, marquesinas solares, Jaguar Center, fútbol, béisbol, acceso y arboretum. | [Archivo editable](modelado/BioCampus_UAM.blend) · [comparación con fotografías](docs/COMPARACION_VISUAL.jpg) |
| Referencias | Se revisaron 317 imágenes candidatas. Se seleccionaron 74 referencias de arquitectura, accesos, vegetación y deporte; cada una conserva procedencia, crédito y enlace. | [Galería sin conexión](docs/referencias/GALERIA.html) · [catálogo con enlaces originales](docs/referencias/catalogo.csv) |
| Mapa e inventario | Los 34 pines originales se reubicaron con la figura 1 del estudio. Siguen representados los 33 tipos. Se documentaron las coordenadas anteriores y las nuevas. | [Tabla por ejemplar](data/ubicaciones_orientativas.csv) · [criterios](docs/CRITERIOS_DEL_MODELO.md) |
| Recorrido web | Visor bajo demanda, órbita, acercamiento, teclado, pantalla táctil, cinco vistas, selección por árbol y regreso al mismo mapa. Ofrece un plano consultable si no hay WebGL. | `frontend/src/components/VistaCampus.tsx`, `PlanoCampus.tsx`, `frontend/src/map/visor.ts` y `geografia.ts` |
| Recursos 3D | Dos GLB que suman **2 723 880 bytes**. Los árboles del inventario comparten geometría; las alturas vienen de la API. La descarga no se inicia en el mapa 2D. | `frontend/public/modelos/` · `modelado/optimizacion/` |
| Administración 3D | Solo ADMIN gestiona objetos independientes: alta GLB, ubicación, giro, escala, visibilidad y retirada. Los botánicos conservan el modelo de especie. Se validan el formato GLB 2.0, tamaño y recursos incorporados. | `Objetos3dController.java`, `Objeto3dRequest.java`, `ArchivoService.java`, `ObjetosCampus.tsx` |
| Adopta y siembra | Formulario público con nombre, contacto, mensaje y especie opcional; carga, confirmación y errores en español. La solicitud llega a la bandeja privada existente. | `AdoptaSiembra.tsx`, `Dialogo.tsx`, `SolicitudRequest.java` |
| Mi cuenta | Cambio de contraseña con BCrypt, comprobación de la actual, validación de la nueva e invalidación de todas las sesiones del usuario. | `MiCuenta.tsx`, `CambioClaveRequest.java`, `AuthController.java`, `AuthService.java`, `SesionService.java` |
| Especies | 33 descripciones en español. Cuando la ficha del estudio y el nombre científico del catálogo difieren, se declara la discrepancia. «Por clasificar» no recibe propiedades inventadas. | [Concordancia](docs/CONCORDANCIA_BOTANICA.md) · `V7__descripciones_del_estudio.sql` |
| Entrega y pruebas | Volcado nuevo restaurado y cotejado, seis vistas Blender, trece capturas reales del navegador y guía de arranque. | [README](README.md) · [pruebas](docs/PRUEBAS.md) · [capturas](docs/capturas/) |

**Migración:** solo se añadió V7, que verifica el nombre común y científico y no sustituye descripciones existentes. No se editaron V1–V6. La recolocación se hizo por la API, no mediante una migración. El código también valida límites y pares de coordenadas y el paso de SIN_UBICAR a SEMBRADO. Se ajustaron controles táctiles, textos accesibles, atribución cartográfica y los orígenes de desarrollo local.

**Datos conservados:** se comparó el volcado con una restauración independiente del original. Coinciden propietarios, fechas, solicitudes, cuentas y hashes originales, configuración y datos de especies y árboles, aparte de los campos de descripción, ubicación y marcas de actualización previstos. Las solicitudes, cuentas, subidas y contraseñas temporales utilizadas en las pruebas no se incluyen. Se conservaron los archivos originales de fotografías.

**Qué queda por confirmar:** las coordenadas individuales de campo, las alturas arquitectónicas y los detalles de los que no hay planos de obra. La maqueta es interpretativa. No se desplegó el proyecto, ni se modificó el túnel del responsable ni se creó un repositorio Git.
