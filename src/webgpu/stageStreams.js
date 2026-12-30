import * as T from 'three/webgpu'
import {pool} from './stageStore.js'

// The GPU owns the combined streams. Keep only type and count on three's
// attributes. The original meshes keep the CPU data for picking.
export function streams(device,backend,part){
 const geometry=new T.BufferGeometry(),channels=[]
 const usage=GPUBufferUsage,entries=new Map()
 const limit=device.limits.maxBufferSize
 let width=1
 function channel(name,Type,k,normalized=false){
  const a=new T.BufferAttribute(new Type(0),k,normalized)
  if(name)geometry.setAttribute(name,a)
  else geometry.setIndex(a)
  const bytes=Math.ceil(Type.BYTES_PER_ELEMENT*k/4)*4
  channels.push({name,k,a,Type,bytes,flags:(name?usage.VERTEX:usage.INDEX)|usage.COPY_DST|usage.COPY_SRC})
  width=Math.max(width,bytes)
 }
 // Keep the packed library formats through the upload. Three pads
 // three-component byte and half attributes to a four-component fetch.
 const attrs=part.p.geometry.attributes
 for(const [name,a] of Object.entries(attrs)){
  const k=a.itemSize
  if(name==='normal')channel(name,Int8Array,k,true)
  else if(name==='goodsTrait')channel(name,Uint8Array,k)
  else if(name==='uv'&&attrs.goodsTrait)channel(name,Uint16Array,k,true)
  else if(name==='color'&&typeof Float16Array!=='undefined')channel(name,Float16Array,k)
  else channel(name,Float32Array,k)
 }
 channel('stageDraw',Uint32Array,1)
 channel(null,Uint32Array,1)
 geometry.boundingSphere=new T.Sphere()
 const vertices=pool(Math.floor(limit/width),'batch vertices'),indices=pool(limit/4,'batch indices')
 function release(row){
  vertices.give(row.base,row.n)
  indices.give(row.start,row.s.count)
  entries.delete(row.d)
 }
 // The same mesh, material, attributes and pipeline survive a larger
 // street. Copy old ranges on the GPU before retiring their buffers.
 function grow(encoder,retire){
  for(const {name,bytes,a,flags} of channels){
   const end=name?vertices.end:indices.end
   // A visit to a larger port can leave a mostly empty stream.
   // Only trim large tails, with room for the next few buildings.
   const trim=a.count*bytes>=1048576&&end<a.count/3
   if(end<=a.count&&!trim)continue
   const data=backend.get(a),old=data.buffer
   a.count=Math.min(Math.floor(limit/bytes),Math.max(64,end,Math.ceil(trim?end*1.5:a.count*1.25)))
   const buffer=data.buffer=device.createBuffer({size:a.count*bytes,usage:flags})
   if(old){
    encoder.copyBufferToBuffer(old,0,buffer,0,Math.min(buffer.size,old.size))
    retire.push(old)
   }
  }
 }
 function reserve(next,jobs,spans){
  let changed=false
  for(const row of entries.values()){
   const e=next?.parts.get(row.d)
   if(row.entry===e)continue
   // A ward can be handed back and taken again in the same tick.
   if(e&&!row.p.local&&!e.p.local&&row.p.geometry===e.p.geometry&&row.s.start===e.s.start&&row.s.count===e.s.count){
    row.entry=e
    locate(row,spans)
   }else{release(row);changed=true}
  }
  if(next)for(const e of next.parts.values()){
   if(entries.has(e.d))continue
   const {p,d,s}=e,n=p.geometry.attributes.position.count
   const row={p,d,s,n,entry:e,base:vertices.take(n),start:indices.take(s.count),done:false}
   entries.set(d,row)
   locate(row,spans)
   jobs.push({row,entries,steps:upload(row)})
   changed=true
  }
  return changed
 }
 function locate(row,spans){
  spans.array.set([row.done?row.s.count:0,row.start,row.base],row.d*8+4)
  spans.dirty(row.d,1)
 }
 function* upload({p,d,n,base,start,s}){
  const g=p.geometry,local=p.local
  const normal=local&&new T.Matrix3().getNormalMatrix(local),v=local&&new T.Vector3()
  for(const {name,k,a,Type,bytes} of channels){
   const src=name?g.attributes[name]:g.index
   const length=name?n:s.count
   for(let i=0;i<length;i+=4096){
    const count=Math.min(length-i,4096),offset=(name?base+i:start+i)*bytes
    let values
    if(!name)values=indexData(g,s.start+i,count)
    else if(name==='stageDraw')values=new Uint32Array(count).fill(d)
    else if(!local&&!src.isInterleavedBufferAttribute&&src.array.constructor===Type&&bytes===k*Type.BYTES_PER_ELEMENT){
     values=src.array.subarray(i*k,(i+count)*k)
    }else{
     if(!src.isInterleavedBufferAttribute&&!src.normalized&&src.array instanceof Float32Array){
      values=src.array.subarray(i*k,(i+count)*k)
     }else{
      values=new Float32Array(count*k)
      for(let j=0,t=0;j<count;j++)for(let c=0;c<k;c++)values[t++]=src.getComponent(j+i,c)
     }
     if(local&&(name==='normal'||name==='position')){
      if(values.buffer===src.array.buffer)values=values.slice()
      for(let t=0;t<values.length;t+=k){
       v.fromArray(values,t)
       if(name==='normal')v.applyNormalMatrix(normal)
       else v.applyMatrix4(local)
       v.toArray(values,t)
      }
     }
    }
    if(values.constructor!==Type){
     const stride=bytes/Type.BYTES_PER_ELEMENT,packed=new Type(count*stride)
     for(let j=0,t=0;j<count;j++)for(let c=0;c<k;c++){
      const x=values[t++]
      packed[j*stride+c]=Type===Int8Array?Math.round(Math.max(-1,Math.min(1,x))*127):Type===Uint16Array?Math.round(x*65535):x
     }
     values=packed
    }
    device.queue.writeBuffer(backend.get(a).buffer,offset,values)
    yield
   }
  }
  if(g.afterStream)yield* g.afterStream()
 }
 function changed(g){
  for(const {p,s,start} of entries.values())if(p.geometry===g){
   device.queue.writeBuffer(backend.get(geometry.index).buffer,start*4,indexData(g,s.start,s.count))
  }
 }
 function dispose(){
  entries.clear()
  geometry.setIndirect(null)
  geometry.dispose()
  for(const {a} of channels)backend.get(a).buffer?.destroy()
 }
 return {geometry,reserve,grow,changed,dispose,entries}
}

function indexData(g,start,count){
 if(g.index){
  const ids=g.index.array.subarray(start,start+count)
  return ids instanceof Uint32Array?ids:new Uint32Array(ids)
 }
 const out=new Uint32Array(count)
 for(let i=0;i<count;i++)out[i]=start+i
 return out
}
