import { useEffect, useState } from 'react'
import { Check, Send, Sprout } from 'lucide-react'
import { api } from '../api/client'
import type { EspecieEstadistica } from '../types'
import Dialogo from './Dialogo'

export default function AdoptaSiembra({ cerrar }: { cerrar: () => void }) {
  const [lista, setLista] = useState<EspecieEstadistica[]>([]), [cargando, setCargando] = useState(true)
  const [sinLista, setSinLista] = useState(false), [enviando, setEnviando] = useState(false)
  const [recibo, setRecibo] = useState<number | null>(null), [error, setError] = useState('')
  useEffect(() => { let vive = true
    api.get<EspecieEstadistica[]>('/api/publico/especies').then(v => { if (vive) setLista(v.sort((a,b) => a.nombreComun.localeCompare(b.nombreComun,'es'))) })
      .catch(() => { if (vive) setSinLista(true) }).finally(() => { if (vive) setCargando(false) })
    return () => { vive = false }
  }, [])
  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); if (enviando) return
    const f = new FormData(e.currentTarget), campo = (k: string) => String(f.get(k) ?? '').trim()
    if (!campo('nombre') || !campo('contacto') || !campo('mensaje')) { setError('Completa los tres campos obligatorios.'); return }
    setEnviando(true); setError('')
    try {
      const r = await api.post<{id:number}>('/api/publico/solicitudes',{nombreSolicitante:campo('nombre'), contacto:campo('contacto'), mensaje:campo('mensaje'), especieId:campo('especie') ? Number(campo('especie')) : null},false)
      setRecibo(r.id)
    } catch(e) { setError(e instanceof Error ? e.message : 'No se pudo enviar la solicitud.') }
    finally { setEnviando(false) }
  }
  return <Dialogo titulo="Adopta y siembra" etiqueta="Participación universitaria" cerrar={cerrar}>
    {recibo !== null ? <div className="recibo-bio" role="status"><Check size={32}/><h3>Recibimos tu solicitud</h3>
      <p>Tu número de referencia es <b>#{recibo}</b>. El equipo botánico te contactará para coordinar el siguiente paso.</p>
      <button className="boton-primario" onClick={cerrar}>Volver al campus</button></div> :
    <form className="formulario-bio" onSubmit={enviar}><p><Sprout size={17}/> Cuéntanos cómo te gustaría participar en la siembra.</p>
      <label>Nombre completo<input name="nombre" autoComplete="name" maxLength={160} required/></label>
      <label>Correo o teléfono<input name="contacto" maxLength={160} required/></label>
      <label>Especie de interés <small>Opcional</small><select name="especie" disabled={cargando || sinLista}>
        <option value="">{cargando ? 'Cargando especies…' : 'Sin preferencia'}</option>{lista.filter(s => s.nombreComun!=='Por clasificar').map(s => <option value={s.id} key={s.id}>{s.nombreComun}</option>)}</select></label>
      {sinLista && <small>No se pudo cargar el catálogo. Puedes enviar la solicitud sin elegir especie.</small>}
      <label>Mensaje<textarea name="mensaje" maxLength={2000} rows={3} required/></label>
      <small>Tu contacto y tu mensaje solo serán visibles para el equipo que atiende las solicitudes.</small>
      {error && <p className="error-bio" role="alert">{error}</p>}
      <button disabled={enviando} className="boton-primario"><Send size={16}/>{enviando ? 'Enviando…' : 'Enviar solicitud'}</button>
    </form>}
  </Dialogo>
}
