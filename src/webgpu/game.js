import * as T from 'three/webgpu'
import {boot} from './boot.js'
import {patience,warmCopies} from '../late.js'

export async function gameRenderer(lost){
 const gpu=await boot({lost,timed:!!import.meta.env?.VITE_DIAG}),{renderer}=gpu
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

export {NoWebGPU,obstacle} from './boot.js'

// A separate page stays readable even if the canvas fails during loading,
// a conversation or a full-screen view. No graphics assets are needed.
export function unavailable(reason,restarting=false){
 const page=document.createElement('dialog')
 page.id='graphics-help'
 page.setAttribute('aria-labelledby','graphics-title')
 page.innerHTML=`<main>
  <h1 id="graphics-title">${restarting?'Graphics device lost':'Kingswake needs WebGPU'}</h1>
  <p role="alert"></p>
  ${restarting?'':`<h2>How to play</h2>
  <ol>
   <li>Open the game over HTTPS. A local server on localhost also works.</li>
   <li>Use an up-to-date Chrome or Edge on Windows or Mac, Safari 26 or later on Mac, or Firefox on Windows or an Apple silicon Mac.</li>
   <li>In Chrome or Edge, turn on graphics acceleration under Settings → System. In Firefox, use the recommended performance settings under General → Performance. Safari enables WebGPU automatically on supported devices.</li>
   <li>Update your graphics driver or operating system, then restart the browser. A compatible graphics device is required.</li>
  </ol>
  <button>Try again</button>`}
 </main>`
 page.querySelector('p').textContent=reason
 page.addEventListener('cancel',e=>e.preventDefault())
 page.querySelector('button')?.addEventListener('click',()=>{
  delete sessionStorage.kwGraphicsRetry
  sessionStorage.kwBack=1
  location.reload()
 })
 document.exitPointerLock?.()
 document.body.classList.remove('prologue')
 document.body.append(page)
 page.showModal()
}
