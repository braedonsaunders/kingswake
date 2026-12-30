import test from 'node:test'
import assert from 'node:assert/strict'
import {loadAtlas} from '../server/atlas.js'
import {World} from '../server/world.js'
import {siteById,siteFloor,toWorld} from '../shared/sites.js'
import {personAt,settlePeople,seatSite} from '../shared/settle/kit.js'
import {realmLand,nearbyGround,walkable} from '../shared/lakeside.js'
import {floats,landing} from '../shared/skiffs.js'
import {reserveAt} from '../shared/reserves.js'
import {siteAction} from '../server/places.js'
import {tickDoing} from '../server/doing.js'

const atlas=loadAtlas()
const chart=realmLand(atlas)

for(const id of ['wanigan-village','survey-barge']){
 const s=siteById.get(id)
 if(s)seatSite(s,atlas.height)
}

test('Open-lake floating settlements sit in deep water with zero terrain mounds and safe separation',()=>{
 const ids=['wanigan-village','survey-barge']
 for(const id of ids){
  const s=siteById.get(id)
  assert.ok(s,'site exists: '+id)
  assert.equal(s.settle.floating,true,id+' is floating')
  assert.equal(s.settle.on,'water',id+' is on water')
  assert.equal(s.drift,undefined,id+' is moored, not drifting')
  assert.equal(s.shape.length,0,id+' creates zero terrain mounds in deep water')
  assert.equal(atlas.water(s.x,s.z),true,id+' centre is open water')
  assert.ok(atlas.height(s.x,s.z)<-8,`${id} sits over deep water (${atlas.height(s.x,s.z).toFixed(1)} m)`)
  assert.ok(!reserveAt(s.x,s.z),id+' clear of reserves')
  assert.ok(Math.hypot(s.x-(-36000),s.z-12000)>3000,id+' > 3 km from river city')
  assert.ok(Math.hypot(s.x-(-2000),s.z-(-13500))>3000,id+' > 3 km from highway city')
  assert.ok(Math.abs(s.y-.45)<.01,id+' floating deck datum at 0.45 m')
  assert.ok(s.beacon&&s.beacon.length>=2,id+' has visible night beacons')
 }
})

test('Floating decks support dry walking, open interiors, and skiff boarding from open water',()=>{
 const land={builds:[],sites:{found:{},open:{},state:{}}}
 for(const [id,deckPt,skiffLocal,yawOff] of [
  ['wanigan-village',[0,11.0],[0,15.6],Math.PI/2],
  ['survey-barge',[7.5,2.0],[10.4,2.0],0]
 ]){
  const s=siteById.get(id)
  const wp=toWorld(s,deckPt[0],deckPt[1])
  const fy=siteFloor(wp.x,wp.z,.45,.62)
  assert.ok(Math.abs(fy-.45)<.02,`${id} deck floor at 0.45 m (got ${fy})`)
  // Swimmer in water (-0.59 m) can climb onto the 0.45 m floating deck (+1.1 m climb reach).
  const climbY=nearbyGround(chart,{x:wp.x,z:wp.z,y:-.59,swim:true},wp.x,wp.z,land)
  assert.ok(climbY>=.44,`${id} swimmer can climb up onto deck (${climbY})`)
  // Rowing skiff floats cleanly right alongside the boarding slip and can disembark onto dry deck!
  const skW=toWorld(s,skiffLocal[0],skiffLocal[1])
  const boat={x:skW.x,z:skW.z,yaw:-s.yaw+yawOff,y:0}
  assert.equal(floats(chart,land,boat),true,`${id} skiff floats cleanly alongside boarding edge`)
  const step=landing(chart,land,boat,-s.yaw+yawOff)
  assert.ok(step&&step.y>=.4,`${id} player can disembark skiff dry-shod onto deck (got ${step?.y})`)
  // Every open building interior is walkable above water.
  for(const b of s.settle.buildings.filter(o=>o.open)){
   const bw=toWorld(s,b.x,b.z)
   const q={x:bw.x,z:bw.z,y:.55,swim:false,depth:0}
   assert.equal(walkable(chart,q,bw.x,bw.z,land),true,`${id}.${b.id} interior walkable`)
   assert.ok(q.y>=.5&&!q.swim,`${id}.${b.id} interior dry above water (y=${q.y})`)
  }
 }
})

test('All five residents are text-only, stay dry on deck all day, and carry multi-visit dialogue without em dashes',()=>{
 const hours=[100,400,650,950,1250] // 07:12, 10:12, 12:42, 15:42, 18:42
 for(const id of ['wanigan-village','survey-barge']){
  const s=siteById.get(id)
  assert.ok(s.settle.people.length>=2,id+' has residents')
  for(const p of s.settle.people){
   assert.equal(p.voiceAfter,'2027-01-28',`${id}.${p.id} text-only via voiceAfter`)
   const mark=s.marks.find(m=>m.personId===p.id)
   assert.ok(mark?.talk?.nodes?.first,'has first greeting')
   assert.ok(mark?.talk?.nodes?.again,'has return greeting')
   assert.ok(mark?.talk?.nodes?.evening,'has evening greeting')
   assert.ok(mark?.talk?.nodes?.about0,'has about lore')
   for(const arr of Object.values(p.lines||{})){
    for(const line of Array.isArray(arr)?arr:[arr]){
     assert.ok(!line.includes('\u2014'),`no em dash in ${id}.${p.id}`)
    }
   }
   for(const t of hours){
    const at=personAt(s,p,t,{rain:0,storm:0})
    assert.equal(at.hidden,false,`${id}.${p.id} visible at t=${t}`)
    assert.ok((at.y??0)>=-.05,`${id}.${p.id} stands dry on deck at t=${t} (y=${at.y})`)
   }
  }
  const folk=settlePeople(s,()=>0,600,{rain:0,storm:0})
  assert.equal(folk.length,s.settle.people.length,id+' all folk active at noon')
 }
})

