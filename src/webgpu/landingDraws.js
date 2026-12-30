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
  for(const item of items){
   const {object,material,scene,camera,lightsNode,renderContext,clippingContext,passId,group,precompilationState:state}=item
   const lights=lightsNode.getLights(),shadows=renderer.shadowMap.enabled
   state.item=item
   renderer._beginPreCompile(state)
   try{
    renderer.shadowMap.enabled=item.shadows
    lightsNode.setLights(item.lights)
    const work=renderer._objects.get(object,material,scene,camera,lightsNode,renderContext,clippingContext,passId)
    work.drawRange=object.geometry.drawRange
    work.group=group
    renderer._nodes.updateBefore(work)
    renderer._geometries.updateForRender(work)
    renderer._nodes.updateForRender(work)
    renderer._bindings.updateForRender(work)
    // patience() supplies the promise list and counts outstanding pipelines.
    renderer._pipelines.getForRender(work,[])
    renderer._nodes.updateAfter(work)
   }finally{
    lightsNode.setLights(lights)
    renderer.shadowMap.enabled=shadows
    renderer._finishPreCompile()
   }
   yield
  }
 }finally{late.pending--}
}
