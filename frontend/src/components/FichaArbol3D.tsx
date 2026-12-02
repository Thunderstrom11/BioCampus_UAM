import {Move, X, MapPinOff} from 'lucide-react'
import {useEffect,useRef,useState} from 'react'
import type {ArbolDetalle, ArbolMapa} from '../types'
import type {Anclaje3D} from '../map/visor'
import {urlArchivo} from '../api/client'
import {referenciaVideo,ubicacionDesdeVideo} from '../map/ubicacionesVideo'
import {referenciaPlano,nombreEnPlano} from '../map/ubicacionesPlano'

export default function FichaArbol3D({arbol,detalle,anclaje,editar,ocupado,cerrar,mover,quitar}:{
  arbol:ArbolMapa;detalle:ArbolDetalle|null;anclaje:Anclaje3D|null;editar:boolean;ocupado:boolean
  cerrar:()=>void;mover:()=>void;quitar:()=>void
}){
  const plano=referenciaPlano(arbol.id)
  const video=ubicacionDesdeVideo(arbol)
  const referencia=referenciaVideo(arbol.id)
  const foto=detalle?.fotoUrl||detalle?.fotoEspecie
  const ref=useRef<HTMLElement>(null),[alto,medir]=useState(210)
  useEffect(()=>{if(!ref.current)return;const o=new ResizeObserver(()=>{const h=ref.current?.getBoundingClientRect().height;if(h&&h>50)medir(h)});o.observe(ref.current);return()=>o.disconnect()},[])
  const ancho=Math.min((anclaje?.ancho??800)<650?216:246,(anclaje?.ancho??800)-24),x=anclaje?.x??0,y=anclaje?.y??0
  const bordeIzquierdo=anclaje?.minX??x,bordeDerecho=anclaje?.maxX??x
  const izquierda=Math.max(12,Math.min(bordeDerecho+20+ancho<(anclaje?.ancho??800)-12?bordeDerecho+20:bordeIzquierdo-ancho-20,(anclaje?.ancho??800)-ancho-12))
  const arriba=Math.max(12,Math.min(y-alto*.5,(anclaje?.alto??600)-alto-20))
  const bordeX=x<izquierda?izquierda:izquierda+ancho,bordeY=Math.max(arriba+15,Math.min(y,arriba+alto-15))
  return <>{anclaje?.visible&&<svg className="ficha-conector-3d" aria-hidden="true"><line x1={x} y1={y} x2={bordeX} y2={bordeY} stroke="#c7ac43" strokeWidth="1" opacity=".75"/><circle cx={x} cy={y} r="3" fill="#e5c14c" stroke="#fffced" strokeWidth="1"/></svg>}
    <article ref={ref} role="dialog" aria-label={'Ficha del árbol #'+arbol.numero}
    className={'ficha-arbol-3d '+(anclaje?.derecha?'a-derecha':'a-izquierda')}
    hidden={!anclaje?.visible}
    style={{left:izquierda,top:arriba,width:ancho}}>
    <span className="ficha-anclaje-3d" aria-hidden="true"/>
    <header><div><p className="ceja">Árbol #{arbol.numero} · inventario</p>
      <h2>{plano?nombreEnPlano(arbol):referencia?.altaVisual?'Palmera por identificar':arbol.nombrePersonalizado||arbol.nombreComun}</h2>
      <p className="nombre-cientifico-3d">{plano?.colorPlano==='azul'?'Ficha asociada: '+arbol.nombreComun+' · identidad por cotejar':arbol.nombreCientifico}</p></div>
      <button className="cerrar-ficha-3d" aria-label="Cerrar ficha del árbol" disabled={ocupado} onClick={cerrar}><X size={15}/></button></header>
    {plano&&<p className="procedencia-video-3d"><b>Zona {plano.colorPlano} · plano del usuario</b><span>Ubicación propuesta; asociación al censo pendiente de cotejo.</span></p>}
    {!plano&&(video||referencia?.altaVisual)&&<p className="procedencia-video-3d"><b>{video?'Posición estimada · video '+video.tiempo:'Observación de video · ubicación editada'}</b><span>{referencia?.altaVisual?'Alta visual fuera del censo 2024. Especie y altura por confirmar.':'Registro asociado provisionalmente. Especie sin confirmar en video.'}</span></p>}
    <div className="ficha-resumen-3d">
      {foto&&<img src={urlArchivo(foto)} alt={arbol.nombreComun} loading="lazy"/>}
      <dl><div><dt>{referencia?.alturaEstimada?'Altura estimada':'Altura'}</dt><dd>{detalle?.alturaM??arbol.alturaM??'—'} m</dd></div>
        <div><dt>DAP</dt><dd>{detalle?.dapCm??'—'} cm</dd></div>
        {detalle&&<div><dt>CO₂ / año</dt><dd>{detalle.co2AnualKg.toLocaleString('es-NI',{maximumFractionDigits:1})} kg</dd></div>}</dl>
    </div>
    <details><summary>Más datos del registro</summary><div className="ficha-datos-3d">
      {detalle?.familia&&<p><b>Familia:</b> {detalle.familia}</p>}
      {detalle?.origen&&<p><b>Origen:</b> {detalle.origen.toLowerCase()}</p>}
      {arbol.estado!=='SIN_UBICAR'&&<p><b>Estado:</b> {arbol.estado.toLowerCase().replaceAll('_',' ')}</p>}
      {detalle&&<p><b>CO₂ almacenado:</b> {detalle.co2TotalKg.toLocaleString('es-NI',{maximumFractionDigits:1})} kg</p>}
      {detalle?.fechaSiembra&&<p><b>Siembra:</b> {detalle.fechaSiembra}</p>}
      {detalle?.dueno&&<p><b>Responsable:</b> {detalle.dueno}</p>}
      {detalle?.descripcionEspecie&&<p>{detalle.descripcionEspecie}</p>}
      {detalle?.notas&&<p>{detalle.notas}</p>}
      {(detalle?.fotoCredito||detalle?.fotoFuenteUrl)&&<small>{detalle.fotoCredito||'Fotografía del inventario'}</small>}
      {!detalle&&<p>Cargando los datos complementarios…</p>}
    </div></details>
    {editar&&<footer><button disabled={ocupado} onClick={mover}><Move size={14}/> Mover <kbd>G</kbd></button>
      <button disabled={ocupado} onClick={quitar} title="Quitar la ubicación conservando el registro"><MapPinOff size={14}/> A la caja</button></footer>}
  </article></>
}
