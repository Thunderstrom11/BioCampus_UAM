"""Reconstruye la maqueta en Blender. Ejecutar desde el editor de texto con RUTA_PROYECTO definida,
o usar Blender -b -P construir_campus.py -- RUTA_PROYECTO. Se crea una escena propia."""
from pathlib import Path
import bpy, sys, json, math, random
from mathutils import Vector
RAIZ=Path(globals().get('RUTA_PROYECTO') or (sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else Path(bpy.data.filepath).parent.parent)).resolve()
MOD=RAIZ/'modelado'
for modulo in ('geometria.py','arbolado.py','apoyos.py','hitos.py','galerias.py','revision_video_geometria.py','inventario_real.py'):
    exec(compile((MOD/modulo).read_text(encoding='utf-8'),str(MOD/modulo),'exec'),globals())
geo=json.loads((MOD/'base_cartografica.json').read_text(encoding='utf-8'))
geo['arboles']=[{'id':a['id'],'numero':a['numero'],'nombre':a['nombreComun'],
    'altura':a.get('alturaM'),'latitud':a['latitud'],'longitud':a['longitud'],'punto':[(a['longitud']+86.26)*850/.0056,
    (12.1111-a['latitud'])*850/.0056],'zona':'Inventario con ubicación guardada'}
    for a in cargar_inventario_real(MOD)]
dest=RAIZ/'frontend'/'public'/'modelos';dest.mkdir(parents=True,exist_ok=True)
salida=RAIZ/'docs'/'vistas';salida.mkdir(parents=True,exist_ok=True)
esc=bpy.data.scenes.new('BioCampus · Universidad Americana')
bpy.context.window.scene=esc
def coleccion(nombre):
    c=bpy.data.collections.new(nombre);esc.collection.children.link(c);return c
ct=coleccion('01 · Terreno y circulación');ce=coleccion('02 · Arquitectura');cd=coleccion('03 · Deportes y mobiliario');cv=coleccion('04 · Sin árboles decorativos')
ci=coleccion('05 · Inventario orientativo');cl=coleccion('06 · Iluminación y cámara');cp=coleccion('07 · Biblioteca de portes')
mat=bpy.data.materials.new('Pigmentos de la maqueta');mat.use_nodes=True
nod=mat.node_tree.nodes;pbr=next(n for n in nod if n.type=='BSDF_PRINCIPLED');pbr.inputs['Roughness'].default_value=.92
n=nod.new('ShaderNodeVertexColor');n.layer_name='Pigmento';mat.node_tree.links.new(n.outputs['Color'],pbr.inputs['Base Color'])
# Índice paralelo para exportar pocas mallas sin perder la edición separada en Blender.
grupos={};editables=[]
def guardar(g,n,c,grupo):
    if not g.f:return
    editables.append(g.objeto(n,c,mat));grupos.setdefault(grupo,[]).append(g)
p=contorno([plano(x) for x in geo['perimetro']]);g=Lote()
prisma(g,p,-5.1,-3.95,'#586a59','#9eaa8e');prisma(g,p,-3.93,-3.55,'#bfba97');prisma(g,p,-3.54,-.31,'#9f9c78');prisma(g,p,-.30,0,'#99ab77','#a9b983')
for a,b in pares(p):tira(g,a,b,.52,.05,'#d5d0ad')
guardar(g,'Terreno · estratos y perímetro',ct,'Terreno')
g=Lote()
viales=json.loads((MOD/'superficies_preparadas.json').read_text(encoding='utf-8'))
for etiqueta,z,color in [('bordillo',.085,'#cec9b3'),('asfalto',.105,'#879189')]:
    for tri in viales[etiqueta]:pol(g,[plano(q) for q in tri],z,color)
for i,parche in enumerate(viales['jardines']):
    for tri in parche:pol(g,[plano(q) for q in tri],.035,['#92ac78','#9cb379','#97b183'][i])
# Manchas interpretativas de cobertura; no se proyecta ni distribuye una ortofoto.
for i,lote in enumerate(json.loads((MOD/'cobertura_suelo.json').read_text(encoding='utf-8'))):
    for tri in lote:pol(g,[plano(v) for v in tri],.049,['#859d6d','#b9a883'][i])
for sur in geo['superficies']:
    if sur['tipo']!='aparcamiento':continue
    polig=[plano(i) for i in sur['puntos']]
    if sur['id'] in {'1553720163','1553720164','1553720165','1553720166','1553720167','1553720168'}:continue # superficies en conflicto con el plano del arboretum, sin confirmar
    pol(g,polig,.06,'#a5a798')
    if sur['id'] in {'537512772','241348792','678946086','1553720160','1553720161'}:
        x0=min(t[0] for t in polig);x1=max(t[0] for t in polig);y0=min(t[1] for t in polig);y1=max(t[1] for t in polig)
        for k in range(1,int((x1-x0-4)/2.8)):
            x=x0+2+2.8*k
            if (x1-x0)<20:continue
            for y in [y0+2]+([y1-6] if y1-y0>14 else []):tira(g,(x,y),(x+.55,y+3.4),.12,.115,'#e4dfbd')
