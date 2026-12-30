// The one place where a WebGPU renderer is made. There is no WebGL behind it:
// a browser that has no WebGPU is told so in plain words.
import {Renderer,WebGPUBackend,StandardNodeLibrary} from 'three/webgpu'

export class NoWebGPU extends Error{}
// Asked for when the chip has them. Nothing may depend on any of these.
const extras=['timestamp-query','subgroups','shader-f16','indirect-first-instance','texture-compression-bc','texture-compression-astc','texture-compression-etc2','float32-filterable','rg11b10ufloat-renderable']

export async function boot(options){
 try{return await start(options)}
 catch(error){
  if(error instanceof NoWebGPU)throw error
  throw new NoWebGPU('WebGPU could not start.',{cause:error})
 }
}

async function start({canvas,width=innerWidth,height=innerHeight,ratio=1,timed=false}={}){
 if(!navigator.gpu)throw new NoWebGPU(isSecureContext?'This browser has no WebGPU.':'WebGPU needs a secure address, https or localhost.')
 const adapter=await navigator.gpu.requestAdapter({powerPreference:'high-performance'})
 if(!adapter)throw new NoWebGPU('This browser found no graphics chip that it can use for WebGPU.')
 // The guaranteed limits only. Whoever needs more has to do with less.
 const device=await adapter.requestDevice({requiredFeatures:extras.filter(f=>adapter.features.has(f))})
 // Choose the backend before constructing the renderer. The general
 // constructor also brings the whole WebGL fallback into the bundle.
 const parameters={canvas,device,antialias:false}
 const renderer=new Renderer(new WebGPUBackend(parameters),parameters)
 renderer.library=new StandardNodeLibrary()
 renderer.isWebGPURenderer=true
 renderer.autoClear=false
 renderer.setPixelRatio(ratio);renderer.setSize(width,height,!canvas)
 const faults=[]
 device.addEventListener('uncapturederror',e=>{faults.push(e.error.message);console.error('WebGPU:',e.error.message)})
 await renderer.init()
 if(!renderer.backend.isWebGPUBackend)throw new NoWebGPU('The drawing did not start with WebGPU.')
 return {renderer,device,faults,timed,has:f=>device.features.has(f),chip:adapter.info?.description||adapter.info?.vendor||''}
}
