import test from 'node:test'
import assert from 'node:assert/strict'
import {setImmediate as turn} from 'node:timers/promises'
import {KTX2Loader} from 'three/examples/jsm/loaders/KTX2Loader.js'
import {loadSurfaces,needSurface,sliceUploads} from '../src/surfaces.js'
import {loadPlants,plate} from '../src/foliage.js'
import {setCurtain,finishStreamFrame} from '../src/streamQueue.js'

test('the pier can finish without brick or leather, but a nearby kiln brings both brick maps forward',async t=>{
 const requests=[]
 t.mock.timers.enable({apis:['setTimeout']})
 t.mock.method(KTX2Loader.prototype,'detectSupport',()=>{})
 t.mock.method(KTX2Loader.prototype,'parse',(buf,done)=>done({}))
 t.mock.method(globalThis,'fetch',async url=>{
  requests.push(url)
  return {ok:true,status:200,arrayBuffer:async()=>new ArrayBuffer(1)}
 })
 globalThis.document={}
 setCurtain(true)
 t.after(()=>{delete globalThis.document;setCurtain(false)})
 let settled=false
 loadSurfaces({}).then(()=>{settled=true})
 await turn()
 assert.ok(requests.includes('/materials/planks.c.ktx2'))
 assert.ok(settled)
 const later=()=>requests.filter(url=>/brick|leather/.test(url))
 assert.deepEqual(later(),[])
 needSurface('brick')
 needSurface('brick')
 await turn()
 assert.deepEqual(later().sort(),['/materials/brick.c.ktx2','/materials/brick.n.ktx2'])
 setCurtain(false)
 for(let i=0;i<3;i++){finishStreamFrame(1);await turn()}
 assert.equal(later().length,4)
})

test('full woodland sheets upload on separate frames before the first draw needs them',async t=>{
 const frames=[],copies=[],raf=globalThis.requestAnimationFrame
 t.mock.timers.enable({apis:['setTimeout']})
 t.mock.method(KTX2Loader.prototype,'detectSupport',()=>{})
 t.mock.method(KTX2Loader.prototype,'parse',(buf,done)=>done({mipmaps:[{width:4096}]}))
 t.mock.method(globalThis,'fetch',async()=>({ok:true,status:200,arrayBuffer:async()=>new ArrayBuffer(1)}))
 globalThis.document={}
 globalThis.requestAnimationFrame=f=>frames.push(f)
 sliceUploads()
 t.after(()=>{
  sliceUploads(false)
  delete globalThis.document
  if(raf)globalThis.requestAnimationFrame=raf;else delete globalThis.requestAnimationFrame
 })
 await loadPlants({initTexture:sheet=>copies.push(sheet)})
 assert.equal(copies.length,0)
 const names=['sprays','herbs','garden','portraits','crowns.c','crowns.n','flame','foam']
 for(let i=0;i<names.length;i++){
  assert.equal(frames.length,1)
  frames.shift()()
  assert.equal(copies.length,i+1)
  assert.equal(copies[i].mipmaps[0].width,4096)
 }
 assert.equal(frames.length,0)
 for(const name of names)assert.ok(copies.includes(plate(name)))
})

test('a single array layer uses the current texture source and shares the original storage',async()=>{
 const {Texture,TextureSource}=await import('three')
 const {layerView}=await import('../src/surfaces.js')
 const t=new Texture(),array={mipmaps:[{width:16,height:16}],format:t.format,type:t.type}
 layerView(t,array,{width:16,height:16,mipLevelCount:1,createView:v=>v},2)
 assert.equal(t.source.constructor,TextureSource)
 assert.equal(t.mipmaps,array.mipmaps)
 assert.deepEqual(t.sourceTexture.createView(),{dimension:'2d',baseArrayLayer:2,arrayLayerCount:1})
})
