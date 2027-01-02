import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {ships,galleyAt} from '../shared/galleys.js'
import {half,sheer,toWorld,toShip,galleyHit,Y1} from '../shared/galleyDeck.js'
import {passengers} from '../server/passengers.js'
import {boatTrace} from '../server/marine.js'
import {obstacle} from '../shared/cover.js'
import {alarm} from '../server/galleys.js'

const {atan2,hypot,abs}=Math

// Find 3 distinct towns where a Thripp Line galley is lying at the pier.
function mooredStops(world,want=3){
 const found=[],seen=new Set()
 for(const ship of ships){
  for(let t=450;t<1400;t+=25){
   const s=galleyAt(world.atlas,ship,t)
   if(s.port&&s.at>5&&s.left>5&&!seen.has(s.port)){
    seen.add(s.port);found.push({ship,t,s});break
   }
  }
  if(found.length>=want)break
 }
 return found
}

// Fire one aimed musket shot and capture the server's combat report + struck/hit events.
function fireAt(world,p,eye,target){
 const dx=target.x-eye.x,dy=target.y-eye.y,dz=target.z-eye.z,flat=hypot(dx,dz)
 const yaw=atan2(dx,-dz),pitch=atan2(dy,flat)
 p.travel.yaw=yaw;p.travel.pitch=pitch
 p.tool='musket';p.gear.musket=true;p.loaded={musket:1};p.aim=true
 world.cool.delete(p.id)
 const reports=[],hits=[]
 const prev=world.emit
 world.emit=m=>{
  if(m?.type==='combat'&&m.kind==='report'&&m.id===p.id)reports.push(m)
  if(m?.type==='struck'&&m.by===p.id)hits.push(m)
  if(m?.type==='combat'&&(m.kind==='pierce'||m.kind==='head')&&m.id===p.id)hits.push(m)
  return prev.call(world,m)
 }
 try{
  world.action(p,{type:'combat',move:'attack',sight:{eye,yaw,pitch,time:world.w.time,poses:[],smooth:1}})
  world.tick()
 }finally{world.emit=prev}
 return {report:reports.at(-1),hits}
}

