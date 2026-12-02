import { useEffect, useId, useRef } from 'react'
import type { ReactNode } from 'react'
import { X } from 'lucide-react'

export default function Dialogo({ titulo, etiqueta, cerrar, children }: {
  titulo: string; etiqueta: string; cerrar: () => void; children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null), id = useId()
  useEffect(() => {
    const d = ref.current; d?.showModal()
    return () => { d?.close() }
  }, [])
  return <dialog ref={ref} className="dialogo-bio" aria-labelledby={id}
    onCancel={e => { e.preventDefault(); cerrar() }}
    onClick={e => { if (e.target === e.currentTarget) { const r = e.currentTarget.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) cerrar() } }}>
    <div className="dialogo-cab"><div><p className="ceja">{etiqueta}</p><h2 id={id}>{titulo}</h2></div>
      <button type="button" className="boton-icono" aria-label="Cerrar diálogo" onClick={cerrar}><X size={20}/></button></div>
    {children}
  </dialog>
}
