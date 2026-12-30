import * as T from 'three/webgpu'
import {texture,uniform,vec2,vec3,vec4,screenUV,max,clamp,pow,mix,smoothstep,length} from 'three/tsl'
import {lightData} from './light.js'

// Pictures of single things for the menus, drawn by the game's own renderer
// so that they share its textures and programs, then copied to a plain
// canvas. The light is a studio's: the same at midnight as at noon.
let house
export const lend=renderer=>{house=renderer}
const studio=new Float32Array(lightData.length)
const put=(i,...v)=>studio.set(v,i*4)
{const l=Math.hypot(-.5,.72,.62);put(0,-.5/l,.72/l,.62/l,1)}
put(1,2.6,2.3,1.9,.25);put(2,.34,.42,.56,0);put(3,.92,.86,.76,0);put(4,.36,.29,.21,-1);put(5,.3,.3,.3,0)
function develop(){
 const image=texture(new T.Texture()),gain=uniform(.78),dim=uniform(0)
 const p=image.sample(screenUV).level(0),a=clamp(p.a,0,1)
 const radius=length(screenUV.sub(vec2(.36,.48)).mul(vec2(1.15,1)))
 const x=p.rgb.div(max(a,.001)).mul(gain).mul(dim.mul(smoothstep(.25,.95,radius)).oneMinus())
 const c=clamp(x.mul(x.mul(2.51).add(.03)).div(x.mul(x.mul(2.43).add(.59)).add(.14)),0,1)
 const m=new T.NodeMaterial()
 m.depthWrite=m.depthTest=m.toneMapped=false
 m.fragmentNode=vec4(mix(c.mul(12.92),pow(c,vec3(1/2.4)).mul(1.055).sub(.055),c.greaterThan(.0031308)),a)
 const quad=new T.QuadMesh(m)
 return (r,source,target,exposure,shade=0)=>{
  image.value=source;gain.value=exposure;dim.value=shade
  r.setRenderTarget(target);r.clear();quad.render(r)
 }
}
const display=develop()

// Light a room as a studio is lit, for as long as it takes to draw it.
export function studioLight(draw){
 const kept=lightData.slice();lightData.set(studio);try{draw()}finally{lightData.set(kept)}
}
// A finished picture straight on to the screen, with its corners a little darker.
export function hang(r,texture,{exposure=.78,dim=0}={}){
 display(r,texture,null,exposure,dim)
}

// Three skips a draw whose pipeline is still compiling. Only count skips
// in this picture and its final quad. A ship arriving outside can be busy
// compiling for seconds without holding up the whole furniture catalogue.
// False means try again. Only a failed pipeline returns null.
export function studioReady(r,draw){
 const pipelines=r._pipelines,ready=pipelines.isReady
 let whole=true
 pipelines.isReady=function(work){
  const ok=ready.call(this,work)
  if(!ok&&whole!==null){
   const pipeline=this.get(work).pipeline
   whole=pipeline&&!this.backend.get(pipeline).error?false:null
  }
  return ok
 }
 try{draw();return whole}finally{pipelines.isReady=ready}
}

export function easel({exposure=.78,onPrint}={}){
 const canvas=document.createElement('canvas'),page=canvas.getContext('2d')
 const scene=new T.Scene(),key=new T.DirectionalLight(0xfff0dc,3.1),rim=new T.DirectionalLight(0xb9d4ff,2.1)
 key.position.set(-5,7.2,6.2);rim.position.set(4,3,-5)
 scene.add(key,rim,new T.HemisphereLight(0xdfe8f6,0xb08a62,1.15))
 const print=develop()
 let rough,fine,reading=false
 let next=null,turns=0,retry
 // At most one readback per portrait. Keep showing the last picture while
 // the next is being copied, then draw what was asked for in the meantime.
 // The picture reaches the canvas a moment after this returns, so whoever
 // wants to keep a copy waits for done. A material seen for the first time
 // is left out until its program is built, so such a picture is taken again.
 // WebGPU rows run from top to bottom.
 function paint(camera,w,h,done,tries=0){
  if(!house)return canvas
  if(reading){next=[camera,w,h,done];return canvas}
  clearTimeout(retry)
  const turn=++turns
  if(!rough){
   rough=new T.RenderTarget(w,h,{type:T.HalfFloatType,samples:4})
   fine=new T.RenderTarget(w,h,{depthBuffer:false})
  }
  if(canvas.width!==w||canvas.height!==h){
   canvas.width=w;canvas.height=h;rough.setSize(w,h);fine.setSize(w,h)
  }
  const r=house,target=r.getRenderTarget(),clear=r.getClearColor(new T.Color()),alpha=r.getClearAlpha()
  try{
   r.setClearColor(0,0);r.setRenderTarget(rough);r.clear()
   const whole=studioReady(r,()=>{
    studioLight(()=>r.render(scene,camera))
    print(r,rough.texture,fine,exposure)
   })
   if(!whole){
    // The large workshop view has no callback and otherwise only
    // draws on a drag. A fresh request supersedes the scheduled retry.
    if(whole===null)done?.(null)
    else retry=setTimeout(()=>{
     if(turn===turns&&(done||canvas.isConnected))paint(camera,w,h,done,tries+1)
    },tries<25?80:400)
    return canvas
   }
   reading=true
   r.readRenderTargetPixelsAsync(fine,0,0,w,h).then(bytes=>{
    if(turn!==turns)return
    page.putImageData(new ImageData(new Uint8ClampedArray(bytes.buffer,bytes.byteOffset,w*h*4),w,h),0,0)
    onPrint?.();done?.(canvas)
   },()=>done?.(null)).finally(()=>{
    reading=false
    if(next){const again=next;next=null;paint(...again)}
   })
  }finally{r.setRenderTarget(target);r.setClearColor(clear,alpha)}
  return canvas
 }
 // An old readback must not replace the card of a newly selected item.
 function reset(){
  clearTimeout(retry);turns++;next=null
  page.clearRect(0,0,canvas.width,canvas.height)
 }
 return {canvas,scene,paint,reset}
}
