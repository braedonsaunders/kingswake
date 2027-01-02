import test from 'node:test'
import assert from 'node:assert/strict'
import {retireTextures} from '../src/webgpu/retire.js'

test('texture swaps wait for a complete replacement frame and its queue fence',async()=>{
 const released=[],frames=[],records=new Map()
 const t=id=>({destroy(){released.push(id)}})
 const queue={onSubmittedWorkDone:()=>new Promise(f=>frames.push(f))}
 const utils={destroyTexture(texture,shared){
  assert.ok(shared)
  const data=records.get(texture)
  assert.ok(!data.msaaTexture&&!data.msaaTextures)
  records.delete(texture)
 }}
 const late={pending:1}
 retireTextures({late,backend:{device:{queue},textureUtils:utils,get:key=>records.get(key)}})
 const swap=(data,key={},shared=false)=>{
  records.set(key,data)
  utils.destroyTexture(key,shared)
  assert.ok(!records.has(key))
 }
 swap({texture:t('default')},{isRenderTargetTexture:true},true)
 swap({texture:t('external'),externalTexture:true},{isRenderTargetTexture:true})
 swap({texture:{...t('placeholder'),width:1,height:1,depthOrArrayLayers:28}})
 // Even the intermediate full-sized sheet can survive in an old draw.
 swap({texture:{...t('herbs'),width:512,height:512}})
 const sample=t('samples')
 swap({texture:t('colour'),msaaTexture:sample,msaaTextures:[sample,t('layer')]},{isRenderTargetTexture:true})
 late.submitted();late.submitted()
 assert.equal(frames.length,0)
 // Independent of the unfinished stage, the last speaker is gone.
 swap({texture:t('portrait')},{userData:{privatePortrait:true}})
 late.submitted();late.submitted()
 assert.deepEqual(released,[])
 frames.shift()()
 await Promise.resolve()
 assert.deepEqual(released.splice(0),['portrait'])
 late.pending=0
 late.submitted()
 swap({texture:t('depth')},{isDepthTexture:true})
 late.submitted()
 assert.deepEqual(released,[])
 frames.shift()()
 await Promise.resolve()
 assert.deepEqual(released,['colour','samples','layer'])
 late.submitted()
 frames.shift()()
 await Promise.resolve()
 assert.deepEqual(released,['colour','samples','layer','depth'])
 late.submitted()
 assert.equal(frames.length,0)
})