# Senderos de las galerías, arriates y la visita al arboretum.
for ls in [[(205,344),(311,344),(329,366),(330,421)],[(325,431),(359,447),(395,450),(406,447)],[(524,423),(523,437),(491,446)],[(343,562),(354,578),(347,611),(351,653),(325,672),(258,693)],[(540,535),(549,552),(541,585),(541,617),(518,635),(476,650)],[(345,652),(398,643),(440,650),(476,650)]]:
    for a,b in zip(ls,ls[1:]):tira(g,plano(a),plano(b),1.40,.13,'#c4b58f')
guardar(g,'Calles, franjas peatonales y estacionamientos',ct,'Circulacion')
for ed in geo['edificios']:
    id=ed['id'];ps=contorno([plano(i) for i in ed['puntos']]);xs=[v[0] for v in ps];ys=[v[1] for v in ps];an=max(xs)-min(xs);fo=max(ys)-min(ys);x=(max(xs)+min(xs))/2;y=(max(ys)+min(ys))/2
    # No se levantan dos huellas cartográficas que coinciden con terreno arbolado en la imagen de contraste.
    if id in {'1553720157','1553720158','1333922794','1554812658','1553720162'}:continue
    g=Lote();nombre=ed['nombre'] or 'Pabellón '+id[-4:]
    if id=='730964038':
        h=8.3;pabellon_deportivo(g,x,y,an,fo,h);nombre='Jaguar Center · cubierta de bóveda'
        for side in [-1,1]:
            for j in range(7):
                yy=y-fo/2+2+j*(fo-4)/6
                rect(g,x+side*(an*.5+.42),yy,.80,.62,.25,h+.10,'#c6cfbd')
    elif ed['tipo']=='cubierta':
        h=3.45
        for a in (-.41,0,.41):
            for b in (-.32,.32):rect(g,x+an*a,y+fo*b,.22,.22,.1,h,'#879994')
        prisma(g,ps,h,h+.16,'#d1d5c6','#bdc8bf')
        if an>9:elementos_cubierta(g,x,y,an*.97,fo*.92,h+.18)
        nombre='Marquesina solar '+id[-4:] if an>9 else 'Paso cubierto '+id[-4:]
    elif id=='1547515040':
        h=11.85;galerias_copernico(g,x,y,an,fo,h);prisma(g,ps,h,h+.45,'#b4c2b7','#dcddd1')
        rect(g,x+an*.41,y,an*.16,fo*.92,h,h+3.15,'#dfe2db');rect(g,x+an*.41,y,an*.17,fo*.94,h+3.1,h+3.5,'#718c8d')
        for z in [4.35,8.05,11.8]:rect(g,x+an*.493,y,.30,fo*.89,z,z+.29,'#7f9c99')
        observatorio(g,x,y,an,fo,h);nombre='Edificio Copérnico · galerías, torre y fotovoltaica'
    elif id=='527270732':
        edificio_i_un_nivel(g,ps);nombre='Edificio I · pabellón longitudinal de un nivel'
    elif id=='730964041':
        edificio_m_tres_niveles(g,ps);nombre='Edificio M · tres niveles y galerías'
    elif id=='1333922793':
        pabellon_deportivo_un_nivel(g,ps);nombre='Pabellón deportivo 2793 · un nivel'
    else:
        grande=max(an,fo)>24; pisos=3 if id=='730964040' else 2 if grande or id in {'527270735','527270723'} else 1
        h=pisos*3.38 + (.4 if grande else 0);fachada(g,ps,h,pisos);prisma(g,ps,h,h+.31,'#b7bcac','#e1e0cf')
        for a,b in pares(ps):tira(g,a,b,.30,h+.48,'#f3efdc',.18)
        if id=='730964040':frente_principal(g,ps,h)
        if id=='527270729':
            for px,py,ancho,fondo in [(457,497,38,11),(425,471,10,16)]:
                q=plano((px,py));elementos_cubierta(g,*q,ancho*.72,fondo*.72,h+.45)
        if id=='1333922788':elementos_cubierta(g,x,y,an*.65,fo*.62,h+.45)
        if grande and id not in {'527270729','1333922788'}:
            for i in range(2):
                rect(g,x+(i-.5)*min(an*.20,4),y,1.65,1.05,h+.32,h+.87,'#b0b7a9')
    guardar(g,nombre,ce,'Arquitectura' if ed['tipo']!='cubierta' else 'Marquesinas')
# Deportes: canchas con trazado a escala relativa, tierra del diamante, malla y graderías.
g=Lote()
def campo(px,py,w,h,color,z=.17):
    x,y=plano((px,py));rect(g,x,y,w,h,z-.04,z,color);return x,y