test('from 12 pier and shore spots across three towns, rays hit every visible person aboard and stop on the drawn hull within 0.3 m',()=>{
 const world=new World(),stops=mooredStops(world,3)
 assert.equal(stops.length,3,'found 3 towns with moored galleys')
 let spotsChecked=0,visiblePeopleHit=0,hullShotsChecked=0
 for(const {ship,t,s} of stops){
  const w=new World(),p=w.add('shooter','Shooter')
  w.w.time=t
  const D=s.head.D
  // 4 spots per town (pier head, mid-pier, quay flank, shore bank) -> 12 spots total.
  const rawSpots=[
   {x:0.6,z:s.head.front-1.8},
   {x:-1.2,z:s.head.front-6.5},
   {x:1.4,z:s.head.front-11.5},
   {x:3.2,z:s.head.front-16}
  ].map(({x,z})=>{
   const pt=D.world(x,z)
   const y=Math.max(D.level(x,z),w.atlas.height(pt.x,pt.z))
   return {x:pt.x,y,z:pt.z}
  })
  // Spawn galley guards too so guards, crew, purser, master and passengers are all checked.
  p.travel={...rawSpots[0],yaw:0,pitch:0,steps:0,swim:false,depth:0}
  alarm(w,p,ship.id,'test')
  for(const g of w.w.province.enemies)if(g.group==='galley:'+ship.id){g.stun=t+999;g.hp=999}
  for(const spot of rawSpots){
   spotsChecked++
   w.w.time=t
   const b=w.w.province.galley[ship.id]
   if(b){b.lost=[];b.alarm={at:t,until:t+999,why:'test'}}
   w.w.province.casualties={}
   p.travel={x:spot.x,y:spot.y,z:spot.z,yaw:0,pitch:0,steps:0,swim:false,depth:0}
   p.district=s.port
   const eye={x:spot.x,y:spot.y+1.61,z:spot.z}
   const aboard=[...passengers(w,p.travel),...w.w.province.enemies.filter(e=>e.group==='galley:'+ship.id&&e.hp>0)]
   assert.ok(aboard.length>=8,`${s.port} has crew, guards and passengers aboard`)
   let hitFromSpot=0
   for(const person of aboard){
    w.w.time=t
    if(b){b.lost=[];b.alarm={at:t,until:t+999,why:'test'}}
    w.w.province.casualties={}
    const aimPt={x:person.x,y:person.y+1.15,z:person.z}
    const dist=hypot(aimPt.x-eye.x,aimPt.y-eye.y,aimPt.z-eye.z)
    if(dist>85)continue
    // Only require a hit when unobstructed by terrain/town/drawn hull/walls/houses or another vessel.
    if(obstacle(w.marches,eye,aimPt))continue
    if(boatTrace(w,p,eye,aimPt))continue
    const {report}=fireAt(w,p,eye,aimPt)
    assert.ok(report,`report emitted from ${s.port} spot ${spotsChecked}`)
    assert.equal(report.what,'b',`${s.port} spot ${spotsChecked} ray hit visible ${person.key||person.name} (got ${report.what} at ${report.far[0]}m vs ${dist.toFixed(1)}m)`)
    assert.ok(report.far[0]<=dist+1.2,`hit lands on person or nearer body in line (${report.far[0]}m vs ${dist.toFixed(1)}m)`)
    hitFromSpot++;visiblePeopleHit++
   }
   assert.ok(hitFromSpot>=2,`${s.port} spot ${spotsChecked} hit at least 2 visible people aboard`)

   // Rays aimed directly at the drawn hull side (below sheer(z), clear of paddle box & guard overhangs) stop on the drawn hull within 0.3 m.
   w.w.time=t
   const eL=toShip(s,eye.x,eye.z),side=eL.x>=0?1:-1
   for(const zLocal of eL.z<0?[-20,-17,-14]:[14,17,20]){
    w.w.time=t
    const hz=half(zLocal),yHull=Math.min(sheer(zLocal)-.45,1.25)
    const surf=toWorld(s,side*hz,zLocal)
    const hullPt={x:surf.x,y:yHull,z:surf.z}
    if(obstacle(w.marches,eye,hullPt))continue
    const dx=hullPt.x-eye.x,dy=hullPt.y-eye.y,dz=hullPt.z-eye.z,dist=hypot(dx,dy,dz)
    const farPt={x:eye.x+dx*1.2,y:eye.y+dy*1.2,z:eye.z+dz*1.2}
    const u=galleyHit(eye,farPt,s)
    assert.ok(u!=null,`${s.port} hull ray at z=${zLocal} hits drawn hull`)
    const hitPt={x:eye.x+(farPt.x-eye.x)*u,y:eye.y+(farPt.y-eye.y)*u,z:eye.z+(farPt.z-eye.z)*u}
    const err=hypot(hitPt.x-hullPt.x,hitPt.y-hullPt.y,hitPt.z-hullPt.z)
    assert.ok(err<=.3,`${s.port} z=${zLocal} hull stop within 0.3 m of drawn hull (err=${err.toFixed(3)}m)`)
    // Also verify the server's reported puff distance lands on the drawn hull within 0.3 m.
    const {report}=fireAt(w,p,eye,hullPt)
    if(report?.what==='b'&&report.far[0]<dist-.3)continue
    if(report?.what==='w'&&report.far[0]<dist-.3&&boatTrace(w,p,eye,hullPt)?.s.id!==ship.id)continue
    assert.equal(report?.what,'w',`${s.port} spot ${spotsChecked} z=${zLocal} hull shot reports wood hit`)
    assert.ok(abs(report.far[0]-dist)<=.3,`${s.port} z=${zLocal} server report distance within 0.3 m (${report.far[0]} vs ${dist.toFixed(2)})`)
    hullShotsChecked++
   }
  }
 }
 assert.equal(spotsChecked,12,'tested 12 pier and shore spots across 3 towns')
 assert.ok(visiblePeopleHit>=40,`hit ${visiblePeopleHit} visible people aboard galleys`)
 assert.ok(hullShotsChecked>=24,`verified ${hullShotsChecked} drawn hull stops within 0.3 m`)
})

