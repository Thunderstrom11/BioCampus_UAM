"""Correcciones cotejadas con Video Ambiental.mp4 y el marcado del usuario.

M: 03:36-03:46 (frame 6697 a 03:43.791856). Sendero: frame 4199,
02:20.524300. Los dos pabellones deportivos de una planta se corrigen por
indicación expresa del usuario, no por una supuesta medición del video.
Las dimensiones métricas son aproximaciones; se conservan las huellas.
Este módulo se ejecuta dentro de Blender, después de geometria.py.
"""
import bpy
import math
from mathutils import Vector, Matrix


def _texto_m(g, texto, origen, horizontal, tamano=.36):
    """Rótulo de malla con los pigmentos del edificio; no depende de fuentes web."""
    curva = bpy.data.curves.new('Temporal · rótulo M', 'FONT')
    curva.body = texto
    curva.size = tamano
    curva.extrude = .012
    curva.resolution_u = 3
    ob = bpy.data.objects.new('Temporal · rótulo M', curva)
    bpy.context.scene.collection.objects.link(ob)
    u = Vector(horizontal).normalized()
    v = Vector((0, 0, 1))
    n = u.cross(v)
    ob.matrix_world = Matrix(((u.x,v.x,n.x,origen[0]),
                             (u.y,v.y,n.y,origen[1]),
                             (u.z,v.z,n.z,origen[2]),(0,0,0,1)))
    bpy.context.view_layer.update()
    ev = ob.evaluated_get(bpy.context.evaluated_depsgraph_get())
    me = ev.to_mesh()
    me.calc_loop_triangles()
    for tri in me.loop_triangles:
        g.cara([tuple(ev.matrix_world @ me.vertices[i].co) for i in tri.vertices], '#805a40')
    ev.to_mesh_clear()
    bpy.data.objects.remove(ob, do_unlink=True)
    bpy.data.curves.remove(curva)


def _recortar_semiplano(puntos, origen, normal, distancia, mayor=True):
    """Conserva entrantes de la huella al separar aulas y corredor."""
    salida=[]
    for i,b in enumerate(puntos):
        a=Vector(puntos[i-1]);b=Vector(b)
        da=(a-origen).dot(normal)-distancia
        db=(b-origen).dot(normal)-distancia
        ia=da>=-1e-7 if mayor else da<=1e-7
        ib=db>=-1e-7 if mayor else db<=1e-7
        if ia!=ib:
            salida.append(tuple(a+(b-a)*(da/(da-db))))
        if ib:salida.append(tuple(b))
    return contorno(salida)


def edificio_m_tres_niveles(g, puntos):
    p = contorno(puntos)
    a, b = max(pares(p), key=lambda ab: math.dist(*ab))
    if a[0] > b[0]:
        a, b = b, a
    a, b = Vector(a), Vector(b)
    u = (b-a).normalized()
    n = Vector((-u.y, u.x))
    centro = sum((Vector(q) for q in p), Vector((0,0))) / len(p)
    if (centro-a).dot(n) < 0:
        n.negate()
    largo = (b-a).length
    fondo = max((Vector(q)-a).dot(n) for q in p)
    galeria = min(2.15, fondo*.25)
    blanco, metal = '#e8e7dd', '#455b5d'
    h = .28 + 3*3.38
    # El rectángulo envolvente anterior rellenaba los entrantes de la planta
    # e invadía posiciones exteriores: respetar el polígono original.
    habitaciones = _recortar_semiplano(p,a,n,galeria,True)
    prisma(g, p, .12, .28, '#c7c8b8')
    prisma(g, habitaciones, .28, h, blanco, '#e6e5da')
    # Recuperar la retícula exterior del modelo previo. El video solo confirma
    # acceso y galería; no se añaden aleros ni huecos al testero del rótulo.
    for qa,qb in pares(habitaciones):
        qa,qb=Vector(qa),Vector(qb)
        longitud=(qb-qa).length
        if longitud<7:continue
        direccion=(qb-qa).normalized()
        if abs(direccion.dot(u))<.9:continue
        if max((qa-a).dot(n),(qb-a).dot(n))<galeria+.1:continue
        exterior=Vector((direccion.y,-direccion.x))
        divisiones=max(1,int(longitud/3.8))
        for j in range(3):
            z=.28+j*3.38
            def punto(t,s,alto):
                q=qa+direccion*t+exterior*s
                return (q.x,q.y,alto)
            g.cara([punto(.5,.035,z+.7),punto(longitud-.5,.035,z+.7),
                    punto(longitud-.5,.035,z+2.94),punto(.5,.035,z+2.94)],'#537477')
            for k in range(divisiones+1):
                t=.5+(longitud-1)*k/divisiones
                g.cara([punto(max(.5,t-.095),.055,z+.68),punto(min(longitud-.5,t+.095),.055,z+.68),
                        punto(min(longitud-.5,t+.095),.055,z+2.96),punto(max(.5,t-.095),.055,z+2.96)],'#c9d2c9')
    corredor = _recortar_semiplano(p,a,n,galeria,False)
    modulos = max(2, round(largo/5.5))
    for j in range(3):
        z = .28 + j*3.38
        if j:prisma(g, corredor, z-.16, z, '#d1d2c5', '#deded0')
        for i in range(modulos+1):
            q = a + u*(largo*i/modulos) + n*.18
            cp = [tuple(q+u*s*.13+n*t*.17) for s,t in [(-1,-1),(1,-1),(1,1),(-1,1)]]
            prisma(g, cp, z, z+3.38, blanco)
        ventanas = max(2, int(largo/3.5))
        for k in range(ventanas):
            q1 = a+u*(.45+k*(largo-.9)/ventanas)+n*(galeria-.013)
            q2 = a+u*(.45+(k+1)*(largo-.9)/ventanas-.22)+n*(galeria-.013)
            g.cara([(q1.x,q1.y,z+.67),(q2.x,q2.y,z+.67),
                    (q2.x,q2.y,z+2.75),(q1.x,q1.y,z+2.75)], '#809596')
        if j:
            for dz in [.56,.91,1.07]:
                q1, q2 = a+n*.05, b+n*.05
                cilindro(g,(q1.x,q1.y,z+dz),(q2.x,q2.y,z+dz),.027,.027,metal,6)
            for k in range(int(largo/1.8)+1):
                q = a+u*(largo*k/max(1,int(largo/1.8)))+n*.05
                cilindro(g,(q.x,q.y,z+.10),(q.x,q.y,z+1.07),.022,.022,metal,5)
    prisma(g,p,h,h+.30,'#c3c8bd','#e2e3d8')
    # Los dos elementos técnicos de cubierta ya existían; se elevan con el piso.
    xs,ys = [q[0] for q in p],[q[1] for q in p]
    x,y = (max(xs)+min(xs))/2,(max(ys)+min(ys))/2
    for i in range(2):
        rect(g,x+(i-.5)*min((max(xs)-min(xs))*.2,4),y,1.65,1.05,h+.32,h+.87,'#b0b7a9')
    horizontal = Vector((u.y,-u.x))
    sitio = a-u*.018+n*(galeria+.4 if horizontal.dot(n)>0 else fondo-.45)
    _texto_m(g,'EDIFICIO M',(sitio.x,sitio.y,4.45),(horizontal.x,horizontal.y,0))


