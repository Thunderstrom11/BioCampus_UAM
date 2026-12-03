import {referenciaPlano,nombreEnPlano,colorEnPlano} from '../map/ubicacionesPlano'
import {perfilVegetal} from '../map/perfilesVegetales'
import PerfilBotanico from '../components/PerfilBotanico'
import { CONTROLES_ES } from '../map/campus'
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import type { ReactNode } from 'react'
import {
  BarChart3, BookOpen, ChevronDown, ChevronUp, Compass, Fullscreen,
  Layers, Leaf, Lock, MapPin, Sprout, TreePine, Wind, X
} from 'lucide-react'
import { api, urlArchivo } from '../api/client'
import { usuarioActual } from '../auth'
import {
  CENTRO_UAM, ESTILO_CAMPUS, LIMITES_UAM, PITCH_INICIAL, ZOOM_INICIAL,
  ZOOM_MAXIMO, ZOOM_MINIMO, aplicarCapa, crearMarcadorArbol
} from '../map/campus'
import type { CapaBase } from '../map/campus'

const maplibregl = (window as unknown as { maplibregl: typeof import('maplibre-gl') }).maplibregl
import type { ArbolDetalle, ArbolMapa, Estadisticas } from '../types'

const VistaCampus = lazy(() => import('../components/VistaCampus'))
import AdoptaSiembra from '../components/AdoptaSiembra'
import PlanoCampus from '../components/PlanoCampus'

const kgAToneladas = (kg: number) =>
  kg >= 1000
    ? `${(kg / 1000).toLocaleString('es-NI', { maximumFractionDigits: 1 })} t`
    : `${Math.round(kg)} kg`

const etiquetaEstado: Record<string, string> = {
  SIN_UBICAR: 'Sin ubicar',
  SEMBRADO: 'Sembrado',
  EN_CRECIMIENTO: 'En crecimiento',
  MADURO: 'Maduro',
  ENFERMO: 'Enfermo',
  TALADO: 'Talado'
}

