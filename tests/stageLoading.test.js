import test from 'node:test'
import assert from 'node:assert/strict'
import {Mesh,MeshBasicMaterial,PlaneGeometry,Scene,StorageBufferAttribute} from 'three/webgpu'
import {stageStore} from '../src/webgpu/stageStore.js'
import {liveBatches} from '../src/webgpu/stageLive.js'

test('shadow and colour share a loading allowance that ends before play',t=>{
 if(!globalThis.GPUBufferUsage){
  globalThis.GPUBufferUsage={VERTEX:1,INDEX:2,COPY_DST:4,COPY_SRC:8}
  t.after(()=>{delete globalThis.GPUBufferUsage})
 }
 // Charge each write one millisecond. A large plane spans several frames.
 let writes=0
 t.mock.method(performance,'now',()=>writes)
 const device={limits:{maxBufferSize:1<<24},createCommandEncoder:()=>({}),createBuffer:()=>({destroy(){}}),queue:{writeBuffer(){writes++}}}
 const records=new Map(),late={all:true,pending:0}
 const backend={device,renderer:{late},get(a){
  if(!records.has(a))records.set(a,{})
  return records.get(a)
 }}
 const store=stageStore({live:true,vertices:65536,indices:400000,instances:8,draws:8,visible:16,models:3})
 store.add(new Mesh(new PlaneGeometry(1,1,240,240),new MeshBasicMaterial()))
 const buffers={pose:new StorageBufferAttribute(8,16),fields:new StorageBufferAttribute(40,4),list:new StorageBufferAttribute(16,1,Uint32Array),spans:new StorageBufferAttribute(16,4,Uint32Array)}
 const live=liveBatches(new Scene(),store,buffers,null,new Map(),backend)
 t.after(live.dispose)
 live.update()
 const frame=()=>{
  const start=writes
  live.refresh(true)
  live.refresh(false)
  return writes-start
 }
 assert.equal(frame(),24)
 assert.equal(late.pending,1)
 assert.equal(store.spans.array[4],0)
 late.all=false
 assert.equal(frame(),2)
 for(let i=0;i<100&&late.pending;i++)frame()
 assert.equal(late.pending,0)
 assert.equal(store.spans.array[4],240*240*6)
})
