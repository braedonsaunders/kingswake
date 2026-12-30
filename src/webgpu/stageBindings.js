// r188 checks the same frame and camera versions once per binding per
// draw. If they all run on one clock, one check covers the whole group.
// Store it with Three's allocation so a new group always gets a visit.
function sharedUpdates(manager){
 if(!manager)return
 const update=manager._update
 manager._update=function(group,list){
  const bindings=group.bindings,clock=bindings[0]?.groupNode
  if(!clock?.shared||clock.updateType==='object')return update.call(this,group,list)
  const state=this.get(group),version=clock.version
  if(state.kwClock===clock&&state.kwVersion===version)return
  update.call(this,group,list)
  if(bindings.every(b=>b.groupNode===clock)){
   state.kwClock=clock
   state.kwVersion=version
  }
 }
 return ()=>{manager._update=update}
}

// r188 marks a raw TSL buffer dirty on every visit. A uniform array of
// river bends, for example, can go the whole voyage without changing.
// Compare the bits, including integer fields and signed zero. Key by GPU
// allocation so a re-created buffer always gets its first upload.
export function compactUniforms(backend){
 const restore=sharedUpdates(backend.renderer?._bindings)
 const copies=new WeakMap(),update=backend.updateBinding
 backend.updateBinding=function(binding){
  const a=binding.buffer
  if(!binding.isUniformBuffer||a.byteLength>4096)return update.call(this,binding)
  const b=this.get(binding).buffer,ranges=binding.updateRanges
  if(binding.isNodeUniformBuffer){
   if(ranges.length){
    copies.delete(b)
    return update.call(this,binding)
   }
   let record=copies.get(b)
   if(!record||record.array!==a){
    const words=new Uint32Array(a.buffer,a.byteOffset,a.byteLength/4)
    record={array:a,words,last:words.slice()}
    copies.set(b,record)
   }else{
    const {words,last}=record
    let i=0
    while(i<words.length&&words[i]===last[i])i++
    if(i===words.length)return
    last.set(words)
   }
  }else if(binding.isUniformsGroup&&ranges.length>1){
   // Three maintains a complete CPU mirror and emits ranges in order.
   // One span across the gaps costs less than several queue calls.
   const start=ranges[0].start,end=ranges[ranges.length-1]
   this.device.queue.writeBuffer(b,start*4,a,start,end.start+end.count-start)
   return
  }
  return update.call(this,binding)
 }
 return ()=>{restore?.();backend.updateBinding=update}
}
