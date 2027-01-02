import test from 'node:test'
import assert from 'node:assert/strict'
import {otherSeats,otherWardAt,dressOtherLot} from '../shared/otherWards.js'
import {shores} from '../shared/harbors.js'
import {wagonRoute} from '../shared/roads.js'

test('the ports keep their builders on both sides of the old gate',()=>{
 for(const s of otherSeats){
  assert.ok(shores[s.city].people.includes(s.people))
  const w=otherWardAt(s.x,s.z)
  assert.equal(w?.name,s.name)
  const l={id:'L0.8',x:s.x,z:s.z,yaw:0,w:8,d:10,seed:13,kind:'house'}
  dressOtherLot(l)
  assert.equal(l.kind,s.trade)
  assert.equal(l.tier,3)
  assert.deepEqual(dressOtherLot({...l}),l)
 }
 assert.equal(otherWardAt(33129,-8497),null)
 assert.equal(new Set(otherSeats.map(s=>s.city)).size,13)
})
test('the pilgrim road connects the first surveyed landing to the upper city',()=>{
 const route=wagonRoute({x:-6501,z:-13401},{x:-1200,z:-13600},true)
 assert.ok(route.distance>6200)
 for(const p of route.points)assert.equal(otherWardAt(p.x,p.z)?.city,'saint',JSON.stringify(p))
})
