import { useEffect, useState } from 'react'
import { api, ApiError } from '../api/client'
import type { ObjetoCampus } from '../types'
const inicial = {nombre:'',latitud:12.1083,longitud:-86.2572,alturaM:0,rotacion:0,escala:1,activo:true}
export default function ObjetosCampus({ salir }: {salir:()=>void}) {
  const [objetos,lista]=useState<ObjetoCampus[]>([]), [f,editar]=useState(inicial), [id,elegir]=useState<number|null>(null)
  const [archivo,subir]=useState<File|null>(null),[aviso,mensaje]=useState(''),[ocupado,ocupar]=useState(false),[clave,reiniciar]=useState(0)
  function error(e:unknown) { if(e instanceof ApiError && e.status===401) salir();else mensaje(e instanceof Error ? e.message : 'No se pudo completar la operación.') }
  async function cargar() { try {lista(await api.get<ObjetoCampus[]>('/api/admin/objetos-3d'))}catch(e){error(e)} }
  useEffect(()=>{void cargar()},[])
  function limpiar(){editar(inicial);elegir(null);subir(null);reiniciar(n=>n+1)}
  async function guardar(e:React.FormEvent) {e.preventDefault(); ocupar(true)
    try { if(id) await api.put('/api/admin/objetos-3d/'+id,f)
      else {if(!archivo || archivo.size>15*1024*1024) throw new Error('Selecciona un GLB de hasta 15 MB.')
        const d=new FormData();d.set('datos',new Blob([JSON.stringify(f)],{type:'application/json'}));d.set('archivo',archivo);await api.subir('/api/admin/objetos-3d',d)}
      limpiar();await cargar();mensaje('Objeto guardado.')
    }catch(e){error(e)}finally{ocupar(false)}}
  return <section className="objetos-bio"><form className="formulario-bio" onSubmit={guardar}><p className="ceja">Administración de la maqueta</p><h2>{id?'Editar objeto':'Añadir objeto 3D'}</h2>
    <label>Nombre<input required maxLength={120} value={f.nombre} onChange={e=>editar({...f,nombre:e.target.value})}/></label>
    {!id && <label>Archivo GLB (hasta 15 MB)<input key={clave} required type="file" accept=".glb" onChange={e=>subir(e.target.files?.[0]??null)}/></label>}
    <div className="campos-dobles">{([['latitud','Latitud',12.105,12.1116,.000001],['longitud','Longitud',-86.2604,-86.2538,.000001],['alturaM','Elevación (m)',0,100,.01],['rotacion','Giro (°)',-360,360,.1],['escala','Escala',.01,100,.01]] as const).map(([k,t,min,max,step])=><label key={k}>{t}<input required type="number" min={min} max={max} step={step} value={f[k]} onChange={e=>editar({...f,[k]:Number(e.target.value)})}/></label>)}</div>
    <label className="casilla-bio"><input type="checkbox" checked={f.activo} onChange={e=>editar({...f,activo:e.target.checked})}/> Visible en el campus</label>
    <button className="boton-primario" disabled={ocupado}>Guardar objeto</button>{id&&<button type="button" onClick={limpiar}>Cancelar edición</button>}
    <p role="status">{aviso}</p></form><div><h2>Objetos del campus</h2>{!objetos.length&&<p>Aún no hay objetos adicionales.</p>}
      {objetos.map(o=><article key={o.id}><b>{o.nombre}</b> · {o.activo?'Visible':'Oculto'} <button onClick={()=>{elegir(o.id);editar({nombre:o.nombre,latitud:o.latitud,longitud:o.longitud,alturaM:o.alturaM,rotacion:o.rotacion,escala:o.escala,activo:o.activo})}}>Editar</button>
      <button onClick={async()=>{if(!window.confirm('¿Retirar este objeto del campus?'))return;try{await api.del('/api/admin/objetos-3d/'+o.id);if(id===o.id)limpiar();await cargar();mensaje('Objeto retirado.')}catch(e){error(e)}}}>Retirar</button></article>)}</div></section>
}
