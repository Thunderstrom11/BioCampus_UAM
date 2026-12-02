"""Primitivas de la maqueta. Ejes del archivo editable: X este, Y norte, Z arriba; unidades en metros."""
from collections import defaultdict
from math import sin, cos, pi, atan2, hypot, ceil
import random, math
import bpy
from mathutils import Vector
from mathutils.geometry import tessellate_polygon

def cc(h):
    if isinstance(h,tuple): return h
    h=h.lstrip('#');return tuple(int(h[i:i+2],16)/255 for i in (0,2,4))
def tono(c,k):
    return tuple(min(1,max(0,t*k)) for t in cc(c))
def plano(p):
    return ((p[0]-398)*.0056/850*108855,(461-p[1])*.0056/850*110623)
def contorno(p):
    pts=[]
    for v in p:
        if not pts or math.dist(v,pts[-1])>.012:pts.append(tuple(v))
    if len(pts)>2 and math.dist(pts[0],pts[-1])<.03:pts.pop()
    if sum(a[0]*b[1]-a[1]*b[0] for a,b in zip(pts,pts[1:]+pts[:1]))<0:pts.reverse()
    return pts
def pares(p):return zip(p,p[1:]+p[:1])
class Lote:
    def __init__(self):self.v=[];self.f=[];self.c=[];self.tabla={}
    def cara(self,p,c):
        c=tuple(round(n,3) for n in cc(c));ii=[]
        for v in p:
            pos=tuple(round(float(n),4) for n in v);key=(pos,c);i=self.tabla.get(key)
            if i is None:
                i=len(self.v);self.tabla[key]=i;self.v.append(pos);self.c.append(c)
            if not ii or ii[-1]!=i:ii.append(i)
        if len(ii)>2 and ii[-1]==ii[0]:ii.pop()
        if len(set(ii))==len(ii) and len(ii)>=3:self.f.append(ii)
    def objeto(self,nombre,coleccion,material):
        m=bpy.data.meshes.new(nombre);m.from_pydata(self.v,[],self.f);m.update()
        atr=m.color_attributes.new(name='Pigmento',type='BYTE_COLOR',domain='POINT')
        atr.data.foreach_set('color_srgb',[v for rgb in self.c for v in (*rgb,1.)])
        m.materials.append(material);o=bpy.data.objects.new(nombre,m);coleccion.objects.link(o);return o
def pol(g,pts,z,c):
    p=contorno(pts)
    if len(p)<3:return
    for ii in tessellate_polygon([[Vector((x,y,0)) for x,y in p]]):
        g.cara([(p[i][0],p[i][1],z) for i in ii],c)
def prisma(g,p,z0,z1,c,techo=None):
    p=contorno(p);pol(g,p,z1,techo or c)
    for a,b in pares(p):g.cara([(*a,z0),(*b,z0),(*b,z1),(*a,z1)],c)
def rect(g,x,y,an,fo,z0,z1,c,angle=0,techo=None):
    ux,uy=cos(angle),sin(angle);vx,vy=-uy,ux
    p=[(x+a*ux+b*vx,y+a*uy+b*vy) for a,b in [(-an/2,-fo/2),(an/2,-fo/2),(an/2,fo/2),(-an/2,fo/2)]]
    prisma(g,p,z0,z1,c,techo)
def tira(g,a,b,w,z,c,esp=0):
    x,y=a;u,v=b;L=hypot(u-x,v-y)
    if L<.005:return
    nx=-(v-y)*w/(2*L);ny=(u-x)*w/(2*L)
    p=[(x-nx,y-ny),(u-nx,v-ny),(u+nx,v+ny),(x+nx,y+ny)]
    if esp:prisma(g,p,z-esp,z,c)
    else:pol(g,p,z,c)
def anillo(g,x,y,r,w,z,c,n=32):
    p=[(x+r*cos(2*pi*i/n),y+r*sin(2*pi*i/n)) for i in range(n)]
    for a,b in pares(p):tira(g,a,b,w,z,c)
def cilindro(g,a,b,r0,r1,c,n=7):
    a,b=Vector(a),Vector(b);v=b-a
    if v.length<.001:return
    v.normalize();u=v.cross(Vector((0,0,1)) if abs(v.z)<.93 else Vector((0,1,0))).normalized();w=v.cross(u)
    p=[a+r0*(cos(i*2*pi/n)*u+sin(i*2*pi/n)*w) for i in range(n)];q=[b+r1*(cos(i*2*pi/n)*u+sin(i*2*pi/n)*w) for i in range(n)]
    for i in range(n):
        j=(i+1)%n;g.cara((p[i],p[j],q[j],q[i]),c)
    if r1>.002:g.cara(q,c)
def elipse(g,x,y,rx,ry,z,c,n=18):
    pol(g,[(x+rx*cos(2*pi*i/n),y+ry*sin(2*pi*i/n)) for i in range(n)],z,c)
