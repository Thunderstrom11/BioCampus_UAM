# BioCampus UAM · Managua

Atlas universitario del arbolado de la Universidad Americana. **553 registros representados: 532 originales, 12 observaciones previas y 9 palmeras de una hilera propuesta, pendientes de cotejo.** Incluye fichas botánicas de referencia, 13 Monjes con porte propio y altura visual de 10,7 m, Administración A con tres pisos y el chilamate mayor en la zona marcada por el usuario. Coordenadas e identidades provisionales; los 553 registros no equivalen a un censo confirmado de 553 árboles.

**Revisión ACTUAL:** [ajustes de Monjes, palmeras y Administración](docs/AJUSTES_MONJES_PALMERAS_2026_12_02.md). La [distribución anterior por el plano](docs/DISTRIBUCION_PLANO_2026_12_02.md) y las revisiones siguientes son históricas.

**Historial:** [34 emplazamientos adicionales, cotejo con el estudio, fotogramas y límites](docs/AMPLIACION_VIDEO_ESTUDIO_2026_12_01.md). [Fase anterior de 16 colocaciones](docs/ARBOLES_DESDE_VIDEO_2026_12_01.md). [Revisión integral previa del 3D](docs/REVISION_INTEGRAL_3D_2026_12_01.md). El ala M paralela indicada por el usuario tiene tres pisos; el pabellón 0724 volvió a dos. Para editar la maqueta abre [BioCampus_UAM.blend](modelado/BioCampus_UAM.blend) en Blender 5.3. El sitio funciona sin instalar Blender. CAMBIOS.md y las capturas anteriores conservan el historial de la entrega inicial.

## Arranque local

Requisitos: PostgreSQL 18 con sus herramientas de línea de comandos, JDK 21 y Node.js compatible con Vite 8 (se comprobó con Node 26). Desde PowerShell, dentro de la carpeta que contiene este archivo:

1. **Instalación nueva:** crea una base vacía y restaura el volcado incluido. No ejecutes este paso sobre la base que ya usa el equipo.

   ```powershell
   createdb -U postgres biocampus_uam
   pg_restore -U postgres -d biocampus_uam --no-owner --no-privileges --exit-on-error .\data\biocampus_ajustes_2026-12-02.dump
   ```

2. Si aún no existe, copia `.env.example` a `.env` en la raíz. Completa `DB_URL`, `DB_USER` y `DB_PASSWORD` con datos de tu instalación. La URL suele ser `jdbc:postgresql://localhost:5432/biocampus_uam`. El archivo privado no se distribuye.

