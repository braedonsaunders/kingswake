import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {mipEnd,sliceKtx2Prefix} from '../src/ktxStream.js'
import {fabric} from '../src/cloth.js'
import {LinearFilter,LinearMipmapLinearFilter} from 'three'

test('the warm portrait graph uses filtered sampling for both colour and normals',()=>{
 const {maps}=fabric({}).userData.portrait.page
 assert.equal(maps.length,2)
 for(const map of maps){
  assert.equal(map.minFilter,LinearMipmapLinearFilter)
  assert.equal(map.magFilter,LinearFilter)
  assert.equal(map.anisotropy,8)
 }
})
test('the street can stream 512-wide portraits without the finest levels',()=>{
 const folder=new URL('../public/folk/heads/',import.meta.url)
 const heads=readdirSync(folder).filter(name=>/^[mw].*\.c\.ktx2$/.test(name))
 assert.ok(heads.length)
 for(const head of heads)for(const suffix of ['c','n']){
  const b=readFileSync(new URL(head.replace('.c.','.'+suffix+'.'),folder))
  const raw=b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),v=new DataView(raw)
  const width=v.getUint32(20,true),end=mipEnd(raw,512)
  assert.ok(end>mipEnd(raw,256)&&end<raw.byteLength)
  const drop=Math.log2(width/512),street=sliceKtx2Prefix(raw.slice(0,end),drop)
  assert.equal(new DataView(street).getUint32(20,true),512)
  assert.deepEqual(street,sliceKtx2Prefix(raw,drop))
  assert.equal(sliceKtx2Prefix(raw.slice(0,end-1),drop),null)
  assert.equal(mipEnd(raw,width),0)
 }
})

test('only the speaker gets fine maps, and late uploads cannot revive a closed conversation',async t=>{
 const {bringCloth,speakerPortrait}=await import('../src/cloth.js')
 const {KTX2Loader}=await import('three/examples/jsm/loaders/KTX2Loader.js')
 const {RGBAFormat,UnsignedByteType}=await import('three')
 const waiting=[],writes=[],destroyed=[]
 t.mock.method(KTX2Loader.prototype,'detectSupport',function(){return this})
 t.mock.method(KTX2Loader.prototype,'parse',(_bytes,done)=>waiting.push(()=>done({
  type:UnsignedByteType,format:RGBAFormat,mipmaps:[{width:4,height:4,data:new Uint8Array(64)}]
 })))
 t.mock.method(globalThis,'fetch',async()=>new Response(new Uint8Array(8)))
 bringCloth({
  backend:{device:{queue:{writeTexture:({texture})=>writes.push(texture)}},get:texture=>({texture})},
  _textures:{updateTexture:texture=>texture.addEventListener('dispose',()=>destroyed.push(texture))}
 })
 t.after(()=>bringCloth(null))
 const street={id:'m24',layer:6},material={userData:{portrait:street}}
 const a={material,userData:{}},b={material,userData:{}}
 const settle=()=>new Promise(r=>setImmediate(r))
 const leave=speakerPortrait(a)
 await settle()
 assert.equal(waiting.length,2)
 waiting.shift()()
 await settle()
 assert.equal(writes.length,1)
 assert.equal(a.userData.speaker.page,undefined)
 leave()
 const close=speakerPortrait(b)
 await settle()
 waiting.forEach(run=>run())
 await settle()
 assert.equal(a.userData.speaker,undefined)
 assert.deepEqual(street,{id:'m24',layer:6})
 assert.deepEqual(b.userData.speaker.page.maps,writes.slice(1))
 assert.equal(writes.length,3)
 assert.equal(destroyed.length,1)
 close()
 close()
 assert.equal(b.userData.speaker,undefined)
 assert.equal(destroyed.length,3)
})
