// La geometría procede de Blender; cada ejemplar de esta escena tiene un ID del inventario.
import {MeshoptCompression} from '@babylonjs/core/Meshes/Compression/meshoptCompression'
import decodificador from '@babylonjs/core/assets/meshopt/meshopt_decoder.js?url'
import {Engine} from '@babylonjs/core/Engines/engine'
import {Scene} from '@babylonjs/core/scene'
import {ArcRotateCamera} from '@babylonjs/core/Cameras/arcRotateCamera'
import {Matrix, Vector3} from '@babylonjs/core/Maths/math.vector'
import {Color3, Color4} from '@babylonjs/core/Maths/math.color'
import {ImageProcessingConfiguration} from '@babylonjs/core/Materials/imageProcessingConfiguration'
import {Plane} from '@babylonjs/core/Maths/math.plane'
import {Ray} from '@babylonjs/core/Culling/ray'
import {HemisphericLight} from '@babylonjs/core/Lights/hemisphericLight'
import {DirectionalLight} from '@babylonjs/core/Lights/directionalLight'
import {ShadowGenerator} from '@babylonjs/core/Lights/Shadows/shadowGenerator'
import '@babylonjs/core/Lights/Shadows/shadowGeneratorSceneComponent'
import {ImportMeshAsync, LoadAssetContainerAsync} from '@babylonjs/core/Loading/sceneLoader'
import {Mesh} from '@babylonjs/core/Meshes/mesh'
import {TransformNode} from '@babylonjs/core/Meshes/transformNode'
import {HighlightLayer} from '@babylonjs/core/Layers/highlightLayer'
import {PositionGizmo} from '@babylonjs/core/Gizmos/positionGizmo'
import {UtilityLayerRenderer} from '@babylonjs/core/Rendering/utilityLayerRenderer'
import {PointerEventTypes} from '@babylonjs/core/Events/pointerEvents'
import '@babylonjs/loaders/glTF/glTFFileLoader'
import '@babylonjs/loaders/glTF/2.0/index'
import {urlArchivo} from '../api/client'
import type {ArbolMapa, ObjetoCampus} from '../types'
import {coordenadasLocales, posicionLocal, referencias, tipoPorte} from './geografia'
import {posicionPermitida} from './limitesCampus'
import {referenciaVideo} from './ubicacionesVideo'
import {referenciaPlano} from './ubicacionesPlano'
import {alturaRepresentada,escalaHorizontal} from './perfilesVegetales'

export interface Anclaje3D {x:number; y:number; minX:number; maxX:number; visible:boolean; derecha:boolean; ancho:number; alto:number}
export interface Cambio3D {id:number; latitud:number; longitud:number; valido:boolean; nuevo:boolean; cambiado:boolean}
export interface OpcionesVisor {
  editable:()=>boolean
  seleccionar:(id:number|null)=>void
  anclar:(p:Anclaje3D|null)=>void
  cambio:(p:Cambio3D|null)=>void
  guardar:()=>void
  deshacer:()=>void
  aviso:(mensaje:string)=>void
  listo:()=>void
  fallo:(fatal:boolean)=>void
}
type Ejemplar={dato:ArbolMapa; raiz:TransformNode; mallas:Mesh[]; version:number; firma:string}
type Borrador={id:number; inicio:Vector3; nuevo:boolean; libre:boolean; eje:'x'|'z'|null}
const amarillo=Color3.FromHexString('#f1cc54')
const altura=alturaRepresentada
const porteRegistro=(a:ArbolMapa)=>referenciaPlano(a.id)?.porteObservado??referenciaVideo(a.id)?.porteObservado??tipoPorte(a.nombreComun)
const firmaGeometria=(a:ArbolMapa)=>JSON.stringify([altura(a),escalaHorizontal(a.id),porteRegistro(a),a.modelo3dUrl??'',a.numero,a.nombreComun])

