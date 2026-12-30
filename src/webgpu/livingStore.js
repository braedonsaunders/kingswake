import {Sphere,BufferGeometry,InterleavedBuffer,InterleavedBufferAttribute,StorageBufferAttribute} from 'three/webgpu'
import {skinKernel} from './livingSkin.js'

// Remove unused corners at each level. In particular, a hat uses the entire
// goods library as its source and a distant shirt shares the finest cut.
// Three widens unnormalised bytes to 32-bit integers in place on upload.
// A fallback draw can happen before the compute pipeline is ready.
function words(a){
 if(!a)return
 const v=a.array
 if(v.BYTES_PER_ELEMENT===1)return new Uint32Array(v.buffer,v.byteOffset,a.count)
 const out=new Uint32Array(a.count)
 for(let i=0,k=0;i<a.count;i++,k+=4)out[i]=pack(v[k],v[k+1],v[k+2],v[k+3])
 return out
}
const pack=(x,y,z,w)=>x&255|(y&255)<<8|(z&255)<<16|w<<24
function compact(g){
 const {position:p,normal:n,part,uv,skinIndex,skinWeight,goodsTrait,blink,agape,color}=g.attributes
 const index=g.index?.array,count=index?.length||p.count,ids=new Map()
 const indices=new Uint32Array(count)
 for(let k=0;k<count;k++){
  const i=index?index[k]:k
  if(!ids.has(i))ids.set(i,ids.size)
  indices[k]=ids.get(i)
 }
 const data=new Float32Array(ids.size*12),bits=new Uint32Array(data.buffer)
 const slots=words(part||goodsTrait),joints=words(skinIndex),weight=words(skinWeight),shut=words(blink),open=words(agape)
 const normal=n.itemSize===4&&n.array instanceof Int8Array?words(n):null
 for(const [i,id] of ids){
  const o=id*12
  data[o]=p.getX(i);data[o+1]=p.getY(i);data[o+2]=p.getZ(i)
  bits[o+3]=normal?normal[i]:pack(Math.round(n.getX(i)*127),Math.round(n.getY(i)*127),Math.round(n.getZ(i)*127),0)
  if(uv){data[o+4]=uv.getX(i);data[o+5]=uv.getY(i)}
  bits[o+6]=slots?.[i]||0
  bits[o+7]=weight?.[i]??255
  bits[o+8]=joints?.[i]||0
  bits[o+9]=shut?.[i]||0;bits[o+10]=open?.[i]||0
  if(g.morphAttributes.position)data[o+9]=g.morphAttributes.position[0].getY(i)-p.getY(i)
  bits[o+11]=color?pack(Math.round(color.getX(i)*255),Math.round(color.getY(i)*255),Math.round(color.getZ(i)*255),255):0xffffffff
 }
 return {data,indices}
}

// A head uses the same sheet and the same neck weights as the distant
// faces. Keep only the actual triangles instead of drawing padded rows.
function face({far,level},id){
 const {a,span}=far,row=far.far[id],start=row[2+level*2],count=row[3+level*2]
 const ix=a['t'+(level+1)],ids=new Map(),indices=new Uint32Array(count)
 for(let k=0;k<count;k++){
  const i=row[0]+ix[start+k]
  if(!ids.has(i))ids.set(i,ids.size)
  indices[k]=ids.get(i)
 }
 const data=new Float32Array(ids.size*12),bits=new Uint32Array(data.buffer)
 for(const [i,j] of ids){
  const o=j*12
  for(let k=0;k<3;k++)data[o+k]=a.p[i*3+k]*span.p/32767
  bits[o+3]=pack(a.n[i*3],a.n[i*3+1],a.n[i*3+2],0)
  data[o+4]=(a.uv[i*2]/65535+id%8)/8
  data[o+5]=(a.uv[i*2+1]/65535+Math.floor(id/8))/8
  bits[o+6]=pack(255,0,255,a.kind[i]>1?1:a.kind[i]?2:3)
  const chest=a.chest[i]>1?a.chest[i]:0
  bits[o+7]=pack(255-chest,chest,0,0);bits[o+8]=1
 }
 return {data,indices}
}

