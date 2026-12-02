# Distribución por el plano del usuario · 2 de diciembre de 2026

Se corrigió y completó la distribución de los **544 registros existentes** tanto en la base del mapa como en el archivo editable de Blender. No se crearon registros adicionales: se conservan 532 originales y las doce observaciones previas de palmeras. Ya no quedan fichas sin coordenadas en esta propuesta espacial.

| Marca del usuario | Registros distribuidos | Criterio |
|---|---:|---|
| Azul | 13 | Porte columnar de Monje, según la identificación indicada por el usuario. |
| Rosa | 12 | Los doce ejemplares de mayor altura registrada. |
| Morado | 12 | Exclusivamente palmeras, sin otras formas de copa. |
| Naranja | 507 | Resto del inventario, repartido en las áreas autorizadas. |

**Separación mínima entre ejes: 5,994 m.** La comprobación geométrica resta el pavimento visible, las canchas y las huellas arquitectónicas del terreno verde. Reserva un margen de 0,8 m en las zonas generales y 0,5 m en las hileras estrechas, más separación de las fachadas. La revisión previa de solo 55 posiciones encontraba 20 sin margen suficiente; por eso no se reutilizó como garantía aquella auditoría.

El plano se registró sobre la geometría usando las esquinas de la cancha y se revisó la superposición de fachadas. Las marcas naranja se interpretan como zonas, con hasta unos 10 m alrededor del trazo para distribuir los registros en el suelo verde contiguo. No son puntos GPS ni una identificación individual del inventario.

**Las ubicaciones son una propuesta por zonas autorizada por el usuario. El plano no numera las fichas.** Las asociaciones de ID y taxón siguen pendientes de cotejo individual. Los 13 Monje se muestran como «Monje · según plano» con la ficha original asociada expresamente por confirmar; no se cambió el taxón del censo para aparentar una identificación botánica. Las doce palmeras continúan como observaciones separadas, por identificar. Se preservaron especies, alturas y todos los campos no espaciales de los 544 registros.

Se guardaron 544 objetos con los mismos IDs y coordenadas que la API. Las alturas se conservaron y el apoyo técnico es de 5 mm. Las 35 mallas arquitectónicas no cambiaron. Las copas continúan siendo ilustrativas: la separación se midió entre troncos, no entre extremos de las copas; algunas copas grandes pueden sobrevolar fachadas. No se redujeron arbitrariamente las alturas registradas.

## Evidencia

- [Plano marcado por el usuario](zonas-plano-2026-12-02/plano-indicado-usuario.png).
- [Registro de geometría sobre el plano](zonas-plano-2026-12-02/01-registro-geometria-sobre-plano.png).
- [Posiciones propuestas sobre las zonas](zonas-plano-2026-12-02/02-propuesta-plano.png).
- [Blender: conjunto](zonas-plano-2026-12-02/08-color-conjunto.png), [patio con Monje y palmeras](zonas-plano-2026-12-02/09-color-monjes.png), [cenital](zonas-plano-2026-12-02/10-color-cenital.png). Se revisaron estas vistas y las vistas geométricas de arboreto y Copérnico.
- [Los 544 emplazamientos](../modelado/ubicaciones_plano.json), [CSV transportable](../data/ubicaciones_plano_2026-12-02.csv), [operaciones API](zonas-plano-2026-12-02/operaciones.json), [auditoría nativa](zonas-plano-2026-12-02/verificacion-blender.json).
- [Build final TypeScript y producción](zonas-plano-2026-12-02/build-final.log), correcto; persiste la advertencia conocida del módulo diferido grande.

## Instalar o continuar

Editable actual: `modelado/BioCampus_UAM.blend`. Dump ACTUAL: `data/biocampus_plano_2026-12-02.dump`. Los otros volcados e informes son históricos. La exportación actual se completó y su índice se leyó con pg_restore; no se presenta como probada una restauración nueva. Restaurar únicamente en una base vacía según README.md.

Manifiestos canónicos: `modelado/ubicaciones_plano.json` y `frontend/public/referencias/ubicaciones-plano.json`. La web toma posiciones de la API y portes/avisos del manifiesto. `modelado/ubicaciones_video.json` conserva el historial visual anterior; no debe usarse para sobrescribir esta distribución nueva.

La integración con los servicios externos queda pendiente de los datos que aportará el usuario. No se cambiaron credenciales ni se publicaron archivos a un servicio externo.
