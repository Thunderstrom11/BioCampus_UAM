"""Detalles cotejados con fotografías de la UAM, el observatorio y el Jaguar Stadium."""
def tecla(g,txt,pos,tam,col,angulo=0):
    curva=bpy.data.curves.new('Letras de maqueta','FONT');curva.body=txt;curva.align_x='CENTER';curva.size=tam;curva.extrude=.018;curva.resolution_u=3
    ob=bpy.data.objects.new('Letras provisionales',curva);cd.objects.link(ob);ob.location=pos;ob.rotation_euler=(pi/2,0,angulo)
    bpy.context.view_layer.update();ev=ob.evaluated_get(bpy.context.evaluated_depsgraph_get());me=ev.to_mesh();me.calc_loop_triangles()
    for tr in me.loop_triangles:g.cara([tuple(ev.matrix_world @ me.vertices[i].co) for i in tr.vertices],col)
    ev.to_mesh_clear();bpy.data.objects.remove(ob,do_unlink=True);bpy.data.curves.remove(curva)
def cober(g,x,y,z,r):
    cilindro(g,(x,y,z),(x,y,z+.38),r*1.08,r*1.08,'#a9b4b4',24)
    for i in range(24):
        a=i*2*pi/24;b=(i+1)*2*pi/24
        for j in range(6):
            def v(t,k):
                e=k*pi/12;return (x+r*cos(e)*cos(t),y+r*cos(e)*sin(t),z+.38+r*sin(e))
            g.cara([v(a,j),v(b,j),v(b,j+1),v(a,j+1)],['#d8dddb','#e3e6e2','#bbc8cb','#d2dddd'][i%4])
    for i in range(13):
        a=i*pi/13;b=(i+1)*pi/13
        cilindro(g,(x+r*cos(a),y,z+.38+r*sin(a)),(x+r*cos(b),y,z+.38+r*sin(b)),.06,.06,'#80969a',5)
def observatorio(g,x,y,an,fo,h):
    xx=x+an*.408
    rect(g,xx,y,an*.157,fo*.91,h+2.95,h+5.75,'#e0e5df')
    rect(g,xx,y,an*.164,fo*.94,h+5.75,h+5.98,'#a9b9b5')
    cober(g,xx,y,h+5.98,min(an*.055,fo*.27))
    for s in (-1,1):
        yy=y+s*fo*.457
        for i in range(3):
            xw=xx+(i-1)*2;g.cara([(xw-.52,yy, h+3.6),(xw+.52,yy,h+3.6),(xw+.52,yy,h+5.22),(xw-.52,yy,h+5.22)],'#536a79')
    # Celosía en la azotea observada en la vista oblicua del edificio.
    for lado in (-1,1):
        yy=y+lado*fo*.36
        rect(g,x-an*.12,yy,an*.70,.13,h+.72,h+1.69,'#c4ccc4')
    for i in range(27):
        tx=x-an*.46+i*an*.70/26;rect(g,tx,y,.115,fo*.74,h+1.67,h+1.82,'#d8dcd2')
    # Cara de la torre: inscripción y medallón institucional simplificado.
    tx=xx+an*.083+.025
    tecla(g,'UAM',(tx,y-.4,h+.9),1.25,'#937442',pi/2)
    tecla(g,'COPÉRNICO',(tx,y,h-2.15),.58,'#726747',pi/2)
def frente_principal(g,ps,h):
    xx=max(q[0] for q in ps);ys=[v[1] for v in ps];y=(max(ys)+min(ys))/2
    rect(g,xx+.44,y,.82,8.7,.24,h+.24,'#e4e5dc')
    for s in [-1,0,1]:rect(g,xx+.87,y+s*1.45,.12,1.29,.58,3.04,'#54888a')
    for i in range(3):rect(g,xx+1.18+i*.35,y,.70,6.3,.15,.53-i*.11,'#d2d2c2')
    tecla(g,'UNIVERSIDAD AMERICANA',(xx+.87,y,3.67),.48,'#937743',pi/2)
def muro_curvo_acceso(g,x,y):
    # Cerrar el espesor existente de 0,42 m, incluidos reverso y extremos.
    n=26;an=16;z0=.02
    def vert(t):
        return (x+t*an/2,y+.85*t*t,2.80+.85*(1-t*t))
    for i in range(n):
        a=-1+2*i/n;b=-1+2*(i+1)/n
        v,w=vert(a),vert(b)
        va=(v[0],v[1],z0);wa=(w[0],w[1],z0)
        vb=(v[0],v[1]+.42,v[2]);wb=(w[0],w[1]+.42,w[2])
        vab=(v[0],v[1]+.42,z0);wab=(w[0],w[1]+.42,z0)
        g.cara([va,wa,w,v],'#e6e4d6')
        g.cara([wab,vab,vb,wb],'#e6e4d6')
        g.cara([v,w,wb,vb],'#d0d0c4')
        g.cara([wa,va,vab,wab],'#d0d0c4')
        if i==0:g.cara([vab,va,v,vb],'#e6e4d6')
        if i==n-1:g.cara([wa,wab,wb,w],'#e6e4d6')

def entrada(g,x,y):
    muro_curvo_acceso(g,x,y)
    tecla(g,'UNIVERSIDAD AMERICANA',(x,y-.03,.94),.92,'#9c6c41')
    cilindro(g,(x,y+.04,2.75),(x,y-.06,2.75),.47,.47,'#987843',18)
    # Los árboles del acceso se colocan exclusivamente desde el inventario.
    # No incrustar palmeras decorativas sin registro en el mobiliario.
    for i in range(13):copa(g,x-7+i*1.14,y-.37,.52,.81,.51,.51,'#658152',886+i,5)
def estadio(g):
    bx,by=plano((317,539))
    for s in (-1,1):rect(g,bx+s*3.5,by,.26,.34,.14,4.45,'#586c71')
    rect(g,bx,by,9.5,.39,3.1,7.55,'#2f557c');rect(g,bx,by-.22,9.14,.12,3.34,6.4,'#33444b')
    tecla(g,'JAGUAR STADIUM',(bx,by-.22,6.68),.87,'#e5eada')
    tecla(g,'LOCAL     VISITA',(bx,by-.30,5.45),.51,'#bfd1cc')
    tecla(g,'0            0',(bx,by-.31,4.04),1.02,'#e7b07d')
    # Graderías y asientos azules que se observan en las fotos del estadio habilitado.
    for px,py,giro in [(182,600,pi/2),(182,576,pi/2),(215,635,0)]:
        x,y=plano((px,py));u,v=cos(giro),sin(giro)
        for j in range(4):
            cx=x-j*.77*v;cy=y+j*.77*u;z=.35+j*.39
            rect(g,cx,cy,11,.82,.16,z,'#b5bdad',giro)
            for k in range(13):
                sx=cx+(k-6)*.78*u;sy=cy+(k-6)*.78*v
                rect(g,sx,sy,.53,.43,z,z+.18,'#497ca7',giro)
                rect(g,sx-.19*v,sy+.19*u,.54,.11,z+.15,z+.52,'#4078a5',giro)
        for i in (-1,1):
            xx=x+i*5.5*u-3.3*v;yy=y+i*5.5*v+3.3*u;cilindro(g,(xx,yy,.2),(xx,yy,2.5),.06,.06,'#4e817b',6)
