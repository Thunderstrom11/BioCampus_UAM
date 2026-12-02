"""Lee exclusivamente registros ubicados; conserva una copia para trabajo sin API."""
import json
import math
import urllib.request


def cargar_inventario_real(directorio):
    cache = directorio / 'inventario_ubicado.json'
    try:
        with urllib.request.urlopen('http://127.0.0.1:8080/api/publico/arboles', timeout=4) as respuesta:
            datos = json.load(respuesta)
    except (OSError, ValueError):
        if not cache.exists():
            raise RuntimeError('Inicia la API para obtener el inventario real antes de reconstruir.')
        datos = json.loads(cache.read_text(encoding='utf-8'))
    if not isinstance(datos, list):
        raise ValueError('La respuesta de inventario no es una lista.')
    ids, numeros = set(), set()
    for a in datos:
        if a['id'] in ids or a['numero'] in numeros:
            raise ValueError('Hay registros duplicados en el inventario ubicado.')
        ids.add(a['id']);numeros.add(a['numero'])
        if not all(math.isfinite(float(a[k])) for k in ('latitud', 'longitud')):
            raise ValueError('Una coordenada del inventario no es válida.')
    claves = ('id','numero','nombreComun','nombreCientifico','latitud','longitud','alturaM','estado','modelo3dUrl')
    publicos = [{k:a.get(k) for k in claves if k in a} for a in datos]
    cache.write_text(json.dumps(publicos, ensure_ascii=False, indent=2), encoding='utf-8')
    return publicos
