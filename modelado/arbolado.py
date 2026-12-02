"""Copas esquemáticas: los portes son interpretativos, no diagnósticos botánicos."""
def copa(g,x,y,z,rx,ry,rz,color,semilla,n=8):
    azar=random.Random(semilla); fase=azar.random()*pi
    aros=[]
    for nivel,f,rad in [(0,-.79,.61),(1,-.30,.98),(2,.32,.95),(3,.74,.62)]:
        aro=[]
        for i in range(n):
            t=2*pi*i/n+fase+(nivel%2)*.25; k=rad*azar.uniform(.87,1.10)
            aro.append((x+rx*k*cos(t),y+ry*k*sin(t),z+rz*(f+azar.uniform(-.10,.09))))
        aros.append(aro)
    for j in range(3):
        for i in range(n):
            k=(i+1)%n;c=tono(color,(.79+j*.075)*azar.uniform(.94,1.09))
            p,q=aros[j],aros[j+1];g.cara((p[i],p[k],q[k]),c);g.cara((p[i],q[k],q[i]),tono(c,azar.uniform(.96,1.05)))
    for i in range(n):
        k=(i+1)%n;g.cara((aros[-1][i],aros[-1][k],(x+.12*rx,y,z+rz)),tono(color,azar.uniform(.98,1.10)))
        g.cara((aros[0][k],aros[0][i],(x,y,z-rz)),tono(color,.72))
TIPOS=['Frondosa','Aparasolada','Frutal','Columnar','Pino','FlorRosada','FlorDorada','Pionera','Palmera']
def tipo_arbol(nombre):
    if nombre=='Pino':return 'Pino'
    if nombre in ('Genízaro','Guanacaste negro','Guanacaste blanco','Ceiba','Ceibón'):return 'Aparasolada'
    if nombre in ('Mango','Aguacate','Guayaba','Laurel de la India'):return 'Frutal'
    if nombre in ('Roble','Macuelizo'):return 'FlorRosada'
    if nombre=='Cañafístola':return 'FlorDorada'
    if nombre in ('Eucalipto','Laurel','Cedro real'):return 'Columnar'
    if nombre in ('Guarumo','Marango','Leucaena','Chilca'):return 'Pionera'
    return 'Frondosa'
def arbol(g,tipo,x,y,h,semilla,contexto=False):
    rng=random.Random(semilla);fase=rng.uniform(0,6.28);tronco='#887158'
    if tipo=='Palmera':
        cilindro(g,(x,y,0),(x+.035*h,y,h*.87),h*.031,h*.02,'#9b8661',7)
        for j in range(10):
            t=j*2*pi/10+fase;u,v=cos(t),sin(t);l=h*rng.uniform(.29,.46);w=h*.053
            a=(x+.035*h,y,h*.86);b=(a[0]+u*l*.45,a[1]+v*l*.45,h*.99);c=(a[0]+u*l,a[1]+v*l,h*.65)
            for s in [-1,1]:g.cara((a,(b[0]-v*w*s,b[1]+u*w*s,b[2]-.05*h),c,b),'#6c9860' if s>0 else '#537f56')
        return
    if tipo=='Pino':
        # El remate queda dentro de la última copa cónica, sin asomar como un tocón.
        cilindro(g,(x,y,0),(x,y,h*.91),h*.032,h*.006,tronco,7)
        for j,(zz,rr,hh) in enumerate([(.26,.23,.34),(.43,.20,.32),(.57,.16,.29),(.71,.12,.29)]):
            pp=[(x+h*rr*(1+.07*sin(i*7))*cos(i*2*pi/10+fase+j*.3),y+h*rr*sin(i*2*pi/10+fase+j*.3),h*(zz+.018*cos(i*3))) for i in range(10)]
            for i in range(10):g.cara((pp[i],pp[(i+1)%10],(x,y,h*(zz+hh))),tono('#436e59',.92+j*.04+.07*sin(i+fase)))
        return
    m={'Aparasolada':(.51,.68,.21,'#68954c'), 'Frondosa':(.34,.66,.28,'#639057'),'Frutal':(.34,.61,.31,'#528956'),'Columnar':(.22,.63,.35,'#739988'),'FlorRosada':(.33,.67,.24,'#ae8c89'),'FlorDorada':(.29,.63,.28,'#baaa57'),'Pionera':(.28,.70,.23,'#88a767')}
    radio,medio,hh,col=m[tipo]
    if contexto:col=tono(col,.89+rng.random()*.08)
    bx=x+.027*h*cos(fase);by=y+.027*h*sin(fase);z=h*(medio-.20)
    cilindro(g,(x,y,.01),(bx,by,z),h*(.046 if tipo=='Aparasolada' else .029),h*.021,tronco,7)
    if tipo=='Aparasolada':
        for j in range(5):
            t=fase+2*pi*j/5;g.cara(((x+.12*h*cos(t),y+.12*h*sin(t),.04),(x+.03*h*cos(t+.6),y+.03*h*sin(t+.6),.05),(bx,by,h*.24)),tono(tronco,.87))
    n=4 if contexto else (6 if tipo=='Aparasolada' else 5)
    for j in range(n):
        t=fase+j*2*pi/n;ex=x+cos(t)*h*radio*.58;ey=y+sin(t)*h*radio*.58;ez=h*(medio+rng.uniform(-.06,.04))
        cilindro(g,(bx,by,z*.90),(ex,ey,ez),h*.016,h*.005,tronco,5)
        copa(g,ex,ey,ez,h*radio*rng.uniform(.58,.77),h*radio*rng.uniform(.61,.78),h*hh*rng.uniform(.73,1.04),tono(col,rng.uniform(.87,1.09)),semilla+j*17,5 if contexto else 7)
    copa(g,bx,by,h*(1-hh*.82),h*radio*.70,h*radio*.72,h*hh*.82,tono(col,1.05),semilla+84,6 if contexto else 8)
