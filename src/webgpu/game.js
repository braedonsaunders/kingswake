import * as T from 'three/webgpu'
import {boot} from './boot.js'
import {patience,warmCopies} from '../late.js'

export async function gameRenderer(){
 const gpu=await boot({timed:!!import.meta.env?.VITE_DIAG}),{renderer}=gpu
 renderer.gpu=gpu
 renderer.info.autoReset=false
 renderer.setClearColor(0x88bfeb,1)
 renderer.shadowMap.enabled=false
 renderer.outputColorSpace=T.LinearSRGBColorSpace
 renderer.capabilities=renderer.backend.capabilities
 renderer.getCurrentViewport=out=>renderer.getRenderTarget()?out.copy(renderer.getRenderTarget().viewport):renderer.getViewport(out).multiplyScalar(renderer.getPixelRatio())
 // A tailor can hand over a skinned mesh before the worker has filled
 // its buffers. Wait for the joints before building its render object.
 const draw=renderer.renderObject
 renderer.renderObject=function(object,scene,camera,geometry,...rest){
  if(object.isSkinnedMesh&&!geometry.attributes.skinIndex)return
  return draw.call(this,object,scene,camera,geometry,...rest)
 }
 patience(renderer)
 await warmCopies(renderer)
 return renderer
}

export {NoWebGPU} from './boot.js'
export function unavailable(loading){
 loading.querySelector('h2').textContent='WebGPU is unavailable'
 const help=document.createElement('em')
 help.textContent='Open the https address. Update your browser or use a current version of Chrome, Edge or Safari.'
 loading.replaceChildren(loading.querySelector('img'),loading.querySelector('h2'),help)
}
