-- Estudio del arbolado UAM, pp. 24–26; DOI 10.22533/at.ed.515732605021.
-- Se verifica el nombre común porque dos pares del inventario comparten binomio.
-- Conserva las descripciones que el personal ya haya redactado.
UPDATE especies AS e SET descripcion = f.descripcion
FROM (VALUES
  ('Vainillo', 'Cassia grandis', 'El inventario registra Cassia grandis. La lámina de «Vainillo» trata de Senna atomaria; sus usos no se trasladan a este registro sin verificar la identificación.'),
  ('Tiguilote', 'Cordia dentata', 'El estudio recoge su uso en cercas, postes y herramientas. También menciona el aprovechamiento local del fruto por su mucílago.'),
  ('Sardinillo', 'Symphonia globulifera', 'La ficha ilustrada de sardinillo se refiere a Tecoma stans, mientras el catálogo registra Symphonia globulifera. Los usos quedan pendientes de cotejo botánico.'),
  ('Roble', 'Tabebuia rosea', 'Registrado como Tabebuia rosea, taxón que comparte con el macuelizo del inventario. El estudio describe su uso como ornamental de sombra, cerca viva y madera de carpintería.'),
  ('Pino', 'Pinus oocarpa', 'Su madera se utiliza en vigas, postes, tableros y revestimientos. También se destina a embalajes y a la elaboración de pulpa y papel.'),
  ('Neem', 'Azadirachta indica', 'Se aprovecha en la fabricación de jabones. El estudio también describe el uso de sus extractos en el manejo de insectos.'),
  ('Marango', 'Moringa oleifera', 'La ficha recoge usos tradicionales de la moringa y menciona su contenido de vitaminas. El inventario no evalúa efectos clínicos.'),
  ('Mango', 'Mangifera indica', 'Se cultiva por su fruto. Tras la etapa productiva, su madera se ha aprovechado en mobiliario sencillo y en la elaboración de instrumentos.'),
  ('Madroño', 'Calycophyllum candidissimum', 'En Nicaragua, las ramas floridas se usan para adornar los altares de la Purísima. El perfume de las flores forma parte de esta tradición de diciembre.'),
  ('Macuelizo', 'Tabebuia rosea', 'Es un árbol ornamental y de sombra. Se ha empleado en cercas vivas y en asociación con cultivos como café y cacao; su madera también se usa en carpintería.'),
  ('Leucaena', 'Leucaena leucocephala', 'En sistemas agrícolas se cultiva como forraje, abono verde y cerca viva. El estudio también registra el aprovechamiento de su madera como combustible.'),
  ('Laurel de la India', 'Ficus benjamina', 'Árbol ornamental utilizado para dar sombra en calles y jardines, según la ficha del estudio.'),
  ('Laurel', 'Cordia alliodora', 'El estudio describe una madera fácil de trabajar, apreciada en ebanistería para marcos, puertas y ventanas.'),
  ('Jiñocuabo', 'Bursera simaruba', 'Se planta en calles y zonas costeras por su tolerancia al viento. La ficha también registra usos tradicionales de la especie.'),
  ('Helequeme americano', 'Guazuma ulmifolia', 'El catálogo asocia este nombre a Guazuma ulmifolia; la lámina del estudio identifica Erythrina variegata. Se requiere confirmar el ejemplar antes de atribuirle esos usos.'),
  ('Guayaba', 'Psidium guajava', 'El fruto se consume y se procesa en jaleas y dulces en barra. La ficha destaca su aprovechamiento alimentario.'),
  ('Guarumo', 'Cecropia obtusifolia', 'El inventario consigna Cecropia obtusifolia. La ficha que describe el uso de hojas ásperas corresponde a Cecropia insignis; falta verificar la identidad local.'),
  ('Guanacaste negro', 'Enterolobium cyclocarpum', 'Su madera se emplea en artesanías torneadas, muebles y trabajos de carpintería. El estudio también registra usos en construcción rural y como árbol forrajero.'),
  ('Guanacaste blanco', 'Albizia saman', 'Registrado como Albizia saman. La ficha de guanacaste blanco del estudio corresponde a Albizia caribaea; conviene verificar la determinación antes de asignar sus usos.'),
  ('Guácimo', 'Guazuma ulmifolia', 'El estudio registra usos tradicionales de la corteza y la raíz bajo el nombre «guácimo de ternero». Se trata de una descripción etnobotánica.'),
  ('Genízaro', 'Samanea saman', 'El estudio identifica al genízaro con el sinónimo Albizia saman. Describe las vainas como forraje de época seca y la madera como material de ebanistería y construcción.'),
  ('Eucalipto', 'Eucalyptus camaldulensis', 'La madera se utiliza en postes, vigas, pisos y carpintería. También se procesa para tableros, pasta celulósica y combustible.'),
  ('Espino de playa', 'Acacia farnesiana', 'El inventario usa Acacia farnesiana; la ficha titulada «Espino de playa» trata de Pithecellobium dulce. No se atribuyen sus usos al ejemplar sin cotejo.'),
  ('Chilamate', 'Ficus insipida', 'El estudio identifica este árbol como Ficus insipida, pero el apartado de usos repite el texto del aguacate. Su aprovechamiento queda pendiente de una fuente específica.'),
  ('Chaperno', 'Lonchocarpus rugosus', 'El inventario registra Lonchocarpus rugosus. La lámina sobre «chaperno negro» corresponde a Lonchocarpus minimiflorus; no se presupone que compartan el mismo uso.'),
  ('Ceibón', 'Pseudobombax septenatum', 'La fibra de las cápsulas se ha usado como relleno, aislante y amarre en cestería. El estudio también menciona su propagación por estacas para cercas vivas.'),
  ('Ceiba', 'Ceiba pentandra', 'El estudio describe el uso de la madera en carpintería y contrachapados, y del aceite de las semillas en la industria. También se planta como ornamental y en reforestación.'),
  ('Cedro real', 'Cedrela odorata', 'Su madera se utiliza para fabricar muebles. El estudio recoge además usos tradicionales atribuidos a la especie.'),
  ('Caoba', 'Swietenia macrophylla', 'El registro del campus corresponde a Swietenia macrophylla. La lámina de caoba describe Swietenia humilis; se conservan separados sus aprovechamientos.'),
  ('Cañafístola', 'Cassia fistula', 'La ficha del estudio recoge su uso tradicional en bebidas. Lo documenta como práctica local, sin establecer eficacia terapéutica.'),
  ('Aguacate', 'Persea americana', 'El fruto se utiliza como alimento y su aceite se emplea como emoliente en formulaciones cosméticas.'),
  ('Chilca', 'Baccharis halimifolia', 'La ficha ilustrada como «chilca» corresponde a Thevetia gaumeri y no a Baccharis halimifolia, nombre del inventario. No se transfieren sus usos ni su toxicidad.'),
  ('Por clasificar', 'Especie por identificar', 'Registro reservado a un ejemplar cuya especie aún no se ha determinado. No se asignan usos, familia ni propiedades por analogía.')
) AS f(comun, cientifico, descripcion)
WHERE e.nombre_cientifico = f.cientifico AND e.nombre_comun = f.comun
  AND NULLIF(btrim(e.descripcion),'') IS NULL;
