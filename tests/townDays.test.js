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

test('each town has an accessible well and a complete trip back with a filled pail',()=>{
 for(const d of towns){
  const q=crowd(d).find(q=>q.kind==='water'),t=120+q.route.length/1.15
  const at=d.world(q.x,q.z)
  assert.ok(!d.blocked(at.x,at.z),d.port.id)
  assert.equal(whereabouts(q,t-1).thing,null)
  assert.equal(whereabouts(q,t+7).clip,'draw')
  assert.equal(whereabouts(q,t+17).thing,'bucket')
  assert.equal(whereabouts(q,1740),null)
 }
})

import {inscriptions} from '../src/portsSquare.js'
import {squareOf} from '../shared/squares.js'
test('every engraved title has a full inscription to read up close',()=>{
 for(const {port:{id}} of towns){
  assert.match(inscriptions[id],/^[A-Z ’|]+$/)
  assert.ok(squareOf(id).lines[0].length)
 }
})

test('lookouts have a solid bench and a clear front in each town',()=>{
 for(const d of towns){
  assert.ok(d.watches.length,d.port.id)
  for(const {x,z,f} of d.watches){
   const p=d.world(x,z),q=d.world(x+f*.7,z)
   assert.ok(d.blocked(p.x,p.z))
   assert.ok(!d.blocked(q.x,q.z))
  }
 }
})

import {atPost} from '../shared/attend.js'
import {vendorsOf} from '../shared/citizens.js'
import {rounds} from '../shared/rounds.js'
test('after curfew only a few late walkers, the watch and inn guests are still out',()=>{
 for(const d of towns){
  const c=crowd(d),r=rounds(d),v=vendorsOf(d)
  for(const t of [1580,1810,2100,3980]){
   assert.ok(c.filter(q=>whereabouts(q,t)).length<=3,d.port.id)
   assert.ok(!c.some(q=>q.kind==='angler'&&whereabouts(q,t)))
   assert.ok(r.who.some(q=>q.kind==='guard'&&r.at(q.k,t)))
   assert.ok(v.filter(q=>atPost(q,t)).every(q=>q.guest||q.host))
   assert.ok(v.some(q=>q.host&&atPost(q,t)))
  }
  assert.ok(v.filter(q=>q.angler).every(q=>atPost(q,720)))
 }
})

import {wallSections} from '../src/portsInnLooks.js'
test('inn glazing passes all the way through the masonry, leaving the sill, centre and lintel solid',()=>{
 for(const d of towns){
  const l=d.lots.find(p=>p.room)
  const body=[]
  wallSections(l.d-.66,-.12,l.room.ceiling,true,(x,y,w,h)=>body.push({x,y,w,h}))
  const blocked=(u,v)=>body.some(({x,y,w,h})=>Math.abs(x-u)<w/2&&v>y&&v<y+h)
  for(const x of [-1.33,1.33]){
   assert.ok(!blocked(x,1.7)&&blocked(x,.9)&&blocked(x,2.6))
  }
  assert.ok(blocked(0,1.7))
 }
})
