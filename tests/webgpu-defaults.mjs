// Start the full game on a core device with no optional features.
// No emulated limits. Validation is done by the browser itself.
import assert from 'node:assert/strict'
import {district} from '../shared/streets.js'
process.env.VITE_DIAG='1'
const {voyage}=await import('./harness.mjs')
function defaults(){
 const acquire=GPU.prototype.requestAdapter
 GPU.prototype.requestAdapter=async function(options){
  const adapter=await acquire.call(this,options)
  if(adapter)Object.defineProperty(adapter,'features',{value:new Set()})
  return adapter
 }
 const request=GPUAdapter.prototype.requestDevice
 GPUAdapter.prototype.requestDevice=async function(options){
  const device=await request.call(this,{})
  window.deviceCheck={asked:options?.requiredLimits||{},features:options?.requiredFeatures||[]}
  return device
 }
}
let v
const timeout=setTimeout(()=>process.emit('SIGALRM'),135000)
try{
 v=await voyage('webgpu-defaults',({world,ashore})=>{
  const a=world.atlas,d=district(a.source,a.ports.find(p=>p.id==='west'))
  const {x,z}=d.world(1.2,-4)
  ashore(x,z,d.ground(x,z),d.yaw)
 },{quality:'high',init:defaults})
 await v.wait(1500)
 await v.snap('street')
 await v.face(2.9,-.12)
 await v.snap('quay')
 const report=await v.page.evaluate(()=>{
  const {device,faults}=window.KWR.gpu
  const {maxStorageBuffersPerShaderStage,maxStorageTexturesPerShaderStage,maxStorageBufferBindingSize}=device.limits
  return {...window.deviceCheck,faults,maxStorageBuffersPerShaderStage,maxStorageTexturesPerShaderStage,maxStorageBufferBindingSize}
 })
 console.log(report)
 assert.deepEqual(report.asked,{})
 assert.deepEqual(report.features,[])
 assert.equal(report.maxStorageBuffersPerShaderStage,8)
 assert.equal(report.maxStorageTexturesPerShaderStage,4)
 assert.equal(report.maxStorageBufferBindingSize,134217728)
 assert.deepEqual(report.faults,[])
 assert.deepEqual(v.errors,[])
}finally{
 clearTimeout(timeout)
 await v?.close()
}