export const stride=104
const capacity=1<<20,indexLimit=capacity*6,limit=2048
export function livingStore(renderer){
 const {backend}=renderer,{device}=backend,{queue}=device,U=GPUBufferUsage
 const owned=[]
 function buffer(label,size,usage=U.COPY_DST){
  const b=device.createBuffer({label,size,usage:usage|U.STORAGE})
  owned.push(b)
  return b
 }
 const vertices=buffer('Wardrobe',capacity*48),indices=buffer('Cuts',indexLimit*4)
 const actors=new Float32Array(limit*stride),bones=new Float32Array(8192*32),runs=new Uint32Array(capacity/64+limit)
 const tables=[vertices,indices,buffer('Actors',actors.byteLength),buffer('Bones',bones.byteLength),buffer('Skin runs',runs.byteLength)]
 // Only the compute pass writes to these. No matching CPU allocation.
 const stream=new InterleavedBuffer(new Float32Array(24),24)
 const index=new StorageBufferAttribute(1,1,Uint32Array)
 stream.count=capacity;index.count=indexLimit
 const output=buffer('Posed vertices',capacity*96,U.VERTEX),order=buffer('Posed indices',indexLimit*4,U.INDEX)
 backend.get(stream).buffer=output;backend.get(index).buffer=order
 const attributes={}
 for(const [name,n,k] of [['position',3,6],['normal',3,9],['atNow',3,0],['atLast',3,3],['uv',2,12],['who',3,14],['part',4,16],['goodsTrait',4,16],['dyeing',4,20],['color',3,20]]){
  attributes[name]=new InterleavedBufferAttribute(stream,n,k)
 }
 function geometry(){
  const g=new BufferGeometry()
  // Sorting still consults the sphere even when culling has already run.
  g.boundingSphere=new Sphere();g.boundingSphere.radius=Infinity
  for(const [k,v] of Object.entries(attributes))g.setAttribute(k,v)
  g.setIndex(index)
  return g
 }
 let pipeline,bindings,atlas,cache=new WeakMap(),first=0,next=0,recycle=false
 const late=renderer.late
 if(late)late.pending++
 const module=device.createShaderModule({label:'Skin the living',code:skinKernel})
 device.createComputePipelineAsync({layout:'auto',compute:{module,entryPoint:'main'}}).then(p=>{pipeline=p})
  .catch(e=>console.error('Crowd skinning',e.message)).finally(()=>{if(late)late.pending--})
 function begin(ledger){
  if(!pipeline)return false
  if(recycle){cache=new WeakMap();first=next=0;recycle=false}
  if(atlas!==ledger){
   atlas=ledger
   const entries=[...tables,output,order].map((buffer,binding)=>({binding,resource:{buffer}}))
   entries.push({binding:7,resource:ledger.createView()})
   bindings=device.createBindGroup({layout:pipeline.getBindGroupLayout(0),entries})
  }
  return true
 }
 function source(g,head,id){
  const key=head?head.keys[id]??={}:g
  let entry=cache.get(key)
  if(entry)return entry
  const {data,indices:ix}=head?face(head,id):compact(g)
  const n=data.length/12
  if(first+n>capacity||next+ix.length>indexLimit){recycle=true;return null}
  queue.writeBuffer(vertices,first*48,data)
  queue.writeBuffer(indices,next*4,ix)
  entry={first,n,start:next,count:ix.length}
  first+=n;next+=ix.length;cache.set(key,entry)
  return entry
 }
 function skin(n,joints,groups){
  if(!groups)return
  queue.writeBuffer(tables[2],0,actors,0,n*stride)
  if(joints)queue.writeBuffer(tables[3],0,bones,0,joints*32)
  queue.writeBuffer(tables[4],0,runs,0,groups)
  const encoder=device.createCommandEncoder(),pass=encoder.beginComputePass({label:'Skin the living'})
  pass.setPipeline(pipeline);pass.setBindGroup(0,bindings);pass.dispatchWorkgroups(groups);pass.end()
  queue.submit([encoder.finish()])
 }
 return {begin,geometry,source,actors,bones,runs,skin,limit,capacity,indexLimit,dispose(){
  for(const b of owned)b.destroy()
  backend.delete(stream);backend.delete(index)
 }}
}