export default function Home() {
  const navigate = useNavigate()
  const contenedorMapa = useRef<HTMLDivElement>(null)
  const mapaRef = useRef<maplibregl.Map | null>(null)
  const marcadoresRef = useRef<maplibregl.Marker[]>([])
  const [estadisticas, setEstadisticas] = useState<Estadisticas | null>(null)
  const [mostrarPanel, setMostrarPanel] = useState(() => window.innerWidth >= 760)
  const [detalle, setDetalle] = useState<ArbolDetalle | null>(null)
  const [cargandoDetalle, setCargandoDetalle] = useState(false)
  const [aviso, setAviso] = useState<string | null>(null)
  const [capa, setCapa] = useState<CapaBase>('satelite')

  const [arboles, ubicar] = useState<ArbolMapa[]>([])
  const [modo3d, ver3d] = useState(false), [adopta, adoptar] = useState(false), [sinMapa, plano] = useState(false)
  const boton3d = useRef<HTMLButtonElement>(null)
  const [revisionUbicaciones, actualizarUbicaciones] = useState(0)
  const cerrar3d = () => { ver3d(false); actualizarUbicaciones(v=>v+1); setDetalle(null); requestAnimationFrame(() => { mapaRef.current?.resize(); boton3d.current?.focus() }) }
  useEffect(() => { let vivo = true; api.get<ArbolMapa[]>('/api/publico/arboles').then(v => {if(vivo)ubicar(v)}).catch(()=>{if(vivo)setAviso('No se pudieron cargar los árboles ubicados.')});return ()=>{vivo=false} }, [revisionUbicaciones])
  useEffect(() => {
    if (!contenedorMapa.current || mapaRef.current) return
    let mapa: maplibregl.Map
    try { mapa = new maplibregl.Map({
      container: contenedorMapa.current,
      locale: CONTROLES_ES,
      style: ESTILO_CAMPUS as unknown as maplibregl.StyleSpecification,
      center: CENTRO_UAM,
      zoom: ZOOM_INICIAL,
      pitch: PITCH_INICIAL,
      bearing: 0,
      maxPitch: 0,
      minZoom: ZOOM_MINIMO,
      maxZoom: ZOOM_MAXIMO,
      maxBounds: LIMITES_UAM
    })
    } catch { plano(true); return }
    mapa.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'bottom-right')
    mapaRef.current = mapa
    ;(window as unknown as { __mapa?: maplibregl.Map; __mapErrors?: string[] }).__mapa = mapa
    mapa.on('load', () => {
      mapa.setSky({
        'sky-color': '#bfe3f7',
        'sky-horizon-blend': 0.7,
        'horizon-color': '#eef7f0',
        'horizon-fog-blend': 0.6,
        'fog-color': '#eef7f0',
        'fog-ground-blend': 0.75
      })
    })
    mapa.on('error', (evento) => {
      const errores = ((window as unknown as { __mapErrors?: string[] }).__mapErrors ??= [])
      const mensaje = String((evento as { error?: { message?: string } })?.error?.message ?? evento)
      if (!errores.includes(mensaje)) errores.push(mensaje)
    })
    mapa.once('load', () => mapa.resize())
    const observador = new ResizeObserver(() => mapa.resize())
    observador.observe(contenedorMapa.current)
    window.setTimeout(() => mapa.resize(), 400)
    return () => {
      observador.disconnect()
      marcadoresRef.current.forEach((m) => m.remove())
      mapa.remove()
      mapaRef.current = null
    }
  }, [])

  useEffect(() => {
    let vivo=true
    api.get<Estadisticas>('/api/publico/estadisticas')
      .then(v=>{if(vivo)setEstadisticas(v)})
      .catch(() => {if(vivo)setAviso('No se pudieron cargar las estadísticas del campus.')})
    return()=>{vivo=false}
  }, [revisionUbicaciones])

  const abrirFicha = useCallback((id: number) => {
    setCargandoDetalle(true)
    api.get<ArbolDetalle>(`/api/publico/arboles/${id}`)
      .then(setDetalle)
      .catch(() => setAviso('No se pudo cargar la ficha del árbol.'))
      .finally(() => setCargandoDetalle(false))
  }, [])

  useEffect(() => {
    const mapa = mapaRef.current
    if (!mapa) return
    const cargarMarcadores = () => {
          marcadoresRef.current.forEach((m) => m.remove())
          marcadoresRef.current = arboles.map((arbol) => {
            const boton = crearMarcadorArbol(colorEnPlano(arbol.id) || arbol.color || '#2F855A')
            boton.title = `${nombreEnPlano(arbol)} · #${arbol.numero}`
            boton.classList.add("marker-arbol--compacto")
            boton.addEventListener('click', (evento) => {
              evento.stopPropagation()
              abrirFicha(arbol.id)
            })
            return new maplibregl.Marker({ element: boton, anchor: 'bottom' })
              .setLngLat([arbol.longitud, arbol.latitud])
              .addTo(mapa)
          })
    }
    cargarMarcadores()
  }, [arboles, abrirFicha])

  const topEspecies = useMemo(
    () =>
      estadisticas
        ? [...estadisticas.especies].sort((a, b) => b.arboles - a.arboles).slice(0, 5)
        : [],
    [estadisticas]
  )

  const progresoMeta = estadisticas
    ? Math.min(100, (estadisticas.co2AnualKg / Math.max(1, estadisticas.metaCo2AnualKg)) * 100)
    : 0

  const pantallaCompleta = () => {
    if (document.fullscreenElement) document.exitFullscreen()
    else document.documentElement.requestFullscreen?.()
  }

  return (
    <div className="relative h-full w-full overflow-hidden">
      <div className="absolute inset-0" inert={modo3d || undefined} aria-hidden={modo3d || undefined}>
      <div className="absolute inset-0">
        <div ref={contenedorMapa} className="h-full w-full" />
      </div>

      {sinMapa && <PlanoCampus arboles={arboles} ficha={abrirFicha}/>}
      <header className="cabecera-publica glass fade-in absolute left-4 top-4 flex items-center gap-3 rounded-2xl px-4 py-3">
        <span className="grid h-11 w-11 place-items-center rounded-xl bg-bosque-900 text-lima-300">
          <Leaf size={22} />
        </span>
        <div>
          <p className="font-display text-[15px] font-bold tracking-tight text-bosque-950">
            BIOCAMPUS <span className="text-bosque-700">UAM</span>
          </p>
          <p className="text-[11px] text-stone-500">Catálogo vivo del arbolado · Managua</p>
        </div>
      </header>

      <div className="acciones-publicas absolute right-4 top-4 flex items-center gap-2">
        <button className="adoptar-bio" onClick={()=>adoptar(true)}><Sprout size={16}/> Adopta y siembra</button>
        <button
          type="button"
          onClick={() => setMostrarPanel((v) => !v)}
          className="glass flex items-center gap-2 rounded-xl px-3 py-2 text-[12px] font-semibold text-bosque-900 transition hover:bg-white"
        >
          <BarChart3 size={15} /> Estadísticas
          {mostrarPanel ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
        </button>
        <button
          type="button"
          onClick={() => {
            const siguiente: CapaBase = capa === 'satelite' ? 'calles' : 'satelite'
            setCapa(siguiente)
            if (mapaRef.current) aplicarCapa(mapaRef.current, siguiente)
          }}
          className="glass flex items-center gap-2 rounded-xl px-3 py-2 text-[12px] font-semibold text-bosque-900 transition hover:bg-white"
          disabled={sinMapa} title="Cambiar el mapa base"
        >
          <Layers size={15} /> {capa === 'satelite' ? 'Satélite' : 'Calles'}
        </button>
        <button
          type="button"
          ref={boton3d} onClick={() => { setDetalle(null); ver3d(true) }}
          className="glass flex items-center gap-2 rounded-xl px-3 py-2 text-[12px] font-semibold text-bosque-900 transition hover:bg-white"
        >
          <Compass size={15} /> Modo 3D
        </button>
        <button
          type="button"
          onClick={() => {
            const usuario = usuarioActual()
            navigate(usuario ? (usuario.rol === 'GESTOR' ? '/gestor' : '/admin') : '/login')
          }}
          className="glass flex items-center gap-2 rounded-xl px-3 py-2 text-[12px] font-semibold text-bosque-900 transition hover:bg-white"
        >
          <Lock size={15} /> {usuarioActual() ? 'Panel' : 'Acceso'}
        </button>
        <button
          type="button"
          onClick={pantallaCompleta}
          title="Pantalla completa"
          className="glass grid h-9 w-9 place-items-center rounded-xl text-bosque-900 transition hover:bg-white"
        >
          <Fullscreen size={15} />
        </button>
      </div>

      {mostrarPanel && (
        <section className="glass fade-in absolute bottom-4 left-4 w-[360px] max-w-[calc(100vw-2rem)] rounded-2xl p-4">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-bosque-700">Pulmón del campus</p>
              <h2 className="font-display text-lg font-bold text-bosque-950">El arbolado en cifras</h2>
              <p className="text-[10px] text-stone-500">Ubicaciones existentes pendientes de verificación de campo.</p>
            </div>
            <span className="rounded-full bg-lima-300/40 px-2 py-1 text-[10px] font-semibold text-bosque-900">
              {estadisticas?.ubicados ?? 0} registros en el mapa
            </span>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2">
            <Tarjeta icono={<TreePine size={16} />} etiqueta="Registros y propuestas" valor={estadisticas ? String(estadisticas.totalArboles) : '—'} />
            <Tarjeta icono={<Sprout size={16} />} etiqueta="Especies" valor={estadisticas ? String(estadisticas.totalEspecies) : '—'} />
            <Tarjeta icono={<Wind size={16} />} etiqueta="CO₂ capturado/año" valor={estadisticas ? kgAToneladas(estadisticas.co2AnualKg) : '—'} />
            <Tarjeta icono={<BookOpen size={16} />} etiqueta="CO₂ almacenado" valor={estadisticas ? kgAToneladas(estadisticas.co2TotalKg) : '—'} />
          </div>

          <div className="mt-3 rounded-xl border border-bosque-700/15 bg-white/70 p-3">
            <div className="flex items-center justify-between text-[11px] font-semibold text-bosque-900">
              <span>Meta anual de captura</span>
              <span>{estadisticas ? kgAToneladas(estadisticas.metaCo2AnualKg) : '—'}</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-stone-200">
              <div className="h-full rounded-full bg-bosque-700" style={{ width: `${progresoMeta}%` }} />
            </div>
            <p className="mt-1.5 text-[10px] text-stone-500">
              {estadisticas
                ? `${progresoMeta.toFixed(1)}% de la meta · falta ${estadisticas.porcentajeFaltante.toFixed(1)}% para mantener la calidad del aire objetivo`
                : 'Calculando…'}
            </p>
          </div>

          <div className="mt-3">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-stone-500">Especies dominantes</p>
            <ul className="mt-1.5 space-y-1">
              {topEspecies.map((especie) => (
                <li key={especie.id} className="flex items-center justify-between text-[11px]">
                  <span className="flex items-baseline gap-1.5 truncate">
                    <span className="font-semibold text-bosque-950">{especie.nombreComun}</span>
                    <span className="truncate font-serif text-[10px] italic text-stone-500">{especie.nombreCientifico}</span>
                  </span>
                  <span className="ml-2 shrink-0 rounded-full bg-stone-100 px-2 py-0.5 font-semibold text-stone-600">{especie.arboles}</span>
                </li>
              ))}
              {topEspecies.length === 0 && <li className="text-[11px] text-stone-400">Cargando especies…</li>}
            </ul>
          </div>
        </section>
      )}

      </div>
      {modo3d && <Suspense fallback={<div className="atlas-espera" role="status">Abriendo el atlas…</div>}>
        <VistaCampus arboles={arboles} ficha={abrirFicha} cerrar={cerrar3d}/></Suspense>}
      {adopta && <AdoptaSiembra cerrar={()=>adoptar(false)}/>}
      {detalle && !modo3d && (
        <aside aria-label="Ficha del árbol" className="ficha-publica glass fade-in ficha-scroll absolute bottom-4 right-4 top-20 w-[380px] max-w-[calc(100vw-2rem)] overflow-y-auto rounded-2xl">
          <div className="relative h-40 w-full overflow-hidden rounded-t-2xl bg-gradient-to-br from-bosque-900 via-bosque-700 to-lima-300">
            {!perfilVegetal(detalle.id)&&detalle.fotoEspecie ? (
              <img src={detalle.fotoEspecie.startsWith('/uploads/')?urlArchivo(detalle.fotoEspecie):detalle.fotoEspecie} alt={detalle.nombreComun} className="h-full w-full object-cover" />
            ) : (
              <div className="grid h-full w-full place-items-center text-white/70">
                <TreePine size={54} />
              </div>
            )}
            <button
              type="button"
              onClick={() => setDetalle(null)}
              className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-black/35 text-white backdrop-blur transition hover:bg-black/55"
              aria-label="Cerrar ficha"
            >
              <X size={16} />
            </button>
            <span className="absolute bottom-2 left-3 rounded-full bg-black/40 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">
              {referenciaPlano(detalle.id)?.esPropuesta?'HILERA PROPUESTA':detalle.estado==='SIN_UBICAR'&&detalle.latitud!=null&&detalle.longitud!=null?'UBICACIÓN PROPUESTA':etiquetaEstado[detalle.estado] || detalle.estado}
            </span>
            {!perfilVegetal(detalle.id)&&detalle.fotoCredito && (
              <span className="absolute bottom-2 right-3 rounded-full bg-black/40 px-2 py-0.5 text-[9px] text-white/90">
                {detalle.fotoFuenteUrl ? (
                  <a href={detalle.fotoFuenteUrl} target="_blank" rel="noreferrer" className="hover:underline">
                    Foto: {detalle.fotoCredito}
                  </a>
                ) : (
                  <>Foto: {detalle.fotoCredito}</>
                )}
              </span>
            )}
          </div>
          <div className="p-4">
            <h3 className="font-display text-lg font-bold leading-tight text-bosque-950">
              {nombreEnPlano(detalle)} <span className="text-stone-400">#{detalle.numero}</span>
            </h3>
            {perfilVegetal(detalle.id)?<>
              <p className="mt-2 text-[11px] text-stone-500">Ubicación propuesta; correspondencia individual con el censo pendiente de cotejo.</p>
              <PerfilBotanico arbol={detalle}/>
            </>:<><p className="font-serif text-[13px] italic text-bosque-700">
              {detalle.nombreComun} · {detalle.nombreCientifico}
              {referenciaPlano(detalle.id)&&<small className="block mt-2 not-italic">Ubicación propuesta por tu plano. Asociación al censo pendiente de cotejo.</small>}
            </p>
            {detalle.familia && (
              <p className="mt-0.5 text-[11px] text-stone-500">
                Familia {detalle.familia} · {detalle.origen.toLowerCase()}
              </p>
            )}

            <div className="mt-3 grid grid-cols-3 gap-2">
              <Dato etiqueta="DAP" valor={detalle.dapCm ? `${detalle.dapCm} cm` : '—'} />
              <Dato etiqueta="Altura" valor={detalle.alturaM ? `${detalle.alturaM} m` : '—'} />
              <Dato etiqueta="Volumen" valor={detalle.volumenM3 ? `${detalle.volumenM3} m³` : '—'} />
            </div>

            <div className="mt-3 rounded-xl border border-bosque-700/15 bg-white/70 p-3">
              <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-bosque-700">
                <Wind size={12} /> Captura de carbono
              </p>
              <div className="mt-1 flex items-end justify-between">
                <p className="font-display text-xl font-bold text-bosque-950">
                  {kgAToneladas(detalle.co2AnualKg)}
                  <span className="text-[11px] font-semibold text-stone-500">/año</span>
                </p>
                <p className="text-[11px] text-stone-500">{kgAToneladas(detalle.co2TotalKg)} almacenado</p>
              </div>
            </div>

            <div className="mt-3">
              <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-stone-500">
                <MapPin size={12} /> Propiedad
              </p>
              {detalle.dueno ? (
                <p className="mt-1 text-[12px] text-bosque-950">
                  <span className="font-semibold">{detalle.dueno}</span>
                  {detalle.fechaAdquisicion && <span className="text-stone-500"> · desde {detalle.fechaAdquisicion}</span>}
                </p>
              ) : (
                <p className="mt-1 text-[11px] text-stone-400">Árbol del campus, sin propietario asignado.</p>
              )}
            </div>

            {detalle.descripcionEspecie && (
              <p className="mt-3 text-[11px] leading-relaxed text-stone-600">{detalle.descripcionEspecie}</p>
            )}
            {(detalle.wikiResumen || detalle.gbifUrl) && (
              <div className="mt-3 rounded-xl border border-stone-200 bg-stone-50/80 p-3">
                <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-stone-500">
                  <BookOpen size={12} /> Datos de internet
                </p>
                {detalle.wikiResumen && (
                  <p className="mt-1.5 max-h-44 overflow-y-auto whitespace-pre-line pr-1 text-[11px] leading-relaxed text-stone-600">
                    {detalle.wikiUrl?.includes('//en.wikipedia.org') ? 'El artículo enlazado está disponible en inglés. Consulta la descripción en español de esta ficha.' : detalle.wikiResumen}
                  </p>
                )}
                <div className="mt-2 flex flex-wrap gap-2">
                  {detalle.wikiUrl && (
                    <a
                      href={detalle.wikiUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-full border border-stone-300 bg-white px-2.5 py-1 text-[10px] font-semibold text-stone-600 transition hover:border-bosque-500 hover:text-bosque-800"
                    >
                      Wikipedia ↗
                    </a>
                  )}
                  {detalle.gbifUrl && (
                    <a
                      href={detalle.gbifUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-full border border-stone-300 bg-white px-2.5 py-1 text-[10px] font-semibold text-stone-600 transition hover:border-bosque-500 hover:text-bosque-800"
                    >
                      GBIF ↗
                    </a>
                  )}
                </div>
              </div>
            )}
            {detalle.notas && <p className="mt-2 text-[11px] italic text-stone-500">{detalle.notas}</p>}</>}
          </div>
        </aside>
      )}

      {cargandoDetalle && (
        <div className="z-[60] glass-dark fade-in absolute bottom-4 right-4 rounded-xl px-3 py-2 text-[11px]">
          Cargando ficha…
        </div>
      )}

      {aviso && (
        <div className="z-[60] glass-dark fade-in absolute bottom-4 left-1/2 -translate-x-1/2 rounded-xl px-4 py-2 text-[12px]">
          <span className="mr-3">{aviso}</span>
          <button type="button" onClick={() => setAviso(null)} className="font-semibold text-lima-300">
            Entendido
          </button>
        </div>
      )}
    </div>
  )
}

function Tarjeta({ icono, etiqueta, valor }: { icono: ReactNode; etiqueta: string; valor: string }) {
  return (
    <div className="rounded-xl border border-bosque-700/12 bg-white/70 p-2.5">
      <p className="flex items-center gap-1.5 text-[10px] font-semibold text-stone-500">
        {icono}
        {etiqueta}
      </p>
      <p className="mt-1 font-display text-lg font-bold leading-none text-bosque-950">{valor}</p>
    </div>
  )
}

function Dato({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  return (
    <div className="rounded-lg border border-stone-200 bg-white/80 px-2 py-1.5">
      <p className="text-[9px] font-semibold uppercase tracking-wide text-stone-400">{etiqueta}</p>
      <p className="text-[12px] font-semibold text-bosque-950">{valor}</p>
    </div>
  )
}


