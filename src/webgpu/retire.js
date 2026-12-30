// Forget a replaced texture immediately on the CPU, but keep its allocation
// through a complete frame with the new bindings. A nested shadow pass can
// finish while the enclosing pass still has an unsubmitted render bundle.
export function retireQueue(queue){
 let recording=new Set(),previous=new Set()
 function submitted(){
  if(!previous.size&&!recording.size)return
  const batch=previous
  previous=recording
  recording=new Set()
  if(!batch.size)return
  const release=()=>{
   for(const t of batch){
    // A cached draw in a different camera can still name a one-pixel
    // placeholder on its next visit. Drop our reference at the fence and
    // let WebGPU release those few bytes with the last bind group.
    if(t.width===1&&t.height===1)continue
    t.destroy()
   }
   batch.clear()
  }
  queue.onSubmittedWorkDone().then(release,release)
 }
 return {keep:t=>recording.add(t),submitted}
}

export function retireTextures(renderer){
 const {backend,late}=renderer,retire=retireQueue(backend.device.queue)
 const utils=backend.textureUtils,remove=utils.destroyTexture
 utils.destroyTexture=function(texture,shared=false){
  const data=backend.get(texture)
  // Three owns the shared defaults. External textures belong to the caller.
  if(data.texture&&!shared&&!texture.isExternalTexture&&!data.externalTexture)retire.keep(data.texture)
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
 late.submitted=()=>{if(!late.pending)retire.submitted()}
}
