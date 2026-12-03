import {useEffect,useMemo,useRef,useState} from 'react'
import {ArrowLeft,Building2,Check,ChevronRight,Compass,Flag,Layers3,Leaf,MapPin,Minus,Plus,RotateCcw,Search,SquarePen,Trees,Undo2,X} from 'lucide-react'
import type {ArbolAdmin,ArbolDetalle,ArbolMapa,ObjetoCampus} from '../types'
import {api,ApiError} from '../api/client'
import {cerrarSesion,usuarioActual} from '../auth'
import {referencias} from '../map/geografia'
import {nombreEnPlano,referenciaPlano} from '../map/ubicacionesPlano'
import PlanoCampus from './PlanoCampus'
import FichaArbol3D from './FichaArbol3D'
import type {Anclaje3D,Cambio3D,iniciarVisor} from '../map/visor'

type Parada=keyof typeof referencias
const paradas:{id:Parada;nombre:string;icono:typeof Trees}[]=[
 {id:'general',nombre:'Todo el campus',icono:Layers3},{id:'arboretum',nombre:'Arboretum',icono:Trees},
 {id:'copernico',nombre:'Edificio Copérnico',icono:Building2},{id:'edificioM',nombre:'Edificio M',icono:Building2},{id:'deportes',nombre:'Complejo deportivo',icono:Flag},{id:'acceso',nombre:'Acceso al campus',icono:MapPin}]
const ubicado=(a:ArbolAdmin)=>a.latitud!=null&&a.longitud!=null&&Number.isFinite(a.latitud)&&Number.isFinite(a.longitud)
const alMapa=(a:ArbolAdmin):ArbolMapa=>({...a,latitud:a.latitud??0,longitud:a.longitud??0})
type Operacion={antes:ArbolAdmin;despues:ArbolAdmin}

