import {warmStage} from './stagePipelines.js'
import {retireTextures} from './retire.js'
import * as T from 'three/webgpu'
import {boot} from './boot.js'
import {patience,warmCopies} from '../late.js'

// One device for the title and the game. Leave the canvas detached until
// the player joins, and let viewport report a failed start in the usual way.
let starting,playing,disconnected=false
export function prepareRenderer(){
 return starting??=create(()=>{disconnected=true;playing?.()})
}
export async function gameRenderer(lost){
 playing=lost
 const renderer=await prepareRenderer()
 if(disconnected)lost()
 return renderer
}

async function create(lost){
 const gpu=await boot({lost,timed:!!import.meta.env?.VITE_DIAG}),{renderer}=gpu
 renderer.gpu=gpu
 renderer.info.autoReset=false
 renderer.setClearColor(0x88bfeb,1)
 renderer.shadowMap.enabled=false
 renderer.outputColorSpace=T.LinearSRGBColorSpace
 renderer.getCurrentViewport=out=>renderer.getRenderTarget()?out.copy(renderer.getRenderTarget().viewport):renderer.getViewport(out).multiplyScalar(renderer.getPixelRatio())
 // A tailor can hand over a skinned mesh before the worker has filled
 // its buffers. Wait for the joints before building its render object.
 const draw=renderer.renderObject
 renderer.renderObject=function(object,scene,camera,geometry,...rest){
  if(object.isSkinnedMesh&&!geometry.attributes.skinIndex)return
  return draw.call(this,object,scene,camera,geometry,...rest)
 }
 patience(renderer)
 retireTextures(renderer)
 await Promise.all([warmCopies(renderer),warmStage(gpu.device)])
 return renderer
}

export {NoWebGPU} from './boot.js'
export {obstacle,unavailable} from './support.js'
