import test from 'node:test'
import assert from 'node:assert/strict'
import {warmStage,stagePipelines} from '../src/webgpu/stagePipelines.js'

test('the stage reuses all five title pipelines on the same device',async()=>{
 const calls=[],device={
  createShaderModule:d=>d,
  createComputePipelineAsync:async d=>{calls.push(d);return d.compute}
 }
 await warmStage(device)
 const pipes=stagePipelines(device)
 await warmStage(device)
 assert.equal(calls.length,5)
 assert.deepEqual(pipes,calls.map(d=>d.compute))
 assert.deepEqual(pipes.map(p=>p.entryPoint),['reset','main','nearFirst','main','main'])
 assert.equal(pipes[0].module,pipes[2].module)
 assert.notEqual(pipes[3].module.code,pipes[4].module.code)
 const other={createShaderModule:d=>d,createComputePipeline:d=>d.compute}
 const cold=stagePipelines(other)
 assert.notEqual(cold,pipes)
 assert.deepEqual(cold,pipes)
 assert.equal(stagePipelines(other),cold)
})

test('wave transforms share a pending compile only on the same device and quality',async()=>{
 const {warmRipples}=await import('../src/webgpu/lakeSpectrum.js')
 const device={createShaderModule:d=>d,createComputePipelineAsync:async d=>d.compute}
 const a=warmRipples(device,'balanced')
 assert.equal(warmRipples(device,'balanced'),a)
 const {east,n,count}=await a
 assert.equal(n,128)
 assert.equal(count,4)
 assert.notEqual((await warmRipples({...device},'balanced')).east,east)
 const high=await warmRipples(device,'high')
 assert.equal(high.n,256)
 assert.equal(high.count,4)
 assert.notEqual(high.east.module.code,east.module.code)
 assert.equal((await warmRipples(device,'low')).count,4)
})
