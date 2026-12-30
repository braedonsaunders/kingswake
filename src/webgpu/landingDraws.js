// Replay the first hidden view as three's r188 compileAsync work items.
// A separate scene compile would miss the stage, both sun views and the
// actual attachments used by the scaled picture. Never yield inside a pass.
export function* landingDraws(renderer,draw){
 const items=[],direct=renderer._renderObjectDirect,late=renderer.late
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
  }finally{this._compilationPromises=previous}
  // An empty recording must be remade when its pipelines are ready.
  if(this._currentRenderBundle)this.backend.get(this._currentRenderBundle).version=-1
 }
 late.pending++
 try{
  renderer._renderObjectDirect=collect
  try{draw()}finally{
   renderer._renderObjectDirect=direct
   if(renderer._handleObjectFunction===collect)renderer._handleObjectFunction=direct
  }
  yield
  const seen=new Set()
  for(const item of items){
   const {object,material,scene,camera,lightsNode,renderContext,clippingContext,passId,group}=item
   const work=inPass(renderer,item,()=>{
    const work=renderer._objects.get(object,material,scene,camera,lightsNode,renderContext,clippingContext,passId)
    work.drawRange=object.geometry.drawRange
    work.group=group
    // Build the shader now. Otherwise creating the first bind group also
    // uploads every texture the lake samples in this same browser task.
    work.getBindings()
    return work
   })
   yield
   for(const set of work.getBindings())for(const binding of set.bindings){
    if(!binding.isSampledTexture)continue
    const t=binding.texture
    if(!t||seen.has(t)||t.isRenderTargetTexture||t.isStorageTexture||t.isDepthTexture)continue
    seen.add(t)
    renderer.initTexture(t)
    yield
   }
   inPass(renderer,item,()=>{
    renderer._nodes.updateBefore(work)
    renderer._geometries.updateForRender(work)
    renderer._nodes.updateForRender(work)
    renderer._bindings.updateForRender(work)
    // patience() supplies the promise list and counts outstanding pipelines.
    renderer._pipelines.getForRender(work,[])
    renderer._nodes.updateAfter(work)
   })
   yield
  }
 }finally{late.pending--}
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