def faja(g,p,z0,z1,c):
    for a,b in pares(contorno(p)):g.cara([(*a,z0),(*b,z0),(*b,z1),(*a,z1)],c)
def punto(a,b,t):return tuple(u+(v-u)*t for u,v in zip(a,b))
def elementos_cubierta(g,x,y,l,b,z,orient=0):
    # Celdas fotovoltaicas agrupadas por módulo, con pasillos técnicos entre filas.
    u=(cos(orient),sin(orient));v=(-u[1],u[0])
    def pt(a,f):return (x+a*u[0]+f*v[0],y+a*u[1]+f*v[1])
    n=max(1,int(l/3.65));m=max(1,int(b/2.7));lw=l/n;fw=b/m
    for i in range(n):
        for j in range(m):
            a=-l/2+i*lw+.11;f=-b/2+j*fw+.12
            p=[pt(a,f),pt(a+lw-.22,f),pt(a+lw-.22,f+fw-.24),pt(a,f+fw-.24)]
            g.cara([(*p[0],z),(*p[1],z),(*p[2],z+.20),(*p[3],z+.20)],['#345263','#375665','#3c5b6b'][(i+2*j)%3])
def fachada(g,p,h,pisos,oscuro=False):
    # Los frentes largos llevan galerías retiradas, parasoles continuos y pilares esbeltos.
    p=contorno(p);muro='#e7e4d4' if not oscuro else '#c4cfd0'
    prisma(g,p,.28,h,muro,'#e9e5d7')
    for a,b in pares(p):
        L=math.dist(a,b)
        if L<3:continue
        ux,uy=(b[0]-a[0])/L,(b[1]-a[1])/L;nx,ny=uy,-ux;th=atan2(uy,ux)
        n=max(1,int(L/3.8));mod=L/n
        for piso in range(pisos):
            z=.40+piso*(h-.35)/pisos;alto=(h-.35)/pisos
            def pt(t,ext,zv):return (a[0]+ux*t+nx*ext,a[1]+uy*t+ny*ext,zv)
            if L>=6:
                # Cristal continuo en el fondo; la retícula y el alero dan profundidad real.
                g.cara([pt(.5,.035,z+.7),pt(L-.5,.035,z+.7),pt(L-.5,.035,z+alto-.44),pt(.5,.035,z+alto-.44)],'#354e56' if oscuro else '#537477')
                for i in range(n):
                    t=.55+i*mod
                    g.cara([pt(t,.09,z+.68),pt(min(t+.19,L-.1),.09,z+.68),pt(min(t+.19,L-.1),.09,z+alto-.42),pt(t,.09,z+alto-.42)],'#c9d2c9')
                if L>=13:
                    ext=1.05 if oscuro or L>24 else .62;ctr=pt(L/2,ext*.48,0)
                    rect(g,*ctr[:2],L,ext,z+alto-.36,z+alto-.11,'#718886' if oscuro else '#a4ada0',th,'#e0dfd0')
                    for i in range(max(2,round(L/7))+1):
                        t=.3+(L-.6)*i/max(2,round(L/7));q=pt(t,ext*.89,0)
                        rect(g,*q[:2],.29,.29,z,z+alto-.13,'#e5e0cc',th)
                if oscuro and L>18:
                    g.cara([pt(.4,1.13,z+.8),pt(L-.4,1.13,z+.8),pt(L-.4,1.13,z+1.25),pt(.4,1.13,z+1.25)],'#829b9c')
            else:
                g.cara([pt(L*.2,.035,z+.7),pt(L*.8,.035,z+.7),pt(L*.8,.035,z+alto-.45),pt(L*.2,.035,z+alto-.45)],'#527476')
def boveda(g,x,y,an,fo,z,al):
    # Cerchas y cubierta curva del Jaguar Center.
    n=14
    for i in range(n):
        a=pi*i/n;b=pi*(i+1)/n;p=(x+an/2*cos(a),z+al*sin(a));q=(x+an/2*cos(b),z+al*sin(b))
        g.cara([(p[0],y-fo/2,p[1]),(p[0],y+fo/2,p[1]),(q[0],y+fo/2,q[1]),(q[0],y-fo/2,q[1])],tono('#d6ddd5',1-.055*cos(a)))
    for s in (-1,1):
        v=y+s*fo/2;q=[(x+an/2*cos(pi*i/n),v,z+al*sin(pi*i/n)) for i in range(n+1)];g.cara(q if s==-1 else q[::-1],'#c7d1c5')
    for k in range(1,9):
        v=y-fo/2+fo*k/9
        for i in range(n):
            a,b=pi*i/n,pi*(i+1)/n;pa=(x+an/2*cos(a),v,z+al*sin(a)+.05);pb=(x+an/2*cos(b),v,z+al*sin(b)+.05)
            g.cara([(pa[0],v-.075,pa[2]),(pb[0],v-.075,pb[2]),(pb[0],v+.075,pb[2]),(pa[0],v+.075,pa[2])],'#aebbb1')
