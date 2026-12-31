// The one place where a WebGPU renderer is made. There is no WebGL behind it.
import {obstacle} from './support.js'
import {Renderer,WebGPUBackend,StandardNodeLibrary} from 'three/webgpu'

export class NoWebGPU extends Error{}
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
   // After a few crashes a browser keeps the graphics card away from every
   // page until it is started again. Another try here cannot help.
   throw new NoWebGPU(globalThis.sessionStorage?.kwGraphicsRetry?'The browser has turned graphics off after the graphics card stopped responding. Close every window of the browser and start it again. In Chrome, open chrome://restart. Your game is saved.':'The browser found no compatible WebGPU graphics adapter. If the game has just crashed, close every window of the browser and start it again. In Chrome, open chrome://restart.')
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

async function start({canvas,width=innerWidth,height=innerHeight,ratio=1,timed=false,lost,alpha=false,antialias=false}={}){
 const {device,adapter}=await connect(timed)
 // Choose the backend before constructing the renderer. The general
 // constructor also brings the whole WebGL fallback into the bundle.
 const parameters={canvas,device,alpha,antialias}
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
