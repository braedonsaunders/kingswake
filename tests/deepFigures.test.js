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
  bones:{},single:()=>({children:[{material:mat()}]}),warmHat:()=>new T.Group(),
  headSheet:()=>({sheet:new T.Texture(),manes:[new T.Vector3()]}),fabric:mat,
  crowdCloth:()=>{const m=mat();m.userData.posedCloth=()=>({});return m},
  coats:()=>[],basketCloth:mat(),iron:mat()
 }
 const batch=livingBatches(scene,renderer,book)
 try{
  scene.onBeforeRender(renderer,scene,camera)
  const samples=scene.getObjectByName('Posed figures').children.filter(o=>o.visible&&o.crowdType==='goods')
  assert.equal(samples.length,3)
  for(const o of samples)assert.equal(o.geometry.drawRange.count,0)
 }finally{
  scene.onAfterRender(renderer)
  batch.dispose()
 }
})
