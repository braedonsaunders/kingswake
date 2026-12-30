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
 let ordered=true
 return {array,stride,
  dirty(i,n){
   const last=runs.at(-1)
   if(last&&last.end>=i&&i>=last.start)last.end=Math.max(last.end,i+n)
   else{
    if(last&&i<last.start)ordered=false
    runs.push({start:i,end:i+n})
   }
  },
  flush(write){
   // Visibility changes and moves can reach neighbouring slots in
   // distance order. Only the final rows matter when we submit them.
   if(!ordered){runs.sort((a,b)=>a.start-b.start);ordered=true}
   for(let i=0;i<runs.length;i++){
    const {start}=runs[i]
    let end=runs[i].end
    while(i+1<runs.length&&runs[i+1].start<=end)end=Math.max(end,runs[++i].end)
    write(this.array,start*stride,(end-start)*stride)
   }
   runs.length=0
  }
 }
}
const kinds=['still','moves','skinned','blend']
const half=DataUtils.toHalfFloat
const identity=new Matrix4()
export function batchKey(kind,material,geometry,leaves,fade){
 return kind+'/'+material.id+'/'+(fade?'fade':'solid')+'/'+(leaves?1:0)+'/'+Object.entries(geometry.attributes).map(([k,a])=>k+a.itemSize).join(',')
}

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
export function stageStore({live=false,vertices=262144,indices=786432,instances=131072,draws=4096,models=1024,visible=4194304}={}){
 if(instances>2**24)throw RangeError('A compacted instance has 24 bits')
 const vertex=pool(vertices,'vertices'),index=pool(indices,'indices'),slot=pool(instances,'instances')
 const command=pool(draws,'draws'),model=pool(models,'models'),list=pool(visible,'visible entries')
 const cache=new Map(),batches=new Map()
 // 28 bytes per vertex. Half UVs are unpacked into f32, even without shader-f16.
 const attributes=live?{}:{
  position:table(new Float32Array(vertices*3),3),
  axis:table(new Int8Array(vertices*4),4),
  tint:table(new Uint8Array(vertices*4),4),
  texel:table(new Uint32Array(vertices),1),
  batch:table(new Uint32Array(vertices),1)
 }
 // The GPU needs stable offsets across all draws. Our upload rows can
 // grow with the number of instances actually seen on this voyage.
 let rows=live?Math.min(16384,instances):instances
 const elements=table(new Uint32Array(live?0:indices),1),poses=table(new Float32Array(rows*16),16)
 const objects=table(new Uint32Array(instances*2),2),lod=table(new Float32Array(models*20),20)
 const spans=table(new Uint32Array(draws*8),8),bounds=new Float32Array(spans.array.buffer)
 // Two RGB choices and three spare vec4s. Keep the lanes together so
 // the vertex shader needs only one more storage binding.
 const fields=live?table(new Float32Array(rows*20),20):null
 function grow(end){
  rows=Math.min(instances,Math.max(rows*2,end))
  for(const t of [poses,fields]){
   const next=new Float32Array(rows*t.stride)
   next.set(t.array)
   t.array=next
  }
 }
 let count=0,revision=0,shadowRevision=0,movingShadows=0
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
  const {levels=[]}=options
  const chain=levels.length?levels.map(l=>({...l,parts:parts(l.object||object)})):[{parts:parts(object)}]
  if(chain.length>4)throw RangeError('At most four levels')
  const key=[kind,options.goods,options.margin,...chain.map(l=>[l.until,l.shadowUntil,...l.parts.map(p=>[p.geometry.id,p.material.id,p.leaves,...(p.local?.elements||[])].join('/'))].join(':'))].join('|')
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
   for(const level of chain){
    for(const p of level.parts){
     const g=p.geometry,n=g.index?.count??g.attributes.position.count
     if(!n)continue
     const sections=Array.isArray(p.material)?g.groups:[{start:0,count:n}]
     for(const s of sections){
      const material=Array.isArray(p.material)?p.material[s.materialIndex]:p.material
      groups.push({p,material,s})
     }
    }
    ends.push(groups.length)
   }
   const size=groups.length,first=claim(command,size),entries=[]
   let d=first
   for(const {p,material,s} of groups){
    let key=kind+'/'+material.id
    if(live){
     const g=p.geometry
     if(!g.boundingBox)g.computeBoundingBox()
     const b=g.boundingBox.clone()
     if(p.local)b.applyMatrix4(p.local)
     b.expandByScalar(options.margin||0)
     box.union(b)
     const sphere=b.getBoundingSphere(new Sphere())
     sphere.center.toArray(bounds,d*8)
     bounds[d*8+3]=sphere.radius
     spans.array[d*8+4]=0
     key=batchKey(kind,material,g,p.leaves,chain.length>1)
    }else box.union(pack(p.geometry,p.local,s.start,s.count,d,claim))
    entries.push({key,material,p,s,fade:chain.length>1,d:d++})
   }
   const sphere=box.getBoundingSphere(new Sphere()),o=id*20
   sphere.center.toArray(lod.array,o)
   lod.array[o+3]=sphere.radius
   lod.array.fill(0,o+4,o+20)
   let last=0
   for(let j=0;j<chain.length;j++){
    const until=chain[j].until??Infinity
    if(!(until>last))throw RangeError('Level distances must increase')
    lod.array[o+4+j]=sphere.radius*450/Math.tan(65*Math.PI/360)/until
    lod.array[o+16+j]=sphere.radius*450/Math.tan(65*Math.PI/360)/(chain[j].shadowUntil??until)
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
  if(fields)for(const [key,size] of [['colours',3],['leaves',3],['branchRoom',4],['stem',4],['spray',4]]){
   if(options[key]&&options[key].length!==size*n)throw RangeError('Wrong number of '+key)
  }
  const at=slot.take(n)
  if(at+n>rows)grow(at+n)
  let m
  try{
   m=prepare(object,options,kind)
   reserve(m,m.count+n)
  }catch(e){slot.give(at,n);if(m&&!m.count)m.release();throw e}
  if(!m.count){
   cache.set(m.key,m)
   for(const entry of m.entries){
    const {material,key,d}=entry
    if(!batches.has(key))batches.set(key,{material,kind,offsets:new Set(),parts:new Map()})
    const batch=batches.get(key)
    batch.offsets.add(d*20)
    batch.parts.set(d,entry)
   }
   revision++
  }
  m.count+=n;count+=n
  const dynamic=kind!=='still'||!options.rigid&&m.entries.some(e=>e.material.kw?.place)
  const flags=1+(shadow?2:0)+(k<<2)+(dynamic?16:0)
  if(shadow&&dynamic)movingShadows+=n
  let alive=true,prefix=n
  function range(offset,length){
   if(!Number.isInteger(offset)||!Number.isInteger(length)||offset<0||length<0||offset+length>n)throw RangeError('Outside stage handle')
  }
  function show(on,offset=0,length=n-offset){
   if(!alive)return
   range(offset,length)
   prefix=length===n?(on?n:0):null
   for(let i=at+offset;i<at+offset+length;i++){
    objects.array[i*2]=m.id
    objects.array[i*2+1]=on?flags:0
   }
   if(length)objects.dirty(at+offset,length)
   if(shadow&&!dynamic)shadowRevision++
  }
  function write(values,offset=0){
   const packed=ArrayBuffer.isView(values),length=packed?values.length/16:values.length
   range(offset,length)
   if(packed)poses.array.set(values,(at+offset)*16)
   else for(let i=0;i<length;i++){
    const p=poses.array,j=(at+offset+i)*16,m=values[i].elements
    values[i].toArray(p,j)
    // The bottom row of an affine pose is unused. Save the fraction
    // of a moving cart or ship that the float translation leaves out.
    if(live){
     p[j+3]=m[12]-p[j+12]
     p[j+7]=m[13]-p[j+13]
     p[j+11]=m[14]-p[j+14]
    }
   }
   poses.dirty(at+offset,length)
  }
  function field(name,values,offset=0){
   if(!alive)return
   const lane=['colours','leaves','branchRoom','stem','spray'].indexOf(name)
   if(!fields||lane<0)throw Error('Unknown stage field '+name)
   const size=lane<2?3:4,length=values.length/size
   range(offset,length)
   for(let i=0;i<length;i++){
    const start=(at+offset+i)*20+lane*4
    for(let j=0;j<size;j++)fields.array[start+j]=values[i*size+j]
   }
   fields.dirty(at+offset,length)
  }
  write(matrices);show(true)
  if(fields){
   fields.array.fill(0,at*20,(at+n)*20)
   for(let i=at;i<at+n;i++)fields.array.fill(1,i*20,i*20+8)
   fields.dirty(at,n)
   for(const name of ['colours','leaves','branchRoom','stem','spray'])if(options[name])field(name,options[name])
  }
  return {at,show,field,
   // Live commands acquire their index count after the last upload.
   get ready(){return alive&&(!live||m.entries.every(e=>spans.array[e.d*8+4]===e.s.count&&batches.get(e.key)?.mesh?.visible!==false))},
   invalidateShadow(){if(alive&&shadow&&!dynamic)shadowRevision++},
   trim:(data,offset)=>field('branchRoom',data,offset),
   colour:(data,offset,leaves)=>field(leaves?'leaves':'colours',data,offset),
   count(value){
    range(0,value)
    if(prefix===value)return
    if(prefix===null){show(false);show(true,0,value)}
    else if(value>prefix)show(true,prefix,value-prefix)
    else show(false,value,prefix-value)
    prefix=value
   },
   move(matrix,offset=0){
    if(kind!=='moves')throw Error('Only moves can be moved')
    if(!alive)return
    const values=matrix.isMatrix4?[matrix]:matrix
    if(!live&&(ArrayBuffer.isView(values)?values.length/16:values.length)!==n)throw RangeError('Wrong number of transforms')
    write(values,offset)
   },
   remove(){
    if(!alive)return
    show(false);alive=false
    if(shadow&&dynamic)movingShadows-=n
    slot.give(at,n);count-=n;m.count-=n
    if(m.count)return
    for(const {key,d} of m.entries){
     const b=batches.get(key)
     b.parts.delete(d)
     b.offsets.delete(d*20)
     if(!b.offsets.size)batches.delete(key)
    }
    list.give(m.start,m.capacity*m.size)
    m.release();cache.delete(m.key);revision++
   }
  }
 }
 return {attributes,elements,fields,poses,objects,lod,spans,batches,draws,visible,instances,
  get shadowRevision(){return shadowRevision},get movingShadows(){return movingShadows},
  get count(){return count},get revision(){return revision},get end(){return slot.end},get commands(){return command.end},
  add(object,options={}){
   object.updateWorldMatrix?.(true,false)
   return place(object,[object.matrixWorld||identity],options)
  },
  crowd(geometry,material,matrices,options={}){return place({geometry,material},matrices,options)}
 }
}
