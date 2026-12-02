const BASE = import.meta.env.VITE_API_URL ?? ''
const TOKEN_KEY = 'biocampus.token'

export class ApiError extends Error {
  status: number
  constructor(status: number, mensaje: string) {
    super(mensaje)
    this.status = status
  }
}

type Opciones = {
  body?: unknown
  form?: FormData
  auth?: boolean
}

async function request<T>(path: string, method: string, opciones: Opciones = {}): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' }
  const token = sessionStorage.getItem(TOKEN_KEY)
  if (opciones.auth !== false && token) {
    headers.Authorization = `Bearer ${token}`
  }
  let body: BodyInit | undefined
  if (opciones.form) {
    body = opciones.form
  } else if (opciones.body !== undefined) {
    headers['Content-Type'] = 'application/json'
    body = JSON.stringify(opciones.body)
  }
  const respuesta = await fetch(`${BASE}${path}`, { method, headers, body })
  if (respuesta.status === 204) {
    return undefined as T
  }
  const texto = await respuesta.text()
  let datos: unknown = null
  try {
    datos = texto ? JSON.parse(texto) : null
  } catch {
    datos = null
  }
  if (!respuesta.ok) {
    const mensaje = (datos as { mensaje?: string } | null)?.mensaje
      || `No se pudo completar la solicitud (HTTP ${respuesta.status}).`
    throw new ApiError(respuesta.status, mensaje)
  }
  return datos as T
}

export const api = {
  get: <T>(path: string) => request<T>(path, 'GET'),
  post: <T>(path: string, body?: unknown, auth = true) => request<T>(path, 'POST', { body, auth }),
  put: <T>(path: string, body?: unknown) => request<T>(path, 'PUT', { body }),
  patch: <T>(path: string, body?: unknown) => request<T>(path, 'PATCH', { body }),
  del: <T>(path: string) => request<T>(path, 'DELETE'),
  subir: <T>(path: string, form: FormData) => request<T>(path, 'POST', { form })
}

export function urlArchivo(path: string): string {
  return `${BASE}${path}`
}
