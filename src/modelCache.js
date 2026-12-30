// One cut can supply all three levels, and many actors can wear it.
// Count its buffers once. A live mesh owns its source independently of
// the cache, even if a very busy street goes over budget.
const budget=32*1024*1024
const models=new Map(),sources=new WeakMap()
let bytes=0,frame=0

export function keepModel(model){
 const buffers=new Set()
 for(const g of model.levels){
  sources.set(g.attributes.position,model)
  for(const attr of Object.values(g.attributes))buffers.add(attr.array.buffer)
  if(g.index)buffers.add(g.index.array.buffer)
 }
 model.bytes=0
 for(const buffer of buffers)model.bytes+=buffer.byteLength
 touch(model)
}
export function touch(model){
 if(!model?.bytes||model.seen===frame)return
 model.seen=frame
 if(!models.delete(model))bytes+=model.bytes
 models.set(model,frame)
}
export function inView(g){
 touch(sources.get(g.attributes.position))
}
export function ageModels(){
 frame++
 if(frame%60)return
 for(const [model,last] of models){
  if(bytes<=budget||last>=frame-2)break
  bytes-=model.bytes
  models.delete(model)
 }
}

// A second request can still find a model held by an actor or a shop
// after its turn in the cache. Weak keys reuse it without pinning it.
export function modelIndex(){
 const refs=new Map()
 return {
  get(key){
   const value=refs.get(key)?.deref()
   if(value)touch(value)
   else refs.delete(key)
   return value
  },
  set(key,value){
   refs.set(key,new WeakRef(value))
   if(refs.size%128===0)for(const [id,ref] of refs)if(!ref.deref())refs.delete(id)
  }
 }
}
