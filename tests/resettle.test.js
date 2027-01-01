// A town that has moved since the lake was saved takes everybody in it along.
import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {district} from '../shared/streets.js'
import {townAt} from '../shared/lakeside.js'
import {slipOf} from '../shared/skiffs.js'
import {finishSale} from './helm.js'
const {hypot}=Math,far=(a,b)=>hypot(a.x-b.x,a.z-b.z),old={x:-21132.38,z:380.13},key='a'.repeat(64)
const copy=o=>JSON.parse(JSON.stringify(o))
// A lake the way it was written down before the towns moved.
function before(change){
 const w=new World(undefined,()=>{}),p=w.add(key,'Rowan');finishSale(w,p);p.shipless=false
 const port=w.atlas.ports[0]
 Object.assign(p.ship,{x:old.x-20,z:old.z+4,port:'west',active:false})
 p.travel={x:old.x+3,z:old.z-20,y:2.2,yaw:0,pitch:0,steps:0};p.district='west'
 change?.(w,p,port)
 const saved=copy(w.save());delete saved.towns;return saved
}
test('whoever slept in Still Water wakes up in it, with the ship at the pier',()=>{
 const w=new World(before(),()=>{}),p=w.add(key,'Rowan'),port=w.atlas.ports[0]
 assert.equal(townAt(w.atlas,p.travel.x,p.travel.z)?.port.id,'west')
 assert.ok(far(p.travel,{x:port.landX,z:port.landZ})<60);assert.ok(far(p.ship,{x:port.landX,z:port.landZ})<70);assert.equal(p.ship.active,false)
 // Once is enough.
 Object.assign(p.travel,{x:old.x,z:old.z});const again=new World(copy(w.save()),()=>{});assert.equal(again.people[key].travel.x,old.x)
})
test('whoever was aboard at the pier is on dry boards, and whoever was out on the lake stays there',()=>{
 let w=new World(before((w,p)=>{p.travel={x:p.ship.x,z:p.ship.z,y:2,aboard:true,yaw:0,pitch:0}}),()=>{}),p=w.add(key,'Rowan')
 assert.ok(!p.travel.aboard);assert.equal(p.district,'west')
 w=new World(before((w,p)=>{Object.assign(p.ship,{active:true,x:-12000,z:-900});p.travel=null;p.district=''}),()=>{});p=w.add(key,'Rowan')
 assert.equal(p.ship.x,-12000);assert.ok(p.ship.active)
})
test('somebody who lives elsewhere is left alone, skiffs go home and the camp is there to be found again',()=>{
 const at={x:-19638,z:-774},w=new World(before((w,p)=>{
  p.travel={...at,y:3,yaw:0,pitch:0,steps:0};p.district='';w.w.province.skiffs={west:{id:'west',x:old.x-30,z:old.z,yaw:0}}
  Object.assign(w.w.province.encounters['road-west'],{discovered:true,spawned:true});w.w.province.encounters['road-oak']={discovered:true}
  w.w.province.enemies.push({id:9999,group:'road-west',wild:true,kind:'brute',name:'Brute',hp:20,x:old.x,z:old.z,y:2})
 }),()=>{}),p=w.add(key,'Rowan'),v=w.w.province
 assert.equal(p.travel.x,at.x);assert.ok(!v.skiffs.west);assert.ok(slipOf(w.atlas,'west'))
 assert.ok(!v.enemies.some(e=>e.id===9999));assert.ok(!v.encounters['road-west'].spawned);assert.ok(v.encounters['road-oak'].discovered)
})
test('a second hull lies off the new town, clear of the first',()=>{
 const w=new World(before((w,p)=>{const s=copy(p.ship);Object.assign(s,{uid:10001999,id:10001999,hull:'heron',name:'Second',rented:true,waiting:true,x:old.x-60,z:old.z+40});p.ships=[s]}),()=>{}),p=w.add(key,'Rowan'),port=w.atlas.ports[0],s=p.ships.find(o=>o.name==='Second')
 assert.ok(far(s,{x:port.landX,z:port.landZ})<900,'she is '+far(s,port)+' m off');assert.ok(far(s,p.ship)>10);assert.ok(w.atlas.height(s.x,s.z)<-1)
})
test('a new lake has nothing to move, and remembers where its towns are',()=>{
 const w=new World(undefined,()=>{}),{towns}=w.save();assert.equal(Object.keys(towns).length,18);assert.ok(!('towns' in w.snap().w))
 const d=district(w.atlas,w.atlas.ports[0]);assert.deepEqual(towns.west,[d.port.landX,d.port.landZ])
})