3. Compila e inicia el servidor **desde `backend`** para que encuentre las fotografías en `uploads`:

   ```powershell
   cd backend
   .\mvnw.cmd -DskipTests package
   java -jar target/biocampus-uam-0.0.1-SNAPSHOT.jar
   ```

   En macOS/Linux, usa `./mvnw`. Verifica [la salud de la API](http://localhost:8080/api/salud): tanto `estado` como `baseDatos` deben indicar `ok`.

4. En una segunda terminal:

   ```powershell
   cd frontend
   npm ci
   npm run dev
   ```

   Abre [el sitio local](http://localhost:5173). Para generar la web estática, ejecuta `npm run build`. Solo el mapa satelital, la capa de calles, el componente cartográfico 2D por CDN y los enlaces de consulta dependen de servicios externos. La maqueta, su decodificador, el plano alternativo y las fotografías del inventario se sirven con el proyecto; las fuentes tipográficas externas tienen alternativas locales.

**Instalación existente:** conserva tu base y tus archivos subidos. No restaures ningún volcado sobre ella. La base local activa contiene 553 posiciones, incluidas nueve propuestas sin censar. La separación mínima actual entre ejes es de 3,773 m entre las hileras estrechas. El volcado **actual** `data/biocampus_ajustes_2026-12-02.dump` contiene los 553 registros representados para instalaciones nuevas, incluidas las nueve propuestas sin censar; todos los otros volcados son históricos. El CSV `data/observaciones_video_adicionales.csv` separa las doce palmeras del CSV original de 532 registros. El CSV de ubicaciones orientativas y su utilidad de transferencia son una propuesta anterior, no posiciones individuales verificadas. No se aplicaron para distribuir árboles al azar. Las nuevas áreas se colocan desde el editor 3D cuando el responsable las indique.

## Uso y permisos

| Acceso | Funciones |
|---|---|
| Público | Mapa satelital o de calles, estadísticas, ficha del árbol, recorrido 3D y formulario **Adopta y siembra**. |
| `botanico` · BOTANICO | Panel `/admin`: especies, fichas, fotos, modelo GLB de una especie, mapa y solicitudes. |
| `gestor` · GESTOR | Panel `/gestor`: dueño, adquisición, nombre, color y meta anual. |
| ADMIN | Acceso administrativo, incluida la pestaña **Objetos 3D**: subir GLB, editar posición/altura/giro/escala, ocultar o retirar. El volcado original no contiene una cuenta con este rol; la institución gestiona su asignación. |

Se conservaron las dos cuentas de demostración y sus credenciales originales; solicítalas al responsable de la entrega. En **Mi cuenta** cualquiera de los dos perfiles privados puede cambiar su contraseña. El cambio exige la actual, acepta una nueva de al menos 12 caracteres y hasta 72 bytes, y cierra todas las sesiones del usuario. Al reiniciar la API, las sesiones en memoria también caducan.

## Recorrido y límites de precisión

En el mapa, pulsa **Modo 3D**. Arrastra para girar y usa la rueda o dos dedos para acercar. Con el lienzo enfocado, las flechas o WASD desplazan la cámara. La guía incluye el edificio M, el arboretum, Copérnico, el complejo deportivo y el acceso. Haz clic en una copa o elige su número para abrir una ficha pequeña junto al ejemplar, con contorno amarillo tenue. **Volver al mapa** conserva la vista 2D. Sin WebGL aparece un plano consultable; la edición espacial requiere WebGL.

Con perfil BOTANICO o ADMIN, abre **Mapa y colocación**, o **Editar ubicaciones** dentro del recorrido. **Mover** activa las flechas X/Z y el plano del gizmo; **G** mueve libremente; **X/Z** limita el eje. Las flechas desplazan 0,5 m y Shift + flecha 0,1 m. Toma un registro de la caja **Por colocar** mediante clic o arrastre. **Enter/Guardar** confirma, **Esc/Cancelar** descarta y **Ctrl+Z/Deshacer** revierte el último cambio durante la sesión. No se crean registros duplicados. Guardar conserva el estado biológico y la ficha; **A la caja** conserva el registro y quita sus coordenadas.

Los edificios y los portes se modelaron en Blender mediante [MCP for Blender](https://github.com/ahujasid/mcp-for-blender). Babylon.js visualiza los GLB en el navegador. La base utiliza seis mallas funcionales y pigmentos por vértice; **no incluye árboles incrustados**. Cada árbol visible se crea desde un único ID de inventario, compartiendo una de nueve geometrías ilustrativas o el GLB de su especie. Se eliminaron los 326 árboles de contexto y las cinco palmeras decorativas del acceso. El campus comprimido ocupa 399.428 bytes y la biblioteca 149.560 bytes. Los recursos se solicitan al abrir el recorrido; los GLB personalizados adicionales aumentan la descarga.

La huella del campus, sus instalaciones y la relación entre edificios se cotejaron con OpenStreetMap, una vista aérea y fotografías. Las alturas arquitectónicas, los detalles sin plano de obra, la forma de las copas y la posición individual de los árboles son aproximaciones. Las cinco ubicaciones conservadas son posiciones heredadas pendientes de cotejo individual en campo. Las otras 50 se estimaron desde el video: 38 corresponden provisionalmente a fichas del censo y 12 son observaciones adicionales de palmeras, con especie desconocida y altura ilustrativa estimada. No son identificaciones confirmadas en la imagen; la ficha 3D lo advierte. Se espera el mapa numerado o el cotejo de campo. El mapa del estudio ofrece una referencia general por zonas, sin enlazar cada símbolo con un número del inventario. Consulta [cartografía y cotejo](docs/CRITERIOS_DEL_MODELO.md), [referencias](docs/REFERENCIAS.md) y [concordancia botánica](docs/CONCORDANCIA_BOTANICA.md).

## Arquitectura y API

- **Servidor:** Spring Boot 4, Java 21, Spring Data JPA, PostgreSQL 18 y Flyway; contraseñas con BCrypt y sesiones Bearer en memoria. Los archivos locales se sirven por `/uploads/**`.
- **Cliente:** React, TypeScript, Vite y Tailwind. MapLibre conserva el mapa 2D; el visor Babylon.js se carga bajo demanda. `frontend/src/map/geografia.ts` convierte coordenadas geográficas a los ejes de la maqueta.
- **Edición:** `modelado/` contiene el archivo Blender, las fuentes de geometría, las bases cartográficas y el proceso opcional para regenerar y optimizar los modelos. Las pruebas y sus límites están en [PRUEBAS.md](docs/PRUEBAS.md).

| Ruta | Operación |
|---|---|
| `GET /api/salud` | Estado del servidor y de la base. |
| `GET /api/publico/estadisticas`, `/especies`, `/arboles`, `/arboles/{id}` | Datos públicos, coordenadas y ficha; los últimos tres sufijos también dependen de `/api/publico`. |
| `POST /api/publico/solicitudes` | Nombre, contacto, mensaje y especie opcional; devuelve un acuse sin publicar la lista. |
| `POST /api/auth/login`, `/logout`; `GET /api/auth/yo` | Entrada, salida e identidad. |
| `POST /api/auth/password` | Bearer obligatorio; cuerpo JSON con `actual` y `nueva`. Respuesta correcta: 204. |
| `/api/admin/especies`, `/api/admin/arboles`, `/api/admin/solicitudes` | Gestión botánica y tramitación. La decisión se guarda por `PATCH /api/admin/solicitudes/{id}`. |
| `PATCH /api/admin/arboles/{id}/ubicacion` | BOTANICO/ADMIN. Guarda o quita solo coordenadas; envía también las anteriores para detectar conflictos (409). |
| `GET /api/publico/objetos-3d` | Solo objetos activos. |
| `GET/POST /api/admin/objetos-3d`, `PUT/DELETE /api/admin/objetos-3d/{id}` | Solo ADMIN. Alta multipart: parte JSON `datos` y parte binaria `archivo`. Elevación en metros, rotación en grados y escala multiplicativa. |
| `POST /api/admin/especies/{id}/modelo` | Modelo de especie: GLB 2.0 autónomo de hasta 15 MB. |
| `/api/gestor/arboles`, `/api/gestor/configuracion`, `/api/gestor/configuracion/meta` | Consultas de propiedad y actualización de la meta. |

**Pendientes de campo:** confirmar las ubicaciones con GPS, medir alturas y fachadas no documentadas, y revisar con una persona especialista las discrepancias entre nombres científicos y láminas del estudio. El alojamiento, el túnel y la base del responsable siguen bajo su administración.