test('Solo and two-player cooperative doings work on both floating settlements',()=>{
 const world=new World(atlas)
 world.w.time=600
 const msgs=[]
 world.msg=(text,sound,only)=>msgs.push({text,sound,only})
 const makePlayer=(id,name,siteId,lx,lz)=>{
  const s=siteById.get(siteId),wp=toWorld(s,lx,lz)
  const p={id,name,hp:100,maxHp:100,gold:100,goods:{},tales:[],heard:[],wonders:{},ways:[],odd:[],sights:[],
   travel:{x:wp.x,z:wp.z,y:.45,yaw:0,swim:false,depth:0}}
  world.active.set(id,p)
  return p
 }

 // 1. Solo windlass heave with Callie MacLeod (no second player nearby -> starts immediately!).
 const p1=makePlayer(1,'Rowan','wanigan-village',4.8,10.4)
 siteAction(world,p1,{site:'wanigan-village',mark:'do.windlass'})
 assert.equal(p1.doing?.k,'work','solo windlass starts immediately with resident')
 assert.equal(world.w.province.sites.state['wanigan-village.windlass']?.paired,false)
 delete p1.doing
 world.w.time+=25

 // 2. Two-player windlass heave -> waits on p1, pairs cleanly when p2 joins, grants bonus!
 const p2=makePlayer(2,'Tamsin','wanigan-village',5.2,10.1)
 siteAction(world,p1,{site:'wanigan-village',mark:'do.windlass'})
 assert.ok(p1.pair,'first player waits when second player is nearby')
 siteAction(world,p2,{site:'wanigan-village',mark:'do.windlass'})
 assert.equal(p1.doing?.track?.pair,2,'paired windlass links p1 to p2')
 assert.equal(p2.doing?.track?.pair,1,'paired windlass links p2 to p1')
 assert.equal(world.w.province.sites.state['wanigan-village.windlass']?.paired,true)
 assert.equal(p1.goods.peasoup,1,'paired windlass grants pea soup bonus to p1')
 assert.equal(p2.goods.peasoup,1,'paired windlass grants pea soup bonus to p2')

 // 3. Single-hand wanigan doings (dinner triangle & forge bellows) record .at timestamps!
 delete p1.doing;delete p2.doing;world.w.time+=2
 const wt=toWorld(siteById.get('wanigan-village'),-1.4,2.4)
 p1.travel.x=wt.x;p1.travel.z=wt.z
 siteAction(world,p1,{site:'wanigan-village',mark:'do.ring-triangle'})
 assert.equal(world.w.province.sites.state['wanigan-village.ring-triangle.at'],world.w.time)
 const wf=toWorld(siteById.get('wanigan-village'),-12.6,2.6)
 world.w.time+=2;p1.travel.x=wf.x;p1.travel.z=wf.z
 siteAction(world,p1,{site:'wanigan-village',mark:'do.pump-forge'})
 assert.equal(world.w.province.sites.state['wanigan-village.pump-forge.at'],world.w.time)

 // 4. Two-player brass diving bell on Manitou Shoal Tender + buoy bell + lead-line!
 const p3=makePlayer(3,'Hector','survey-barge',1.2,8.6)
 const p4=makePlayer(4,'Nora','survey-barge',1.6,8.2)
 siteAction(world,p3,{site:'survey-barge',mark:'do.diving-bell'})
 assert.ok(p3.pair,'p3 holds derrick brake waiting for air-pump hand')
 siteAction(world,p4,{site:'survey-barge',mark:'do.diving-bell'})
 assert.equal(world.w.province.sites.state['survey-barge.dive']?.paired,true)
 assert.equal(p3.goods.oil,1,'paired diving bell grants beacon oil bonus')
 assert.equal(p4.goods.oil,1,'paired diving bell grants beacon oil bonus')

 delete p3.doing;delete p4.doing;world.w.time+=2
 const bp=toWorld(siteById.get('survey-barge'),4.8,10.2)
 p3.travel.x=bp.x;p3.travel.z=bp.z
 siteAction(world,p3,{site:'survey-barge',mark:'do.ring-buoy'})
 assert.equal(world.w.province.sites.state['survey-barge.ring-buoy.at'],world.w.time)

 const lp=toWorld(siteById.get('survey-barge'),-4.2,10.4)
 world.w.time+=2;p3.travel.x=lp.x;p3.travel.z=lp.z
 siteAction(world,p3,{site:'survey-barge',mark:'do.cast-lead'})
 assert.equal(world.w.province.sites.state['survey-barge.cast-lead.at'],world.w.time)
 tickDoing(world)
})
