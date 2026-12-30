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
 const swap=(data,shared=false)=>{
  const key={}
  records.set(key,data)
  utils.destroyTexture(key,shared)
  assert.ok(!records.has(key))
 }
 swap({texture:t('default')},true)
 swap({texture:t('external'),externalTexture:true})
 swap({texture:{...t('placeholder'),width:1,height:1,depthOrArrayLayers:28}})
 const sample=t('samples')
 swap({texture:t('sheet'),msaaTexture:sample,msaaTextures:[sample,t('layer')]})
 late.submitted();late.submitted()
 assert.equal(frames.length,0)
 late.pending=0
 late.submitted()
 swap({texture:t('second')})
 late.submitted()
 assert.deepEqual(released,[])
 frames.shift()()
 await Promise.resolve()
 assert.deepEqual(released,['sheet','samples','layer'])
 late.submitted()
 frames.shift()()
 await Promise.resolve()
 assert.equal(released.at(-1),'second')
 late.submitted()
 assert.equal(frames.length,0)
})
