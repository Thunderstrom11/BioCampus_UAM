// Ejecutar después de exportar desde Blender. Las posiciones se conservan en metros.
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS,EXTMeshoptCompression } from '@gltf-transform/extensions'
import { dedup,prune,quantize,reorder,weld } from '@gltf-transform/functions'
import { MeshoptEncoder,MeshoptDecoder } from 'meshoptimizer'
import {fileURLToPath} from 'node:url'
import {stat} from 'node:fs/promises'
await Promise.all([MeshoptEncoder.ready,MeshoptDecoder.ready])
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder})
for(const n of ['campus','portes']){
 const archivo=fileURLToPath(new URL('../../frontend/public/modelos/'+n+'.glb',import.meta.url)), d=await io.read(archivo)
 if(d.getRoot().listExtensionsUsed().some(e=>e.extensionName==='EXT_meshopt_compression')){console.log(n+': ya está comprimido.');continue}
 await d.transform(dedup(),weld(),reorder({encoder:MeshoptEncoder}),quantize({pattern:n==='campus'?/.*/:/^(NORMAL|COLOR_0)$/,quantizePosition:16,quantizeNormal:10}),prune())
 d.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({method:EXTMeshoptCompression.EncoderMethod.QUANTIZE})
 await io.write(archivo,d);await io.read(archivo);console.log(n+': '+(await stat(archivo)).size+' bytes verificados.')
}

