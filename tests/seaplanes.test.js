import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {dealers,offer,paints} from '../shared/dealers.js'
import {repairCost,rebuildCost,recordLostPlane,tied} from '../shared/floatplane.js'
import {lessonReward,lessonSteps} from '../shared/planeLesson.js'
import {siteById,markAt,toWorld} from '../shared/sites.js'
import {hangarRoutine} from '../shared/wayPlans.js'
import {voices} from '../shared/yardTalk.js'
import {choices} from '../shared/talk.js'
import {driver} from './driver.mjs'

const hangars=dealers.filter(d=>d.kind==='hangar')

test('four seaplane bases span the lake with distinct stock, clear water, and daily keeper routines',()=>{
 assert.equal(hangars.length,4)
 const world=new World()
 const allNames=new Set()
 for(const d of hangars){
  const site=siteById.get(d.id)
  assert(site&&!site.gone,d.id+' site exists')
  assert(voices.get(d.id),d.id+' has keeper voice')
  assert(d.bays.length>=2&&d.bays.length<=3,d.id+' has 2-3 bays')
  // Every bay and straight takeoff run sits in open water.
  for(const bay of d.bays){
   assert(world.atlas.height(bay.x,bay.z)<-.6,bay.id+' moored over water')
   for(const o of bay.of){
    assert(!allNames.has(o.name),'unique plane name '+o.name)
    allNames.add(o.name)
    assert(o.cost>=200&&o.cost<=300,o.name+' reasonable cost')
    assert(o.say.length>15,o.name+' has a story')
    assert(paints[o.look?.paint]!==undefined,o.name+' uses known paint')
   }
  }
  for(const out of d.out)assert(world.atlas.height(out.x,out.z)<-.6,d.id+' out berth over water')
  // Straight 240 m takeoff lane ahead of the jetty is clear water.
  for(let z=-35;z>=-240;z-=25){
   const pt=toWorld(site,4.3,z)
   assert(world.atlas.height(pt.x,pt.z)<-.5,d.id+' runway clear at z='+z)
  }
  // Keeper moves through distinct routine spots across the day.
  const spots=new Set([0,450,1100,1500].map(t=>{const p=hangarRoutine(d.id,t);return p.x+','+p.z+','+(p.pose||'')}))
  assert(spots.size>=3,d.id+' keeper has distinct daily routine spots')
 }
})

test('seaplane bases repair, fetch even with stock moored, and rebuild lost planes for less than new',()=>{
 const world=new World(),p=world.add('pilot','Pilot'),{w}=world,land=w.province
 p.first={s:3};p.gold=1000
 const d=hangars[0],site=siteById.get(d.id)
 p.travel={...markAt(site,site.marks[0],w.time),yaw:0,steps:0}
 const buyBay=d.bays[0],o=offer(land,buyBay)
 world.action(p,{type:'dealer',op:'buy',at:d.id,id:buyBay.id,name:o.name})
 const plane=land.vehicles[w.serial]
 assert.equal(plane.name,o.name)
 assert.equal(plane.cost,o.cost)
 assert.deepEqual(plane.look,o.look)

 // Damage and burn fuel, then repair at the base.
 plane.hp=42;plane.fuel=60
 const expectedRepair=repairCost(plane)
 assert(expectedRepair>4)
 const goldBeforeRepair=p.gold
 world.action(p,{type:'dealer',op:'repair',at:d.id,id:plane.id})
 assert.equal(plane.hp,100)
 assert.equal(plane.fuel,240)
 assert.equal(p.gold,goldBeforeRepair-expectedRepair)

 // Move plane far away and fetch it to another base whose stock bays are all full.
 const other=hangars[1],otherSite=siteById.get(other.id)
 p.travel={...markAt(otherSite,otherSite.marks[0],w.time),yaw:0,steps:0}
 plane.x=0;plane.z=0
 const goldBeforeFetch=p.gold
 world.action(p,{type:'dealer',op:'fetch',at:other.id,id:plane.id})
 assert.equal(p.gold,goldBeforeFetch-3)
 assert(Math.hypot(plane.x-other.x,plane.z-other.z)<50,'fetched to '+other.id)
 // Must not overlap any moored stock plane at the destination base.
 for(const b of other.bays)assert(Math.hypot(plane.x-b.x,plane.z-b.z)>=8,'clear of stock bay '+b.id)

 // Lose the plane and verify rebuild option appears, costs less than new, and keeps name & paint.
 const lost=recordLostPlane(land,plane,w.time)
 delete land.vehicles[plane.id]
 assert(lost&&land.lostPlanes.length===1)
 const menu=choices(otherSite,otherSite.marks[0],'first',p,w)
 assert(menu.some(c=>c.act==='rebuild'),'rebuild choice offered after losing plane')
 const cost=rebuildCost(lost)
 assert(cost>0&&cost<o.cost,'rebuild costs less than new')
 const goldBeforeRebuild=p.gold
 world.action(p,{type:'dealer',op:'rebuild',at:other.id,id:lost.id})
 assert.equal(p.gold,goldBeforeRebuild-cost)
 assert.equal(land.lostPlanes.length,0)
 const rebuilt=land.vehicles[w.serial]
 assert.equal(rebuilt.name,o.name)
 assert.deepEqual(rebuilt.look,o.look)
 assert.equal(rebuilt.hp,100)
 assert.equal(rebuilt.cost,o.cost)

 // Round-trip through save/load preserves lostPlanes and rebuilt plane.
 recordLostPlane(land,rebuilt,w.time)
 const saved=world.save(),restored=new World(structuredClone(saved)).w.province
 assert.equal(restored.vehicles[rebuilt.id].name,o.name)
 assert.deepEqual(restored.vehicles[rebuilt.id].look,o.look)
 assert.equal(restored.lostPlanes.length,1)
 assert.equal(restored.lostPlanes[0].name,o.name)
})

