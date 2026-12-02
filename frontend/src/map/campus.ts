export const CENTRO_UAM: [number, number] = [-86.2572, 12.1083]
export const LIMITES_UAM: [[number, number], [number, number]] = [
  [-86.2604, 12.1050],
  [-86.2538, 12.1116]
]
export const ZOOM_INICIAL = 17.25
export const ZOOM_MINIMO = 16.2
export const ZOOM_MAXIMO = 19.5
export const PITCH_INICIAL = 0

export const CAPA_CALLES = 'osm'
export const CAPA_SATELITE = 'esri-satelite'

export type CapaBase = 'calles' | 'satelite'

export const ESTILO_CAMPUS = {
  version: 8 as const,
  sources: {
    osm: {
      type: 'raster' as const,
      tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
      tileSize: 256,
      maxzoom: 19,
      attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">colaboradores de OpenStreetMap</a>'
    },
    'esri-satelite': {
      type: 'raster' as const,
      tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'],
      tileSize: 256,
      maxzoom: 19,
      attribution: 'Imágenes © Esri y proveedores de World Imagery'
    }
  },
  layers: [
    { id: CAPA_SATELITE, type: 'raster' as const, source: CAPA_SATELITE, layout: { visibility: 'visible' as const } },
    { id: CAPA_CALLES, type: 'raster' as const, source: 'osm', layout: { visibility: 'none' as const } }
  ]
}

export function aplicarCapa(mapa: { setLayoutProperty: (id: string, prop: string, valor: string) => void }, capa: CapaBase) {
  const satelite = capa === 'satelite'
  mapa.setLayoutProperty(CAPA_SATELITE, 'visibility', satelite ? 'visible' : 'none')
  mapa.setLayoutProperty(CAPA_CALLES, 'visibility', satelite ? 'none' : 'visible')
}

const ICONO_ARBOL =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 19a4 4 0 0 1-2.24-7.32A3.5 3.5 0 1 1 9 6.03V6a3 3 0 1 1 6 0v.04a3.5 3.5 0 1 1 3.24 5.65A4 4 0 0 1 16 19Z"></path><path d="M12 19v3"></path></svg>'

/**
 * Marcador con forma de pin de árbol. El elemento exterior lo posiciona MapLibre
 * (no lleva transform propio) y el hover anima solo el pin interno, así el punto
 * no salta al mover el mapa.
 */
export function crearMarcadorArbol(color: string, seleccionado = false): HTMLButtonElement {
  const contenedor = document.createElement('button')
  contenedor.type = 'button'
  contenedor.className = `marker-arbol${seleccionado ? ' marker-arbol--activo' : ''}`
  contenedor.style.setProperty('--arbol-color', color || '#2F855A')
  contenedor.title = 'Árbol'
  contenedor.innerHTML = `<span class="marker-arbol__pin"><span class="marker-arbol__icono">${ICONO_ARBOL}</span></span>`
  return contenedor
}

export const CONTROLES_ES = {
  'NavigationControl.ZoomIn': 'Acercar',
  'NavigationControl.ZoomOut': 'Alejar',
  'NavigationControl.ResetBearing': 'Orientar al norte',
  'AttributionControl.ToggleAttribution': 'Mostrar u ocultar los créditos',
  'Map.Title': 'Mapa del campus'
}
