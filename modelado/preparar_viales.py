"""Prepara superficies continuas sin cruces superpuestos. Requiere Shapely 2.1+ solo al regenerar."""
from pathlib import Path
import json, shapely
from shapely.geometry import Polygon, LineString, box
from shapely.ops import unary_union
base=Path(__file__).resolve().parent
g=json.loads((base/'base_cartografica.json').read_text(encoding='utf-8'))
lim=Polygon(g['perimetro']).buffer(-1)
vias=[]
for v in g['vias']:
    l=LineString(v['puntos'])
    if max(y for x,y in v['puntos'])>575:
        # El estacionamiento nuevo del sur no está confirmado en el plano de plantación.
        l=l.difference(box(0,573,537,900))
    w={'calle':7.7,'interior':5.2,'paso':2.3}[v['tipo']]
    vias.append(l.buffer(w/2,quad_segs=3,cap_style='round',join_style='round'))
u=unary_union(vias).intersection(lim)
def malla(forma):
    return [[[round(x,3),round(y,3)] for x,y in list(t.exterior.coords)[:3]] for t in shapely.get_parts(shapely.constrained_delaunay_triangles(forma)) if t.area>.01]
def area(p):return Polygon(p).intersection(lim)
parches=[[(550,524),(580,525),(555,637),(526,643),(539,600)],[(188,645),(329,632),(334,557),(350,563),(348,675),(193,719)],[(457,652),(520,628),(546,620),(550,637),(461,662)]]
data=dict(asfalto=malla(u),bordillo=malla(u.buffer(.90,quad_segs=3).intersection(lim).difference(u)),jardines=[])
data['jardines']=[malla(area(p).difference(u.buffer(1))) for p in parches]
(base/'superficies_preparadas.json').write_text(json.dumps({k:v for k,v in data.items() if k in ('asfalto','bordillo','jardines')},separators=(',',':')),encoding='utf-8')
