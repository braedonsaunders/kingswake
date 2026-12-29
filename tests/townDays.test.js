import test from 'node:test'
import assert from 'node:assert/strict'
import {stallsOpen} from '../shared/attend.js'

test('the stalls trade from six until half past nine, including across the lake day boundary',()=>{
 for(const day of [0,2400,240000]){
  for(const t of [0,1529,2380,2399])assert.ok(stallsOpen(day+t))
  for(const t of [1530,1680,2230,2379])assert.equal(stallsOpen(day+t),false)
 }
})
import {streetPlan,whereabouts} from '../shared/streetLife.js'
import {loadAtlas} from '../server/atlas.js'
import {district} from '../shared/streets.js'
const atlas=loadAtlas(),towns=atlas.ports.map(p=>district(atlas,p))
function crowd(d){
 const job=streetPlan(d)
 let result
 do result=job.next();while(!result.done)
 return result.value.list
}

test('two neighbouring seats hang over open water in fair daylight in every town',()=>{
 for(const d of towns){
  const pair=crowd(d).filter(q=>q.kind==='edge')
  assert.equal(pair.length,2,d.port.id)
  for(const q of pair){
   assert.ok(d.level(q.x,q.z)-d.level(q.x-Math.sin(q.a)*.7,q.z)>.4)
   assert.equal(whereabouts(q,1750),null)
   assert.ok([250,580,910,2830].some(t=>whereabouts(q,t)?.clip==='dangle'))
  }
 }
})
