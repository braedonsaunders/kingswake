import test from 'node:test'
import assert from 'node:assert/strict'
import {BoxGeometry,Matrix4,Mesh,MeshBasicMaterial,PlaneGeometry} from 'three/webgpu'
import {pool,stageStore} from '../src/webgpu/stageStore.js'

test('adjacent holes coalesce in either order and the high water mark falls',()=>{
 const a=pool(16,'slots')
 for(let i=0;i<4;i++)assert.equal(a.take(4),4*i)
 assert.throws(()=>a.take(1),RangeError)
 a.give(8,4);a.give(0,4);a.give(4,4)
 assert.equal(a.take(10),0)
 a.give(12,4)
 assert.equal(a.end,10)
 a.give(0,10)
 assert.equal(a.end,0)
})

const small={vertices:48,indices:72,instances:8,draws:8,visible:16,models:3}
const mesh=new Mesh(new BoxGeometry(),new MeshBasicMaterial())
test('sharing, hiding, removal and stale handles leave the other copies intact',()=>{
 const s=stageStore(small),a=s.add(mesh),b=s.add(mesh)
 assert.equal(s.commands,1)
 assert.equal(s.count,2)
 assert.equal(s.spans.array[4],36)
 assert.equal(s.batches.size,1)
 assert.throws(()=>a.move(new Matrix4()))
 b.show(false)
 assert.equal(s.objects.array[3],0)
 b.show(true)
 a.remove();a.remove()
 const c=s.add(mesh,{kind:'moves',shadow:false})
 assert.equal(c.at,a.at)
 a.show(true)
 assert.equal(s.objects.array[1],21)
 c.move(new Matrix4().makeTranslation(8,9,10))
 assert.equal(s.poses.array[12],8)
 assert.equal(s.poses.array[28],0)
 assert.equal(s.commands,2)
 b.remove();c.remove()
 assert.equal(s.end+s.commands+s.batches.size,0)
})

test('crowds reuse index, vertex, draw, visibility and transform space after failure',()=>{
 const s=stageStore({...small,vertices:24,indices:36})
 for(let i=0;i<10;i++){
  assert.throws(()=>s.add(mesh,{levels:[{until:25},{object:new Mesh(new PlaneGeometry())}]}),RangeError)
  const h=s.crowd(mesh.geometry,mesh.material,new Float32Array(8*16),{kind:'moves'})
  const values=new Float32Array(8*16).fill(1)
  h.move(values)
  assert.deepEqual(s.poses.array,values)
  assert.throws(()=>h.move(new Matrix4()))
  assert.equal(s.spans.array[7],0)
  assert.equal(s.end,8)
  h.remove()
 }
})

test('whole levels keep their material parts and share the size decision',()=>{
 const s=stageStore(small),plane=new Mesh(new PlaneGeometry(),mesh.material)
 s.add([mesh,plane],{kind:'skinned',levels:[{until:20},{object:plane}]})
 assert.equal(s.commands,3)
 assert.deepEqual([...s.lod.array.slice(8,10)],[0,2])
 assert.deepEqual([...s.lod.array.slice(12,14)],[2,3])
 assert.deepEqual([...s.batches.values()][0].offsets,new Set([0,20,40]))
 for(let i=0;i<3;i++){
  assert.equal(s.spans.array[i*8+7],i)
  assert.equal(s.spans.array[i*8+4],i?6:36)
 }
})

test('only changed runs are sent after the first upload',()=>{
 const s=stageStore(small)
 const h=Array.from({length:7},()=>s.add(mesh,{kind:'moves'}))
 const runs=[],flush=()=>s.poses.flush((a,start,n)=>runs.push([start,n]))
 flush()
 for(const i of [1,2,5])h[i].move(new Matrix4())
 flush();flush()
 assert.deepEqual(runs,[[0,112],[16,32],[80,16]])
 runs.length=0
 for(const i of [5,2,4,3,2,0])h[i].move(new Matrix4().makeTranslation(i,0,0))
 flush()
 assert.deepEqual(runs,[[0,16],[32,64]])
})

test('an exhausted list does not corrupt an existing draw or leak a slot',()=>{
 const s=stageStore({...small,visible:3}),h=s.add(mesh,{kind:'blend'})
 const b=s.add(mesh,{kind:'blend'}),c=s.add(mesh,{kind:'blend'})
 assert.throws(()=>s.add(mesh,{kind:'blend'}),/visible entries/)
 assert.equal(s.count,3)
 assert.equal(s.end,3)
 assert.equal(s.spans.array[7],0)
 assert.equal(s.batches.get('blend/'+mesh.material.id).offsets.size,1)
 b.remove();c.remove();h.remove()
 assert.equal(s.count,0)
 assert.equal(s.add(mesh).at,0)
})

test('live fields, active prefixes and moves affect only their own rows',()=>{
 const s=stageStore({...small,live:true}),m=new Matrix4()
 assert.throws(()=>s.crowd(mesh.geometry,mesh.material,[m],{stem:[1]}))
 const a=s.crowd(mesh.geometry,mesh.material,[m,m,m],{kind:'moves',levels:[{until:40,shadowUntil:20}]})
 const b=s.add(mesh)
 assert.equal(s.lod.array[16],s.lod.array[4]*2)
 a.count(1);a.count(2)
 assert.deepEqual([1,3,5,7].map(i=>s.objects.array[i]),[23,23,0,3])
 a.show(false,0,1);a.count(2)
 assert.deepEqual([1,3,5,7].map(i=>s.objects.array[i]),[23,23,0,3])
 a.trim([1,2,3,4],2);a.colour([.25,.5,1],2,true)
 a.move(m.makeTranslation(5,0,0),2)
 assert.equal(s.poses.array[44],5)
 assert.deepEqual([...s.fields.array.slice(44,52)],[.25,.5,1,1,1,2,3,4])
 assert.throws(()=>a.field('stem',[1,2,3,4],3))
 a.remove();b.remove()
 assert.equal(s.batches.size,0)
 assert.equal(s.add(mesh).at,0)
 assert.equal(s.fields.array[8],0)
})

