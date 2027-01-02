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

import {otherCivic,otherSquares,otherOpen} from '../shared/otherWards.js'
import {roadAt,track} from '../shared/roads.js'
import {wardSolid} from '../shared/anchorWards.js'
import {loadAtlas} from '../server/atlas.js'
import {reserveAt} from '../shared/reserves.js'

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
   assert.ok(wardSolid(x,y+1,z,.2,a),name)
  }
 }
})
