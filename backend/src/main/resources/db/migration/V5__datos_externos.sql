-- Datos complementarios de internet (GBIF / Wikipedia) y credito de la foto
ALTER TABLE especies ADD COLUMN wiki_resumen TEXT;
ALTER TABLE especies ADD COLUMN wiki_url VARCHAR(500);
ALTER TABLE especies ADD COLUMN gbif_url VARCHAR(500);
ALTER TABLE especies ADD COLUMN datos_externos_en TIMESTAMP;
ALTER TABLE especies ADD COLUMN foto_credito VARCHAR(160);
ALTER TABLE especies ADD COLUMN foto_fuente_url VARCHAR(500);

UPDATE especies
SET foto_credito = 'Wikimedia Commons',
    foto_fuente_url = 'https://commons.wikimedia.org/wiki/Category:Mangifera_indica'
WHERE nombre_cientifico = 'Mangifera indica';

UPDATE especies
SET foto_credito = 'Wikimedia Commons',
    foto_fuente_url = 'https://commons.wikimedia.org/wiki/Category:Azadirachta_indica'
WHERE nombre_cientifico = 'Azadirachta indica';
