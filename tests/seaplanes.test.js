import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {dealers,offer,paints} from '../shared/dealers.js'
import {repairCost,rebuildCost,recordLostPlane,tied,boiler} from '../shared/floatplane.js'
import {lessonReward,lessonSteps} from '../shared/planeLesson.js'
import {planeParts,planeRecipes,planeStages,planeGoldCost,builtPlaneCost} from '../shared/planeCraft.js'
import {tech,recipes,learned,prerequisites} from '../shared/workshop.js'
import {usesOf,sourcesOf} from '../shared/craftGuide.js'
import {works} from '../shared/works.js'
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
 assert.equal(plane.fuel,boiler)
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

test('build-your-own floatplane chain: research through Smithing, bench parts, craftGuide, stage-by-stage boathouse and launch',()=>{
 assert.deepEqual(tech.flight.parents,['forge'])
 const cheapestBought=Math.min(...dealers.filter(d=>d.kind==='hangar').flatMap(d=>d.bays.flatMap(b=>b.of.map(o=>o.cost))))
 const directGold=planeGoldCost()
 assert(directGold+(works.airSlip.cost.gold||0)<cheapestBought,'building costs less gold than buying ('+(directGold+(works.airSlip.cost.gold||0))+' < '+cheapestBought+')')
 assert(directGold<cheapestBought*.5,'per-plane gold is well below buying')
 // craftGuide finds every step from raw/refined materials to parts to boathouse stages to plane.
 for(const k of Object.keys(planeParts)){
  const src=sourcesOf(k),use=usesOf(k)
  assert(src.length>=1,'sourcesOf('+k+')')
  assert(src.some(r=>r.need==='flight'),k+' requires Aviation')
  assert(use.length>=1,'usesOf('+k+')')
  assert(use.some(r=>r.at===works.airSlip.name),k+' used at Plane boathouse')
 }
 assert(sourcesOf('plane').some(r=>r.at===works.airSlip.name),'sourcesOf(plane) finds boathouse')
 assert(usesOf('maple').some(r=>r.id==='airframe'),'maple leads to airframe')
 assert(usesOf('gum').some(r=>r.id==='floats'),'gum leads to floats')
 assert(usesOf('cloth').some(r=>r.id==='wings'),'cloth leads to wings')
 assert(usesOf('oil').some(r=>r.id==='engine'),'oil leads to engine')

 // End-to-end server build: workshop research -> 4 components -> shore boathouse -> 4 stages -> save/reload -> launch.
 const world=new World(null,()=>{}),p=world.add('b1','Ada'),land=world.w.province
 // Find a clean shore town spot near a known dry shore next to deep water.
 const h={id:101,name:'Birch Landing',x:-14120,z:1100,owner:p.id,grade:1}
 // Pick a real dry shore coordinate with open deep water nearby.
 let sx=0,sz=0,found=false
 for(let x=-14500;x<-13500&&!found;x+=20)for(let z=600;z<1600&&!found;z+=20){
  const y=world.atlas.height(x,z)
  if(y>.35&&y<1.2&&world.atlas.height(x,z+24)<-1.2&&world.atlas.height(x+6,z+24)<-.8&&world.atlas.height(x-6,z+24)<-.8){sx=x;sz=z;found=true}
 }
 assert(found,'found clean shore site for boathouse')
 h.x=sx;h.z=sz
 ;(land.holds??=[]).push(h)
 ;(land.hearths??={})[h.id]={stock:{wood:0,stone:0,ore:0,food:20,gold:0},folk:[],lines:{},board:{},next:9e9,wear:{}}
 const hall={id:102,kind:'cottage',x:sx-10,z:sz-6,y:world.atlas.height(sx-10,sz-6),r:0,owner:p.id,done:true,paid:{wood:6,stone:4},total:10,count:10,
  furniture:[{id:201,kind:'table',x:sx-10.5,z:sz-6,r:0,rev:0},{id:202,kind:'bench',x:sx-9.2,z:sz-6,r:0,rev:0}]}
 const slip={id:103,kind:'airSlip',x:sx,z:sz,y:world.atlas.height(sx,sz),r:0,owner:p.id,done:true,paid:{...works.airSlip.cost},total:61,count:61}
 land.builds.push(hall,slip)

 // Give materials and verify Aviation cannot be studied before Smithing (forge).
 Object.assign(p.goods,{wood:60,maple:10,peg:40,bar:30,gum:10,cloth:20,ore:15,oil:10})
 p.gold=100
 p.travel={x:hall.x,z:hall.z,y:hall.y,yaw:0,pitch:0,steps:0}
 assert.deepEqual(prerequisites(world.w.workshop,'flight'),['forge'])
 world.action(p,{type:'workshop',op:'study',base:hall.id,kind:'flight'})
 assert(!learned(world.w.workshop,'flight'),'blocked until Smithing learned')
 world.w.workshop.known.fire=world.w.workshop.known.join=world.w.workshop.known.forge=true
 world.action(p,{type:'workshop',op:'study',base:hall.id,kind:'flight'})
 assert(learned(world.w.workshop,'flight'),'Aviation studied through Smithing')

 // Craft all four components on Crafting table and Weapons bench.
 for(const [id,fid] of [['airframe',201],['floats',201],['wings',201],['engine',202]]){
  world.action(p,{type:'workshop',op:'craft',base:hall.id,id:fid,kind:id})
  assert.equal(p.goods[id],1,'crafted '+id)
 }
 assert.equal(p.gold,100-planeRecipes.engine[3].gold)

 // Assemble stages 1 and 2 at the Plane boathouse, verify joinRev advances and salvage is blocked mid-build.
 p.travel={x:slip.x,z:slip.z+3,y:slip.y,yaw:0,pitch:0,steps:0}
 world.action(p,{type:'hold',hold:h.id,b:slip.id,op:'plane-build'})
 assert.equal(slip.planeStage,1);assert.equal(slip.joinRev,1);assert.equal(p.goods.airframe,0)
 world.action(p,{type:'hold',hold:h.id,b:slip.id,op:'plane-build'})
 assert.equal(slip.planeStage,2);assert.equal(slip.joinRev,2);assert.equal(p.goods.floats,0)
 world.action(p,{type:'expedition',op:'salvage',id:slip.id})
 assert(land.builds.some(b=>b.id===slip.id),'cannot dismantle boathouse with unfinished plane')

 // Save and reload mid-build: planeStage and remaining parts survive cleanly.
 const saved=JSON.parse(JSON.stringify(world.save()))
 const world2=new World(saved,()=>{})
 const p2=world2.add('b1','Ada'),slip2=world2.w.province.builds.find(b=>b.id===slip.id)
 assert.equal(slip2.planeStage,2)
 p2.travel={x:slip2.x,z:slip2.z+3,y:slip2.y,yaw:0,pitch:0,steps:0}
 world2.action(p2,{type:'hold',hold:h.id,b:slip2.id,op:'plane-build'})
 assert.equal(slip2.planeStage,3);assert.equal(p2.goods.wings,0)
 world2.action(p2,{type:'hold',hold:h.id,b:slip2.id,op:'plane-build'})
 assert.equal(slip2.planeStage,4);assert.equal(p2.goods.engine,0)
 assert.equal(p2.gold,100-directGold,'exact direct gold spent')

 // Launch into open water!
 world2.action(p2,{type:'hold',hold:h.id,b:slip2.id,op:'plane-launch',paint:'teal',name:'Birch Goose'})
 assert.equal(slip2.planeStage,0,'slipway cleared after launch')
 const craft=Object.values(world2.w.province.vehicles).find(v=>v.kind==='plane'&&v.name==='Birch Goose')
 assert(craft,'launched plane exists')
 assert.equal(craft.owner,p2.id)
 assert.equal(craft.look?.paint,'teal')
 assert.equal(craft.cost,builtPlaneCost)
 assert(world2.atlas.height(craft.x,craft.z)<-.5,'launched onto open water')
})
