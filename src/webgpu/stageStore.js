// All offsets are in elements, including the ones kept by handles. Sliding a live
// allocation to fill a hole would invalidate the indirect draws that point at it.
import {Box3,DataUtils,Matrix4,Sphere,Vector3} from 'three/webgpu'

export function pool(size,name){
 const free=[]
 let end=0
 return {
  get end(){return end},
  take(n){
   if(!Number.isInteger(n)||n<=0)throw RangeError('Empty '+name)
   const i=free.findIndex(b=>b.n>=n)
   if(i>=0){
    const b=free[i],at=b.at
    b.at+=n;b.n-=n
    if(!b.n)free.splice(i,1)
    return at
   }
   if(end+n>size)throw RangeError('Stage ran out of '+name)
   end+=n
   return end-n
  },
  give(at,n){
   let i=0
   while(i<free.length&&free[i].at<at)i++
   const left=free[i-1],right=free[i]
   if(left&&left.at+left.n===at){at=left.at;n+=left.n;free.splice(--i,1)}
   if(right&&at+n===right.at){n+=right.n;free.splice(i,1)}
   if(at+n===end)end=at
   else free.splice(i,0,{at,n})
  }
 }
}

// Coalesce runs of edits, including a crowd moving one person at a time.
function table(array,stride){
 const runs=[]
 return {array,stride,
  dirty(i,n){
   const last=runs.at(-1)
   if(last&&last.end>=i&&i>=last.start)last.end=Math.max(last.end,i+n)
   else runs.push({start:i,end:i+n})
  },
  flush(write){
   for(const {start,end} of runs)write(array,start*stride,(end-start)*stride)
   runs.length=0
  }
 }
}
const kinds=['still','moves','skinned','blend']
const half=DataUtils.toHalfFloat
const identity=new Matrix4()
function parts(object){
 if(Array.isArray(object))return object
 if(object.geometry)return [object]
 const meshes=[]
 object.updateWorldMatrix(true,true)
 const inverse=object.matrixWorld.clone().invert()
 object.traverseVisible(o=>{
  if(o.isMesh)meshes.push({geometry:o.geometry,material:o.material,local:inverse.clone().multiply(o.matrixWorld)})
 })
 return meshes
}

