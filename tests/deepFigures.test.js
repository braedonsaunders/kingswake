import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three/webgpu'
import {livingBatches} from '../src/webgpu/livingBatches.js'

test('a late tool has no indices until the first pose, even without a town update',t=>{
 if(!globalThis.GPUBufferUsage){
  globalThis.GPUBufferUsage={VERTEX:1,INDEX:2,COPY_DST:4,COPY_SRC:8,STORAGE:16}
  t.after(()=>{delete globalThis.GPUBufferUsage})
 }
 if(!globalThis.Float16Array){
  globalThis.Float16Array=Uint16Array
  t.after(()=>{delete globalThis.Float16Array})
 }
 const scene=new T.Scene(),camera=new T.PerspectiveCamera()
 const device={createBuffer:({size})=>({size,destroy(){}}),createShaderModule(){},async createComputePipelineAsync(){return {}}}
 const renderer={backend:{device,get:()=>({texture:{}}),delete(){}},late:{pending:0,all:true}}
 const mat=()=>new T.MeshStandardMaterial()
 const book={
  bones:{},piece:name=>({children:[new T.Mesh(new T.BufferGeometry(),new T.MeshStandardMaterial({name}))]}),single:()=>({children:[{material:mat()}]}),warmHat:()=>new T.Group(),
  headSheet:()=>({sheet:new T.Texture(),manes:[new T.Vector3()]}),fabric:mat,
  crowdCloth:()=>{const m=mat();m.userData.posedCloth=()=>({});return m},
  coats:()=>[],basketCloth:mat(),iron:mat(),
  timberSkin:()=>({material:new T.MeshStandardMaterial({name:'Timber'})})
 }
 const batch=livingBatches(scene,renderer,book)
 try{
  scene.onBeforeRender(renderer,scene,camera)
  const samples=scene.getObjectByName('Posed figures').children.filter(o=>o.visible&&o.crowdType==='goods')
  const loose=scene.getObjectByName('Posed figures').children.filter(o=>o.visible&&['log','handbasket'].includes(o.material?.name))
  assert.equal(loose.length,2)
  for(const o of loose)assert.equal(o.geometry.drawRange.count,0)
  assert.equal(samples.length,4)
  assert.equal(samples.filter(o=>o.material.name==='Timber').length,1)
  for(const o of samples)assert.equal(o.geometry.drawRange.count,0)
 }finally{
  scene.onAfterRender(renderer)
  batch.dispose()
 }
})

test('the timber worker paints the same sheet used by both held planks and logs',async t=>{
 const {timberSkin}=await import('../src/logSkin.js')
 const {timberFields,size}=await import('../src/timberFields.js')
 const old={document:globalThis.document,ImageData:globalThis.ImageData,Worker:globalThis.Worker}
 t.after(()=>{for(const [k,v] of Object.entries(old))if(v)globalThis[k]=v;else delete globalThis[k]})
 const painted=[]
 let worker
 globalThis.document={createElement:()=>({getContext:()=>({fillRect(){},putImageData(image){painted.push(image.data)}})})}
 globalThis.ImageData=class{constructor(data){this.data=data}}
 globalThis.Worker=class{constructor(){worker=this}}
 const {material}=timberSkin(),version=material.map.version
 assert.deepEqual(painted,[])
 const fields=timberFields()
 worker.onmessage({data:fields})
 assert.deepEqual(painted,fields)
 assert.equal(painted[0].length,size*size*4)
 assert.equal(timberSkin().material,material)
 assert.equal(material.map.version,version+1)
 assert.equal(material.bumpMap.version,version+1)
})
