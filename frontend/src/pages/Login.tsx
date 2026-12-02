import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Leaf, Lock, User } from 'lucide-react'
import { api, ApiError } from '../api/client'
import { guardarSesion } from '../auth'
import type { Usuario } from '../auth'

interface RespuestaLogin {
  token: string
  expira: string
  usuario: Usuario
}

export default function Login() {
  const navigate = useNavigate()
  const aviso = useLocation().state?.aviso as string | undefined
  const [usuario, setUsuario] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [cargando, setCargando] = useState(false)

  const enviar = async (evento: React.FormEvent) => {
    evento.preventDefault()
    setError(null)
    setCargando(true)
    try {
      const datos = await api.post<RespuestaLogin>('/api/auth/login', { usuario, password }, false)
      guardarSesion(datos.token, datos.usuario)
      navigate(datos.usuario.rol === 'GESTOR' ? '/gestor' : '/admin', { replace: true })
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'No se pudo iniciar sesión.')
    } finally {
      setCargando(false)
    }
  }

  return (
    <div className="grid min-h-screen place-items-center bg-[#0f2b21] px-4">
      <div className="w-full max-w-md">
        <Link to="/" className="mb-6 flex items-center justify-center gap-3 text-lima-300">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/10">
            <Leaf size={24} />
          </span>
          <span>
            <span className="block font-display text-lg font-bold tracking-tight text-white">BIOCAMPUS UAM</span>
            <span className="block text-[11px] text-white/60">Acceso del equipo</span>
          </span>
        </Link>
        <form onSubmit={enviar} className="rounded-2xl bg-white p-6 shadow-2xl">
          <h1 className="font-display text-xl font-bold text-bosque-950">Iniciar sesión</h1>
          <p className="mt-1 text-[12px] text-stone-500">
            Botánico: administra especies y árboles. Gestor: propiedad y nombres.
          </p>

          {aviso && <p role="status" className="mt-3 rounded-lg bg-emerald-50 p-2 text-sm text-emerald-900">{aviso}</p>}
          <label className="mt-4 block text-[11px] font-semibold text-stone-600">Usuario</label>
          <div className="mt-1 flex items-center gap-2 rounded-xl border border-stone-200 bg-stone-50 px-3">
            <User size={15} className="text-stone-400" />
            <input
              value={usuario}
              onChange={(e) => setUsuario(e.target.value)}
              autoComplete="username"
              className="h-10 w-full bg-transparent text-[13px] outline-none"
              placeholder="botanico o gestor"
              required
            />
          </div>

          <label className="mt-3 block text-[11px] font-semibold text-stone-600">Contraseña</label>
          <div className="mt-1 flex items-center gap-2 rounded-xl border border-stone-200 bg-stone-50 px-3">
            <Lock size={15} className="text-stone-400" />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              className="h-10 w-full bg-transparent text-[13px] outline-none"
              placeholder="••••••••"
              required
            />
          </div>

          {error && <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-[12px] text-red-700">{error}</p>}

          <button
            type="submit"
            disabled={cargando}
            className="mt-5 h-10 w-full rounded-xl bg-bosque-900 text-[13px] font-semibold text-white transition hover:bg-bosque-700 disabled:opacity-60"
          >
            {cargando ? 'Ingresando…' : 'Ingresar'}
          </button>
          <Link to="/" className="mt-3 block text-center text-[11px] text-stone-500 hover:text-bosque-700">
            Volver al mapa del campus
          </Link>
        </form>
      </div>
    </div>
  )
}