// Each model has up to four levels. An 'until' is the distance in metres
// at unit scale, 65 degrees vertical and 900 pixels high. The GPU compares
// projected radii, so a taller tree holds its finer model for longer.
export function stageStore({vertices=262144,indices=786432,instances=131072,draws=4096,models=1024,visible=4194304}={}){
 if(instances>2**24)throw RangeError('A compacted instance has 24 bits')
 const vertex=pool(vertices,'vertices'),index=pool(indices,'indices'),slot=pool(instances,'instances')
 const command=pool(draws,'draws'),model=pool(models,'models'),list=pool(visible,'visible entries')
 const cache=new Map(),batches=new Map()
 // 28 bytes per vertex. Half UVs are unpacked into f32, even without shader-f16.
 const attributes={
  position:table(new Float32Array(vertices*3),3),
  axis:table(new Int8Array(vertices*4),4),
  tint:table(new Uint8Array(vertices*4),4),
  texel:table(new Uint32Array(vertices),1),
  batch:table(new Uint32Array(vertices),1)
 }
 const elements=table(new Uint32Array(indices),1),poses=table(new Float32Array(instances*16),16)
 const objects=table(new Uint32Array(instances*2),2),lod=table(new Float32Array(models*16),16)
 const spans=table(new Uint32Array(draws*8),8),bounds=new Float32Array(spans.array.buffer)
 let count=0,revision=0
 function pack(g,local,start,n,d,claim){
  const {position:p,normal,color,uv}=g.attributes,ids=new Map(),points=[]
  const box=new Box3(),v=new Vector3(),a=new Vector3()
  const first=claim(index,n)
  for(let j=0;j<n;j++){
   const id=g.index?g.index.getX(start+j):start+j
   if(!ids.has(id)){ids.set(id,ids.size);points.push(id)}
   elements.array[first+j]=ids.get(id)
  }
  const base=claim(vertex,ids.size)
  let k=base
  for(const id of points){
   v.fromBufferAttribute(p,id)
   if(normal)a.fromBufferAttribute(normal,id)
   else a.set(0,1,0)
   if(local){v.applyMatrix4(local);a.transformDirection(local)}
   box.expandByPoint(v)
   v.toArray(attributes.position.array,k*3)
   a.multiplyScalar(127).toArray(attributes.axis.array,k*4)
   const t=attributes.tint.array
   t[4*k]=Math.min(255,Math.round((color?color.getX(id):1)*127))
   t[4*k+1]=Math.min(255,Math.round((color?color.getY(id):1)*127))
   t[4*k+2]=Math.min(255,Math.round((color?color.getZ(id):1)*127))
   t[4*k+3]=color?.itemSize===4?color.getW(id)*255:255
   attributes.texel.array[k]=uv?half(uv.getX(id))|half(uv.getY(id))<<16:0
   attributes.batch.array[k++]=d
  }
  for(const attr of Object.values(attributes))attr.dirty(base,ids.size)
  elements.dirty(first,n)
  const sphere=box.getBoundingSphere(new Sphere())
  sphere.center.toArray(bounds,d*8)
  bounds[d*8+3]=sphere.radius
  spans.array.set([n,first,base,0],d*8+4)
  return box
 }
 function prepare(object,options,kind){
  const {levels=[],cluster=0}=options
  const chain=levels.length?levels.map(l=>({...l,parts:parts(l.object||object)})):[{parts:parts(object)}]
  if(chain.length>4)throw RangeError('At most four levels')
  const key=[kind,cluster,...chain.map(l=>[l.until,...l.parts.map(p=>[p.geometry.id,p.material.id,...(p.local?.elements||[])].join('/'))].join(':'))].join('|')
  if(cache.has(key))return cache.get(key)
  const owned=[]
  function claim(pool,n){
   const i=pool.take(n)
   owned.push(()=>pool.give(i,n))
   return i
  }
  const release=()=>{for(const give of owned)give()}
  try{
   const id=claim(model,1),box=new Box3(),groups=[],ends=[]
   let size=0
   for(const level of chain){
    for(const p of level.parts){
     const g=p.geometry,n=g.index?.count??g.attributes.position.count
     if(!n)continue
     const sections=Array.isArray(p.material)?g.groups:[{start:0,count:n}]
     for(const s of sections){
      const material=Array.isArray(p.material)?p.material[s.materialIndex]:p.material
      const chunks=cluster?Math.ceil(s.count/(cluster*3)):1
      groups.push({p,material,s,chunks})
      size+=chunks
     }
    }
    ends.push(size)
   }
   const first=claim(command,size),entries=[]
   let d=first
   for(const {p,material,s,chunks} of groups){
    for(let j=0;j<chunks;j++){
     const from=Math.floor(j*s.count/3/chunks)*3,to=Math.floor((j+1)*s.count/3/chunks)*3
     box.union(pack(p.geometry,p.local,s.start+from,to-from,d,claim))
     entries.push({material,d:d++})
    }
   }
   const sphere=box.getBoundingSphere(new Sphere()),o=id*16
   sphere.center.toArray(lod.array,o)
   lod.array[o+3]=sphere.radius
   lod.array.fill(0,o+4,o+16)
   let last=0
   for(let j=0;j<chain.length;j++){
    const until=chain[j].until??Infinity
    if(!(until>last))throw RangeError('Level distances must increase')
    lod.array[o+4+j]=sphere.radius*450/Math.tan(65*Math.PI/360)/until
    lod.array[o+8+j]=first+(ends[j-1]||0)
    lod.array[o+12+j]=first+ends[j]
    last=until
   }
   lod.dirty(id,1)
   const m={id,key,first,size,entries,release,count:0,capacity:0}
   return m
  }catch(e){release();throw e}
 }
 function reserve(m,n){
  if(n<=m.capacity)return
  // This list is rewritten every frame. No live entries need copying.
  const capacity=Math.min(instances,Math.max(n,2*m.capacity))
  let start
  try{start=list.take(capacity*m.size)}
  catch(e){
   if(!m.capacity)throw e
   list.give(m.start,m.capacity*m.size)
   try{start=list.take(n*m.size)}
   catch(error){m.start=list.take(m.capacity*m.size);setBases(m);throw error}
   m.capacity=n;m.start=start;setBases(m);return
  }
  if(m.capacity)list.give(m.start,m.capacity*m.size)
  m.start=start;m.capacity=capacity;setBases(m)
 }
 function setBases(m){
  for(let j=0;j<m.size;j++)spans.array[(m.first+j)*8+7]=m.start+j*m.capacity
  spans.dirty(m.first,m.size)
 }
 function place(object,matrices,options){
  const {kind='still',shadow=true}=options,k=kinds.indexOf(kind)
  if(k<0)throw Error('Unknown stage kind '+kind)
  const n=ArrayBuffer.isView(matrices)?matrices.length/16:matrices.length
  const at=slot.take(n)
  let m
  try{
   m=prepare(object,options,kind)
   reserve(m,m.count+n)
  }catch(e){slot.give(at,n);if(m&&!m.count)m.release();throw e}
  if(!m.count){
   cache.set(m.key,m)
   for(const {material,d} of m.entries){
    const key=kind+'/'+material.id
    if(!batches.has(key))batches.set(key,{material,kind,offsets:new Set()})
    batches.get(key).offsets.add(d*20)
   }
   revision++
  }
  m.count+=n;count+=n
  const flags=1+(shadow?2:0)+(k<<2)
  let alive=true
  function show(on){
   if(!alive)return
   for(let i=at;i<at+n;i++){
    objects.array[i*2]=m.id
    objects.array[i*2+1]=on?flags:0
   }
   objects.dirty(at,n)
  }
  function write(values){
   if(ArrayBuffer.isView(values))poses.array.set(values,at*16)
   else for(let i=0;i<n;i++)values[i].toArray(poses.array,(at+i)*16)
   poses.dirty(at,n)
  }
  write(matrices);show(true)
  return {at,show,
   move(matrix){
    if(kind!=='moves')throw Error('Only moves can be moved')
    if(!alive)return
    const values=matrix.isMatrix4?[matrix]:matrix
    if((ArrayBuffer.isView(values)?values.length/16:values.length)!==n)throw RangeError('Wrong number of transforms')
    write(values)
   },
   remove(){
    if(!alive)return
    show(false);alive=false
    slot.give(at,n);count-=n;m.count-=n
    if(m.count)return
    for(const {material,d} of m.entries){
     const key=kind+'/'+material.id,b=batches.get(key)
     b.offsets.delete(d*20)
     if(!b.offsets.size)batches.delete(key)
    }
    list.give(m.start,m.capacity*m.size)
    m.release();cache.delete(m.key);revision++
   }
  }
 }
 return {attributes,elements,poses,objects,lod,spans,batches,draws,visible,instances,
  get count(){return count},get revision(){return revision},get end(){return slot.end},get commands(){return command.end},
  add(object,options={}){
   object.updateWorldMatrix?.(true,false)
   return place(object,[object.matrixWorld||identity],options)
  },
  crowd(geometry,material,matrices,options={}){return place({geometry,material},matrices,options)}
 }
}
