// A shader takes the driver up to half a second to build, and the first thing
// that asks for one stands and waits. Here nothing waits: what isn't ready is
// left out of the picture for the few frames it takes, and everybody else is
// drawn on time. Behind the loading screen even the lens may be left out, and
// the screen stays up until nothing is.
import {HalfFloatType,WebGLRenderTarget} from 'three'

const NOT_YET={}
export function patience(renderer){
 const late={on:false,all:false,pending:0,missed:0,sweep:()=>0,prepare:()=>{}}
 renderer.late=late
 if(!renderer.extensions.has('KHR_parallel_shader_compile'))return late
 const list=renderer.info.programs,push=list.push,draw=renderer.renderBufferDirect,seen=new WeakSet(),building=new Set()
 let strict=true
 list.push=function(...fresh){
  for(const p of fresh){
   const uniforms=p.getUniforms
   building.add(p);late.pending=building.size
   p.getUniforms=()=>{
    if(!strict&&!p.isReady())throw NOT_YET
    building.delete(p);late.pending=building.size
    p.getUniforms=uniforms
    return uniforms.call(p)
   }
  }
  return push.apply(this,fresh)
 }
 renderer.renderBufferDirect=function(camera,scene,geometry,material,object,group){
  // Something already on screen that changes its coat must not blink, and a
  // pass over the whole picture has nothing to be left out of.
  strict=!late.on||!late.all&&(scene===object||scene!==null&&seen.has(object))
  try{draw.call(this,camera,scene,geometry,material,object,group);if(scene!==null)seen.add(object)}
  catch(e){if(e!==NOT_YET)throw e;late.missed++}
  finally{strict=true}
 }
 // Ask for everything in the scene at once, seen or not, so that turning round
 // finds it ready. The pictures are drawn into a target, and so is this.
 late.prepare=(scene,camera)=>{
  const target=new WebGLRenderTarget(1,1,{type:HalfFloatType}),was=renderer.getRenderTarget()
  renderer.setRenderTarget(target)
  try{renderer.compile(scene,camera)}finally{renderer.setRenderTarget(was);target.dispose()}
 }
 // Programs nobody asked for again (gone before they were done) don't count.
 late.sweep=()=>{for(const p of building)if(p.isReady())building.delete(p);return late.pending=building.size}
 return late
}
