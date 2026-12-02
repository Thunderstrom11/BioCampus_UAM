import MiCuenta from '../components/MiCuenta'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  BarChart3, FileImage, Leaf, LogOut, Map, Plus, RefreshCw, Save, Sprout, Trash2, TreePine, X
} from 'lucide-react'
import { api, ApiError, urlArchivo } from '../api/client'
import { cerrarSesion, usuarioActual } from '../auth'
import type { ArbolAdmin, EspecieAdmin, Solicitud } from '../types'
import EditorCampus3D from '../components/EditorCampus3D'

import ObjetosCampus from '../components/ObjetosCampus'
type Tab = 'especies' | 'arboles' | 'mapa' | 'solicitudes' | 'objetos'

const ESTADOS = ['SIN_UBICAR', 'SEMBRADO', 'EN_CRECIMIENTO', 'MADURO', 'ENFERMO', 'TALADO']

interface FormEspecie {
  id?: number
  nombreComun: string
  nombreCientifico: string
  familia: string
  origen: string
  densidadMadera: string
  descripcion: string
}

const ESPECIE_VACIA: FormEspecie = {
  nombreComun: '',
  nombreCientifico: '',
  familia: '',
  origen: 'NATIVA',
  densidadMadera: '0.55',
  descripcion: ''
}