test('shared streams keep old ranges through growth and reuse released slots',async t=>{
 const {streams}=await import('../src/webgpu/stageStreams.js')
 const old=globalThis.GPUBufferUsage
 if(!old){
  globalThis.GPUBufferUsage={VERTEX:1,INDEX:2,COPY_DST:4,COPY_SRC:8}
  t.after(()=>{delete globalThis.GPUBufferUsage})
 }
 const maps=new Map(),backend={get(a){
  if(!maps.has(a))maps.set(a,{})
  return maps.get(a)
 }}
 const writes=[]
 const device={limits:{maxBufferSize:1<<20},createBuffer:({size})=>({size,data:new Uint8Array(size),destroy(){}}),
  queue:{writeBuffer(b,o,a){
   writes.push(a.byteLength)
   b.data.set(new Uint8Array(a.buffer,a.byteOffset,a.byteLength),o)
  }}}
 const actual=g=>new Uint32Array(backend.get(g.index).buffer.data.buffer)
 const encoder={copyBufferToBuffer(a,i,b,j,n){b.data.set(a.data.subarray(i,i+n),j)}}
 const make=(d,geometry)=>({d,p:{geometry},s:{start:0,count:geometry.index.count}})
 const first=make(0,new BoxGeometry()),next=make(1,new PlaneGeometry(1,1,96,96))
 const batch=streams(device,backend,first),parts=new Map([[0,first]]),jobs=[],s=stageStore({...small,live:true})
 const send=()=>{
  batch.reserve({parts},jobs,s.spans)
  batch.grow(encoder,[])
  for(const {steps} of jobs)while(!steps.next().done){}
  jobs.length=0
 }
 send()
 const initial=actual(batch.geometry).slice(0,36)
 assert.deepEqual(initial,new Uint32Array(first.p.geometry.index.array))
 writes.length=0
 send()
 assert.equal(writes.length,0)
 parts.set(1,next);send()
 assert.deepEqual(actual(batch.geometry).slice(0,36),initial)
 assert.equal(s.spans.array[13],36)
 assert.equal(s.spans.array[14],24)
 assert.ok(Math.max(...writes)<=65536)
 parts.delete(0);send()
 parts.set(2,make(2,new PlaneGeometry()));send()
 assert.equal(s.spans.array[21],0)
 assert.equal(s.spans.array[22],0)
 batch.dispose()
})

test('shared bindings visit one camera version once and restart on a new allocation',async()=>{
 const {compactUniforms}=await import('../src/webgpu/stageBindings.js')
 const camera={shared:true,updateType:'render',version:0},object={shared:true,updateType:'object',version:0}
 const group={bindings:[{groupNode:camera},{groupNode:camera}]}
 let calls=0,state={}
 const manager={get:()=>state,_update(){calls++}}
 const restore=compactUniforms({renderer:{_bindings:manager}})
 const twice=()=>{manager._update(group);manager._update(group)}
 twice()
 assert.equal(calls,1)
 camera.version++
 twice()
 assert.equal(calls,2)
 state={}
 twice()
 assert.equal(calls,3)
 group.bindings[0].groupNode=object
 twice()
 assert.equal(calls,5)
 state={}
 group.bindings.reverse()
 twice()
 assert.equal(calls,7)
 restore()
 group.bindings.pop()
 twice()
 assert.equal(calls,9)
})

test('raw uniform uploads compare bits and respect fresh GPU allocations',async()=>{
 const {compactUniforms}=await import('../src/webgpu/stageBindings.js')
 let target={},writes=0
 const backend={get:()=>({buffer:target}),updateBinding:()=>writes++}
 const restore=compactUniforms(backend)
 const binding={isUniformBuffer:true,isNodeUniformBuffer:true,buffer:new Float32Array(4),updateRanges:[]}
 backend.updateBinding(binding);backend.updateBinding(binding)
 assert.equal(writes,1)
 binding.buffer[0]=-0
 backend.updateBinding(binding)
 assert.equal(writes,2)
 target={}
 backend.updateBinding(binding)
 assert.equal(writes,3)
 restore()
 backend.updateBinding(binding)
 assert.equal(writes,4)
})

test('a street can replace its silhouette only after every material has arrived',()=>{
 const s=stageStore({...small,live:true}),wall=new Mesh(new PlaneGeometry(),mesh.material)
 const h=s.add([mesh,wall])
 h.show(false)
 assert.equal(h.ready,false)
 s.spans.array[4]=mesh.geometry.index.count
 assert.equal(h.ready,false)
 s.spans.array[12]=wall.geometry.index.count
 const batch=[...s.batches.values()][0]
 batch.mesh={visible:false}
 assert.equal(h.ready,false)
 batch.mesh.visible=true
 assert.equal(h.ready,true)
 h.remove()
 assert.equal(h.ready,false)
 const next=s.add([mesh,wall])
 assert.equal(next.ready,false)
})
