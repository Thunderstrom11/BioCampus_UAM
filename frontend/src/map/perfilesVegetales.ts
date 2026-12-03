import {referenciaPlano} from './ubicacionesPlano'

export function perfilVegetal(id:number){
  const p=referenciaPlano(id)
  if(p?.nombreObservadoPlano==='Monje')return {
    grupo:'monje',nombre:'Monje',cientifico:'Monoon longifolium',sinonimo:'Polyalthia longifolia',familia:'Annonaceae',
    certeza:'Referencia botánica del nombre Monje; identificación de cada ejemplar por confirmar.',
    origen:'Sur de India y Sri Lanka. Especie ornamental introducida en América.',
    porte:'Árbol perenne de copa estrecha y columnar, con ramas colgantes.',
    hojas:'Hojas simples, alternas, lanceoladas, brillantes y con el borde ondulado.',
    flores:'Flores pequeñas, verdosas o amarillo verdosas, con seis pétalos estrechos.',
    frutos:'Frutos carnosos agrupados; al madurar se oscurecen y pueden ser consumidos por aves y murciélagos.',
    referenciaAltura:'En cultivo suele alcanzar 8–12 m; este intervalo describe la especie, no mide el ejemplar.',
    cuidado:'Referencia general: sol, suelo fértil y buen drenaje.',
    fuente:'NParks · Flora & Fauna Web',url:'https://www.nparks.gov.sg/florafaunaweb/flora/3/0/3079'
  }
  if(p?.porteObservado.startsWith('Palmera'))return {
    grupo:'palmera',nombre:'Palmera',cientifico:'Arecaceae · especie por identificar',sinonimo:null,familia:'Arecaceae',
    certeza:'La identificación disponible corresponde al grupo de las palmeras. No se asigna una especie sin evidencia.',
    origen:'Pendiente de identificar la especie; la familia incluye especies nativas e introducidas.',
    porte:'Palmera representada con estípite y corona de frondes. La silueta del modelo es ilustrativa.',
    hojas:'Para identificarla, registrar si las frondes son pinnadas (como plumas) o palmadas (como abanicos).',
    flores:'Fotografiar las inflorescencias cuando estén presentes para completar la identificación.',
    frutos:'Registrar color, tamaño y agrupación de los frutos; no se presupone que sea cocotero o palmera real.',
    referenciaAltura:'No hay una altura individual verificada. Los 7 m del modelo son una referencia visual.',
    cuidado:'El manejo debe definirse después de identificar la especie y revisar el estado del ejemplar.',
    fuente:'GBIF · clasificación de Arecaceae',url:'https://www.gbif.org/species/7681'
  }
  return null
}

/** Altura de representación separada de la medida original del inventario. */
export const alturaRepresentada=(a:{id:number;alturaM?:number})=>{
  const p=referenciaPlano(a.id) as ReturnType<typeof referenciaPlano>&{alturaRepresentacionM?:number}
  const h=Number(p?.alturaRepresentacionM??a.alturaM)
  return Number.isFinite(h)&&h>0?h:7
}

export const escalaHorizontal=(id:number)=>{
  const h=Number(referenciaPlano(id)?.escalaHorizontal??1)
  return Number.isFinite(h)&&h>0?h:1
}