def edificio_i_un_nivel(g, puntos):
    p = contorno(puntos)
    xs,ys = [q[0] for q in p],[q[1] for q in p]
    x,y = (max(xs)+min(xs))/2,(max(ys)+min(ys))/2
    ancho,fondo = max(xs)-min(xs),max(ys)-min(ys)
    h = 3.38
    fachada(g,p,h,1)
    prisma(g,p,h,h+.35,'#d6d9c5','#ded7c1')
    for s in (-1,1):
        g.cara([(x,y-fondo*.38,h+1.40),(x+s*ancho*.36,y-fondo*.38,h+.39),
                (x+s*ancho*.36,y+fondo*.38,h+.39),(x,y+fondo*.38,h+1.40)],
               '#c3ac8d' if s==1 else '#d7c9ac')


def pabellon_deportivo_un_nivel(g, puntos):
    p = contorno(puntos)
    h = 3.38
    fachada(g,p,h,1)
    prisma(g,p,h,h+.31,'#b7bcac','#e1e0cf')
    for a,b in pares(p):
        tira(g,a,b,.30,h+.48,'#f3efdc',.18)
    xs,ys = [q[0] for q in p],[q[1] for q in p]
    x,y = (max(xs)+min(xs))/2,(max(ys)+min(ys))/2
    for i in range(2):
        rect(g,x+(i-.5)*min((max(xs)-min(xs))*.2,4),y,1.65,1.05,h+.32,h+.87,'#b0b7a9')


def sendero_interior_m(g):
    a,b = Vector(plano((500,405.5))),Vector(plano((394,407)))
    u = (b-a).normalized()
    n = Vector((-u.y,u.x))
    largo = (b-a).length
    tira(g,tuple(a),tuple(b),2.10,.126,'#888e82')
    radio=.24
    for i in range(int(largo/(1.5*radio))):
        for j in range(-3,4):
            dx=.30+1.5*radio*i
            dy=math.sqrt(3)*radio*(j+.5*(i%2))
            if abs(dy)+radio>1.04 or dx+radio>largo:
                continue
            q=a+u*dx+n*dy
            puntos=[tuple(q+u*(radio-.009)*math.cos(k*math.pi/3)+
                          n*(radio-.009)*math.sin(k*math.pi/3)) for k in range(6)]
            pol(g,puntos,.132,['#b9bcae','#bfc1b3','#b4b9aa'][(i+j)%3])


def mesa_y_bancos_m(g):
    x,y = plano((395,405))
    cilindro(g,(x,y,.14),(x,y,.77),.23,.23,'#9b9e90',14)
    cilindro(g,(x,y,.77),(x,y,.88),.85,.85,'#aeb1a2',24)
    for sector in range(3):
        angulo=sector*2*math.pi/3
        for k in range(12):
            a=angulo-.52+k*1.04/12
            b=angulo-.52+(k+1)*1.04/12
            p=[(x+r*math.cos(t),y+r*math.sin(t)) for r,t in [(1.20,a),(1.63,a),(1.63,b),(1.20,b)]]
            prisma(g,p,.47,.59,'#9dA18f','#bec0af')
        for desplazamiento in (-.36,.36):
            t=angulo+desplazamiento
            q=(x+1.41*math.cos(t),y+1.41*math.sin(t))
            cilindro(g,(q[0],q[1],.14),(q[0],q[1],.47),.13,.13,'#9da18f',8)
