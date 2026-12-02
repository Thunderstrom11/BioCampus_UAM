-- Reintentar fichas que quedaron sin resumen por el limite de peticiones de Wikipedia
UPDATE especies SET datos_externos_en = NULL WHERE wiki_resumen IS NULL;
