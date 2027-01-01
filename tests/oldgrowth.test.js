import test from 'node:test'
import assert from 'node:assert/strict'
import {loadAtlas} from '../server/atlas.js'
import {nearbyGrove} from '../shared/grove.js'
import {cover,coverAt} from '../shared/realWoods.js'

const atlas=loadAtlas(),c=atlas.country
const trees=(x,z,r)=>nearbyGrove(atlas,x,z,r).filter(n=>n.type==='tree')

test('the slopes behind High-Anchor have the same wood underfoot and on the horizon',()=>{
 for(const [x,z] of [[33100,-9600],[34600,-9700]]){
  const stand=trees(x,z,50)
  assert.ok(stand.length>75&&stand.length<170)
  assert.ok(new Set(stand.map(t=>t.form)).size>=4)
  assert.ok(stand.some(t=>t.height>=20)&&stand.some(t=>t.height<12))
  const wood=stand.filter(t=>coverAt(c.woodsAt(t.x,t.z),t.x,t.z)===cover.woods)
  assert.ok(wood.length>stand.length*.85)
  assert.equal(c.cover(x,z),'forest')
  assert.ok(c.forest(x,z).shut>.45)
 }
})

test('the old highway cut supports trees right across its centre',()=>{
 const x=24320,z=-14132
 // Keep the small opening beside the pond. Measure the length of the
 // corridor so a few clumps at either end cannot hide a bare middle.
 const strip=trees(x,z,500).filter(t=>Math.abs(t.z-z-(t.x-x)*.235)<9)
 for(let u=-480;u<240;u+=40){
  const count=strip.filter(t=>t.x>=x+u&&t.x<x+u+40).length
  const bank=c.nearWater(x+u,z+u*.235)<40
  assert.ok(count>=(bank?1:5),'gap in the cut at '+(x+u))
 }
})
