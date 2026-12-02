import { useState } from 'react'
import { KeyRound } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import Dialogo from './Dialogo'
import { api, ApiError } from '../api/client'
import { cerrarSesion } from '../auth'
export default function MiCuenta() {
  const [abierto, abrir] = useState(false), [enCurso, enviar] = useState(false), [error, fallo] = useState('')
  const navigate = useNavigate()
  function salir(aviso: string) { cerrarSesion(); navigate('/login',{replace:true,state:{aviso}}) }
  async function cambiar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();const datos = new FormData(e.currentTarget), actual=String(datos.get('actual')), nueva=String(datos.get('nueva'))
    if(nueva!==datos.get('confirmar')) { fallo('Las contraseñas nuevas no coinciden.');return }
    if(new TextEncoder().encode(nueva).length>72 || actual===nueva) { fallo('Elige una contraseña distinta, de hasta 72 bytes.'); return }
    enviar(true);fallo('')
    try { await api.post('/api/auth/password',{actual,nueva});salir('Contraseña actualizada. Inicia sesión con tu nueva contraseña.') }
    catch(e) { if(e instanceof ApiError && e.status===401) salir(e.message); else fallo(e instanceof Error?e.message:'No se completó el cambio.') }
    finally { enviar(false) }
  }
  return <><button className="cuenta-bio" onClick={() => { fallo('');abrir(true) }}><KeyRound size={15}/> Mi cuenta</button>
    {abierto && <Dialogo titulo="Cambiar contraseña" etiqueta="Mi cuenta" cerrar={() => abrir(false)}><form className="formulario-bio" onSubmit={cambiar}>
      <p>Después del cambio se cerrarán todas las sesiones de tu cuenta.</p>
      <label>Contraseña actual<input type="password" name="actual" required autoComplete="current-password"/></label>
      <label>Nueva contraseña<input type="password" name="nueva" minLength={12} maxLength={72} required autoComplete="new-password"/></label>
      <small>Usa al menos 12 caracteres.</small>
      <label>Repite la nueva contraseña<input type="password" name="confirmar" required autoComplete="new-password"/></label>
      {error && <p className="error-bio" role="alert">{error}</p>}
      <button className="boton-primario" disabled={enCurso}>{enCurso?'Actualizando…':'Actualizar contraseña'}</button>
    </form></Dialogo>}</>
}