export default function VistaInventario({arboles,ficha,cerrar,editable=false,onSesionExpirada}:{
 arboles:ArbolMapa[];ficha:(id:number)=>void;cerrar:()=>void;editable?:boolean;onSesionExpirada?:()=>void
}){
 const lienzo=useRef<HTMLCanvasElement>(null),visor=useRef<ReturnType<typeof iniciarVisor>|null>(null)
 const botonVolver=useRef<HTMLButtonElement>(null)
 const [estado,cambiar]=useState<'carga'|'listo'|'plano'>('carga'),[aviso,avisar]=useState(''),[parada,elegir]=useState<Parada>('general')
 const [id,poner]=useState<number|null>(null),[panel,abrir]=useState(false)
 const [detalle,ponerDetalle]=useState<ArbolDetalle|null>(null),[anclaje,anclar]=useState<Anclaje3D|null>(null)
 const [editar,modoEditor]=useState(editable),[inventario,ponerInventario]=useState<ArbolAdmin[]>([]),[cargado,cargaInventario]=useState(false)
 const [publicos,ponerPublicos]=useState<ArbolMapa[]|null>(null)
 const [busqueda,buscar]=useState(''),[limite,ampliar]=useState(60),[cambio,ponerCambio]=useState<Cambio3D|null>(null)
 const [guardando,guardarEstado]=useState(false),[historial,ponerHistorial]=useState<Operacion[]>([]),[ajuste,ponerAjuste]=useState(0)
 const usuario=usuarioActual(),autorizado=usuario?.rol==='ADMIN'||usuario?.rol==='BOTANICO'
 const lista=useMemo(()=>editar&&cargado?inventario.filter(ubicado).map(alMapa):(publicos??arboles),[editar,cargado,inventario,publicos,arboles])
 const listaRef=useRef(lista),editorRef=useRef(editar)
 listaRef.current=lista;editorRef.current=editar
 const funciones=useRef({guardar:()=>{},deshacer:()=>{}})
 const seleccion=lista.find(a=>a.id===id)??(inventario.find(a=>a.id===id)?alMapa(inventario.find(a=>a.id===id)!):null)
 const todosSinUbicar=inventario.filter(a=>!ubicado(a))
 const sinUbicar=todosSinUbicar.filter(a=>{
   const t=busqueda.trim().toLocaleLowerCase('es')
   return !t||String(a.numero).includes(t)||(nombreEnPlano(a)+' '+a.nombreComun+' '+a.nombreCientifico+' '+(a.nombrePersonalizado??'')).toLocaleLowerCase('es').includes(t)
 })
 function error(e:unknown){
   if(e instanceof ApiError&&e.status===401){cerrarSesion();if(onSesionExpirada)onSesionExpirada();else window.location.assign('/login');return}
   avisar(e instanceof Error?e.message:'No se pudo completar la operación.')
 }
 async function cargarInventario(){
   try{ponerInventario(await api.get<ArbolAdmin[]>('/api/admin/arboles'));cargaInventario(true)}catch(e){error(e)}
 }
 useEffect(()=>{botonVolver.current?.focus()},[])
 useEffect(()=>{if(editar)void cargarInventario()},[editar])
 useEffect(()=>{ampliar(60)},[busqueda])
 useEffect(()=>{
   if(id===null){ponerDetalle(null);return}
   let vivo=true;ponerDetalle(null)
   api.get<ArbolDetalle>('/api/publico/arboles/'+id).then(d=>{if(vivo)ponerDetalle(d)}).catch(()=>{if(vivo)avisar('No se pudieron cargar los datos complementarios del árbol.')})
   return()=>{vivo=false}
 },[id])
 useEffect(()=>{
   let vivo=true,control:ReturnType<typeof iniciarVisor>|null=null
   const fallback=()=>{if(vivo){cambiar('plano');queueMicrotask(()=>{control?.cerrar();control=null;visor.current=null})}}
   ;(async()=>{try{
     const [mod,objetos]=await Promise.all([import('../map/visor'),api.get<ObjetoCampus[]>('/api/publico/objetos-3d').catch(()=>{if(vivo)avisar('No se pudieron cargar los objetos adicionales.');return []})])
     if(!vivo||!lienzo.current)return
     control=mod.iniciarVisor(lienzo.current,listaRef.current,objetos,{
       seleccionar:poner,editable:()=>editorRef.current,
       anclar:p=>anclar(prev=>{
         if(!p)return prev===null?prev:null
         return prev&&prev.visible===p.visible&&prev.derecha===p.derecha&&prev.ancho===p.ancho&&prev.alto===p.alto&&Math.abs(prev.x-p.x)<.5&&Math.abs(prev.y-p.y)<.5&&Math.abs(prev.minX-p.minX)<.5&&Math.abs(prev.maxX-p.maxX)<.5?prev:p
       }),
       cambio:ponerCambio,guardar:()=>funciones.current.guardar(),deshacer:()=>funciones.current.deshacer(),
       aviso:avisar,listo:()=>{if(vivo)cambiar('listo')},
       fallo:fatal=>fatal?fallback():avisar('Un modelo de especie no está disponible; se conserva el porte del registro.')
     });visor.current=control
   }catch{fallback()}})()
   return()=>{vivo=false;control?.cerrar();control=null;visor.current=null}
 },[])
 useEffect(()=>{visor.current?.sincronizar(lista)},[lista,estado])
 useEffect(()=>{visor.current?.ajustar(ajuste)},[ajuste,estado])
 async function trasladar(a:ArbolAdmin,latitud:number|null,longitud:number|null){
   return api.patch<ArbolAdmin>('/api/admin/arboles/'+a.id+'/ubicacion',{
     latitud,longitud,latitudAnterior:a.latitud??null,longitudAnterior:a.longitud??null
   })
 }
 function reemplazar(a:ArbolAdmin){ponerInventario(prev=>prev.map(b=>b.id===a.id?a:b))}
 async function guardar(){
   if(!editar||!cambio||!cambio.valido||!cambio.cambiado||guardando)return
   const antes=inventario.find(a=>a.id===cambio.id);if(!antes)return
   guardarEstado(true);visor.current?.bloquear(true);avisar('')
   try{
     const despues=await trasladar(antes,cambio.latitud,cambio.longitud)
     reemplazar(despues);visor.current?.aceptar(alMapa(despues));ponerCambio(null)
     ponerHistorial(prev=>[...prev.slice(-19),{antes,despues}])
     avisar('Ubicación de #'+antes.numero+' guardada. Su ficha y el total del inventario se conservan.')
   }catch(e){error(e)}finally{guardarEstado(false);visor.current?.bloquear(false)}
 }
 async function quitar(){
   if(!editar||!seleccion||guardando||cambio)return
   const antes=inventario.find(a=>a.id===id);if(!antes||!ubicado(antes))return
   if(!window.confirm('¿Devolver el árbol #'+antes.numero+' a la caja de árboles por colocar? Se conservarán su registro y sus datos.'))return
   guardarEstado(true);visor.current?.bloquear(true)
   try{
     const despues=await trasladar(antes,null,null);reemplazar(despues)
     ponerHistorial(prev=>[...prev.slice(-19),{antes,despues}])
     avisar('Árbol #'+antes.numero+' devuelto a la caja. El registro sigue en el inventario.')
   }catch(e){error(e)}finally{guardarEstado(false);visor.current?.bloquear(false)}
 }
 async function deshacer(){
   if(!editar||guardando)return
   if(cambio){visor.current?.cancelar();return}
   const op=historial.at(-1);if(!op)return
   guardarEstado(true);visor.current?.bloquear(true)
   try{
     const a=await trasladar(op.despues,op.antes.latitud??null,op.antes.longitud??null)
     reemplazar(a);ponerHistorial(prev=>prev.slice(0,-1));avisar('Último cambio de ubicación deshecho.')
   }catch(e){error(e)}finally{guardarEstado(false);visor.current?.bloquear(false)}
 }
 funciones.current={guardar:()=>{void guardar()},deshacer:()=>{void deshacer()}}
 function volver(){
   if(guardando)return
   if(cambio?.cambiado&&!window.confirm('Hay una ubicación sin guardar. ¿Salir y descartar la vista previa?'))return
   visor.current?.cancelar();cerrar()
 }
 function cambiarEdicion(){
   if(guardando)return
   if(editar){
     if(cambio?.cambiado&&!window.confirm('¿Descartar la ubicación sin guardar y salir de la edición?'))return
     visor.current?.cancelar();ponerPublicos(inventario.filter(ubicado).map(alMapa));modoEditor(false)
   }else if(autorizado){modoEditor(true);abrir(true)}
 }
 function visitar(k:Parada){elegir(k);visor.current?.vista(k);abrir(false)}
 function colocar(a:ArbolAdmin,x?:number,y?:number){avisar('');visor.current?.colocar(alMapa(a),x,y);abrir(false)}
 return <section className={'atlas-bio '+(editable?'editor-campus-completo':'')} aria-label={editar?'Editor 3D del inventario':'Recorrido del campus'} aria-describedby="nota-precision-campus">
  <header className="atlas-cab"><div className="atlas-marca"><span><Leaf size={22}/></span><div><p className="ceja">BioCampus · UAM</p><b>{editar?'Editor del inventario 3D':'Atlas del campus'}</b></div></div>
    <div className="atlas-acciones-cab">
      {autorizado&&!editable&&<button className="atlas-volver" disabled={guardando} onClick={cambiarEdicion}><SquarePen size={15}/>{editar?'Terminar edición':'Editar ubicaciones'}</button>}
      <button className="atlas-volver" ref={botonVolver} disabled={guardando} onClick={volver}><ArrowLeft size={16}/>{editable?'Volver al panel':'Volver al mapa'}</button>
    </div></header>
  <div className="atlas-cuerpo"><aside className={'atlas-guia '+(panel?'abierta':'')}>
    <button className="guia-movil" aria-expanded={panel} onClick={()=>abrir(!panel)}><Compass size={18}/>{editar?'Inventario y colocación':'Explorar el campus'}<ChevronRight size={16}/></button>
    <div className="atlas-contenido"><p className="ceja">{editar?'Ubicaciones del inventario':'Guía de recorrido'}</p><h1>Campus UAM</h1>
      <p className="atlas-lugar"><MapPin size={14}/> Managua, Nicaragua</p>
      <p className="atlas-texto">{editar?'Selecciona un árbol para moverlo, o toma uno de la caja y colócalo en el terreno.':'Selecciona cualquier árbol del modelo para consultar su ficha junto a la copa.'}</p>
      <p className="ceja atlas-seccion">Puntos de interés</p><nav aria-label="Puntos de interés">
        {paradas.map(({id:k,nombre,icono:Icono},i)=><button key={k} disabled={estado!=='listo'} aria-pressed={parada===k} onClick={()=>visitar(k)}><Icono size={16}/><span>{nombre}</span><small>0{i+1}</small></button>)}</nav>
      <label className="ceja atlas-seccion" htmlFor="explorar-arbol">Inventario · {lista.length} ubicados{editar&&cargado?' de '+inventario.length:''}</label>
      <select id="explorar-arbol" value={id??''} disabled={estado!=='listo'||guardando||!!cambio} onChange={e=>{const a=lista.find(t=>t.id===Number(e.target.value));if(a){visor.current?.enfocar(a);abrir(false)}else visor.current?.seleccionar(null)}}>
        <option value="">Elegir un árbol ubicado…</option>{[...lista].sort((a,b)=>nombreEnPlano(a).localeCompare(nombreEnPlano(b),'es')||a.numero-b.numero).map(a=><option key={a.id} value={a.id}>{nombreEnPlano(a)} · #{a.numero}</option>)}</select>
      {editar&&<section className="caja-arboles-3d" aria-label="Caja de árboles registrados sin ubicación">
        <div className="caja-titulo-3d"><h2><Trees size={17}/> Por colocar <span>{todosSinUbicar.length}</span></h2><button aria-label="Recargar inventario" title="Recargar inventario" disabled={guardando||!!cambio} onClick={()=>{visor.current?.seleccionar(null);void cargarInventario()}}><RotateCcw size={14}/></button></div>
        <label className="buscar-caja-3d"><Search size={15}/><input aria-label="Buscar árbol por número o especie" value={busqueda} onChange={e=>buscar(e.target.value)} placeholder="Número o especie"/></label>
        <p className="ayuda-caja-3d">Registros existentes. Arrastra uno al terreno o pulsa su tarjeta.</p>
        <details className="guia-estudio-3d"><summary>Mapa del estudio · agosto de 2024</summary>
          <a href="/referencias/mapa-estudio-inventario.png" target="_blank" rel="noreferrer"><img src="/referencias/mapa-estudio-inventario.png" alt="Mapa original de árboles dispersos, alineaciones y tres áreas de arboretum de la UAM"/><span>Abrir mapa de referencia ↗</span></a>
          <small>INAFOR · Ing. Emilio Romero. Figura 1 del estudio de inventario. Los símbolos no indican números individuales de registro.</small></details>
        {!cargado&&<p role="status">Cargando inventario…</p>}
        <ul>{sinUbicar.slice(0,limite).map(a=><li key={a.id}><button disabled={estado!=='listo'||guardando||!!cambio}
          draggable={estado==='listo'&&!guardando&&!cambio}
          onDragStart={e=>{e.dataTransfer.setData('application/x-biocampus-arbol',String(a.id));e.dataTransfer.effectAllowed='copy'}}
          onClick={()=>colocar(a)}><Trees size={24}/><span><b>#{a.numero} · {a.nombreComun}</b><em>{a.nombreCientifico}</em><small>{a.alturaM??'—'} m · DAP {a.dapCm??'—'} cm</small></span><Plus size={14}/></button></li>)}</ul>
        {sinUbicar.length>limite&&<button className="caja-mas-3d" onClick={()=>ampliar(limite+60)}>Mostrar más ({sinUbicar.length-limite})</button>}
        {cargado&&!sinUbicar.length&&<p className="ayuda-caja-3d">{busqueda?'No hay registros con ese filtro.':'Todos los registros tienen ubicación.'}</p>}
      </section>}
      <p className="nota-atlas"><Trees size={15}/> Cada árbol tiene un registro seleccionable. Las hileras propuestas se indican en su ficha; quedan fuera del censo de 2024.</p>
    </div></aside>
    <div className="atlas-escenario" onDragOver={e=>{if(editar&&e.dataTransfer.types.includes('application/x-biocampus-arbol')){e.preventDefault();e.dataTransfer.dropEffect='copy'}}}
      onDrop={e=>{e.preventDefault();if(!editar)return;const a=inventario.find(a=>a.id===Number(e.dataTransfer.getData('application/x-biocampus-arbol'))&&!ubicado(a));if(a)colocar(a,e.clientX,e.clientY)}}>
      <div className="atlas-folio"><span/>{editar?'EDICIÓN DE UBICACIONES':'INVENTARIO INTERACTIVO'} · {lista.length} REGISTROS · {lista.filter(a=>referenciaPlano(a.id)?.esPropuesta).length} PROPUESTAS</div>
      {estado==='plano'?<><PlanoCampus arboles={lista} ficha={ficha}/><p className="atlas-estado" role="status">El modo 3D no está disponible. La edición requiere WebGL; el plano permite consultar las fichas.</p></>:
        <><canvas ref={lienzo} tabIndex={0} aria-label={editar?'Modelo 3D editable. Selecciona un árbol; usa G para moverlo y Escape para cancelar.':'Maqueta del campus. Selecciona un árbol; arrastra para girar; usa las flechas para desplazarte.'}/>
          {estado==='carga'&&<p className="atlas-estado" role="status">Abriendo la maqueta…</p>}
          {seleccion&&!cambio&&<FichaArbol3D arbol={seleccion} detalle={detalle?.id===seleccion.id?detalle:null} anclaje={anclaje} editar={editar} ocupado={guardando||!!cambio}
            cerrar={()=>visor.current?.seleccionar(null)} mover={()=>visor.current?.mover(seleccion.id)} quitar={()=>{void quitar()}}/>}
          {editar&&estado==='listo'&&<div className="herramientas-editor-3d">
            <button disabled={guardando||(!historial.length&&!cambio)} onClick={()=>{void deshacer()}} title="Deshacer la última ubicación"><Undo2 size={15}/> Deshacer</button>
            <label>Ajuste <select aria-label="Ajuste de movimiento en metros" value={ajuste} onChange={e=>ponerAjuste(Number(e.target.value))}><option value={0}>Libre</option><option value={.1}>0,1 m</option><option value={.5}>0,5 m</option><option value={1}>1 m</option></select></label>
          </div>}
          {cambio&&editar&&<div className={'confirmar-ubicacion-3d '+(!cambio.valido?'ubicacion-invalida':'')} role="status">
            <div><b>{cambio.nuevo?'Colocar':'Mover'} #{inventario.find(a=>a.id===cambio.id)?.numero}</b><span>{!cambio.valido?'Elige terreno libre, separado de edificios y galerías.':cambio.latitud.toFixed(6)+', '+cambio.longitud.toFixed(6)}</span><small>Vista previa · G mover · X/Z limitar eje · Flechas 0,5 m · Shift 0,1 m</small></div>
            <button disabled={guardando} onClick={()=>visor.current?.cancelar()}><X size={15}/> Cancelar</button>
            <button className="guardar-ubicacion-3d" disabled={guardando||!cambio.valido||!cambio.cambiado} onClick={()=>{void guardar()}}><Check size={16}/>{guardando?'Guardando…':'Guardar ubicación'}</button>
          </div>}
          <div className="atlas-herramientas"><button title="Acercar" aria-label="Acercar" onClick={()=>visor.current?.acercar(.80)}><Plus size={18}/></button><button title="Alejar" aria-label="Alejar" onClick={()=>visor.current?.acercar(1.25)}><Minus size={18}/></button><button title="Restablecer vista" aria-label="Restablecer vista" onClick={()=>visitar('general')}><RotateCcw size={16}/></button></div></>}
      <div className="atlas-pie"><span>{editar?'Selecciona un árbol · Mover con flechas del gizmo o G · Esc cancelar · Enter guardar':'Arrastra para girar · Rueda o pellizco para acercar · Selecciona un árbol para ver sus datos'}</span><a style={{pointerEvents:'auto'}} href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap</a></div>
    </div></div>
    <footer className="atlas-nota-visual"><small id="nota-precision-campus">Distribución propuesta según las zonas del plano del usuario. Identidades pendientes de cotejo; copas ilustrativas.</small></footer>
  {aviso&&<div className="aviso-atlas aviso-cerrable-3d" role="status"><span>{aviso}</span><button onClick={()=>avisar('')} aria-label="Cerrar aviso"><X size={15}/></button></div>}
 </section>
}
