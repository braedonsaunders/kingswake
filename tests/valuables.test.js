import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {valuables} from '../shared/goods.js'
import {valuableModel} from '../src/valuables.js'

test('each sealed pouch, old coin and bar has a distinct inventory card and a hand-sized model',()=>{
 const seen=new Set()
 for(const k of Object.keys(valuables)){
  const m=valuableModel(k)
  assert.notEqual(m,valuableModel(k))
  assert.equal(m.geometry,valuableModel(k).geometry)
  m.geometry.computeBoundingSphere()
  const {radius}=m.geometry.boundingSphere
  assert.ok(radius>.04&&radius<.13,k)
  for(const a of Object.values(m.geometry.attributes))assert.ok(a.array.every(Number.isFinite),k)
  const image=readFileSync(new URL('../public/art/gear/'+k+'.webp',import.meta.url))
  assert.equal(image.toString('ascii',8,12),'WEBP')
  assert.ok(image.length>800,k)
  seen.add(image.toString('base64'))
 }
 assert.equal(seen.size,7)
})
