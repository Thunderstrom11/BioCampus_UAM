"""Renderiza seis vistas de contraste desde la maqueta guardada; no cambia la cámara del archivo."""
import bpy, math
from mathutils import Vector
from pathlib import Path
esc=bpy.context.scene;local=Path(bpy.data.filepath).resolve().parent.parent;out=local/'docs'/'vistas';out.mkdir(parents=True,exist_ok=True)
obj=esc.camera;esc.cycles.samples=18;esc.render.resolution_x=1320;esc.render.resolution_y=880;esc.render.resolution_percentage=100
def xy(px,py):return ((px-398)*.0056/850*108855,(461-py)*.0056/850*110623)
def vista(nombre,punto,desp,ancho):
    import os
    if os.environ.get('VISTA_BIOCAMPUS') and os.environ['VISTA_BIOCAMPUS']!=nombre:return
    q=Vector(punto);obj.location=q+Vector(desp);obj.rotation_euler=(q-obj.location).to_track_quat('-Z','Y').to_euler();obj.data.ortho_scale=ancho
    if nombre=='cenital':obj.rotation_euler=(0,0,0)
    esc.render.filepath=str(out/(nombre+'.png'));bpy.ops.render.render(write_still=True)
vista('maqueta',(0,2,2),(315,-419,370),525)
vista('copernico',(*xy(447,564),7),(69,-75,39),97)
vista('estadio',(*xy(255,567),1),(60,-94,79),156)
vista('acceso',(*xy(502,236),1.75),(4,-13,4.5),28)
vista('jaguar',(*xy(249,302),4),(63,-66,39),93)
vista('cenital',(0,0,1),(0,0,400),602)