export function iniciarVisor(canvas:HTMLCanvasElement, iniciales:ArbolMapa[], objetos:ObjetoCampus[], opciones:OpcionesVisor) {
  MeshoptCompression.Configuration={decoder:{url:decodificador}}
  const motor=new Engine(canvas,true,{alpha:true,stencil:true,powerPreference:'default'})
  const escena=new Scene(motor)
  escena.useRightHandedSystem=true
  escena.clearColor=new Color4(0,0,0,0)
  escena.imageProcessingConfiguration.toneMappingEnabled=true
  escena.imageProcessingConfiguration.toneMappingType=ImageProcessingConfiguration.TONEMAPPING_KHR_PBR_NEUTRAL
  escena.imageProcessingConfiguration.exposure=.95
  const camara=new ArcRotateCamera('Recorrido',.99,.84,485,new Vector3(0,3,0),escena)
  camara.minZ=.38;camara.maxZ=2500;camara.lowerRadiusLimit=8;camara.upperRadiusLimit=1250
  camara.upperBetaLimit=1.48;camara.lowerBetaLimit=.12
  camara.wheelDeltaPercentage=.017;camara.pinchDeltaPercentage=.009;camara.panningSensibility=50
  camara.attachControl(canvas,true);camara.inputs.removeByType('ArcRotateCameraKeyboardMoveInput')
  const cielo=new HemisphericLight('Luz ambiente',new Vector3(.1,1,.15),escena)
  cielo.intensity=.72;cielo.groundColor=new Color3(.43,.47,.38)
  const sol=new DirectionalLight('Sol',new Vector3(.45,-.89,-.38),escena)
  sol.position=new Vector3(-220,430,200);sol.intensity=1.20;sol.autoCalcShadowZBounds=true
  const sombra=new ShadowGenerator(canvas.clientWidth<650?1024:2048,sol)
  // La maqueta abarca cientos de metros: el sesgo debe cubrir el tamaño del
  // texel de sombra para evitar bandas en cubiertas casi horizontales.
  sombra.bias=.0015;sombra.normalBias=.45;sombra.forceBackFacesOnly=true;sombra.usePercentageCloserFiltering=true;sombra.setDarkness(.30)
  const mapaSombra=sombra.getShadowMap()
  if(mapaSombra)mapaSombra.refreshRate=0
  const contorno=new HighlightLayer('Contorno del árbol seleccionado',escena,{blurHorizontalSize:.45,blurVerticalSize:.45})
  contorno.innerGlow=false;contorno.outerGlow=true
  const formas=new Map<string,Mesh>(), ejemplares=new Map<number,Ejemplar>()
  const cache=new Map<string,ReturnType<typeof LoadAssetContainerAsync>>()
  let actuales=iniciales, vivo=true, frames=100, listo=false, seleccionado:number|null=null
  let borrador:Borrador|null=null, bloqueado=false, ajuste=0, version=0
  let utilidad:UtilityLayerRenderer|null=null, gizmo:PositionGizmo|null=null
  let destino:{t:Vector3;r:number;a:number;b:number}|null=null
  function refrescar(){frames=90}
  function sombras(){mapaSombra?.resetRefreshCounter();refrescar()}
  function adaptar(){motor.setHardwareScalingLevel(1/Math.min(window.devicePixelRatio||1,1.6));motor.resize();refrescar()}
  const observador=new ResizeObserver(adaptar);observador.observe(canvas);adaptar()
  function radioGeneral(){return Math.max(490,Math.min(1200,510/(canvas.clientWidth/Math.max(1,canvas.clientHeight))+158))}
  function vista(k:keyof typeof referencias,instantanea=false){
    const v=referencias[k],p=posicionLocal(v.lat,v.lon)
    destino={t:new Vector3(p.x,v.y,p.z),r:k==='general'?radioGeneral():v.radio*(canvas.clientWidth<520?1.32:1),a:v.alfa,b:v.beta}
    if(instantanea||window.matchMedia('(prefers-reduced-motion: reduce)').matches){
      camara.target.copyFrom(destino.t);camara.radius=destino.r;camara.alpha=destino.a;camara.beta=destino.b;destino=null
    }
    refrescar()
  }
  vista('general',true)
  function acercar(f:number){destino=null;camara.radius=Math.max(8,Math.min(1250,camara.radius*f));refrescar()}
  function alturaSuelo(x:number,z:number){
    // Solo superficies bajas de terreno y circulación; nunca las cubiertas.
    const hit=escena.pickWithRay(new Ray(new Vector3(x,.6,z),new Vector3(0,-1,0),8),m=>m.metadata?.apoyo===true)
    return (hit?.pickedPoint?.y??0)+.005
  }
  function vistaDespejada(ojo:Vector3,base:Vector3,h:number){
    // Comprobar también el suelo inmediato: un rayo al tronco puede pasar
    // rozando una cubierta y hacer que el árbol parezca apoyado sobre ella.
    const puntos=[new Vector3(0,.35,0),new Vector3(.9,.35,0),new Vector3(-.9,.35,0),
      new Vector3(0,.35,.9),new Vector3(0,.35,-.9),new Vector3(0,h*.36,0),new Vector3(0,h*.72,0)]
    return puntos.every(p=>{
      const d=base.add(p).subtract(ojo),dist=d.length()
      const hit=escena.pickWithRay(new Ray(ojo,d.normalize(),dist),m=>m.metadata?.estructura===true)
      return !hit?.hit||hit.distance>=dist-.25
    })
  }
  function enfocar(a:ArbolMapa){
    const p=ejemplares.get(a.id)?.raiz.position??posicionLocal(a.latitud,a.longitud)
    const base=new Vector3(p.x,alturaSuelo(p.x,p.z),p.z)
    const t=base.add(new Vector3(0,altura(a)*.40,0)),r=Math.max(25,altura(a)*3.3)*(canvas.clientWidth<650?1.45:1)
    let alfa=camara.alpha,beta=.24,encontrado=false
    for(const b of [1.12,.90,.67,.42,.24]){
      for(const giro of [0,.52,-.52,1.05,-1.05,1.57,-1.57,Math.PI]){
        const angulo=camara.alpha+giro
        const ojo=t.add(new Vector3(r*Math.cos(angulo)*Math.sin(b),r*Math.cos(b),r*Math.sin(angulo)*Math.sin(b)))
        if(vistaDespejada(ojo,base,altura(a))){alfa=angulo;beta=b;encontrado=true;break}
      }
      if(encontrado)break
    }
    destino={t,r,a:alfa,b:beta}
    seleccionar(a.id);canvas.focus();refrescar()
  }
  function pintarSeleccion(){
    contorno.removeAllMeshes()
    const e=seleccionado===null?null:ejemplares.get(seleccionado)
    e?.mallas.filter(m=>m.isEnabled()&&m.isVisible).forEach(m=>contorno.addMesh(m,amarillo))
    canvas.dataset.arbolSeleccionado=seleccionado===null?'':String(seleccionado)
  }
  function seleccionar(id:number|null){
    if(bloqueado)return
    if(borrador&&borrador.id!==id){opciones.aviso('Guarda o cancela el movimiento actual antes de seleccionar otro árbol.');return}
    seleccionado=id!==null&&ejemplares.has(id)?id:null
    pintarSeleccion();opciones.seleccionar(seleccionado)
    if(seleccionado===null)opciones.anclar(null)
    refrescar()
  }
  function recurso(url:string){
    if(!cache.has(url))cache.set(url,LoadAssetContainerAsync(urlArchivo(url),escena))
    return cache.get(url)!
  }
  function urlValida(url:string|undefined):url is string{return !!url&&/^\/uploads\/(?:modelos|objetos)\/[\w.-]+\.glb$/i.test(url)}
  function eliminar(e:Ejemplar){
    e.version=-1
    for(const m of e.mallas)sombra.removeShadowCaster(m,false)
    e.raiz.dispose(false,false);ejemplares.delete(e.dato.id)
  }
  function crear(a:ArbolMapa){
    const plantilla=formas.get(porteRegistro(a))??formas.get('Frondosa')
    if(!plantilla)return null
    const raiz=new TransformNode('Registro '+a.id,escena),p=posicionLocal(a.latitud,a.longitud)
    raiz.position.set(p.x,alturaSuelo(p.x,p.z),p.z)
    const m=plantilla.clone('Inventario #'+a.numero+' · '+a.nombreComun,raiz,true)
    if(!m){raiz.dispose();return null}
    m.isVisible=true;m.setEnabled(true);m.isPickable=true;m.visibility=1;m.rotationQuaternion=null
    const limites=plantilla.getBoundingInfo().boundingBox,s=altura(a)/Math.max(.001,limites.maximum.y-limites.minimum.y)
    m.scaling.set(s*escalaHorizontal(a.id),s,s*escalaHorizontal(a.id));m.position.set(0,-limites.minimum.y*s,0);m.rotation.y=(a.numero*2.39996)%(Math.PI*2)
    m.metadata={arbol:a.id,numeroInventario:a.numero};m.receiveShadows=true;sombra.addShadowCaster(m,false)
    const e:Ejemplar={dato:{...a},raiz,mallas:[m],version:++version,firma:firmaGeometria(a)}
    ejemplares.set(a.id,e)
    if(urlValida(a.modelo3dUrl)){
      const token=e.version
      recurso(a.modelo3dUrl).then(c=>{
        if(!vivo||e.version!==token)return
        const inst=c.instantiateModelsToScene(n=>'Registro '+a.id+' · '+n,false,{doNotInstantiate:true})
        const grupo=new TransformNode('Porte de la especie #'+a.numero,escena)
        for(const n of inst.rootNodes)n.parent=grupo
        grupo.computeWorldMatrix(true)
        const b=grupo.getHierarchyBoundingVectors(),h=b.max.y-b.min.y
        if(h<.001){grupo.dispose();return}
        const s=altura(a)/h
        const sx=s*escalaHorizontal(a.id)
        grupo.scaling.set(sx,s,sx);grupo.position.set(-(b.min.x+b.max.x)*.5*sx,-b.min.y*s,-(b.min.z+b.max.z)*.5*sx)
        grupo.parent=raiz
        const nuevas=grupo.getChildMeshes().filter((m):m is Mesh=>m instanceof Mesh&&m.getTotalVertices()>0)
        for(const hijo of nuevas){hijo.metadata={arbol:a.id,numeroInventario:a.numero};hijo.isPickable=true;hijo.receiveShadows=true;sombra.addShadowCaster(hijo,false)}
        if(nuevas.length){m.setEnabled(false);e.mallas=nuevas;pintarSeleccion();sombras()}
      }).catch(()=>{if(vivo)opciones.fallo(false)})
    }
    return e
  }
  function sincronizar(arboles:ArbolMapa[]){
    actuales=arboles
    if(!formas.size)return
    const ids=new Set(arboles.map(a=>a.id))
    for(const [id,e] of ejemplares)if(!ids.has(id)&&borrador?.id!==id)eliminar(e)
    for(const a of arboles){
      if(!Number.isFinite(a.latitud)||!Number.isFinite(a.longitud))continue
      const e=ejemplares.get(a.id)
      if(!e){crear(a);continue}
      if(borrador?.id!==a.id&&e.firma!==firmaGeometria(a)){eliminar(e);crear(a);continue}
      e.dato={...a}
      if(borrador?.id!==a.id){const p=posicionLocal(a.latitud,a.longitud);e.raiz.position.set(p.x,alturaSuelo(p.x,p.z),p.z)}
    }
    if(seleccionado!==null&&!ejemplares.has(seleccionado))seleccionar(null)
    canvas.dataset.arbolesInventario=String(arboles.length)
    pintarSeleccion();sombras()
  }
  function notificarMovimiento(){
    if(!borrador)return
    const e=ejemplares.get(borrador.id);if(!e)return
    e.raiz.position.y=alturaSuelo(e.raiz.position.x,e.raiz.position.z)
    const p=coordenadasLocales(e.raiz.position.x,e.raiz.position.z)
    opciones.cambio({id:e.dato.id,...p,nuevo:borrador.nuevo,valido:e.raiz.isEnabled()&&posicionPermitida(e.raiz.position.x,e.raiz.position.z),
      cambiado:borrador.nuevo||p.latitud!==e.dato.latitud||p.longitud!==e.dato.longitud})
    sombras()
  }
  function prepararGizmo(){
    if(gizmo)return gizmo
    utilidad=new UtilityLayerRenderer(escena)
    gizmo=new PositionGizmo(utilidad,1.4)
    gizmo.updateGizmoRotationToMatchAttachedMesh=false
    gizmo.planarGizmoEnabled=true
    gizmo.yGizmo.isEnabled=false;gizmo.xPlaneGizmo.isEnabled=false;gizmo.zPlaneGizmo.isEnabled=false;gizmo.yPlaneGizmo.isEnabled=true
    gizmo.scaleRatio=1.12;gizmo.snapDistance=ajuste
    gizmo.onDragStartObservable.add(()=>{destino=null;canvas.focus();refrescar()})
    gizmo.onDragObservable.add(()=>notificarMovimiento())
    gizmo.onDragEndObservable.add(()=>notificarMovimiento())
    return gizmo
  }
  function mover(id:number,libre=false){
    if(bloqueado||!listo||!opciones.editable())return
    const e=ejemplares.get(id);if(!e)return
    if(borrador&&borrador.id!==id){opciones.aviso('Guarda o cancela el movimiento actual.');return}
    if(!borrador&&!vistaDespejada(camara.position,e.raiz.position,altura(e.dato)))enfocar(e.dato)
    seleccionar(id)
    borrador??={id,inicio:e.raiz.position.clone(),nuevo:false,libre,eje:null}
    borrador.libre=libre;borrador.eje=null
    prepararGizmo().attachedNode=e.raiz
    if(libre){camara.detachControl();canvas.style.cursor='crosshair'}
    else{camara.attachControl(canvas,true);canvas.style.cursor=''}
    notificarMovimiento();canvas.focus()
  }
  function suelo(clientX:number,clientY:number){
    const r=canvas.getBoundingClientRect()
    const ray=escena.createPickingRay(clientX-r.left,clientY-r.top,Matrix.Identity(),camara)
    const hit=escena.pickWithRay(ray,m=>m.metadata?.apoyo===true)
    if(hit?.pickedPoint)return hit.pickedPoint.clone()
    const t=ray.intersectsPlane(new Plane(0,1,0,0))
    return t!==null&&t>=0?ray.origin.add(ray.direction.scale(t)):null
  }
  function situar(p:Vector3){
    if(!borrador||bloqueado)return
    const e=ejemplares.get(borrador.id);if(!e)return
    if(borrador.eje==='x')p.z=borrador.inicio.z
    if(borrador.eje==='z')p.x=borrador.inicio.x
    if(ajuste>0){p.x=Math.round(p.x/ajuste)*ajuste;p.z=Math.round(p.z/ajuste)*ajuste}
    e.raiz.position.set(p.x,alturaSuelo(p.x,p.z),p.z);e.raiz.setEnabled(true);notificarMovimiento()
  }
  function colocar(a:ArbolMapa,clientX?:number,clientY?:number){
    if(bloqueado||!listo||!opciones.editable())return
    if(borrador){opciones.aviso('Guarda o cancela la colocación actual.');return}
    if(ejemplares.has(a.id)){enfocar(ejemplares.get(a.id)!.dato);return}
    const p=clientX!==undefined&&clientY!==undefined?suelo(clientX,clientY):null
    const inicial=p??new Vector3(camara.target.x,alturaSuelo(camara.target.x,camara.target.z),camara.target.z)
    const e=crear({...a,...coordenadasLocales(inicial.x,inicial.z)});if(!e)return
    borrador={id:a.id,inicio:inicial.clone(),nuevo:true,libre:!p,eje:null}
    seleccionar(a.id)
    if(p){prepararGizmo().attachedNode=e.raiz;situar(p)}
    else{e.raiz.setEnabled(false);camara.detachControl();canvas.style.cursor='crosshair';notificarMovimiento()}
    canvas.focus()
  }
  function cancelar(){
    if(bloqueado||!borrador)return
    const d=borrador,e=ejemplares.get(d.id)
    borrador=null
    if(gizmo)gizmo.attachedNode=null
    camara.attachControl(canvas,true);canvas.style.cursor=''
    if(e){if(d.nuevo){eliminar(e);seleccionar(null)}else e.raiz.position.copyFrom(d.inicio)}
    opciones.cambio(null);sincronizar(actuales)
  }
  function aceptar(a:ArbolMapa){
    borrador=null
    if(gizmo)gizmo.attachedNode=null
    camara.attachControl(canvas,true);canvas.style.cursor=''
    let e=ejemplares.get(a.id)
    if(e&&e.firma!==firmaGeometria(a)){eliminar(e);e=crear(a)??undefined}
    if(e){e.dato={...a};const p=posicionLocal(a.latitud,a.longitud);e.raiz.position.set(p.x,alturaSuelo(p.x,p.z),p.z)}
    opciones.cambio(null);pintarSeleccion();sombras()
  }
  function moverPuntero(ev:PointerEvent){if(borrador?.libre){const p=suelo(ev.clientX,ev.clientY);if(p)situar(p)}}
  escena.onPointerObservable.add(info=>{
    if(info.type!==PointerEventTypes.POINTERTAP||bloqueado)return
    if(gizmo?.isDragging||gizmo?.isHovered)return
    if(borrador?.libre){
      const p=suelo(info.event.clientX,info.event.clientY)
      if(p)situar(p)
      borrador.libre=false;camara.attachControl(canvas,true);canvas.style.cursor=''
      const e=ejemplares.get(borrador.id);if(e)prepararGizmo().attachedNode=e.raiz
      refrescar();return
    }
    const id=info.pickInfo?.pickedMesh?.metadata?.arbol
    if(typeof id==='number')seleccionar(id)
    else if(!borrador)seleccionar(null)
  })
  function teclas(e:KeyboardEvent){
    if(bloqueado)return
    const k=e.key.toLowerCase()
    if((e.ctrlKey||e.metaKey)&&k==='z'){e.preventDefault();if(borrador)cancelar();else opciones.deshacer();return}
    if(borrador){
      if(k==='escape'){e.preventDefault();cancelar();return}
      if(k==='enter'){e.preventDefault();opciones.guardar();return}
      if(['x','z'].includes(k)&&borrador.libre){borrador.eje=k==='x'?'x':'z';e.preventDefault();return}
      const a=ejemplares.get(borrador.id),step=e.shiftKey?.1:.5
      if(a&&['arrowleft','arrowright','arrowup','arrowdown'].includes(k)){
        const p=a.raiz.position.clone();p.x+=k==='arrowleft'?-step:k==='arrowright'?step:0;p.z+=k==='arrowup'?-step:k==='arrowdown'?step:0
        e.preventDefault();situar(p);return
      }
    }
    if(k==='g'&&seleccionado!==null){e.preventDefault();mover(seleccionado,true);return}
    const forward=new Vector3(-Math.cos(camara.alpha),0,-Math.sin(camara.alpha)),right=new Vector3(-forward.z,0,forward.x),paso=Math.max(1,camara.radius*.028)
    if(k==='w'||k==='arrowup')camara.target.addInPlace(forward.scale(paso))
    else if(k==='s'||k==='arrowdown')camara.target.subtractInPlace(forward.scale(paso))
    else if(k==='a'||k==='arrowleft')camara.target.subtractInPlace(right.scale(paso))
    else if(k==='d'||k==='arrowright')camara.target.addInPlace(right.scale(paso))
    else if(k==='+'||k==='=')acercar(.83)
    else if(k==='-')acercar(1.2)
    else return
    e.preventDefault();destino=null;refrescar()
  }
  const pulso=(e:Event)=>{if(e.type==='pointerdown'||e.type==='wheel')destino=null;refrescar()}
  const eventos=['pointerdown','pointermove','pointerup','wheel','touchmove'] as const
  eventos.forEach(k=>canvas.addEventListener(k,pulso,{passive:true}))
  canvas.addEventListener('pointermove',moverPuntero);canvas.addEventListener('keydown',teclas)
  const perdida=(e:Event)=>{e.preventDefault();if(vivo)opciones.fallo(true)}
  canvas.addEventListener('webglcontextlost',perdida)
  function anclar(){
    const e=seleccionado===null?null:ejemplares.get(seleccionado)
    if(!e||!e.raiz.isEnabled()){opciones.anclar(null);return}
    const punto=e.raiz.position.add(new Vector3(0,Math.max(1,altura(e.dato)*.64),0))
    const p=Vector3.Project(punto,Matrix.IdentityReadOnly,escena.getTransformMatrix(),camara.viewport.toGlobal(motor.getRenderWidth(),motor.getRenderHeight()))
    const x=p.x*canvas.clientWidth/motor.getRenderWidth(),y=p.y*canvas.clientHeight/motor.getRenderHeight()
    const xs=e.mallas.filter(m=>m.isEnabled()&&m.isVisible).flatMap(m=>m.getBoundingInfo().boundingBox.vectorsWorld.map(v=>{
      const q=Vector3.Project(v,Matrix.IdentityReadOnly,escena.getTransformMatrix(),camara.viewport.toGlobal(motor.getRenderWidth(),motor.getRenderHeight()))
      return q.x*canvas.clientWidth/motor.getRenderWidth()
    })).filter(Number.isFinite)
    const minX=xs.length?Math.min(...xs):x,maxX=xs.length?Math.max(...xs):x
    let visible=p.z>0&&p.z<1&&x>0&&x<canvas.clientWidth&&y>0&&y<canvas.clientHeight
    if(visible){
      const dir=punto.subtract(camara.position),dist=dir.length()
      const obstruccion=escena.pickWithRay(new Ray(camara.position,dir.normalize(),dist),m=>m.metadata?.estructura===true)
      if(obstruccion?.hit&&obstruccion.distance<dist-.6)visible=false
    }
    opciones.anclar({x,y,minX,maxX,visible,derecha:x<canvas.clientWidth*.58,ancho:canvas.clientWidth,alto:canvas.clientHeight})
  }
  async function cargar(){
    const [base,bosque]=await Promise.all([ImportMeshAsync('/modelos/campus.glb?v=20261202-administracion',escena),ImportMeshAsync('/modelos/portes.glb?v=20261202-monjes',escena)])
    if(!vivo)return
    for(const m of base.meshes){
      // Compatibilidad con copias anteriores: nunca representar el dosel decorativo.
      if(/Vegetaci[oó]n|Vegetacion|Dosel ambiental/i.test(m.name)){m.dispose();continue}
      const suelo=/Terreno|Circulacion|Calles, franjas/i.test(m.name)
      m.metadata={campus:true,estructura:!suelo,apoyo:suelo||/^Deportes(?:\.|$)/i.test(m.name)};m.isPickable=true;m.receiveShadows=true
      if(m instanceof Mesh&&m.getTotalVertices()>0&&!suelo)sombra.addShadowCaster(m,false)
    }
    for(const m of bosque.meshes)if(m instanceof Mesh&&m.getTotalVertices()){
      formas.set(m.name,m);m.isVisible=false;m.isPickable=false;m.receiveShadows=true
    }
    sincronizar(actuales)
    const trabajos=objetos.filter(o=>urlValida(o.modeloUrl)).map(async o=>{
      const c=await recurso(o.modeloUrl);if(!vivo)return
      const inst=c.instantiateModelsToScene(),padre=new TransformNode(o.nombre,escena)
      for(const n of inst.rootNodes){n.parent=padre;n.getChildMeshes().forEach(m=>{m.isPickable=false;if(m instanceof Mesh)sombra.addShadowCaster(m,false)})}
      const p=posicionLocal(o.latitud,o.longitud);padre.position.set(p.x,o.alturaM+.15,p.z);padre.scaling.setAll(o.escala);padre.rotation.y=o.rotacion*Math.PI/180
    })
    const extras=await Promise.allSettled(trabajos)
    if(!vivo)return
    if(extras.some(t=>t.status==='rejected'))opciones.fallo(false)
    await escena.whenReadyAsync();if(!vivo)return
    listo=true;canvas.dataset.vegetacionDecorativa='0';sombras();opciones.listo()
  }
  motor.runRenderLoop(()=>{
    if(!vivo||document.hidden)return
    if(destino){
      const f=1-Math.exp(-Math.min(motor.getDeltaTime(),80)/135)
      Vector3.LerpToRef(camara.target,destino.t,f,camara.target)
      camara.radius+=(destino.r-camara.radius)*f;camara.alpha+=(destino.a-camara.alpha)*f;camara.beta+=(destino.b-camara.beta)*f
      if(Math.abs(camara.radius-destino.r)<.09&&Vector3.Distance(camara.target,destino.t)<.09&&Math.abs(camara.alpha-destino.a)<.002&&Math.abs(camara.beta-destino.b)<.002)destino=null
      refrescar()
    }
    camara.target.x=Math.max(-205,Math.min(205,camara.target.x));camara.target.z=Math.max(-210,Math.min(210,camara.target.z))
    if(frames>0||!listo||gizmo?.isDragging){frames--;escena.render();anclar()}
  })
  cargar().catch(e=>{console.error('No se pudo abrir la escena de inventario',e);if(vivo)opciones.fallo(true)})
  return {vista,acercar,enfocar,seleccionar,sincronizar,mover,colocar,cancelar,aceptar,refrescar,
    bloquear(valor:boolean){bloqueado=valor;if(gizmo)gizmo.attachedNode=valor?null:(borrador?ejemplares.get(borrador.id)?.raiz??null:null)},
    ajustar(valor:number){ajuste=valor;if(gizmo)gizmo.snapDistance=valor},
    cerrar(){
      vivo=false;observador.disconnect();eventos.forEach(k=>canvas.removeEventListener(k,pulso))
      canvas.removeEventListener('pointermove',moverPuntero);canvas.removeEventListener('keydown',teclas);canvas.removeEventListener('webglcontextlost',perdida)
      motor.stopRenderLoop();gizmo?.dispose();utilidad?.dispose();contorno.dispose();escena.dispose();motor.dispose()
    }}
}
