// The gardens on either side of the great stair in all eighteen towns.
import test from 'node:test'
import assert from 'node:assert/strict'
import {loadAtlas} from '../server/atlas.js'
import {district} from '../shared/streets.js'

const atlas=await loadAtlas(),towns=atlas.ports.map(port=>district(atlas,port))

test('every great stair has a garden on both sides, and the stair itself stays clear',()=>{
 for(const d of towns){
  const gardens=d.lots.filter(l=>l.type==='terrace'),name=d.port?.id||d.id
  assert.ok(gardens.some(l=>l.f<0)&&gardens.some(l=>l.f>0),name)
  for(let z=d.back+4;z>d.high-3;z-=.4)for(const x of [-1,0,1]){const p=d.world(x,z);assert.ok(!d.blocked(p.x,p.z),`${name}: ${x},${z.toFixed(1)}`)}
 }
})

test('whoever sits on a garden wall can be walked up to',()=>{
 for(const d of towns)for(const l of d.lots.filter(l=>l.type==='terrace'))for(const q of l.perches){
  const p=d.world(q.x-l.f*.95,q.z);assert.ok(!d.blocked(p.x,p.z),`${d.port?.id}: ${q.x.toFixed(1)},${q.z.toFixed(1)}`)
  const rise=q.y-d.level(q.x-l.f*.95,q.z);assert.ok(rise>.2&&rise<.95,`${d.port?.id}: a seat ${rise.toFixed(2)} m up`)
 }
})
