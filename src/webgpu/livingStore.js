import {Sphere,BufferGeometry,InterleavedBuffer,InterleavedBufferAttribute,StorageBufferAttribute} from 'three/webgpu'
import {storage,attribute,int} from 'three/tsl'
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
const pair=(x,y)=>Math.round(x*65535)|(Math.round(y*65535)<<16)
function compact(g){
 const {position:p,normal:n,part,uv,skinIndex,skinWeight,goodsTrait,blink,agape,color}=g.attributes
 const index=g.index?.array,count=index?.length||p.count,ids=new Map()
 const indices=new Uint32Array(count)
 for(let k=0;k<count;k++){
  const i=index?index[k]:k
  if(!ids.has(i))ids.set(i,ids.size)
  indices[k]=ids.get(i)
 }
 const data=new Float32Array(ids.size*10),bits=new Uint32Array(data.buffer)
 const slots=words(part||goodsTrait),joints=words(skinIndex),weight=words(skinWeight),shut=words(blink),open=words(agape)
 const normal=n.itemSize===4&&n.array instanceof Int8Array?words(n):null
 for(const [i,id] of ids){
  const o=id*10
  data[o]=p.getX(i);data[o+1]=p.getY(i);data[o+2]=p.getZ(i)
  bits[o+3]=normal?normal[i]:pack(Math.round(n.getX(i)*127),Math.round(n.getY(i)*127),Math.round(n.getZ(i)*127),0)
  if(uv)bits[o+4]=pair(uv.getX(i),uv.getY(i))
  bits[o+5]=slots?.[i]||0
  bits[o+6]=weight?.[i]??255
  bits[o+7]=joints?.[i]||0
  bits[o+8]=shut?.[i]||0;bits[o+9]=open?.[i]||0
  if(!color&&!skinIndex)bits[o+8]=0xffffffff
  if(g.morphAttributes.position)data[o+8]=g.morphAttributes.position[0].getY(i)-p.getY(i)
  if(color&&!skinIndex)bits[o+8]=pack(Math.round(color.getX(i)*255),Math.round(color.getY(i)*255),Math.round(color.getZ(i)*255),255)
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
 const data=new Float32Array(ids.size*10),bits=new Uint32Array(data.buffer)
 for(const [i,j] of ids){
  const o=j*10
  for(let k=0;k<3;k++)data[o+k]=a.p[i*3+k]*span.p/32767
  bits[o+3]=pack(a.n[i*3],a.n[i*3+1],a.n[i*3+2],0)
  bits[o+4]=pair((a.uv[i*2]/65535+id%8)/8,(a.uv[i*2+1]/65535+Math.floor(id/8))/8)
  bits[o+5]=pack(255,0,255,a.kind[i]>1?1:a.kind[i]?2:3)
  const chest=a.chest[i]>1?a.chest[i]:0
  bits[o+6]=pack(255-chest,chest,0,0);bits[o+7]=1
 }
 return {data,indices}
}

export const stride=164
const capacity=1<<20,indexLimit=capacity*6,limit=2048
export function livingStore(renderer){
 const {backend}=renderer,{device}=backend,{queue}=device,U=GPUBufferUsage
 const actors=new Float32Array(limit*stride),bones=new Float32Array(8192*32),runs=new Uint32Array(capacity/64+limit)
 const pending=[],tables=[],labels=['Wardrobe','Cuts','Actors','Bones','Skin runs','Posed vertices','Posed indices']
 const streams=new Map(),attributes={},index=new StorageBufferAttribute(1,1,Uint32Array)
 index.count=indexLimit
 // The typed views use the same interleaved buffer. Only the lake position
 // needs full precision. Motion is a short offset from that position.
 function field(name,Type,n,offset,norm=false){
  let stream=streams.get(Type)
  const width=Type.BYTES_PER_ELEMENT
  if(!stream){
   stream=new InterleavedBuffer(new Type(44/width),44/width)
   stream.count=capacity;streams.set(Type,stream)
  }
  attributes[name]=new InterleavedBufferAttribute(stream,n,offset/width,norm)
 }
 field('atNow',Float32Array,3,0)
 field('motion',Float16Array,4,12)
 field('position',Float16Array,3,20)
 field('normal',Int8Array,3,28,true)
 field('uv',Uint16Array,2,32,true)
 field('part',Uint8Array,4,36)
 field('goodsTrait',Uint8Array,4,36)
 field('color',Uint8Array,3,40,true)
 const pose=new StorageBufferAttribute(1,4)
 pose.count=actors.length/4
 const poses=storage(pose,'vec4').toReadOnly()
 function row(){
  const base=int(attribute('motion','vec4').w.add(.5)).mul(int(stride/4))
  return i=>poses.element(base.add(int(i)))
 }
 function grow(i,bytes){
  const old=tables[i]
  if(old&&old.size>=bytes)return
  const unit=i===0||i===1||i>4?524288:16384
  const size=Math.max(unit,Math.ceil(bytes/unit)*unit)
  const usage=i===5?U.VERTEX:i===6?U.INDEX:U.COPY_DST|(i<2?U.COPY_SRC:0)
  const b=tables[i]=device.createBuffer({label:labels[i],size,usage:usage|U.STORAGE})
  if(old){
   if(i<2){
    const encoder=device.createCommandEncoder()
    encoder.copyBufferToBuffer(old,0,b,0,old.size)
    queue.submit([encoder.finish()])
   }
   old.destroy()
  }
  if(i===5)for(const stream of streams.values())backend.get(stream).buffer=b
  if(i===6)backend.get(index).buffer=b
  bindings=null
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
 grow(2,actors.byteLength)
 backend.get(pose).buffer=tables[2]
 if(late)late.pending++
 const module=device.createShaderModule({label:'Skin the living',code:skinKernel})
 device.createComputePipelineAsync({layout:'auto',compute:{module,entryPoint:'main'}}).then(p=>{pipeline=p})
  .catch(e=>console.error('Crowd skinning',e.message)).finally(()=>{if(late)late.pending--})
 function begin(ledger){
  if(!pipeline)return false
  if(recycle){cache=new WeakMap();first=next=0;recycle=false}
  if(atlas!==ledger){atlas=ledger;bindings=null}
  return true
 }
 function source(g,head,id){
  const key=head?head.keys[id]??={}:g
  let entry=cache.get(key)
  if(entry)return entry
  const {data,indices:ix}=head?face(head,id):compact(g)
  const n=data.length/10
  if(n>65535)return null
  if(first+n>capacity||next+ix.length>indexLimit){recycle=true;return null}
  const packed=new Uint16Array(ix.length+(ix.length&1))
  packed.set(ix)
  pending.push({first,next,data,packed})
  entry={first,n,start:next,count:ix.length}
  first+=n;next+=packed.length;cache.set(key,entry)
  return entry
 }
 function skin(n,joints,groups,points,indices){
  // Reserve once for the whole frame, even when a ward arrives together.
  if(pending.length){
   grow(0,first*40);grow(1,next*2)
   for(const item of pending){
    queue.writeBuffer(tables[0],item.first*40,item.data)
    queue.writeBuffer(tables[1],item.next*2,item.packed)
   }
   pending.length=0
  }
  if(!groups)return
  grow(3,joints*128);grow(4,groups*4);grow(5,points*44);grow(6,indices*4)
  if(!bindings){
   const entries=tables.map((buffer,binding)=>({binding,resource:{buffer}}))
   entries.push({binding:7,resource:atlas.createView()})
   bindings=device.createBindGroup({layout:pipeline.getBindGroupLayout(0),entries})
  }
  queue.writeBuffer(tables[2],0,actors,0,n*stride)
  if(joints)queue.writeBuffer(tables[3],0,bones,0,joints*32)
  queue.writeBuffer(tables[4],0,runs,0,groups)
  const encoder=device.createCommandEncoder(),pass=encoder.beginComputePass({label:'Skin the living'})
  pass.setPipeline(pipeline);pass.setBindGroup(0,bindings);pass.dispatchWorkgroups(groups);pass.end()
  queue.submit([encoder.finish()])
 }
 return {begin,row,geometry,source,actors,bones,runs,skin,limit,capacity,indexLimit,dispose(){
  for(const b of tables)b?.destroy()
  for(const stream of streams.values())backend.delete(stream)
  backend.delete(index);backend.delete(pose)
 }}
}
