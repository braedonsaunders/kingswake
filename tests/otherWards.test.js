import test from 'node:test'
import assert from 'node:assert/strict'
import {otherHalls,otherSeats,otherCivic,otherSquares,otherOpen,otherWardAt,dressOtherLot} from '../shared/otherWards.js'
import {shores} from '../shared/harbors.js'
import {roadAt,track,wagonRoute} from '../shared/roads.js'

import {lotAt,lotById} from '../shared/lots.js'
import {lotPlan} from '../shared/lotPlan.js'
import {wardSolid} from '../shared/anchorWards.js'
import {loadAtlas} from '../server/atlas.js'
import {reserveAt} from '../shared/reserves.js'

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

test('every ward has a dry well and each curtain admits the surveyed road',()=>{
 const a=loadAtlas()
 assert.equal(otherSquares.length,otherSeats.length)
 assert.equal(new Set(otherCivic.filter(o=>o.kind==='arch').map(o=>o.city)).size,9)
 for(const {x,z,w,kind,yaw,city} of otherCivic){
  const y=a.height(x,z),name=city+' '+kind+' '+x+' '+z
  assert.ok(y>.35&&!reserveAt(x,z)&&otherOpen(x,z),name)
  if(kind==='arch'){
   const road=roadAt(x,z)
   assert.ok(road.wagon&&road.gap<.01,name)
   for(let u=-road.width/2;u<=road.width/2;u+=.2)
    assert.ok(!wardSolid(x+u*Math.cos(yaw),y+3,z-u*Math.sin(yaw),.15,a),name)
   assert.ok(wardSolid(x,y+1,z,w/2,a),name)
  }else{
   assert.ok(!track(x,z,w/2),name)
   const counter=kind==='stall'?.8:0
   assert.ok(wardSolid(x+counter*Math.sin(yaw),y+.55,z+counter*Math.cos(yaw),.2,a),name)
  }
 }
})

test('every ward bell hangs over an open hall, and the fair leaves the spring accessible',()=>{
 const atlas=loadAtlas()
 assert.equal(new Set(otherHalls).size,otherSeats.length)
 for(const s of otherSeats){
  const q=lotById(s.hall)
  assert.equal(q?.seat,s.name,s.name)
  assert.equal(q.kind,'hall')
  assert.ok(lotPlan(q).enter)
  assert.ok(Math.hypot(q.x-s.wx,q.z-s.wz)<100,s.name)
  if(s.trade==='market'){
   const stalls=otherCivic.filter(o=>o.kind==='stall'&&Math.hypot(o.x-s.wx,o.z-s.wz)<s.radius)
   assert.ok(stalls.length>=3,s.name)
  }
 }
 for(const {x,z,w,kind,yaw} of otherCivic){
  assert.ok(!lotAt(x,z,w/2),kind+' '+x+' '+z)
  if(kind!=='stall')continue
  const c=Math.cos(yaw),s=Math.sin(yaw),y=atlas.height(x,z)
  assert.ok(!wardSolid(x+s*2,y+1,z+c*2,.45,atlas))
  for(const u of [-1.92,0,1.92])for(const v of [-1.06,1.06])
   assert.ok(Math.abs(atlas.height(x+c*u+s*v,z-s*u+c*v)-y)<.2)
 }
})

test('the lot survey can omit garden clearance without releasing the old seats',()=>{
 const bank=otherCivic.find(p=>p.kind==='bank')
 assert.ok(otherOpen(bank.x,bank.z))
 assert.ok(!otherOpen(bank.x,bank.z,0,false))
 for(const s of otherSeats)assert.ok(otherOpen(s.wx,s.wz,0,false))
})
