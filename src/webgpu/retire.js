// Forget a replaced texture immediately on the CPU, but keep its allocation
// through a complete frame with the new bindings. A nested shadow pass can
// finish while the enclosing pass still has an unsubmitted render bundle.
function retireQueue(queue){
 let recording=new Map(),previous=new Map()
 function submitted(){
  if(!previous.size&&!recording.size)return
  const batch=previous
  previous=recording
  recording=new Map()
  if(!batch.size)return
  const release=()=>{
   // Another camera can still have a recorded draw sampling the old
   // asset. Release our reference and let WebGPU keep that allocation
   // until the last binding goes away. Free transient targets here.
   for(const [t,target] of batch)if(target)t.destroy()
   batch.clear()
  }
  queue.onSubmittedWorkDone().then(release,release)
 }
 return {keep:(t,target=true)=>recording.set(t,target),submitted}
}

export function retireTextures(renderer){
 const {backend,late}=renderer,retire=retireQueue(backend.device.queue)
 const portraits=retireQueue(backend.device.queue)
 const utils=backend.textureUtils,remove=utils.destroyTexture
 utils.destroyTexture=function(texture,shared=false){
  const data=backend.get(texture)
  // Three owns the shared defaults. External textures belong to the caller.
  if(data.texture&&!shared&&!texture.isExternalTexture&&!data.externalTexture){
   // Posed actors draw outside the static bundles. A private layer
   // can retire after the next draw even if the town is still compiling.
   if(texture.userData?.privatePortrait)portraits.keep(data.texture)
   else retire.keep(data.texture,!!(texture.isRenderTargetTexture||texture.isDepthTexture||texture.isStorageTexture))
  }
  if(data.msaaTexture){retire.keep(data.msaaTexture);delete data.msaaTexture}
  if(data.msaaTextures){
   for(const t of data.msaaTextures)retire.keep(t)
   delete data.msaaTextures
  }
  // The default-texture path drops the backend record without destroying
  // its allocation. The normal dispose listeners still invalidate bindings.
  return remove.call(this,texture,true)
 }
 // Give a pipeline that was still compiling a chance to record its draw.
 late.submitted=()=>{portraits.submitted();if(!late.pending)retire.submitted()}
}
