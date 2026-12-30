// The art benches use ordinary three lights and the canvas colour space.
// The game supplies its own lighting and final pass.
import * as T from 'three/webgpu'
import {boot} from '../src/webgpu/boot.js'

export {T}
export async function preview(alpha=false){
 const gpu=await boot({alpha,antialias:true})
 const {renderer}=gpu
 renderer.gpu=gpu
 renderer.autoClear=true
 renderer.setClearColor(0,alpha?0:1)
 return renderer
}
