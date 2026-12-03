"""Mobiliario, vegetación, exportación web y presentación de la maqueta."""
g=Lote()
# Muro institucional, acceso cubierto y señalización peatonal.
ax,ay=plano((519,230));rect(g,ax-2.6,ay,6.4,.65,.13,2.4,'#e2ddc5')
rect(g,ax-2.6,ay+.05,6.7,.72,.15,.55,'#9c8a69')
for lado in (-1,1):rect(g,ax+lado*4.8,ay,.55,.6,.13,3.4,'#c9c8ad')
rect(g,ax,ay,10.6,2.9,3.4,3.72,'#799492',0,'#a0b1a4')
for px,py,ang in [(347,560,.6),(346,608,.2),(539,583,.8),(511,637,-.25),(330,369,0),(481,376,0),(351,264,1.57),(229,344,0),(484,443,0)]:
    x,y=plano((px,py));u,v=cos(ang),sin(ang)
    for s in [-1,1]:rect(g,x+s*.55*u,y+s*.55*v,.20,.46,.13,.59,'#768577',ang)
    rect(g,x,y,1.9,.54,.57,.72,'#aa8260',ang);rect(g,x-.24*v,y+.24*u,1.9,.10,.80,1.10,'#ad8564',ang)
for i,(px,py) in enumerate([(553,549),(337,588),(493,645)]):
    x,y=plano((px,py));rect(g,x,y,.14,.14,.13,1.72,'#756e53');rect(g,x,y,1.18,.13,1.00,1.76,'#286a5b')
# Vehículos escuetos: referencia de escala en las zonas pavimentadas.
for j,(px,py) in enumerate([(449,278),(460,278),(476,278),(487,277),(448,310),(459,310),(470,309),(480,310),(346,234),(365,234),(385,234),(410,234),(439,234),(570,398),(587,398),(611,398),(575,425),(624,425),(423,523),(443,523),(455,522),(476,523)]):
    x,y=plano((px,py));a=.04 if j<13 else .1;c=['#e5dfcb','#a4b6b1','#ba816b','#d8c9a8','#718b91'][j%5]
    rect(g,x,y,1.67,3.55,.24,.81,c,a);rect(g,x,y-.12,1.41,1.95,.8,1.32,'#708a8d',a,c)
# Letras de malla: el propio material pigmenta el rótulo; no requiere tipografías externas.
def rotulo(palabra,posicion,tamano,color):
    curva=bpy.data.curves.new('Rótulo provisional','FONT');curva.body=palabra;curva.align_x='CENTER';curva.size=tamano;curva.extrude=.012;curva.resolution_u=3
    ob=bpy.data.objects.new('Rótulo provisional',curva);cd.objects.link(ob)
    ob.location=posicion;ob.rotation_euler=(pi/2,0,0);bpy.context.view_layer.update()
    ev=ob.evaluated_get(bpy.context.evaluated_depsgraph_get());me=ev.to_mesh();me.calc_loop_triangles()
    for t in me.loop_triangles:g.cara([tuple(ev.matrix_world @ me.vertices[i].co) for i in t.vertices],color)
    ev.to_mesh_clear();bpy.data.objects.remove(ob,do_unlink=True);bpy.data.curves.remove(curva)
entrada(g,ax-12,ay-3.7)

# Banderas sobre el acceso: detalle orientativo de escala, no de señalización vial.
for j in range(3):
    xx=ax-8-j*1.9;yy=ay-2;cilindro(g,(xx,yy,.1),(xx,yy,5.6),.074,.058,'#adb7ac',6)
    for k in range(3):
        z=5.35-k*.30;c=(['#5394af','#eee9d3','#5394af'] if j==0 else ['#438e87','#e8eddd','#438e87'])[k]
        g.cara([(xx,yy,z),(xx+1.45,yy-.20,z-.11),(xx+1.45,yy-.20,z-.40),(xx,yy,z-.30)],c)