x,y=plano((244,398));L,B=91,51
rect(g,x,y,L+3,B+3,.05,.18,'#798f61')
for i in range(10):rect(g,x-L/2+(i+.5)*L/10,y,L/10,B,.18,.20,['#5b8f50','#6a9958'][i%2])
pista=[(x-L/2,y-B/2),(x+L/2,y-B/2),(x+L/2,y+B/2),(x-L/2,y+B/2)]
for a,b in pares(pista):tira(g,a,b,.23,.235,'#ecebd3')
tira(g,(x,y-B/2),(x,y+B/2),.23,.24,'#ecebd3');anillo(g,x,y,7,.22,.24,'#ecebd3');elipse(g,x,y,.38,.38,.25,'#edead2')
for s in (-1,1):
    xx=x+s*L/2
    for profundidad,anch in [(12,27),(4.5,13)]:
        a=(xx,y-anch/2);b=(xx-s*profundidad,y-anch/2);c=(b[0],y+anch/2);d=(xx,y+anch/2)
        for v,w in [(a,b),(b,c),(c,d)]:tira(g,v,w,.20,.25,'#ecebd3')
    for sy in (-3.4,3.4):
        cilindro(g,(xx,y+sy,.23),(xx,y+sy,2.58),.084,.084,'#faf8e8',5)
        tira(g,(xx,y+sy),(xx+s*2,y+sy),.10,.26,'#d1dac9')
    cilindro(g,(xx,y-3.4,2.58),(xx,y+3.4,2.58),.084,.084,'#faf8e8',5)
bb=next(v for v in geo['superficies'] if v['tipo']=='baseball');pol(g,[plano(i) for i in bb['puntos']],.15,'#779960')
# El infield en la imagen más reciente está en el extremo suroeste; ya no en el noreste del plano de 2024.
home=plano((188,626));x,y=home
def abanico(r1,r2,color,z):
    for i in range(22):
        a=-.055+i*(pi/2+.14)/22;b=-.055+(i+1)*(pi/2+.14)/22
        pol(g,[(x+r1*cos(a),y+r1*sin(a)),(x+r2*cos(a),y+r2*sin(a)),(x+r2*cos(b),y+r2*sin(b)),(x+r1*cos(b),y+r1*sin(b))],z,color)
abanico(.06,36,'#b98156',.185);rect(g,x+10.1,y+10.1,15.7,15.7,.19,.20,'#83a162')
for a,b in [((x,y),(x+51,y)),((x,y),(x,y+52)),((x+19,y),(x+19,y+19)),((x,y+19),(x+19,y+19))]:tira(g,a,b,.17,.224,'#eee5c7')
for a,b in [(0,0),(19,0),(0,19),(19,19)]:rect(g,x+a,y+b,.46,.46,.223,.26,'#f4eed7')
elipse(g,x+9.5,y+9.5,2,2,.23,'#ae7c58')
pa=contorno([plano(q) for q in bb['puntos']]);faja(g,pa,.20,1.50,'#41699a')
for a,b in pares(pa):tira(g,a,b,.25,1.56,'#e2be62')
# Pistas del complejo y superficie de la piscina diferenciada.
for px,py,w,h,c in [(158,304,10,11,'#40a5ae'),(182,314,14,28,'#72958a'),(432,333,9,13,'#78a3b2')]:
    x,y=campo(px,py,w+1.5,h+1.5,'#d6cdb1');rect(g,x,y,w,h,.18,.23,c)
    if px==158:
        for i in (-1,0,1):tira(g,(x+i*2.5,y-h*.43),(x+i*2.5,y+h*.43),.12,.26,'#8ac6bf')
    else:
        for a,b in pares([(x-w*.42,y-h*.43),(x+w*.42,y-h*.43),(x+w*.42,y+h*.43),(x-w*.42,y+h*.43)]):tira(g,a,b,.14,.27,'#e4dfc7')
        tira(g,(x-w*.42,y),(x+w*.42,y),.14,.27,'#e4dfc7')
for px,py in [(173,352),(310,349),(174,441),(315,437),(180,495),(325,622)]:
    x,y=plano((px,py));cilindro(g,(x,y,.12),(x,y,12.5),.17,.09,'#8d9a92',6);rect(g,x,y,2.25,.48,12.3,12.68,'#6c7973')
for px,py in [(179,557),(177,545),(254,446)]:
    x,y=plano((px,py))
    for i in range(3):rect(g,x+.7*i,y,.8,7,.17,.37+.45*i,'#c2bda2')
estadio(g)
guardar(g,'Complejo deportivo · canchas, porterías, diamante y piscina',cd,'Deportes')

exec(compile((MOD/'acabado.py').read_text(encoding='utf-8'),str(MOD/'acabado.py'),'exec'),globals())
