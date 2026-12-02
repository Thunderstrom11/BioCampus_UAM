import MiCuenta from '../components/MiCuenta'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Leaf, LogOut, Save, Search, Wind } from 'lucide-react'
import { api, ApiError } from '../api/client'
import { cerrarSesion, usuarioActual } from '../auth'
import type { ArbolAdmin, ConfiguracionGestor } from '../types'

export default function Gestor() {
  const navigate = useNavigate()
  const usuario = usuarioActual()
  const [busqueda, setBusqueda] = useState('')
  const [arboles, setArboles] = useState<ArbolAdmin[]>([])
  const [seleccionado, setSeleccionado] = useState<ArbolAdmin | null>(null)
  const [config, setConfig] = useState<ConfiguracionGestor | null>(null)
  const [meta, setMeta] = useState('')
  const [aviso, setAviso] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const salir = () => {
    cerrarSesion()
    navigate('/login', { replace: true })
  }

  const manejarError = (e: unknown) => {
    if (e instanceof ApiError && e.status === 401) {
      salir()
      return
    }
    setError(e instanceof Error ? e.message : 'Ocurrió un error.')
  }

  useEffect(() => {
    if (!usuario || usuario.rol === 'BOTANICO') {
      navigate('/login', { replace: true })
      return
    }
    buscar()
    api.get<ConfiguracionGestor>('/api/gestor/configuracion')
      .then((datos) => {
        setConfig(datos)
        setMeta(String(Math.round(datos.metaCo2AnualKg)))
      })
      .catch(manejarError)
  }, [])

  const buscar = async (texto = busqueda) => {
    setError(null)
    try {
      const datos = await api.get<ArbolAdmin[]>(`/api/gestor/arboles?texto=${encodeURIComponent(texto)}`)
      setArboles(datos)
    } catch (e) {
      manejarError(e)
    }
  }

  const guardarPropiedad = async () => {
    if (!seleccionado) return
    try {
      const actualizado = await api.patch<ArbolAdmin>(`/api/gestor/arboles/${seleccionado.id}`, {
        nombrePersonalizado: seleccionado.nombrePersonalizado || null,
        dueno: seleccionado.dueno || null,
        fechaAdquisicion: seleccionado.fechaAdquisicion || null,
        color: seleccionado.color || null
      })
      setSeleccionado(actualizado)
      setAviso('Propiedad actualizada.')
      await buscar()
    } catch (e) {
      manejarError(e)
    }
  }

  const guardarMeta = async () => {
    try {
      const datos = await api.put<ConfiguracionGestor>('/api/gestor/configuracion/meta', { valor: Number(meta) })
      setConfig(datos)
      setAviso('Meta de captura actualizada.')
    } catch (e) {
      manejarError(e)
    }
  }

  if (!usuario || usuario.rol === 'BOTANICO') {
    return null
  }

  return (
    <div className="min-h-screen bg-stone-100">
      <header className="cabecera-privada flex items-center justify-between border-b border-stone-200 bg-white px-5 py-3">
        <div className="flex items-center gap-3">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-bosque-900 text-lima-300"><Leaf size={18} /></span>
          <div>
            <p className="font-display text-sm font-bold text-bosque-950">BIOCAMPUS UAM · Gestión de propiedad</p>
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

      <main className="mx-auto max-w-[1200px] p-4">
        {(aviso || error) && (
          <div className={`mb-3 rounded-lg px-3 py-2 text-[12px] ${error ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-800'}`}>
            {error || aviso}
          </div>
        )}

        <section className="mb-4 flex flex-wrap items-center gap-3 rounded-2xl border border-stone-200 bg-white p-4">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-50 text-emerald-700"><Wind size={18} /></span>
          <div className="mr-4">
            <p className="text-[10px] font-bold uppercase tracking-wider text-stone-500">Meta anual de captura</p>
            <p className="font-display text-lg font-bold text-bosque-950">
              {(config?.co2AnualKg ?? 0).toLocaleString('es-NI', { maximumFractionDigits: 0 })} kg capturados ·{' '}
              {(config?.porcentajeFaltante ?? 0).toFixed(1)}% por cubrir
            </p>
          </div>
          <label className="text-[10px] font-semibold text-stone-500">
            Meta (kg CO₂/año)
            <input
              type="number"
              value={meta}
              onChange={(e) => setMeta(e.target.value)}
              className="mt-1 h-8 w-[140px] rounded-lg border border-stone-200 px-2 text-[12px]"
            />
          </label>
          <button onClick={guardarMeta} className="mt-4 flex items-center gap-1 rounded-lg bg-bosque-900 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-bosque-700">
            <Save size={12} /> Guardar meta
          </button>
        </section>

        <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
            <div className="flex items-center gap-2 border-b border-stone-100 p-3">
              <div className="flex flex-1 items-center gap-2 rounded-lg border border-stone-200 bg-stone-50 px-2">
                <Search size={14} className="text-stone-400" />
                <input
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && buscar()}
                  placeholder="Buscar por número, especie, nombre o dueño"
                  className="h-8 w-full bg-transparent text-[12px] outline-none"
                />
              </div>
              <button onClick={() => buscar()} className="rounded-lg bg-bosque-900 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-bosque-700">
                Buscar
              </button>
            </div>
            <div className="max-h-[520px] overflow-y-auto">
              <table className="w-full text-left text-[11px]">
                <thead className="sticky top-0 bg-stone-50 text-[10px] uppercase tracking-wider text-stone-500">
                  <tr>
                    <th className="px-3 py-2">#</th>
                    <th className="px-3 py-2">Especie</th>
                    <th className="px-3 py-2">Nombre</th>
                    <th className="px-3 py-2">Dueño</th>
                    <th className="px-3 py-2">Desde</th>
                    <th className="px-3 py-2">Color</th>
                  </tr>
                </thead>
                <tbody>
                  {arboles.map((arbol) => (
                    <tr
                      key={arbol.id}
                      onClick={() => setSeleccionado(arbol)}
                      className={`cursor-pointer border-t border-stone-100 hover:bg-stone-50 ${
                        seleccionado?.id === arbol.id ? 'bg-bosque-700/5' : ''
                      }`}
                    >
                      <td className="px-3 py-1.5 font-semibold text-bosque-950">{arbol.numero}</td>
                      <td className="px-3 py-1.5">{arbol.nombreComun}</td>
                      <td className="px-3 py-1.5">{arbol.nombrePersonalizado || '—'}</td>
                      <td className="px-3 py-1.5">{arbol.dueno || '—'}</td>
                      <td className="px-3 py-1.5">{arbol.fechaAdquisicion || '—'}</td>
                      <td className="px-3 py-1.5">
                        {arbol.color ? <span className="inline-block h-4 w-4 rounded-full border border-stone-200" style={{ background: arbol.color }} /> : '—'}
                      </td>
                    </tr>
                  ))}
                  {arboles.length === 0 && (
                    <tr><td colSpan={6} className="px-3 py-6 text-center text-stone-400">Sin resultados.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="rounded-2xl border border-stone-200 bg-white p-4">
            <h3 className="font-display text-sm font-bold text-bosque-950">Datos de propiedad</h3>
            {!seleccionado && <p className="mt-2 text-[11px] text-stone-500">Selecciona un árbol del listado para asignarle dueño, nombre o color.</p>}
            {seleccionado && (
              <div className="mt-2 space-y-2">
                <p className="text-[11px] text-stone-500">
                  Árbol <span className="font-semibold text-bosque-950">#{seleccionado.numero}</span> · {seleccionado.nombreComun}
                </p>
                <label className="block text-[10px] font-semibold text-stone-500">
                  Nombre personalizado
                  <input
                    value={seleccionado.nombrePersonalizado ?? ''}
                    onChange={(e) => setSeleccionado({ ...seleccionado, nombrePersonalizado: e.target.value })}
                    className="mt-1 h-8 w-full rounded-lg border border-stone-200 px-2 text-[12px]"
                  />
                </label>
                <label className="block text-[10px] font-semibold text-stone-500">
                  Dueño
                  <input
                    value={seleccionado.dueno ?? ''}
                    onChange={(e) => setSeleccionado({ ...seleccionado, dueno: e.target.value })}
                    className="mt-1 h-8 w-full rounded-lg border border-stone-200 px-2 text-[12px]"
                  />
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <label className="block text-[10px] font-semibold text-stone-500">
                    Fecha de adquisición
                    <input
                      type="date"
                      value={seleccionado.fechaAdquisicion ?? ''}
                      onChange={(e) => setSeleccionado({ ...seleccionado, fechaAdquisicion: e.target.value })}
                      className="mt-1 h-8 w-full rounded-lg border border-stone-200 px-2 text-[12px]"
                    />
                  </label>
                  <label className="block text-[10px] font-semibold text-stone-500">
                    Color en el mapa
                    <input
                      type="color"
                      value={seleccionado.color || '#2F855A'}
                      onChange={(e) => setSeleccionado({ ...seleccionado, color: e.target.value })}
                      className="mt-1 h-8 w-full rounded-lg border border-stone-200"
                    />
                  </label>
                </div>
                <button onClick={guardarPropiedad} className="flex items-center gap-1 rounded-lg bg-bosque-900 px-3 py-1.5 text-[12px] font-semibold text-white hover:bg-bosque-700">
                  <Save size={13} /> Guardar propiedad
                </button>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