guardar(g,'Mobiliario · acceso, bancos y referencias de escala',cd,'Detalles')
g=Lote();sendero_interior_m(g)
guardar(g,'Sendero interior del M · evidencia 02m20s',ct,'Circulacion')
g=Lote();mesa_y_bancos_m(g)
guardar(g,'Mesa circular y bancos del M · evidencia 03m43s',cd,'Detalles')
protos={}
for i,t in enumerate(TIPOS):
    g=Lote();arbol(g,t,0,0,1.0,123+i*93);o=g.objeto(t,cp,mat);protos[t]=o
suelo_campus=SueloCampus([*ct.objects,*cd.objects])
ruta_video=MOD/'ubicaciones_video.json'
procedencias_video={v['id']:v for v in json.loads(ruta_video.read_text(encoding='utf-8'))} if ruta_video.exists() else {}
ruta_plano=MOD/'ubicaciones_plano.json'
procedencias_plano={v['id']:v for v in json.loads(ruta_plano.read_text(encoding='utf-8'))} if ruta_plano.exists() else {}
for a in geo['arboles']:
    tipo=procedencias_plano.get(a['id'],{}).get('porteObservado') or procedencias_video.get(a['id'],{}).get('porteObservado') or tipo_arbol(a['nombre']);ob=bpy.data.objects.new(f"{a['numero']:03} · {a['nombre']}",protos[tipo].data);ci.objects.link(ob)
    referencia=procedencias_plano.get(a['id'],{})
    x,y=plano(a['punto']);h=float(referencia.get('alturaRepresentacionM') or a['altura'] or 7)
    zs=[v.co.z for v in ob.data.vertices];s=h/max(.001,max(zs)-min(zs));ob.location=(x,y,.18-min(zs)*s)
    horizontal=float(referencia.get('escalaHorizontal',1))
    ob.scale=(s*horizontal,s*horizontal,s);ob.rotation_euler.z=(a['numero']*2.39996)%(2*pi)
    ob['numero_inventario']=a['numero'];ob['ubicacion']='Orientativa';ob['sector']=a['zona']
    ob['id_inventario']=a['id']
    ob['latitud']=a['latitud'];ob['longitud']=a['longitud']
    ob['altura_inventario_m']=float(a['altura'] or 0)
    ob['altura_representacion_m']=h
    suelo_campus.apoyar(ob)
    referencia_video=procedencias_video.get(a['id'])
    if referencia_video and ((a['latitud']-referencia_video['latitud'])*110623)**2+((a['longitud']-referencia_video['longitud'])*108855)**2<=.8**2:
        ob['ubicacion']='Estimada desde video; asociación de registro provisional'
        ob['fuente_ubicacion']='Video Ambiental.mp4';ob['observacion_video']=referencia_video['observacion']
        ob['tiempo_video']=referencia_video['tiempo'];ob['fotograma_video']=referencia_video['fotograma']
        ob['asociacion_registro']='PROVISIONAL; identidad y especie no confirmadas en video'
        ob['sector']=referencia_video['zona']
        ob['registro_fuera_censo_2024']=bool(referencia_video.get('altaVisual'))
        ob['altura_estimada_video']=bool(referencia_video.get('alturaEstimada'))
def exportar(ruta,objetos):
    import io_scene_gltf2
    formato=next(e[0] for e in io_scene_gltf2.get_format_items(bpy.context.scene,bpy.context) if e[0].casefold()=='glb')
    bpy.ops.object.select_all(action='DESELECT')
    for o in objetos:o.select_set(True)
    bpy.context.view_layer.objects.active=objetos[0]
    bpy.ops.export_scene.gltf(filepath=str(ruta),export_format=formato,use_selection=True,use_active_scene=True,export_animations=False,export_cameras=False,export_lights=False,export_extras=False)
exportar(dest/'portes.glb',list(protos.values()))
bpy.ops.object.select_all(action='DESELECT')
for o in protos.values():o.hide_set(True);o.hide_render=True
# Agrupar por función solo en la copia para web: cada lote comparte el mismo material de color por vértice.
cx=coleccion('Temporal · exportación');temporales=[]
for nombre,sub in grupos.items():
    g=Lote()
    for parte in sub:
        off=len(g.v);g.v.extend(parte.v);g.c.extend(parte.c);g.f.extend([tuple(i+off for i in fs) for fs in parte.f])
    copia=g.objeto(nombre,cx,mat)
    copia.data.validate(verbose=False,clean_customdata=False)
    copia.data.update()
    temporales.append(copia)