test('shots work from galley deck to shore, into moored ship decks, and leave no wall at an old berth',()=>{
 const w=new World(),stops=mooredStops(w,1),{ship,t,s}=stops[0]
 w.w.time=t
 const p=w.add('deckshot','DeckShooter'),b=w.add('moored','Moored')
 // 1. Shooter on galley promenade shoots a bandit on shore.
 const fromDeck=toWorld(s,4.2,-7.2),shoreSpot=s.head.D.world(.6,s.head.front-3)
 const shoreY=Math.max(s.head.D.level(.6,s.head.front-3),w.atlas.height(shoreSpot.x,shoreSpot.z))
 p.travel={x:fromDeck.x,y:Y1,z:fromDeck.z,yaw:0,pitch:0,steps:0,swim:false,depth:0,deck:{id:ship.id,x:4.2,z:-7.2,y:Y1,yaw:0}}
 const foe={id:++w.w.serial,hp:80,kind:'bandit',name:'PierThief',wild:true,x:shoreSpot.x,y:shoreY,z:shoreSpot.z,angle:0,walk:0,stun:900,next:900,wind:0,beat:0}
 w.w.province.enemies.push(foe)
 const {report:r1}=fireAt(w,p,{x:fromDeck.x,y:Y1+1.61,z:fromDeck.z},{x:foe.x,y:foe.y+1.15,z:foe.z})
 assert.equal(r1?.what,'b','shot from galley promenade hits target on pier')
 assert.ok(foe.hp<80,'bandit on pier took damage from galley deck')

 // 2. Person standing on a moored player ship can be shot over the bulwark from shore, while a hull shot stops on the hull.
 // The default port watch stands between this ray and the deckhand.
 b.ship.crew=0
 // Look across the pier. Due east can put the target inside the galley.
 const D=s.head.D
 Object.assign(b.ship,D.world(16.6,s.head.front-3),{active:false,hull:'swift',yaw:D.yaw,hp:155})
 p.travel={x:shoreSpot.x,y:shoreY,z:shoreSpot.z,yaw:0,pitch:0,steps:0,swim:false,depth:0}
 const onMoored={id:++w.w.serial,hp:80,kind:'bandit',name:'Deckhand',wild:true,x:b.ship.x,y:1.35,z:b.ship.z,angle:0,walk:0,stun:900,next:900,wind:0,beat:0}
 w.w.province.enemies.push(onMoored)
 const eye={x:shoreSpot.x,y:shoreY+1.61,z:shoreSpot.z}
 const {report:r2}=fireAt(w,p,eye,{x:onMoored.x,y:onMoored.y+1.3,z:onMoored.z})
 assert.equal(r2?.what,'b','shot from pier hits visible target on moored ship deck')
 assert.ok(onMoored.hp<80)
 const hullHitPt=boatTrace(w,p,eye,{x:b.ship.x,y:.6,z:b.ship.z})
 assert.ok(hullHitPt&&hullHitPt.s.type==='moored'&&abs(hypot(hullHitPt.x-b.ship.x,hullHitPt.z-b.ship.z)-2.1)<=.3,'hull shot stops on moored ship drawn hull')

 // 3. After the galley leaves her berth, the old berth has no invisible wall.
 w.w.time=t+120
 const moved=galleyAt(w.atlas,ship,w.w.time)
 assert.ok(!moved.port,'galley left the pier')
 const oldMid=toWorld(s,0,0)
 assert.equal(boatTrace(w,p,eye,{x:oldMid.x,y:2.5,z:oldMid.z}),undefined,'no invisible wall left at old berth')
})