test('every base keeper offers a five-step flight lesson with one-time reward and clean skip',()=>{
 const world=new World(),p=world.add('student','Student'),{w}=world,land=w.province
 p.first={s:3};p.gold=25
 for(const d of hangars){
  const site=siteById.get(d.id)
  const menu=choices(site,site.marks[0],'first',p,w)
  assert(menu.some(c=>c.act==='lesson'),d.id+' keeper offers lesson')
 }
 const d=hangars[0],site=siteById.get(d.id)
 const startPos=markAt(site,site.marks[0],w.time)
 p.travel={...startPos,yaw:0,steps:0}

 // Start lesson and skip cleanly mid-air: zero reward, trainer deleted, player returned dry.
 world.action(p,{type:'dealer',op:'lesson',at:d.id})
 assert(p.planeLesson&&p.planeLesson.step===0)
 const trainer1=land.vehicles[p.planeLesson.ride]
 assert(trainer1?.lesson===p.id)
 const me=driver(world,p)
 me.go({go:1,climb:1},40)
 assert(p.planeLesson.step>=1,'throttle stage passed')
 world.action(p,{type:'transport',op:'lesson-skip'})
 assert(!p.planeLesson&&!land.vehicles[trainer1.id]&&!p.travel.ride)
 assert.equal(p.gold,25)
 assert(!p.planeLessonDone)

 // Complete full five-step lesson: throttle -> lift off -> turn -> land -> tie up.
 world.action(p,{type:'dealer',op:'lesson',at:d.id})
 const trainer2=land.vehicles[p.planeLesson.ride]
 const me2=driver(world,p)
 me2.go({go:1,climb:1},80)
 assert(p.planeLesson.step>=2,'lift off stage passed')
 for(let i=0;i<70&&p.planeLesson.step<3;i++)me2.go({go:1,turn:1})
 assert.equal(p.planeLesson.step,3,'turn stage passed')
 for(let i=0;i<180&&(!tied(trainer2)||p.planeLesson.step<4);i++)me2.go({go:-1,climb:-.5,brake:true})
 assert.equal(p.planeLesson.step,4,'land on water stage passed')
 world.action(p,{type:'transport',op:'stop'})
 assert(!p.planeLesson,'lesson cleared on tie up')
 assert(!land.vehicles[trainer2.id],'trainer cleaned up')
 assert(!p.travel.ride,'player dismounted cleanly')
 assert.equal(p.planeLessonDone,true)
 assert.equal(p.gold,25+lessonReward,'one-time reward paid')

 // Repeating lesson pays no second reward; disconnect cleans up trainer.
 world.action(p,{type:'dealer',op:'lesson',at:d.id})
 const trainer3=land.vehicles[p.planeLesson.ride]
 p.planeLesson.step=4
 world.action(p,{type:'transport',op:'stop'})
 assert.equal(p.gold,25+lessonReward,'no duplicate reward')
 assert(!land.vehicles[trainer3.id])

 world.action(p,{type:'dealer',op:'lesson',at:d.id})
 const trainer4=land.vehicles[p.planeLesson.ride]
 world.remove(p)
 assert(!p.planeLesson&&!land.vehicles[trainer4.id],'disconnect cleans up trainer')
 assert.equal(lessonSteps.length,5)
})
