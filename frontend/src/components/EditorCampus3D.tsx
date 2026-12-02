import {lazy,Suspense,useState} from 'react'
import {Layers3} from 'lucide-react'
const VistaCampus=lazy(()=>import('./VistaCampus'))
import EditorMapa from './EditorMapa'
export default function EditorCampus3D({onSesionExpirada}:{onSesionExpirada:()=>void}){
 const [abierto,abrir]=useState(true),[plano,verPlano]=useState(false)
 return <div>
   <div className="entrada-editor-3d"><div><h2>Ubicación del inventario</h2><p>Coloca y mueve registros desde la maqueta 3D.</p></div>
     <button className="boton-primario" onClick={()=>abrir(true)}><Layers3 size={17}/> Abrir editor 3D</button>
     <button className="atlas-volver" onClick={()=>verPlano(!plano)}>{plano?'Ocultar mapa 2D':'Consultar editor 2D'}</button></div>
   {plano&&<EditorMapa onSesionExpirada={onSesionExpirada}/>}
   {abierto&&<Suspense fallback={<p role="status">Abriendo el editor 3D…</p>}><VistaCampus arboles={[]} ficha={()=>{}} editable onSesionExpirada={onSesionExpirada} cerrar={()=>abrir(false)}/></Suspense>}
 </div>
}
