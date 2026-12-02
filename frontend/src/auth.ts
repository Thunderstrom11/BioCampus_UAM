export type Rol = 'ADMIN' | 'BOTANICO' | 'GESTOR'

export interface Usuario {
  id: number
  username: string
  nombre?: string
  rol: Rol
}

const TOKEN_KEY = 'biocampus.token'
const USUARIO_KEY = 'biocampus.usuario'

export function guardarSesion(token: string, usuario: Usuario) {
  sessionStorage.setItem(TOKEN_KEY, token)
  sessionStorage.setItem(USUARIO_KEY, JSON.stringify(usuario))
}

export function tokenSesion(): string | null {
  return sessionStorage.getItem(TOKEN_KEY)
}

export function usuarioActual(): Usuario | null {
  const texto = sessionStorage.getItem(USUARIO_KEY)
  if (!texto) return null
  try {
    return JSON.parse(texto) as Usuario
  } catch {
    return null
  }
}

export function cerrarSesion() {
  sessionStorage.removeItem(TOKEN_KEY)
  sessionStorage.removeItem(USUARIO_KEY)
}
