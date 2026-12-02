export interface EspecieEstadistica {
  id: number
  nombreComun: string
  nombreCientifico: string
  origen: string
  arboles: number
  co2TotalKg: number
  co2AnualKg: number
}

export interface Estadisticas {
  totalArboles: number
  ubicados: number
  totalEspecies: number
  co2TotalKg: number
  co2AnualKg: number
  metaCo2AnualKg: number
  porcentajeFaltante: number
  especies: EspecieEstadistica[]
}

export interface ArbolMapa {
  alturaM?: number
  modelo3dUrl?: string
  id: number
  numero: number
  nombreComun: string
  nombreCientifico: string
  nombrePersonalizado?: string
  latitud: number
  longitud: number
  estado: string
  color?: string
  dueno?: string
  fechaAdquisicion?: string
}

export interface ArbolDetalle extends ArbolMapa {
  familia?: string
  origen: string
  descripcionEspecie?: string
  fotoEspecie?: string
  dapCm?: number
  alturaM?: number
  areaBasalM2?: number
  volumenM3?: number
  fotoUrl?: string
  fechaSiembra?: string
  notas?: string
  co2TotalKg: number
  co2AnualKg: number
  wikiResumen?: string
  wikiUrl?: string
  gbifUrl?: string
  fotoCredito?: string
  fotoFuenteUrl?: string
}

export interface EspecieAdmin {
  id: number
  nombreComun: string
  nombreCientifico: string
  familia?: string
  origen: string
  descripcion?: string
  fotoUrl?: string
  modelo3dUrl?: string
  densidadMadera?: number
  arboles: number
}

export interface ArbolAdmin {
  modelo3dUrl?: string
  id: number
  numero: number
  especieId: number
  nombreComun: string
  nombreCientifico: string
  nombrePersonalizado?: string
  latitud?: number
  longitud?: number
  dapCm?: number
  alturaM?: number
  areaBasalM2?: number
  volumenM3?: number
  estado: string
  color?: string
  fotoUrl?: string
  dueno?: string
  fechaAdquisicion?: string
  fechaSiembra?: string
  notas?: string
}

export interface Solicitud {
  id: number
  nombreSolicitante: string
  contacto?: string
  especie?: string
  mensaje?: string
  estado: string
  creadoEn: string
  resueltoEn?: string
}

export interface ConfiguracionGestor {
  metaCo2AnualKg: number
  co2AnualKg: number
  porcentajeFaltante: number
}

export interface ObjetoCampus { id:number; nombre:string; modeloUrl:string; latitud:number; longitud:number; alturaM:number; rotacion:number; escala:number; activo:boolean }
