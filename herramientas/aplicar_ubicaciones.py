"""Transfiere las ubicaciones del estudio mediante la API local, sin reemplazar datos posteriores."""
import argparse,csv,getpass,json
from pathlib import Path
from urllib.request import Request,urlopen
from urllib.error import HTTPError
from decimal import Decimal
ap=argparse.ArgumentParser(description=__doc__)
ap.add_argument('--api',default='http://127.0.0.1:8080');ap.add_argument('--usuario',default='botanico');ap.add_argument('--aplicar',action='store_true',help='Guardar los movimientos; sin esta opción solo se muestra la propuesta.')
op=ap.parse_args();base=op.api.rstrip('/');token=None
def llamar(ruta,metodo='GET',datos=None):
    cab={'Content-Type':'application/json'}
    if token:cab['Authorization']='Bearer '+token
    req=Request(base+ruta,data=json.dumps(datos,ensure_ascii=False).encode('utf-8') if datos is not None else None,headers=cab,method=metodo)
    with urlopen(req,timeout=18) as r:
        b=r.read();return json.loads(b) if b else None
def coord(a,b):return a is not None and Decimal(str(a))==Decimal(str(b))
try:
    token=llamar('/api/auth/login','POST',{'usuario':op.usuario,'password':getpass.getpass('Contraseña: ')})['token']
    filas={a['numero']:a for a in llamar('/api/admin/arboles')}
    actualizados=0
    with (Path(__file__).resolve().parents[1]/'data'/'ubicaciones_orientativas.csv').open(encoding='utf-8') as f:
        for u in csv.DictReader(f):
            n=int(u['numero']);a=filas.get(n)
            if not a or a['nombreComun']!=u['especie']:print(f'#{n}: no coincide la especie; se conserva.');continue
            if coord(a.get('latitud'),u['latitud']) and coord(a.get('longitud'),u['longitud']):continue
            if not(coord(a.get('latitud'),u['latitud_anterior']) and coord(a.get('longitud'),u['longitud_anterior'])):
                print(f'#{n}: posición modificada posteriormente; se conserva.');continue
            actualizados+=1;print(f"#{n}: {u['zona']}, {u['latitud']}, {u['longitud']}")
            if op.aplicar:
                cuerpo={k:a.get(k) for k in ['especieId','nombrePersonalizado','dapCm','alturaM','areaBasalM2','volumenM3','estado','color','fotoUrl','notas']}
                cuerpo.update(latitud=float(u['latitud']),longitud=float(u['longitud']))
                llamar('/api/admin/arboles/'+str(a['id']),'PUT',cuerpo)
    print(f"{actualizados} movimientos "+('aplicados.' if op.aplicar else 'propuestos. Sin cambios.'))
except HTTPError as e:raise SystemExit(f'La API respondió con HTTP {e.code}; no se continúa.')
finally:
    if token:
        try:llamar('/api/auth/logout','POST')
        except OSError:pass
