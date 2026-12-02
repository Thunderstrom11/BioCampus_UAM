"""Galerías de Copérnico y pórticos del recinto deportivo, interpretados a partir de las fotografías."""
def galerias_copernico(g,x,y,an,fo,h):
    rect(g,x,y,an-.8,fo-2.4,.24,h,'#dedfd7',0,'#e1e1d8')
    for nivel in range(3):
        base=.32+nivel*(h-.32)/3;tope=base+(h-.32)/3
        for lado in (-1,1):
            yy=y+lado*(fo/2-1.18);ext=y+lado*(fo/2+.34)
            for i in range(16):
                xx=x-an*.46+i*(an*.90/15)
                rect(g,xx,yy,1.87,.07,base+1.0,base+2.46,'#4b6269')
                rect(g,xx+.22,yy+lado*.06,.09,.08,base+1,base+2.46,'#d2d9d3')
                if i%2==0:rect(g,xx+1.49,yy,1.02,.11,base+.10,base+2.51,'#879b9b')
                if i%2==0:rect(g,xx,ext,.27,.28,base,tope,'#e5e4dc')
            rect(g,x,ext-lado*.58,an,1.75,tope-.32,tope-.06,'#adb6b0',0,'#e6e7dd')
            if nivel:
                rect(g,x,ext,an,.19,base+.08,base+.74,'#c1c9c5')
                for z in [.88,1.13]:rect(g,x,ext,an,.08,base+z,base+z+.052,'#719090')
        # Núcleos laterales menos abiertos que las fachadas largas.
        for s in (-1,1):
            rect(g,x+s*an/2,y,.42,fo*.99,base,tope,'#d5d9d2')
            for i in [-1,1]:rect(g,x+s*(an/2+.23),y+i*fo*.29,.10,1.15,base+1.0,base+2.33,'#5b7578')
    # Cubiertas solares lineales enfrente de la fachada sur, como en las tomas oblicuas.
    yy=y-fo/2-7.6
    for i in (-1,1):
        xx=x+i*an*.215;w=an*.40
        for j in [-.44,0,.44]:rect(g,xx+w*j,yy,.20,.29,.14,2.67,'#8d9a94')
        rect(g,xx,yy,w,3.65,2.64,2.78,'#9ca9a5')
        elementos_cubierta(g,xx,yy,w*.985,3.48,2.80)
def pabellon_deportivo(g,x,y,an,fo,h):
    # Los laterales dejan ver los pilares y el suelo, como en las fotografías del recinto.
    rect(g,x,y,an,fo,.16,.45,'#b5b4a6',0,'#95a6a1')
    rect(g,x,y,an*.63,fo*.78,.45,.48,'#ceab6c')
    for q in [-1,1]:
        yy=y+q*fo*.28;rect(g,x,yy,an*.23,fo*.18,.48,.49,'#698c9d')
    for s in (-1,1):
        xx=x+s*an/2
        rect(g,xx,y,.27,fo,.45,2.48,'#b4c2b8')
        for j in range(9):
            yy=y-fo/2+j*fo/8
            rect(g,xx,yy,.43,.47,.45,h,'#7d9d99')
            if j<8:
                cilindro(g,(xx,yy,h-2.5),(xx,yy+fo/8,h-.15),.073,.073,'#899d9a',5)
                cilindro(g,(xx,yy,h-.15),(xx,yy+fo/8,h-2.5),.073,.073,'#899d9a',5)
        rect(g,xx,y,.35,fo,h-.45,h,'#879d96')
    for s in (-1,1):
        yy=y+s*fo/2
        for j in range(7):
            xx=x-an/2+j*an/6
            rect(g,xx,yy,.35,.42,.45,h,'#8da9a2')
            if j!=6 and j not in (2,3):rect(g,xx+an/12,yy,an/6,.21,.45,2.35,'#bac8b9')
    boveda(g,x,y,an+1.5,fo+1.45,h,3.05)
