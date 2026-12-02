import {puntoPlano} from '../map/geografia'
import type {ArbolMapa} from '../types'
export default function PlanoCampus({arboles,ficha}:{arboles:ArbolMapa[];ficha:(id:number)=>void}){
 return <div className="plano-bio"><svg viewBox="120 198 570 560" role="group" aria-label="Plano esquemático del campus con árboles consultables">
   <image x="120" y="198" width="570" height="560" href="/plano-campus.svg"/>
   {arboles.map(a=>{const q=puntoPlano(a.latitud,a.longitud);return <g key={a.id} role="button" tabIndex={0} aria-label={a.nombreComun+' · árbol '+a.numero}
     onClick={()=>ficha(a.id)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();ficha(a.id)}}} className="punto-plano">
     <title>{a.nombreComun} · #{a.numero}</title><circle cx={q.x} cy={q.y} r="7" fill="transparent"/><circle cx={q.x} cy={q.y} r="3.8" fill="#14644c" stroke="white" strokeWidth="1.4"/></g>})}</svg></div>
}
