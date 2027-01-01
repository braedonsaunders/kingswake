import test from 'node:test'
import assert from 'node:assert/strict'
import {pigments} from '../src/portsMason.js'
import {canvasUnit,scale} from '../src/surfaces.js'

test('drying linen keeps the packed canvas normal and fine weave while the pegs hold it in the wind',()=>{
 const was=globalThis.document
 const ctx=new Proxy({},{get:(_,n)=>n==='getImageData'?()=>({data:new Uint8Array(4)}):()=>ctx})
 globalThis.document={createElement:()=>({getContext:()=>ctx})}
 try{
  const {canvas,washing,flag}=pigments().palette
  assert.equal(washing.map,canvas.map)
  assert.equal(washing.normalMap,canvas.normalMap)
  assert.notEqual(washing.kw,canvas.kw)
  for(const m of [canvas,washing,flag]){
   assert.ok(m.defines.KW_PACKED)
   assert.deepEqual(m.map.repeat.toArray(),scale('hessian').map(n=>canvasUnit/n))
   assert.deepEqual(m.normalMap.repeat.toArray(),m.map.repeat.toArray())
   assert.ok(2.5/(82*m.map.repeat.x)<.001)
  }
 }finally{
  if(was)globalThis.document=was
  else delete globalThis.document
 }
})
