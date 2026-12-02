import { CONTROLES_ES } from '../map/campus'
import { useEffect, useRef, useState } from 'react'
import { MapPin, Search, Trash2, TreePine, X } from 'lucide-react'
import { api, ApiError } from '../api/client'
import type { ArbolAdmin } from '../types'
import {
  CENTRO_UAM, ESTILO_CAMPUS, LIMITES_UAM, ZOOM_INICIAL, ZOOM_MINIMO,
  aplicarCapa, crearMarcadorArbol
} from '../map/campus'
import type { CapaBase } from '../map/campus'

const maplibregl = (window as unknown as { maplibregl: typeof import('maplibre-gl') }).maplibregl

const ESTADOS = ['SIN_UBICAR', 'SEMBRADO', 'EN_CRECIMIENTO', 'MADURO', 'ENFERMO', 'TALADO']
const COLOR_ESTADO: Record<string, string> = {
  SEMBRADO: '#68D391',
  EN_CRECIMIENTO: '#38A169',
  MADURO: '#2F855A',
  ENFERMO: '#DD6B20',
  TALADO: '#A0AEC0'
}

interface Props {
  onSesionExpirada: () => void
}

export default function EditorMapa({ onSesionExpirada }: Props) {
  const contenedor = useRef<HTMLDivElement>(null)
  const mapaRef = useRef<maplibregl.Map | null>(null)
  const marcadores = useRef<Map<number, maplibregl.Marker>>(new Map())
  const colocandoRef = useRef<ArbolAdmin | null>(null)
  const [arboles, setArboles] = useState<ArbolAdmin[]>([])
  const [seleccionado, setSeleccionado] = useState<ArbolAdmin | null>(null)
  const [colocando, setColocando] = useState<ArbolAdmin | null>(null)
  const [busqueda, setBusqueda] = useState('')
  const [aviso, setAviso] = useState<string | null>(null)
  const [capa, setCapa] = useState<CapaBase>('satelite')

  const manejarError = (e: unknown) => {
    if (e instanceof ApiError && e.status === 401) {
      onSesionExpirada()
      return
    }
    setAviso(e instanceof Error ? e.message : 'Ocurrió un error.')
  }

  const cargar = async () => {
    try {
      const datos = await api.get<ArbolAdmin[]>('/api/admin/arboles')
      setArboles(datos)
    } catch (e) {
      manejarError(e)
    }
  }

  useEffect(() => {
    cargar()
  }, [])

  useEffect(() => {
    colocandoRef.current = colocando
  }, [colocando])

  const payload = (arbol: ArbolAdmin, extra: Partial<Record<string, unknown>> = {}) => ({
    especieId: arbol.especieId,
    numeroInventario: arbol.numero,
    nombrePersonalizado: arbol.nombrePersonalizado ?? null,
    latitud: arbol.latitud ?? null,
    longitud: arbol.longitud ?? null,
    dapCm: arbol.dapCm ?? null,
    alturaM: arbol.alturaM ?? null,
    areaBasalM2: arbol.areaBasalM2 ?? null,
    volumenM3: arbol.volumenM3 ?? null,
    estado: arbol.estado,
    color: arbol.color ?? null,
    fotoUrl: arbol.fotoUrl ?? null,
    notas: arbol.notas ?? null,
    ...extra
  })

  const guardarUbicacion = async (arbol: ArbolAdmin, latitud: number, longitud: number) => {
    try {
      await api.put(`/api/admin/arboles/${arbol.id}`, payload(arbol, {
        latitud,
        longitud,
        estado: arbol.estado === 'SIN_UBICAR' ? 'SEMBRADO' : arbol.estado
      }))
      setColocando(null)
      setSeleccionado(null)
      await cargar()
    } catch (e) {
      manejarError(e)
    }
  }

  useEffect(() => {
    if (!contenedor.current || mapaRef.current) return
    const mapa = new maplibregl.Map({
      container: contenedor.current,
      locale: CONTROLES_ES,
      style: ESTILO_CAMPUS as unknown as maplibregl.StyleSpecification,
      center: CENTRO_UAM,
      zoom: ZOOM_INICIAL,
      pitch: 0,
      bearing: 0,
      maxPitch: 0,
      minZoom: ZOOM_MINIMO,
      maxBounds: LIMITES_UAM
    })
    mapa.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'bottom-right')
    mapa.on('click', (evento) => {
      const arbol = colocandoRef.current
      if (!arbol) return
      guardarUbicacion(arbol, evento.lngLat.lat, evento.lngLat.lng)
    })
    const observador = new ResizeObserver(() => mapa.resize())
    observador.observe(contenedor.current)
    mapaRef.current = mapa
    return () => {
      observador.disconnect()
      marcadores.current.forEach((m) => m.remove())
      marcadores.current.clear()
      mapa.remove()
      mapaRef.current = null
    }
  }, [])

  useEffect(() => {
    const mapa = mapaRef.current
    if (!mapa) return
    marcadores.current.forEach((m) => m.remove())
    marcadores.current.clear()
    arboles.filter((a) => a.latitud != null && a.longitud != null).forEach((arbol) => {
      const boton = crearMarcadorArbol(
        arbol.color || COLOR_ESTADO[arbol.estado] || '#2F855A',
        seleccionado?.id === arbol.id
      )
      boton.title = `#${arbol.numero} ${arbol.nombrePersonalizado || arbol.nombreComun}`
      boton.addEventListener('click', (evento) => {
        evento.stopPropagation()
        setSeleccionado(arbol)
      })
      const marcador = new maplibregl.Marker({ element: boton, anchor: 'bottom', draggable: true })
        .setLngLat([arbol.longitud!, arbol.latitud!])
        .addTo(mapa)
      marcador.on('dragend', () => {
        const posicion = marcador.getLngLat()
        guardarUbicacion(arbol, posicion.lat, posicion.lng)
      })
      marcadores.current.set(arbol.id, marcador)
    })
  }, [arboles, seleccionado])

  const sinUbicar = arboles
    .filter((a) => a.estado === 'SIN_UBICAR')
    .filter((a) => {
      const filtro = busqueda.trim().toLowerCase()
      return !filtro
        || String(a.numero).includes(filtro)
        || a.nombreComun.toLowerCase().includes(filtro)
        || a.nombreCientifico.toLowerCase().includes(filtro)
    })

  const guardarSeleccionado = async () => {
    if (!seleccionado) return
    try {
      await api.put(`/api/admin/arboles/${seleccionado.id}`, payload(seleccionado))
      setAviso('Árbol actualizado.')
      await cargar()
    } catch (e) {
      manejarError(e)
    }
  }

  const eliminarSeleccionado = async () => {
    if (!seleccionado) return
    if (!window.confirm(`¿Eliminar el árbol #${seleccionado.numero}?`)) return
    try {
      await api.del(`/api/admin/arboles/${seleccionado.id}`)
      setSeleccionado(null)
      setAviso('Árbol eliminado.')
      await cargar()
    } catch (e) {
      manejarError(e)
    }
  }

  return (
    <div className="grid gap-3 lg:grid-cols-[320px_minmax(0,1fr)]">
      <div className="rounded-2xl border border-stone-200 bg-white p-3">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-sm font-bold text-bosque-950">Sin ubicar ({sinUbicar.length})</h3>
          {colocando && (
            <button onClick={() => setColocando(null)} className="flex items-center gap-1 text-[11px] text-stone-500">
              <X size={12} /> Cancelar
            </button>
          )}
        </div>
        <div className="mt-2 flex items-center gap-2 rounded-lg border border-stone-200 bg-stone-50 px-2">
          <Search size={14} className="text-stone-400" />
          <input
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Número o especie"
            className="h-8 w-full bg-transparent text-[12px] outline-none"
          />
        </div>
        <ul className="mt-2 max-h-[420px] space-y-1 overflow-y-auto pr-1">
          {sinUbicar.map((arbol) => (
            <li key={arbol.id}>
              <button
                onClick={() => setColocando(arbol)}
                className={`w-full rounded-lg border px-2 py-1.5 text-left text-[11px] transition ${
                  colocando?.id === arbol.id
                    ? 'border-bosque-700 bg-bosque-700/10'
                    : 'border-stone-200 hover:border-bosque-700/40'
                }`}
              >
                <span className="font-semibold text-bosque-950">#{arbol.numero}</span>{' '}
                {arbol.nombreComun} <span className="text-stone-400">({arbol.nombreCientifico})</span>
                <span className="mt-0.5 block text-[10px] text-stone-500">
                  DAP {arbol.dapCm ?? '—'} cm · {arbol.alturaM ?? '—'} m
                </span>
              </button>
            </li>
          ))}
          {sinUbicar.length === 0 && <li className="text-[11px] text-stone-400">Todos los árboles están ubicados.</li>}
        </ul>
        {colocando && (
          <p className="mt-2 rounded-lg bg-amber-50 px-2 py-1.5 text-[11px] text-amber-800">
            Haz clic en el mapa para colocar el árbol #{colocando.numero}. Luego podrás arrastrarlo.
          </p>
        )}
      </div>

      <div className="relative overflow-hidden rounded-2xl border border-stone-200 bg-stone-100">
        <div ref={contenedor} className="h-[540px] w-full" />
        <button
          type="button"
          onClick={() => {
            const siguiente: CapaBase = capa === 'satelite' ? 'calles' : 'satelite'
            setCapa(siguiente)
            if (mapaRef.current) aplicarCapa(mapaRef.current, siguiente)
          }}
          className="absolute right-3 top-3 z-10 rounded-lg border border-stone-200 bg-white/95 px-2.5 py-1.5 text-[11px] font-semibold text-bosque-900 shadow"
          title="Cambiar el mapa base"
        >
          {capa === 'satelite' ? 'Satélite' : 'Calles'}
        </button>
        {seleccionado && (
          <div className="absolute bottom-3 right-3 w-[300px] rounded-xl border border-stone-200 bg-white/95 p-3 shadow-xl backdrop-blur">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-bosque-700">Árbol #{seleccionado.numero}</p>
                <p className="font-display text-sm font-bold text-bosque-950">
                  {seleccionado.nombrePersonalizado || seleccionado.nombreComun}
                </p>
                <p className="font-serif text-[11px] italic text-stone-500">{seleccionado.nombreCientifico}</p>
              </div>
              <button onClick={() => setSeleccionado(null)} className="text-stone-400 hover:text-stone-600">
                <X size={14} />
              </button>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <Campo etiqueta="DAP (cm)" valor={seleccionado.dapCm ?? ''} onChange={(v) =>
                setSeleccionado({ ...seleccionado, dapCm: v === '' ? undefined : Number(v) })} />
              <Campo etiqueta="Altura (m)" valor={seleccionado.alturaM ?? ''} onChange={(v) =>
                setSeleccionado({ ...seleccionado, alturaM: v === '' ? undefined : Number(v) })} />
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <label className="text-[10px] font-semibold text-stone-500">
                Estado
                <select
                  value={seleccionado.estado}
                  onChange={(e) => setSeleccionado({ ...seleccionado, estado: e.target.value })}
                  className="mt-1 h-8 w-full rounded-lg border border-stone-200 bg-white px-1 text-[11px]"
                >
                  {ESTADOS.map((estado) => <option key={estado} value={estado}>{estado}</option>)}
                </select>
              </label>
              <label className="text-[10px] font-semibold text-stone-500">
                Color
                <input
                  type="color"
                  value={seleccionado.color || '#2F855A'}
                  onChange={(e) => setSeleccionado({ ...seleccionado, color: e.target.value })}
                  className="mt-1 h-8 w-full rounded-lg border border-stone-200 bg-white"
                />
              </label>
            </div>
            <div className="mt-3 flex items-center justify-between">
              <button onClick={eliminarSeleccionado} className="flex items-center gap-1 text-[11px] font-semibold text-red-600">
                <Trash2 size={12} /> Eliminar
              </button>
              <button
                onClick={guardarSeleccionado}
                className="rounded-lg bg-bosque-900 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-bosque-700"
              >
                Guardar
              </button>
            </div>
            {seleccionado.latitud != null && (
              <p className="mt-2 flex items-center gap-1 text-[10px] text-stone-400">
                <MapPin size={10} /> {seleccionado.latitud.toFixed(5)}, {seleccionado.longitud?.toFixed(5)} · arrastra el marcador para mover
              </p>
            )}
          </div>
        )}
        {aviso && (
          <div className="absolute left-3 top-3 rounded-lg bg-bosque-900/90 px-3 py-1.5 text-[11px] text-white">
            <TreePine size={12} className="mr-1 inline" /> {aviso}
            <button onClick={() => setAviso(null)} className="ml-2 text-lima-300">OK</button>
          </div>
        )}
      </div>
    </div>
  )
}

function Campo({ etiqueta, valor, onChange }: { etiqueta: string; valor: number | ''; onChange: (valor: string) => void }) {
  return (
    <label className="text-[10px] font-semibold text-stone-500">
      {etiqueta}
      <input
        type="number"
        step="0.1"
        value={valor}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 h-8 w-full rounded-lg border border-stone-200 bg-white px-2 text-[11px]"
      />
    </label>
  )
}
