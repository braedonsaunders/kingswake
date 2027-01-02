import {atTitle,nextTask,separate} from '../landing.js'
import {unused as empty,spares} from '../late.js'

// In r188, getBindings() can see a shared group before getForRender()
// counts this draw as one of its users. A streamed object may disappear
// between those two steps. Only give back a reference we actually took.
const guarded=new WeakSet()
function guardBindings(bindings){
 if(!bindings?.deleteForRender||guarded.has(bindings))return
 guarded.add(bindings)
 const release=bindings.deleteForRender
 bindings.deleteForRender=function(work){
  if(this.get(work).initialized!==true)return this.delete(work)
  return release.call(this,work)
 }
}

// Replay the first hidden view as three's r188 compileAsync work items.
// A separate scene compile would miss the stage, both sun views and the
// actual attachments used by the scaled picture. Never yield inside a pass.
export function* landingDraws(renderer,draw,eye,preview=false){
 guardBindings(renderer._bindings)
 const items=[],direct=renderer._renderObjectDirect,late=renderer.late
 // A turn in a market can reveal a whole harbour at once. Collect its
 // materials in the hidden survey and yield after each new graph.
 // Leave the sun, the hands and the real colour pass culled as usual.
 const pipeline=renderer.drawingPipeline,cull=pipeline?.isCulled,behind=new WeakSet()
 function collect(...args){
  const previous=this._compilationPromises
  this._compilationPromises=items
  try{
   this._createObjectPipeline(...args)
   // Lighting.finishRender restores the previous lights on this same
   // node. Keep the pass's list, including the stage's borrowed lights.
   const item=items.at(-1)
   item.lights=item.lightsNode.getLights()
   item.shadows=this.shadowMap.enabled
   item.behind=!!eye&&item.camera===eye&&behind.has(item.object)
  }finally{this._compilationPromises=previous}
  // An empty recording must be remade when its pipelines are ready.
  if(this._currentRenderBundle)this.backend.get(this._currentRenderBundle).version=-1
 }
 late.pending++
 try{
  renderer._renderObjectDirect=collect
  if(eye&&cull)pipeline.isCulled=function(object,camera){
   if(!cull.call(this,object,camera))return false
   if(camera!==eye)return true
   behind.add(object)
   return false
  }
  try{draw()}finally{
   if(eye&&cull)pipeline.isCulled=cull
   renderer._renderObjectDirect=direct
   if(renderer._handleObjectFunction===collect)renderer._handleObjectFunction=direct
  }
  yield
  const seen=new Set(),spare=[]
  // Send the visible draws to the driver first. It can compile them
  // while we build the graphs for the unused colour and sun layouts.
  const rank=item=>spares(item.object)?1:0
  if(!preview&&eye)items.sort((a,b)=>rank(a)-rank(b))
  let done=0
  for(const item of items){
   if(preview&&!atTitle())return
   // Stage batches can take real trees and walls mid-flight. Keep
   // their colour and sun layouts, people and approaching traffic.
   // The opening crosses several stretches of water before the pier.
   // A browser idle callback cannot interrupt a node build. Survey the
   // layouts here, one per turn, instead of blocking the flight or mirror.
   // Empty pipelines still use the driver's spare queue.
   const o=item.object
   if(!preview&&!late.opening&&spares(o)&&(!eye||!o.isStageBatch&&item.camera!==eye))spare.push(item)
   else if(item.behind){
    // Leave uploads for the first real draw. Most rails share a graph.
    const {object,material,scene,camera,lightsNode,renderContext,clippingContext,passId}=item
    const built=inPass(renderer,item,()=>{
     const work=renderer._objects.get(object,material,scene,camera,lightsNode,renderContext,clippingContext,passId)
     if(!fresh(renderer,work))return false
     work.getBindings()
     return true
    })
    yield built?separate:undefined
   }else yield* prepare(renderer,item,seen)
   if(!preview)late.survey=++done/items.length
  }
  if(eye||spare.length)defer(renderer,direct,spare,eye)
 }finally{late.pending--}
}