export default function Admin() {
  const navigate = useNavigate()
  const usuario = usuarioActual()
  const [tab, setTab] = useState<Tab>(()=>new URLSearchParams(window.location.search).get('editor')==='3d'?'mapa':'especies')
  const [especies, setEspecies] = useState<EspecieAdmin[]>([])
  const [arboles, setArboles] = useState<ArbolAdmin[]>([])
  const [solicitudes, setSolicitudes] = useState<Solicitud[]>([])
  const [aviso, setAviso] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [formEspecie, setFormEspecie] = useState<FormEspecie>(ESPECIE_VACIA)
  const [fotoEspecie, setFotoEspecie] = useState<File | null>(null)
  const [modeloEspecie, setModeloEspecie] = useState<File | null>(null)
  const [filtroArbol, setFiltroArbol] = useState('')
  const [estadoArbol, setEstadoArbol] = useState('')
  const [formArbol, setFormArbol] = useState<ArbolAdmin | null>(null)
  const [creandoArbol, setCreandoArbol] = useState(false)

  const manejarError = (e: unknown) => {
    if (e instanceof ApiError && e.status === 401) {
      salir()
      return
    }
    setError(e instanceof Error ? e.message : 'Ocurrió un error.')
  }

  const salir = () => {
    cerrarSesion()
    navigate('/login', { replace: true })
  }

  useEffect(() => {
    if (!usuario || usuario.rol === 'GESTOR') {
      navigate('/login', { replace: true })
    }
  }, [usuario, navigate])

  const cargarEspecies = async () => {
    try {
      setEspecies(await api.get<EspecieAdmin[]>('/api/admin/especies'))
    } catch (e) {
      manejarError(e)
    }
  }

  const cargarArboles = async () => {
    try {
      setArboles(await api.get<ArbolAdmin[]>('/api/admin/arboles'))
    } catch (e) {
      manejarError(e)
    }
  }

  const cargarSolicitudes = async () => {
    try {
      setSolicitudes(await api.get<Solicitud[]>('/api/admin/solicitudes'))
    } catch (e) {
      manejarError(e)
    }
  }

  useEffect(() => {
    if (!usuario) return
    cargarEspecies()
    cargarArboles()
    cargarSolicitudes()
  }, [])

  useEffect(() => {
    setError(null)
    setAviso(null)
    if (tab === 'especies') cargarEspecies()
    if (tab === 'arboles') cargarArboles()
    if (tab === 'solicitudes') cargarSolicitudes()
  }, [tab])

  const guardarEspecie = async (evento: React.FormEvent) => {
    evento.preventDefault()
    setError(null)
    try {
      const cuerpo = {
        nombreComun: formEspecie.nombreComun,
        nombreCientifico: formEspecie.nombreCientifico,
        familia: formEspecie.familia || null,
        origen: formEspecie.origen,
        descripcion: formEspecie.descripcion || null,
        densidadMadera: formEspecie.densidadMadera ? Number(formEspecie.densidadMadera) : null
      }
      const guardada = formEspecie.id
        ? await api.put<EspecieAdmin>(`/api/admin/especies/${formEspecie.id}`, cuerpo)
        : await api.post<EspecieAdmin>('/api/admin/especies', cuerpo)
      if (fotoEspecie) {
        const datos = new FormData()
        datos.append('archivo', fotoEspecie)
        await api.subir(`/api/admin/especies/${guardada.id}/foto`, datos)
      }
      if (modeloEspecie) {
        const datos = new FormData()
        datos.append('archivo', modeloEspecie)
        await api.subir(`/api/admin/especies/${guardada.id}/modelo`, datos)
      }
      setFormEspecie(ESPECIE_VACIA)
      setFotoEspecie(null)
      setModeloEspecie(null)
      setAviso('Especie guardada.')
      await cargarEspecies()
    } catch (e) {
      manejarError(e)
    }
  }

  const editarEspecie = (especie: EspecieAdmin) => {
    setFormEspecie({
      id: especie.id,
      nombreComun: especie.nombreComun,
      nombreCientifico: especie.nombreCientifico,
      familia: especie.familia ?? '',
      origen: especie.origen,
      densidadMadera: String(especie.densidadMadera ?? 0.55),
      descripcion: especie.descripcion ?? ''
    })
  }

  const eliminarEspecie = async (especie: EspecieAdmin) => {
    if (!window.confirm(`¿Eliminar la especie ${especie.nombreComun}?`)) return
    try {
      await api.del(`/api/admin/especies/${especie.id}`)
      setAviso('Especie eliminada.')
      await cargarEspecies()
    } catch (e) {
      manejarError(e)
    }
  }

  const nuevoArbol = () => {
    const especie = especies[0]
    if (!especie) return
    setCreandoArbol(true)
    setFormArbol({
      id: 0,
      numero: 0,
      especieId: especie.id,
      nombreComun: especie.nombreComun,
      nombreCientifico: especie.nombreCientifico,
      estado: 'SIN_UBICAR',
      dapCm: undefined,
      alturaM: undefined
    })
  }

  const guardarArbol = async () => {
    if (!formArbol) return
    try {
      const cuerpo = {
        especieId: formArbol.especieId,
        numeroInventario: creandoArbol ? undefined : formArbol.numero,
        nombrePersonalizado: formArbol.nombrePersonalizado || null,
        latitud: formArbol.latitud ?? null,
        longitud: formArbol.longitud ?? null,
        dapCm: formArbol.dapCm ?? null,
        alturaM: formArbol.alturaM ?? null,
        estado: formArbol.estado,
        color: formArbol.color ?? null,
        notas: formArbol.notas ?? null
      }
      if (creandoArbol) {
        await api.post('/api/admin/arboles', cuerpo)
      } else {
        await api.put(`/api/admin/arboles/${formArbol.id}`, cuerpo)
      }
      setFormArbol(null)
      setCreandoArbol(false)
      setAviso('Árbol guardado.')
      await cargarArboles()
    } catch (e) {
      manejarError(e)
    }
  }

  const eliminarArbol = async (arbol: ArbolAdmin) => {
    if (!window.confirm(`¿Eliminar el árbol #${arbol.numero}?`)) return
    try {
      await api.del(`/api/admin/arboles/${arbol.id}`)
      setAviso('Árbol eliminado.')
      await cargarArboles()
    } catch (e) {
      manejarError(e)
    }
  }

  const cambiarSolicitud = async (solicitud: Solicitud, estado: string) => {
    try {
      await api.patch(`/api/admin/solicitudes/${solicitud.id}`, { estado })
      await cargarSolicitudes()
    } catch (e) {
      manejarError(e)
    }
  }

  const arbolesFiltrados = useMemo(() => {
    const filtro = filtroArbol.trim().toLowerCase()
    return arboles
      .filter((a) => !estadoArbol || a.estado === estadoArbol)
      .filter((a) => !filtro
        || String(a.numero).includes(filtro)
        || a.nombreComun.toLowerCase().includes(filtro)
        || a.nombreCientifico.toLowerCase().includes(filtro)
        || (a.nombrePersonalizado ?? '').toLowerCase().includes(filtro)
        || (a.dueno ?? '').toLowerCase().includes(filtro))
  }, [arboles, filtroArbol, estadoArbol])

  if (!usuario || usuario.rol === 'GESTOR') {
    return null
  }

  return (
    <div className="min-h-screen bg-stone-100">
      <header className="cabecera-privada flex items-center justify-between border-b border-stone-200 bg-white px-5 py-3">
        <div className="flex items-center gap-3">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-bosque-900 text-lima-300"><Leaf size={18} /></span>
          <div>
            <p className="font-display text-sm font-bold text-bosque-950">BIOCAMPUS UAM · Panel botánico</p>
            <p className="text-[11px] text-stone-500">{usuario.nombre || usuario.username} · {usuario.rol}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => navigate('/')} className="rounded-lg px-3 py-1.5 text-[12px] font-semibold text-bosque-900 hover:bg-stone-100">
            Ver mapa público
          </button>
          <MiCuenta/>
          <button onClick={() => { void api.post('/api/auth/logout').catch(()=>{}); salir() }} className="flex items-center gap-1 rounded-lg px-3 py-1.5 text-[12px] font-semibold text-stone-600 hover:bg-stone-100">
            <LogOut size={13} /> Salir
          </button>
        </div>
      </header>

      <nav className="pestanas-privadas flex gap-1 border-b border-stone-200 bg-white px-5">
        {([
          ['especies', 'Especies', <Sprout key="e" size={14} />],
          ['arboles', 'Árboles', <TreePine key="a" size={14} />],
          ['mapa', 'Mapa y colocación', <Map key="m" size={14} />],
          ['solicitudes', 'Solicitudes', <BarChart3 key="s" size={14} />],
          ...(usuario.rol==='ADMIN' ? [['objetos','Objetos 3D',<Map key="o" size={14}/>]] : [])
        ] as [Tab, string, React.ReactNode][]).map(([valor, texto, icono]) => (
          <button
            key={valor}
            onClick={() => setTab(valor)}
            className={`flex items-center gap-1.5 border-b-2 px-3 py-2.5 text-[12px] font-semibold transition ${
              tab === valor ? 'border-bosque-900 text-bosque-950' : 'border-transparent text-stone-500 hover:text-stone-800'
            }`}
          >
            {icono}{texto}
          </button>
        ))}
      </nav>

      <main className="mx-auto max-w-[1400px] p-4">
        {(aviso || error) && (
          <div className={`mb-3 flex items-center justify-between rounded-lg px-3 py-2 text-[12px] ${
            error ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-800'
          }`}>
            <span>{error || aviso}</span>
            <button onClick={() => { setAviso(null); setError(null) }}><X size={13} /></button>
          </div>
        )}

        {tab === 'especies' && (
          <div className="grid gap-3 lg:grid-cols-[380px_minmax(0,1fr)]">
            <form onSubmit={guardarEspecie} className="rounded-2xl border border-stone-200 bg-white p-4">
              <h2 className="font-display text-sm font-bold text-bosque-950">
                {formEspecie.id ? 'Editar especie' : 'Nueva especie'}
              </h2>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <CampoTexto etiqueta="Nombre común" valor={formEspecie.nombreComun} onChange={(v) => setFormEspecie({ ...formEspecie, nombreComun: v })} requerido />
                <CampoTexto etiqueta="Nombre científico" valor={formEspecie.nombreCientifico} onChange={(v) => setFormEspecie({ ...formEspecie, nombreCientifico: v })} requerido />
                <CampoTexto etiqueta="Familia" valor={formEspecie.familia} onChange={(v) => setFormEspecie({ ...formEspecie, familia: v })} />
                <label className="text-[10px] font-semibold text-stone-500">
                  Origen
                  <select
                    value={formEspecie.origen}
                    onChange={(e) => setFormEspecie({ ...formEspecie, origen: e.target.value })}
                    className="mt-1 h-8 w-full rounded-lg border border-stone-200 bg-white px-2 text-[11px]"
                  >
                    <option value="NATIVA">NATIVA</option>
                    <option value="INTRODUCIDA">INTRODUCIDA</option>
                    <option value="DESCONOCIDA">DESCONOCIDA</option>
                  </select>
                </label>
                <CampoTexto etiqueta="Densidad madera (g/cm³)" valor={formEspecie.densidadMadera} onChange={(v) => setFormEspecie({ ...formEspecie, densidadMadera: v })} tipo="number" />
              </div>
              <label className="mt-2 block text-[10px] font-semibold text-stone-500">
                Descripción
                <textarea
                  value={formEspecie.descripcion}
                  onChange={(e) => setFormEspecie({ ...formEspecie, descripcion: e.target.value })}
                  rows={3}
                  className="mt-1 w-full rounded-lg border border-stone-200 bg-white px-2 py-1.5 text-[11px]"
                />
              </label>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <label className="cursor-pointer rounded-lg border border-dashed border-stone-300 px-2 py-2 text-center text-[10px] text-stone-500 hover:border-bosque-700">
                  <FileImage size={14} className="mx-auto" />
                  {fotoEspecie ? fotoEspecie.name : 'Foto (JPG/PNG)'}
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => setFotoEspecie(e.target.files?.[0] ?? null)} />
                </label>
                <label className="cursor-pointer rounded-lg border border-dashed border-stone-300 px-2 py-2 text-center text-[10px] text-stone-500 hover:border-bosque-700">
                  <FileImage size={14} className="mx-auto" />
                  {modeloEspecie ? modeloEspecie.name : 'Modelo 3D (GLB)'}
                  <input type="file" accept=".glb" className="hidden" onChange={(e) => setModeloEspecie(e.target.files?.[0] ?? null)} />
                </label>
              </div>
              <div className="mt-3 flex gap-2">
                <button type="submit" className="flex items-center gap-1 rounded-lg bg-bosque-900 px-3 py-1.5 text-[12px] font-semibold text-white hover:bg-bosque-700">
                  <Save size={13} /> Guardar
                </button>
                {formEspecie.id && (
                  <button type="button" onClick={() => { setFormEspecie(ESPECIE_VACIA); setFotoEspecie(null); setModeloEspecie(null) }} className="text-[11px] text-stone-500">
                    Cancelar edición
                  </button>
                )}
              </div>
            </form>

            <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
              <table className="w-full text-left text-[11px]">
                <thead className="bg-stone-50 text-[10px] uppercase tracking-wider text-stone-500">
                  <tr>
                    <th className="px-3 py-2">Especie</th>
                    <th className="px-3 py-2">Origen</th>
                    <th className="px-3 py-2">Densidad</th>
                    <th className="px-3 py-2">Árboles</th>
                    <th className="px-3 py-2"></th>
                  </tr>
                </thead>
                <tbody>
                  {especies.map((especie) => (
                    <tr key={especie.id} className="border-t border-stone-100">
                      <td className="px-3 py-2">
                        <div className="flex items-center gap-2">
                          {especie.fotoUrl ? (
                            <img src={urlArchivo(especie.fotoUrl)} alt="" className="h-8 w-8 rounded-lg object-cover" />
                          ) : (
                            <span className="grid h-8 w-8 place-items-center rounded-lg bg-stone-100 text-stone-400"><TreePine size={14} /></span>
                          )}
                          <div>
                            <p className="font-semibold text-bosque-950">{especie.nombreComun}</p>
                            <p className="font-serif text-[10px] italic text-stone-500">{especie.nombreCientifico}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-2 text-stone-600">{especie.origen}</td>
                      <td className="px-3 py-2 text-stone-600">{especie.densidadMadera ?? '—'}</td>
                      <td className="px-3 py-2 font-semibold text-bosque-950">{especie.arboles}</td>
                      <td className="px-3 py-2 text-right">
                        <button onClick={() => editarEspecie(especie)} className="mr-2 text-[11px] font-semibold text-bosque-700 hover:underline">Editar</button>
                        <button onClick={() => eliminarEspecie(especie)} className="text-[11px] font-semibold text-red-600 hover:underline">Eliminar</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'arboles' && (
          <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_360px]">
            <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
              <div className="flex flex-wrap items-center gap-2 border-b border-stone-100 p-3">
                <input
                  value={filtroArbol}
                  onChange={(e) => setFiltroArbol(e.target.value)}
                  placeholder="Buscar por número, especie, nombre o dueño"
                  className="h-8 w-[260px] rounded-lg border border-stone-200 px-2 text-[11px]"
                />
                <select value={estadoArbol} onChange={(e) => setEstadoArbol(e.target.value)} className="h-8 rounded-lg border border-stone-200 px-2 text-[11px]">
                  <option value="">Todos los estados</option>
                  {ESTADOS.map((estado) => <option key={estado} value={estado}>{estado}</option>)}
                </select>
                <button onClick={() => cargarArboles()} className="grid h-8 w-8 place-items-center rounded-lg border border-stone-200 text-stone-500">
                  <RefreshCw size={13} />
                </button>
                <button onClick={nuevoArbol} className="ml-auto flex items-center gap-1 rounded-lg bg-bosque-900 px-3 py-1.5 text-[11px] font-semibold text-white">
                  <Plus size={13} /> Nuevo árbol
                </button>
              </div>
              <div className="max-h-[560px] overflow-y-auto">
                <table className="w-full text-left text-[11px]">
                  <thead className="sticky top-0 bg-stone-50 text-[10px] uppercase tracking-wider text-stone-500">
                    <tr>
                      <th className="px-3 py-2">#</th>
                      <th className="px-3 py-2">Especie</th>
                      <th className="px-3 py-2">Nombre</th>
                      <th className="px-3 py-2">Estado</th>
                      <th className="px-3 py-2">Ubicación</th>
                      <th className="px-3 py-2">Dueño</th>
                      <th className="px-3 py-2"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {arbolesFiltrados.map((arbol) => (
                      <tr key={arbol.id} className={`border-t border-stone-100 ${formArbol?.id === arbol.id && !creandoArbol ? 'bg-bosque-700/5' : ''}`}>
                        <td className="px-3 py-1.5 font-semibold text-bosque-950">{arbol.numero}</td>
                        <td className="px-3 py-1.5">{arbol.nombreComun}</td>
                        <td className="px-3 py-1.5">{arbol.nombrePersonalizado || '—'}</td>
                        <td className="px-3 py-1.5">{arbol.estado}</td>
                        <td className="px-3 py-1.5 text-stone-500">
                          {arbol.latitud != null ? `${arbol.latitud.toFixed(5)}, ${arbol.longitud?.toFixed(5)}` : 'Sin ubicar'}
                        </td>
                        <td className="px-3 py-1.5">{arbol.dueno || '—'}</td>
                        <td className="px-3 py-1.5 text-right">
                          <button
                            onClick={() => { setCreandoArbol(false); setFormArbol(arbol) }}
                            className="mr-2 text-[11px] font-semibold text-bosque-700 hover:underline"
                          >
                            Editar
                          </button>
                          <button onClick={() => eliminarArbol(arbol)} className="text-[11px] font-semibold text-red-600 hover:underline">Eliminar</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {formArbol && (
              <div className="rounded-2xl border border-stone-200 bg-white p-4">
                <h3 className="font-display text-sm font-bold text-bosque-950">
                  {creandoArbol ? 'Nuevo árbol' : `Editar árbol #${formArbol.numero}`}
                </h3>
                <label className="mt-2 block text-[10px] font-semibold text-stone-500">
                  Especie
                  <select
                    value={formArbol.especieId}
                    onChange={(e) => setFormArbol({ ...formArbol, especieId: Number(e.target.value) })}
                    className="mt-1 h-8 w-full rounded-lg border border-stone-200 bg-white px-2 text-[11px]"
                  >
                    {especies.map((especie) => (
                      <option key={especie.id} value={especie.id}>{especie.nombreComun} ({especie.nombreCientifico})</option>
                    ))}
                  </select>
                </label>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <CampoTexto etiqueta="Nombre personalizado" valor={formArbol.nombrePersonalizado ?? ''} onChange={(v) => setFormArbol({ ...formArbol, nombrePersonalizado: v })} />
                  <label className="text-[10px] font-semibold text-stone-500">
                    Estado
                    <select
                      value={formArbol.estado}
                      onChange={(e) => setFormArbol({ ...formArbol, estado: e.target.value })}
                      className="mt-1 h-8 w-full rounded-lg border border-stone-200 bg-white px-2 text-[11px]"
                    >
                      {ESTADOS.map((estado) => <option key={estado} value={estado}>{estado}</option>)}
                    </select>
                  </label>
                  <CampoTexto etiqueta="DAP (cm)" valor={formArbol.dapCm ?? ''} onChange={(v) => setFormArbol({ ...formArbol, dapCm: v === '' ? undefined : Number(v) })} tipo="number" />
                  <CampoTexto etiqueta="Altura (m)" valor={formArbol.alturaM ?? ''} onChange={(v) => setFormArbol({ ...formArbol, alturaM: v === '' ? undefined : Number(v) })} tipo="number" />
                  <CampoTexto etiqueta="Latitud" valor={formArbol.latitud ?? ''} onChange={(v) => setFormArbol({ ...formArbol, latitud: v === '' ? undefined : Number(v) })} tipo="number" />
                  <CampoTexto etiqueta="Longitud" valor={formArbol.longitud ?? ''} onChange={(v) => setFormArbol({ ...formArbol, longitud: v === '' ? undefined : Number(v) })} tipo="number" />
                </div>
                <label className="mt-2 block text-[10px] font-semibold text-stone-500">
                  Notas
                  <textarea
                    value={formArbol.notas ?? ''}
                    onChange={(e) => setFormArbol({ ...formArbol, notas: e.target.value })}
                    rows={2}
                    className="mt-1 w-full rounded-lg border border-stone-200 px-2 py-1.5 text-[11px]"
                  />
                </label>
                <div className="mt-3 flex items-center gap-2">
                  <button onClick={guardarArbol} className="flex items-center gap-1 rounded-lg bg-bosque-900 px-3 py-1.5 text-[12px] font-semibold text-white hover:bg-bosque-700">
                    <Save size={13} /> Guardar
                  </button>
                  <button onClick={() => { setFormArbol(null); setCreandoArbol(false) }} className="text-[11px] text-stone-500">Cancelar</button>
                </div>
              </div>
            )}
          </div>
        )}

        {tab === 'objetos' && usuario.rol==='ADMIN' && <ObjetosCampus salir={salir}/>}
        {tab === 'mapa' && <EditorCampus3D onSesionExpirada={salir} />}

        {tab === 'solicitudes' && (
          <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
            <table className="w-full text-left text-[11px]">
              <thead className="bg-stone-50 text-[10px] uppercase tracking-wider text-stone-500">
                <tr>
                  <th className="px-3 py-2">Solicitante</th>
                  <th className="px-3 py-2">Contacto</th>
                  <th className="px-3 py-2">Especie</th>
                  <th className="px-3 py-2">Mensaje</th>
                  <th className="px-3 py-2">Estado</th>
                  <th className="px-3 py-2"></th>
                </tr>
              </thead>
              <tbody>
                {solicitudes.map((solicitud) => (
                  <tr key={solicitud.id} className="border-t border-stone-100">
                    <td className="px-3 py-2 font-semibold text-bosque-950">{solicitud.nombreSolicitante}</td>
                    <td className="px-3 py-2 text-stone-500">{solicitud.contacto || '—'}</td>
                    <td className="px-3 py-2">{solicitud.especie || '—'}</td>
                    <td className="max-w-[320px] px-3 py-2 text-stone-600">{solicitud.mensaje || '—'}</td>
                    <td className="px-3 py-2">{solicitud.estado}</td>
                    <td className="px-3 py-2 text-right">
                      {solicitud.estado === 'PENDIENTE' && (
                        <>
                          <button onClick={() => cambiarSolicitud(solicitud, 'APROBADA')} className="mr-2 text-[11px] font-semibold text-emerald-700 hover:underline">Aprobar</button>
                          <button onClick={() => cambiarSolicitud(solicitud, 'RECHAZADA')} className="text-[11px] font-semibold text-red-600 hover:underline">Rechazar</button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
                {solicitudes.length === 0 && (
                  <tr><td colSpan={6} className="px-3 py-6 text-center text-[11px] text-stone-400">Sin solicitudes de adopción por ahora.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  )
}

function CampoTexto({
  etiqueta,
  valor,
  onChange,
  tipo = 'text',
  requerido = false
}: {
  etiqueta: string
  valor: string | number
  onChange: (valor: string) => void
  tipo?: string
  requerido?: boolean
}) {
  return (
    <label className="text-[10px] font-semibold text-stone-500">
      {etiqueta}
      <input
        type={tipo}
        step={tipo === 'number' ? '0.1' : undefined}
        value={valor}
        required={requerido}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 h-8 w-full rounded-lg border border-stone-200 bg-white px-2 text-[11px]"
      />
    </label>
  )
}