exportar(dest/'campus.glb',temporales)
for o in temporales:
    mesh=o.data;bpy.data.objects.remove(o,do_unlink=True);bpy.data.meshes.remove(mesh)
bpy.data.collections.remove(cx)
cp.hide_render=True
# Un poco de luz rebotada en los pigmentos evita cavidades negras entre masas de hojas.
mat.node_tree.links.new(n.outputs['Color'],pbr.inputs['Emission Color'])
pbr.inputs['Emission Strength'].default_value=.15
# Presentación: luz diurna suave, cámara ortográfica y fondo de estudio.
def mirar(o,q):o.rotation_euler=(Vector(q)-o.location).to_track_quat('-Z','Y').to_euler()
cam=bpy.data.cameras.new('Cámara del atlas');oc=bpy.data.objects.new('Vista general · sureste',cam);cl.objects.link(oc);oc.location=(315,-419,369);mirar(oc,(-2,0,1));cam.type='ORTHO';cam.ortho_scale=530;cam.clip_end=1900;esc.camera=oc
sol=bpy.data.lights.new('Sol de Managua','SUN');sol.energy=2.6;sol.angle=.21;osol=bpy.data.objects.new('Luz · mañana',sol);cl.objects.link(osol);osol.location=(-200,-260,420);mirar(osol,(0,0,0))
mundo=bpy.data.worlds.new('Luz de estudio');mundo.use_nodes=True;sky=next(n for n in mundo.node_tree.nodes if n.type=='BACKGROUND');sky.inputs[0].default_value=(.75,.81,.73,1);sky.inputs[1].default_value=.70;esc.world=mundo
# El suelo para la lámina no se incluye en la descarga 3D.
mf=bpy.data.materials.new('Fondo · papel salvia');mf.diffuse_color=(.67,.73,.66,1);mf.use_nodes=True
bn=next(n for n in mf.node_tree.nodes if n.type=='BSDF_PRINCIPLED');bn.inputs['Base Color'].default_value=(.68,.73,.66,1);bn.inputs['Roughness'].default_value=1
su=bpy.data.meshes.new('Plano de presentación');su.from_pydata([(-2000,-2000,-5.15),(2000,-2000,-5.15),(2000,2000,-5.15),(-2000,2000,-5.15)],[],[(0,1,2,3)]);su.materials.append(mf);fondo=bpy.data.objects.new('Fondo de la lámina',su);cl.objects.link(fondo)
esc.unit_settings.system='METRIC';esc.render.resolution_x=1500;esc.render.resolution_y=1000;esc.render.resolution_percentage=100
esc.render.engine='CYCLES';esc.cycles.samples=12;esc.cycles.use_denoising=True
esc.render.image_settings.file_format='PNG';esc.render.filepath='//../docs/vistas/maqueta.png'
try:esc.view_settings.view_transform='AgX'
except TypeError:pass
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        sp=area.spaces.active;sp.clip_end=2400;sp.region_3d.view_perspective='CAMERA';sp.overlay.show_overlays=False;sp.shading.color_type='VERTEX';sp.shading.light='STUDIO'
bpy.ops.object.select_all(action='DESELECT')
# Conservar en el archivo de entrega solo la escena del proyecto; la sesión de partida era la plantilla vacía.
for otra in list(bpy.data.scenes):
    if otra!=esc and otra.name=='Scene' and set(o.name for o in otra.objects)=={'Camera','Cube','Light'}:
        bpy.data.scenes.remove(otra)
bpy.ops.wm.save_as_mainfile(filepath=str(MOD/'BioCampus_UAM.blend'),compress=True)
print('Maqueta guardada; lotes de descarga:',len(grupos),'· árboles de inventario:',len(ci.objects),'· bytes de campus:',(dest/'campus.glb').stat().st_size)