// Hold only empty layouts. If a real actor uses a sample before we reach
// it, let the normal draw through immediately. Recheck before each pass.
function defer(renderer,direct,items,eye){
 const {late}=renderer,hidden=new Set(items.map(i=>i.object)),seen=new Set()
 // The first real frames already run while the people are arriving.
 // Let the stage record first, then the opaque world, then glass and
 // water. Never split a shadow, a recorded bundle or a post pass.
 const queued=new Set()
 let part=eye?0:2
 const waiting=function(object,material,scene,camera,...args){
  if(part<2&&camera===eye&&!object.isStageBatch&&!this._currentRenderBundle&&(!part||material.transparent))return
  if(hidden.has(object)&&empty(object))return
  // Streaming can supply real geometry between the survey and the first
  // submission. Build its graph off the frame, just as for the survey.
  if(late.people&&!this._currentSourceMaterial){
   const [lights,,clip,id]=args
   const work=this._objects.get(object,material,scene,camera,lights,this._currentRenderContext,clip,id)
   if(fresh(this,work)){
    if(this._currentRenderBundle)this.backend.get(this._currentRenderBundle).version=-1
    if(!queued.has(work))buildLater(this,work,queued)
    return
   }
  }
  return direct.call(this,object,material,scene,camera,...args)
 }
 renderer._renderObjectDirect=waiting
 function restore(){
  if(renderer._renderObjectDirect===waiting)renderer._renderObjectDirect=direct
 }
 if(eye)late.nextGroup=()=>{
  if(++part<2)return
  delete late.nextGroup
  // Keep intercepting geometry arriving behind the curtain even when
  // all spare graphs were surveyed. No idle work survives the opening.
  if(!items.length){
   if(late.people)late.background=()=>{delete late.background;restore()}
   else restore()
  }
 }
 if(!items.length)return
 for(const item of items){
  item.lights=item.lights.slice()
  const geometry=item.object.geometry
  const gone=()=>{item.retired=true}
  geometry.addEventListener('dispose',gone)
  item.material.addEventListener('dispose',gone)
  item.release=()=>{
   geometry.removeEventListener('dispose',gone)
   item.material.removeEventListener('dispose',gone)
  }
 }
 const idle=fn=>globalThis.requestIdleCallback?requestIdleCallback(fn,{timeout:80}):setTimeout(fn,16)
 function next(){
  const item=items.shift()
  item.release()
  try{
   if(!item.retired&&empty(item.object)){
    const steps=prepare(renderer,item,seen)
    while(!steps.next().done){}
   }
  }finally{
   if(items.length)idle(next)
   else restore()
  }
 }
 late.background=()=>{delete late.background;idle(next)}
}

function fresh(renderer,work){
 return !work._bindings&&!renderer._nodes.nodeBuilderCache?.has(work.initialCacheKey)
}

async function buildLater(renderer,work,queued){
 const {late}=renderer,{object,material,lightsNode}=work,geometry=object.geometry
 const item={material,side:material.side,shadows:renderer.shadowMap.enabled,lightsNode,
  lights:lightsNode.getLights().slice(),precompilationState:renderer._getPrecompilationState()}
 const gone=()=>queued.delete(work)
 material.addEventListener('dispose',gone)
 geometry.addEventListener('dispose',gone)
 queued.add(work)
 late.pending++
 try{
  await nextTask()
  if(queued.has(work)&&object.geometry===geometry)inPass(renderer,item,()=>work.getBindings())
 }finally{
  late.pending--
  queued.delete(work)
  material.removeEventListener('dispose',gone)
  geometry.removeEventListener('dispose',gone)
 }
}

function* prepare(renderer,item,seen){
 const {object,material,scene,camera,lightsNode,renderContext,clippingContext,passId,group}=item
 let built=false
 const work=inPass(renderer,item,()=>{
  const work=renderer._objects.get(object,material,scene,camera,lightsNode,renderContext,clippingContext,passId)
  work.drawRange=object.geometry.drawRange
  work.group=group
  // Build the shader now. Otherwise creating the first bind group also
  // uploads every texture the lake samples in this same browser task.
  built=fresh(renderer,work)
  work.getBindings()
  return work
 })
 yield built?separate:undefined
 for(const set of work.getBindings())for(const binding of set.bindings){
  if(!binding.isSampledTexture)continue
  const t=binding.texture
  if(!t||seen.has(t)||t.isRenderTargetTexture||t.isStorageTexture||t.isDepthTexture)continue
  seen.add(t)
  renderer.initTexture(t)
  yield
 }
 // A resize can retire a hidden stage's attachments while the other
 // views carry on drawing. Keep the shader graph, but leave the pipeline
 // to the next real draw if three no longer knows the target formats.
 const ready=t=>renderer.backend.has(t)&&renderer.backend.get(t).format
 if(renderContext?.depthTexture&&!ready(renderContext.depthTexture)||renderContext?.textures?.some(t=>!ready(t)))return
 inPass(renderer,item,()=>{
  renderer._nodes.updateBefore(work)
  renderer._geometries.updateForRender(work)
  renderer._nodes.updateForRender(work)
  renderer._bindings.updateForRender(work)
  // patience() supplies the promise list and counts outstanding pipelines.
  const {late}=renderer,spare=spares(object)
  late.spare=spare
  try{renderer._pipelines.getForRender(work,[])}finally{late.spare=false}
  // Somebody else may have asked for the same one with nothing to draw.
  if(!spare)late.want?.(work)
  renderer._nodes.updateAfter(work)
 })
 yield
}

function inPass(renderer,item,run){
 const {lightsNode,precompilationState:state}=item
 const lights=lightsNode.getLights(),shadows=renderer.shadowMap.enabled
 state.item=item
 renderer._beginPreCompile(state)
 try{
  renderer.shadowMap.enabled=item.shadows
  lightsNode.setLights(item.lights)
  return run()
 }finally{
  lightsNode.setLights(lights)
  renderer.shadowMap.enabled=shadows
  renderer._finishPreCompile()
 }
}
