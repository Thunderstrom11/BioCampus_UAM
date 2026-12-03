import {perfilVegetal,alturaRepresentada} from '../map/perfilesVegetales'
import {referenciaPlano} from '../map/ubicacionesPlano'

export default function PerfilBotanico({arbol,compacto=false}:{arbol:{id:number;alturaM?:number};compacto?:boolean}){
  const p=perfilVegetal(arbol.id)
  if(!p)return null
  return <details className="perfil-botanico" open={compacto?undefined:true}>
    <summary>Ficha técnica · {p.nombre}</summary>
    <div className="perfil-botanico__datos">
      {referenciaPlano(arbol.id)?.esPropuesta&&<p><b>Hilera propuesta:</b> posición solicitada por el usuario. Existencia individual, cantidad y especie pendientes de comprobar; fuera del censo de 2024.</p>}
      <p><b>Referencia:</b> <i>{p.cientifico}</i>{p.sinonimo&&<> (sin. <i>{p.sinonimo}</i>)</>}</p>
      <p><b>Familia:</b> {p.familia}</p>
      <p>{p.certeza}</p>
      <p><b>Origen:</b> {p.origen}</p>
      <p><b>Porte:</b> {p.porte}</p>
      <p><b>Hojas:</b> {p.hojas}</p>
      <p><b>Flores:</b> {p.flores}</p>
      <p><b>Frutos:</b> {p.frutos}</p>
      <p><b>Altura:</b> {p.referenciaAltura}</p>
      <p><b>Modelo 3D:</b> {alturaRepresentada(arbol).toLocaleString('es-NI',{maximumFractionDigits:1})} m; ajuste visual, no medición de campo.</p>
      <p><b>Manejo:</b> {p.cuidado}</p>
      <p><b>DAP y carbono:</b> pendientes de medición e identificación individual; no se muestran valores de otra especie asociada provisionalmente.</p>
      <a href={p.url} target="_blank" rel="noreferrer">{p.fuente} ↗</a>
    </div>
  </details>
}
