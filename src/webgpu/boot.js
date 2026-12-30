// The one place where a WebGPU renderer is made. There is no WebGL behind it.
import {Renderer,WebGPUBackend,StandardNodeLibrary} from 'three/webgpu'

export class NoWebGPU extends Error{}
export function obstacle(){
 if(!isSecureContext)return 'This address is not secure. Open the game at its HTTPS address.'
 if(!navigator.gpu)return 'This browser does not provide WebGPU on this device.'
}
const optional=['texture-compression-bc','texture-compression-astc','texture-compression-etc2','float32-filterable']
const blocked=e=>e?.name==='NotAllowedError'||e?.name==='SecurityError'

async function connect(timed){
 const why=obstacle()
 if(why)throw new NoWebGPU(why)
 // A failed request can consume the adapter. Get a new one for the
 // core-only retry and let the browser choose its preferred chip.
 for(const prefer of [true,false]){
  const adapter=await navigator.gpu.requestAdapter(prefer?{powerPreference:'high-performance'}:{})
  if(!adapter){
   if(prefer)continue
   throw new NoWebGPU('The browser found no compatible WebGPU graphics adapter.')
  }
  const features=timed?[...optional,'timestamp-query']:optional
  const requiredFeatures=prefer?features.filter(f=>adapter.features.has(f)):[]
  try{
   const device=await adapter.requestDevice({requiredFeatures})
   return {device,adapter}
  }catch(e){
   if(!prefer||blocked(e))throw e
  }
 }
}

export async function boot(options){
 try{return await start(options)}
 catch(error){
  if(error instanceof NoWebGPU)throw error
  throw new NoWebGPU(blocked(error)?'The browser blocked access to WebGPU. Check browser or administrator restrictions.':'The browser could not start the WebGPU graphics device.',{cause:error})
 }
}

async function start({canvas,width=innerWidth,height=innerHeight,ratio=1,timed=false,lost}={}){
 const {device,adapter}=await connect(timed)
 // Choose the backend before constructing the renderer. The general
 // constructor also brings the whole WebGL fallback into the bundle.
 const parameters={canvas,device,antialias:false}
 const renderer=new Renderer(new WebGPUBackend(parameters),parameters)
 if(lost)renderer.onDeviceLost=lost
 renderer.library=new StandardNodeLibrary()
 renderer.isWebGPURenderer=true
 renderer.autoClear=false
 renderer.setPixelRatio(Math.min(ratio,device.limits.maxTextureDimension2D/Math.max(width,height)))
 renderer.setSize(width,height,!canvas)
 const faults=[]
 device.addEventListener('uncapturederror',e=>{faults.push(e.error.message);console.error('WebGPU:',e.error.message)})
 await renderer.init()
 if(!renderer.backend.isWebGPUBackend)throw new NoWebGPU('The drawing did not start with WebGPU.')
 return {renderer,device,faults,timed,has:f=>device.features.has(f),chip:adapter.info?.description||adapter.info?.vendor||''}
}
