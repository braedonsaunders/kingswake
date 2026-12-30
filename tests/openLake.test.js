import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {loadAtlas} from '../server/atlas.js'
import {World} from '../server/world.js'
import {siteById,siteFloor,toWorld,floatPose,floatHeightAt} from '../shared/sites.js'
import {personAt,settlePeople,seatSite} from '../shared/settle/kit.js'
import {realmLand,nearbyGround,walkable,stride} from '../shared/lakeside.js'
import {bridgeClock} from '../shared/bridgePlan.js'
import {floats,landing} from '../shared/skiffs.js'
import {reserveAt} from '../shared/reserves.js'
import {seaPosts} from '../shared/rovers.js'
import {siteAction} from '../server/places.js'
import {tickDoing} from '../server/doing.js'
import {diveInput} from '../server/pair.js'
import {divePos,diveRiderLocal,DIVE_SECS,DIVE_MAX_DEPTH,pairOfferFor} from '../shared/pair.js'
import {moving,waltzPose,WALTZ_SPAN} from '../src/wonders/motion.js'
import {
 MIST_X,MIST_Z,MIST_PERIOD,MIST_OFFSET,MIST_GATHER_SECS,MIST_PEAK_SECS,
 MIST_DISPERSE_SECS,MIST_HORN_EXTEND,MIST_BOATS,
 mistHookCycle,mistHookFogAt,mistHookBoatPose,mistHookHintText
} from '../shared/mistHook.js'
import {available} from '../shared/wonders.js'

const atlas=loadAtlas()
const chart=realmLand(atlas)
const OPEN_LAKE_IDS=['wanigan-village','survey-barge','floating-pavilion']

for(const id of [...OPEN_LAKE_IDS,'mist-hook']){
 const s=siteById.get(id)
 if(s)seatSite(s,atlas.height)
}

test('Open-lake floating settlements sit in deep water with zero terrain mounds, 1.5 km visibility, and safe separation',()=>{
 for(const id of OPEN_LAKE_IDS){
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
  for(const post of seaPosts)assert.ok(Math.hypot(s.x-post.x,s.z-post.z)>1500,`${id} > 1.5 km clear of seaPost ${post.id}`)
  const expectedY=s.settle.y??.45
  assert.ok(Math.abs(s.y-expectedY)<.01,`${id} floating deck datum matches settle.y (${s.y} vs ${expectedY})`)
  assert.ok((s.view||0)>=1500,id+' visible at 1.5 km')
  assert.ok(s.beacon&&s.beacon.length>=2,id+' has visible 1.5 km night beacons')
 }
 const wanigan=siteById.get('wanigan-village')
 assert.ok(wanigan.settle.beasts?.some(a=>a.kind==='pig'&&a.id==='wanigan-pig'),'wanigan carries a live cookhouse pig on deck')
 const pav=siteById.get('floating-pavilion')
 assert.equal(pav.settle.buildings.length,0,'floating pavilion has open colonnade silhouette with zero sheds')
 assert.ok(pav.band&&pav.band.r>=500,'floating pavilion band carries >= 500 m over open water')
 assert.ok(pav.band.night?.length>=2&&pav.band.day?.length>=1,'floating pavilion plays dusk/night waltzes and daytime rehearsal')
 assert.ok(pav.beacon.some(b=>b.far&&b.reach>=1500&&b.y>=8),'floating pavilion cupola beacon visible >= 1.5 km across lake')
})

test('Floating decks heave and tilt with real waves and server/client height matches THREE YXZ Euler exactly',()=>{
 for(const id of OPEN_LAKE_IDS){
  const s=siteById.get(id)
  const ys=[]
  for(const t of [12.3,14.8,17.4,20.1,23.5,27.2]){
   const fp=floatPose(s,t)
   ys.push(fp.y)
   const lx=2.2,lz=4.2
   const expectedY=s.y+floatHeightAt(s,lx,lz,t)
   // Compare against exact Three.js Euler(pitch, yaw, roll, 'YXZ') transform used by src/sites.js!
   const v=new T.Vector3(lx,0,lz).applyEuler(new T.Euler(fp.pitch,s.yaw||0,fp.roll,'YXZ'))
   const threeY=s.y+fp.y+v.y
   assert.ok(Math.abs(expectedY-threeY)<1e-6,`${id} floatHeightAt matches THREE YXZ Euler (${expectedY} vs ${threeY})`)
   // Verify siteFloor(..., time) returns the exact wave-heaved deck height at that local point!
   const wp=toWorld(s,lx,lz)
   const fy=siteFloor(wp.x,wp.z,expectedY,.62,t)
   assert.ok(Math.abs(fy-expectedY)<.02,`${id} siteFloor tracks wave heave at t=${t} (${fy} vs ${expectedY})`)
  }
  const span=Math.max(...ys)-Math.min(...ys)
  assert.ok(span>.02,`${id} visibly heaves on real waves (span=${span.toFixed(3)} m)`)
  // Standing still on deck with province clock bound via bridgeClock tracks real wave heave!
  const fakeW={time:12.3,province:{builds:[],sites:{found:{},open:{},state:{}}}}
  bridgeClock(fakeW,fakeW.province)
  const wp0=toWorld(s,2.2,4.2)
  const q={x:wp0.x,z:wp0.z,y:s.y+floatHeightAt(s,2.2,4.2,12.3),swim:false,depth:0}
  fakeW.time=14.8
  stride(chart,q,0,0,.1,fakeW.province)
  const y148=s.y+floatHeightAt(s,2.2,4.2,14.8)
  assert.ok(Math.abs(q.y-y148)<.01,`${id} standing walker rides wave heave via bridgeClock (${q.y} vs ${y148})`)
 }
})

test('Floating decks support dry walking, open interiors, and skiff boarding from open water',()=>{
 const land={builds:[],sites:{found:{},open:{},state:{}}}
 for(const [id,deckPt,skiffLocal,yawOff] of [
  ['wanigan-village',[0,9.5],[0,12.6],Math.PI/2],
  ['survey-barge',[6.6,2.0],[9.8,2.0],0],
  ['floating-pavilion',[0,10.0],[0,13.6],Math.PI/2]
 ]){
  const s=siteById.get(id)
  const baseY=s.y
  const wp=toWorld(s,deckPt[0],deckPt[1])
  const fy=siteFloor(wp.x,wp.z,baseY,.62)
  assert.ok(Math.abs(fy-baseY)<.02,`${id} deck floor at ${baseY} m (got ${fy})`)
  // Swimmer in water (-0.59 m) can climb onto the floating deck (+1.1 m climb reach).
  const climbY=nearbyGround(chart,{x:wp.x,z:wp.z,y:-.59,swim:true},wp.x,wp.z,land)
  assert.ok(climbY>=baseY-.02,`${id} swimmer can climb up onto deck (${climbY} vs ${baseY})`)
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
 // Circular maple dance floor centre on floating-pavilion is also dry and walkable.
 const pav=siteById.get('floating-pavilion')
 const centreW=toWorld(pav,0,0)
 const qc={x:centreW.x,z:centreW.z,y:pav.y,swim:false,depth:0}
 assert.equal(walkable(chart,qc,centreW.x,centreW.z,land),true,'floating-pavilion maple dance floor walkable')
 assert.ok(qc.y>=pav.y-.02&&!qc.swim,'floating-pavilion dance floor dry above water')
})

test('All open-lake residents have a voice, stay dry on deck all day, and carry multi-visit dialogue without em dashes',()=>{
 const hours=[100,400,650,950,1250] // 07:12, 10:12, 12:42, 15:42, 18:42
 for(const id of OPEN_LAKE_IDS){
  const s=siteById.get(id)
  assert.ok(s.settle.people.length>=2,id+' has residents')
  for(const p of s.settle.people){
   assert.ok(!p.voiceAfter,`${id}.${p.id} has a voice`)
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
 // Gaspard sleeps seated on the bandstand bench by day (noon) and stands at dusk (19:42 / t=1350).
 const pav=siteById.get('floating-pavilion')
 const gaspard=pav.settle.people.find(p=>p.id==='gaspard')
 const noonAt=personAt(pav,gaspard,600,{rain:0,storm:0})
 assert.equal(noonAt.seated,true,'Gaspard is seated/asleep on bandstand bench at noon')
 assert.equal(noonAt.act,'asleep in the bandstand')
 const duskAt=personAt(pav,gaspard,1350,{rain:0,storm:0})
 assert.ok(!duskAt.seated,'Gaspard wakes up to play cornet at dusk')
})

test('Solo and two-player cooperative doings work on all three floating settlements, including diving bell and pavilion waltz',()=>{
 const world=new World(atlas)
 world.w.time=600
 const msgs=[]
 world.msg=(text,sound,only)=>msgs.push({text,sound,only})
 const makePlayer=(id,name,siteId,lx,lz)=>{
  const s=siteById.get(siteId),wp=toWorld(s,lx,lz)
  const p=world.add(id,name)
  p.first={s:9};p.gold=100;p.goods={}
  p.travel={x:wp.x,z:wp.z,y:s.y,yaw:0,pitch:0,steps:0,swim:false,depth:0}
  return p
 }

 // 1. Solo windlass heave with Callie MacLeod (no second player nearby -> starts immediately!).
 const p1=makePlayer(1,'Rowan','wanigan-village',3.6,8.4)
 siteAction(world,p1,{site:'wanigan-village',mark:'do.windlass'})
 assert.equal(p1.doing?.k,'work','solo windlass starts immediately with resident')
 assert.equal(world.w.province.sites.state['wanigan-village.windlass']?.paired,false)
 delete p1.doing
 world.w.time+=25

 // 2. Two-player windlass heave -> waits on p1, pairs cleanly when p2 joins, grants bonus!
 const p2=makePlayer(2,'Tamsin','wanigan-village',4.0,8.2)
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
 const wt=toWorld(siteById.get('wanigan-village'),-1.0,2.4)
 p1.travel.x=wt.x;p1.travel.z=wt.z
 siteAction(world,p1,{site:'wanigan-village',mark:'do.ring-triangle'})
 assert.equal(world.w.province.sites.state['wanigan-village.ring-triangle.at'],world.w.time)
 const wf=toWorld(siteById.get('wanigan-village'),-10.2,2.2)
 world.w.time+=2;p1.travel.x=wf.x;p1.travel.z=wf.z
 siteAction(world,p1,{site:'wanigan-village',mark:'do.pump-forge'})
 assert.equal(world.w.province.sites.state['wanigan-village.pump-forge.at'],world.w.time)

 // 4. Playable 3-minute copper diving bell on Manitou Shoal Tender (two players: diver + pump hand)!
 const p3=makePlayer(3,'Hector','survey-barge',1.0,8.2)
 const p4=makePlayer(4,'Nora','survey-barge',-1.4,6.8)
 siteAction(world,p3,{site:'survey-barge',mark:'do.diving-bell'})
 assert.ok(p3.pair,'p3 climbs into bell waiting for air-pump hand')
 siteAction(world,p4,{site:'survey-barge',mark:'do.diving-bell'})
 const st=world.w.province.sites.state['survey-barge.dive']
 assert.equal(p3.doing?.k,'dive','diver enters interactive dive doing')
 assert.equal(p4.doing?.k,'dive','pump hand enters interactive dive doing')
 assert.equal(p3.doing?.track?.role,0,'first player rides inside the diving bell')
 assert.equal(p4.doing?.track?.role,1,'second player works the air pump on deck')
 assert.equal(st?.paired,true,'paired dive recorded on site state')
 assert.ok(Math.abs((st.until-st.start)-DIVE_SECS)<1,'dive lasts full 3 minutes (180 s)')

 // Simulate 30 seconds of descent with pump hand pumping air -> reaches 12.6 m sunken tug & records discovery!
 for(let step=0;step<60;step++){
  world.w.time+=.5
  if(step%3===0)diveInput(world,p4,'pump')
  tickDoing(world)
 }
 const dpBottom=divePos(st,world.w.time)
 assert.ok(dpBottom.drop>=DIVE_MAX_DEPTH-.8,`diving bell reaches bottom (drop=${dpBottom.drop.toFixed(1)} m)`)
 assert.ok(p3.tales.includes('manitou-bottom-seen'),'diver logs sunken paddle-tug Wahnapitae discovery')
 assert.equal(p3.goods.oil,1,'paired dive grants beacon oil bonus to diver')
 assert.equal(p4.goods.oil,1,'paired dive grants beacon oil bonus to pump hand')
 const rider0=diveRiderLocal(st,world.w.time,0)
 assert.ok(rider0.eyeY<-9.5,`diver rides dry inside underwater bell (eyeY=${rider0.eyeY.toFixed(1)} m)`)
 assert.equal(dpBottom.touchdown,true,'touchdown flag set at bottom')
 assert.equal(diveInput(world,p4,'salvage'),false,'pump hand cannot hook bottom salvage')
 assert.equal(diveInput(world,p3,'salvage'),true,'diver hooks Wahnapitae sealed brass log-tube on bottom')
 assert.equal(st.found,1,'site state marks bottom salvage found')
 assert.ok(p3.tales.includes('wahnapitae-log-tube'),'diver records Wahnapitae brass log-tube tale')
 assert.ok(p4.tales.includes('wahnapitae-log-tube'),'pump partner shares Wahnapitae log-tube discovery')
 assert.equal(p3.gold,112,'diver earns +12 crowns for sealed brass log-tube')
 assert.equal(p4.gold,112,'pump partner earns +12 crowns for sealed brass log-tube')
 assert.equal(diveInput(world,p3,'salvage'),false,'cannot hook the same dive salvage twice')

 // Pump hand signals haul-up -> bell rises back to deck cleanly and both players finish dry!
 diveInput(world,p4,'haul')
 for(let step=0;step<40;step++){
  world.w.time+=.5
  tickDoing(world)
 }
 assert.equal(p3.doing,undefined,'diver surfaced cleanly after haul')
 assert.equal(p4.doing,undefined,'pump hand finished cleanly after haul')

 // 5. Solo diving bell fallback with Captain Arthur Bell working the air pump!
 world.active.delete(4)
 world.w.time+=20
 siteAction(world,p3,{site:'survey-barge',mark:'do.diving-bell'})
 assert.equal(p3.doing?.k,'dive','solo diver descends immediately with Arthur Bell on the pump')
 assert.equal(p3.doing?.track?.solo,'arthur','Arthur Bell works the pump in solo dive')
 delete p3.doing

 // 6. Buoy bell & sounding lead-line doings still work cleanly!
 world.w.time+=2
 const bp=toWorld(siteById.get('survey-barge'),4.6,8.2)
 p3.travel.x=bp.x;p3.travel.z=bp.z
 siteAction(world,p3,{site:'survey-barge',mark:'do.ring-buoy'})
 assert.equal(world.w.province.sites.state['survey-barge.ring-buoy.at'],world.w.time)

 const lp=toWorld(siteById.get('survey-barge'),-3.6,8.4)
 world.w.time+=2;p3.travel.x=lp.x;p3.travel.z=lp.z
 siteAction(world,p3,{site:'survey-barge',mark:'do.cast-lead'})
 assert.equal(world.w.province.sites.state['survey-barge.cast-lead.at'],world.w.time)

 // 7. The Cedar-Cask Pavilion: two-player partnered waltz riding real wave heave + solo fallback + daytime doings!
 const pav=siteById.get('floating-pavilion')
 const waltzMark=pav.marks.find(m=>m.id==='do.waltz')
 const p5=makePlayer(5,'Claire','floating-pavilion',-.8,.6)
 const p6=makePlayer(6,'Denis','floating-pavilion',1.6,1.2)
 siteAction(world,p5,{site:'floating-pavilion',mark:'do.waltz'})
 assert.ok(p5.pair,'first dancer opens handshake when a second player is on the pavilion')
 const snap=world.snap()
 const p6Snap=snap.players.find(p=>p.id===6)
 const offer=pairOfferFor({p:p6Snap,w:snap.w,players:snap.players},p6Snap.travel,()=>{})
 assert.equal(offer?.text,'Waltz with Claire','second player receives pavilion waltz prompt')
 world.w.time+=1
 siteAction(world,p6,{site:'floating-pavilion',mark:'do.waltz'})
 assert.equal(p5.doing?.k,'dance','p5 starts two-player pavilion waltz')
 assert.equal(p6.doing?.k,'dance','p6 starts two-player pavilion waltz')
 assert.equal(p5.doing?.track?.pair,6,'paired pavilion waltz links p5 to p6')
 assert.equal(p6.doing?.track?.pair,5,'paired pavilion waltz links p6 to p5')
 assert.ok(p5.tales.includes('cedar-cask-waltz')&&p6.tales.includes('cedar-cask-waltz'),'both dancers record cedar-cask-waltz tale')

 // Both waltzing partners hold closed waltz span face-to-face AND ride the heaving barrel floor!
 const tWaltz=p5.doing.track.start+4.2
 const pose5=moving(p5,tWaltz),pose6=moving(p6,tWaltz)
 const span=Math.hypot(pose6.x-pose5.x,pose6.z-pose5.z)
 assert.ok(Math.abs(span-WALTZ_SPAN)<1e-6,`pavilion waltz closed hold span (${span})`)
 const waveY5=pav.y+floatHeightAt(pav,
  (pose5.x-pav.x)*Math.cos(pav.yaw)-(pose5.z-pav.z)*Math.sin(pav.yaw),
  (pose5.x-pav.x)*Math.sin(pav.yaw)+(pose5.z-pav.z)*Math.cos(pav.yaw),tWaltz)
 // Verify wave heave shifts dancer height vs static pav.y over time!
 const ysWaltz=[0,2.5,5.0,7.5].map(dt=>waltzPose(pav,waltzMark.doing,p5.doing.track,p5.doing.track.start+dt,0).y)
 assert.ok(Math.max(...ysWaltz)-Math.min(...ysWaltz)>.02,'waltzPose rides real wave heave on floating pavilion')
 assert.ok(Math.abs(pose5.y-pav.y)<.45&&Number.isFinite(waveY5),'waltz dancer stays on floating deck')

 // Solo waltz fallback with Céleste Moreau when alone!
 delete p5.doing;delete p6.doing
 world.active.delete(6)
 world.w.time+=5
 siteAction(world,p5,{site:'floating-pavilion',mark:'do.waltz'})
 assert.equal(p5.doing?.k,'dance','solo dancer starts immediately on pavilion')
 assert.equal(p5.doing?.track?.solo,'celeste','Céleste Moreau partners solo dancer')
 delete p5.doing

 // Daytime pavilion activities: mend organ, daytime rehearsal, nudge sleeping Gaspard!
 for(const [markId,lx,lz] of [
  ['do.mend-organ',0,-4.2],
  ['do.rehearse',-2.4,-3.2],
  ['do.nudge-gaspard',2.4,-3.5]
 ]){
  world.w.time+=2
  const wp=toWorld(pav,lx,lz)
  p5.travel.x=wp.x;p5.travel.z=wp.z
  siteAction(world,p5,{site:'floating-pavilion',mark:markId})
  assert.equal(world.w.province.sites.state['floating-pavilion.'+markId.slice(3)+'.at'],world.w.time,`${markId} records animation timestamp`)
 }
 tickDoing(world)
})

test('The Mist-Hook Fog Rendezvous: uncharted, fog-only every ~3 hours, boat-by-boat gathering, 20+ folk, intruder, clear-air relic, and twin fog-horn result',()=>{
 const s=siteById.get('mist-hook')
 assert.ok(s,'mist-hook site exists')
 assert.equal(s.uncharted,true,'mist-hook never appears on charts')
 assert.equal(s.secret,true,'mist-hook is secret')
 assert.equal(s.fogOnly,true,'mist-hook is fogOnly')
 assert.ok(!s.beacon||s.beacon.length===0,'mist-hook carries zero clear-air beacons')
 assert.equal(s.shape.length,0,'mist-hook creates zero terrain mounds')
 assert.equal(atlas.water(MIST_X,MIST_Z),true,'mist-hook sits on open water')
 assert.ok(atlas.height(MIST_X,MIST_Z)<-10,`mist-hook sits in deep water (${atlas.height(MIST_X,MIST_Z).toFixed(1)} m)`)
 assert.ok(!reserveAt(MIST_X,MIST_Z),'mist-hook clear of reserves')
 for(const post of seaPosts)assert.ok(Math.hypot(MIST_X-post.x,MIST_Z-post.z)>1500,`mist-hook > 1.5 km from ${post.id}`)

 // 1. 3-real-hour cadence (10,800 s), pre-warning smell, and local fog bank.
 assert.equal(MIST_PERIOD,10800,'repeats once every 3 real hours (10,800 s)')
 const tClear=600
 const cClear=mistHookCycle(tClear)
 assert.equal(cClear.active,false,'inactive in clear air before first fog window')
 assert.equal(mistHookFogAt(tClear,MIST_X,MIST_Z),0,'zero local fog in clear air')

 const tSmell=MIST_OFFSET-420 // 7 minutes before fog rolls in
 const cSmell=mistHookCycle(tSmell)
 assert.equal(cSmell.active,false,'not yet gathered during smell lead')
 assert.ok(cSmell.smell>.4,`pre-warning smell rises before fog (${cSmell.smell.toFixed(2)})`)

 const tGatherMid=MIST_OFFSET+75
 const cGather=mistHookCycle(tGatherMid)
 assert.equal(cGather.phase,'gathering','gathering phase active')
 assert.ok(mistHookFogAt(tGatherMid,MIST_X,MIST_Z)>.8,'dense local whiteout at rendezvous')
 assert.equal(mistHookFogAt(tGatherMid,MIST_X+700,MIST_Z),0,'fog bank tapers cleanly to clear air outside 560 m')

 // 2. Boat-by-boat gathering & dispersal across 10 regular distinct boats (8-12) + 11th horn-only boat + intruder + 20+ folk!
 const regularBoats=MIST_BOATS.filter(b=>!b.hornOnly)
 const hornBoats=MIST_BOATS.filter(b=>b.hornOnly)
 assert.ok(regularBoats.length>=8&&regularBoats.length<=12,`regular boat count in 8-12 range (${regularBoats.length})`)
 assert.equal(hornBoats.length,1,'11th boat (The Blind Heron) reserved for two-player horn call')
 const intruder=regularBoats.find(b=>b.intruder)
 assert.ok(intruder&&intruder.lantern===0,'has unlit black intruder gig that should not be there')
 const regularCrew=regularBoats.reduce((n,b)=>n+b.crew.length,0)
 const totalPeople=regularCrew+s.settle.people.length
 assert.ok(totalPeople>=20,`at least 20 people present in gathered ring (got ${totalPeople})`)
 for(const b of MIST_BOATS)assert.ok(b.reason&&b.reason.length>20,`${b.id} has a concrete reason to be there`)

 // Boat-by-boat arrival: early in gathering, early boats are visible while late boats have not emerged yet!
 const earlyVis=regularBoats.map((_,i)=>mistHookBoatPose(i,MIST_OFFSET+20).visible).filter(Boolean).length
 const midVis=regularBoats.map((_,i)=>mistHookBoatPose(i,MIST_OFFSET+95).visible).filter(Boolean).length
 const peakT=MIST_OFFSET+MIST_GATHER_SECS+60
 const peakLashed=regularBoats.map((_,i)=>mistHookBoatPose(i,peakT).lashed).filter(Boolean).length
 assert.ok(earlyVis>=1&&earlyVis<midVis&&midVis<regularBoats.length,`boats arrive gradually (${earlyVis} -> ${midVis} -> ${regularBoats.length})`)
 assert.equal(peakLashed,regularBoats.length,'all 10 regular boats lashed in ring at peak')
 assert.equal(mistHookBoatPose(10,peakT).visible,false,'The Blind Heron stays hidden without twin horn call')

 // Dispersal: boats cast off one by one and vanish in clear air!
 const dispMid=MIST_OFFSET+MIST_GATHER_SECS+MIST_PEAK_SECS+90
 assert.equal(mistHookCycle(dispMid).phase,'dispersing','dispersing phase active')
 assert.equal(mistHookBoatPose(9,dispMid).visible,false,'intruder black gig is first to flee on dismissal bell')
 assert.equal(mistHookBoatPose(0,dispMid).visible,true,'bell-keeper tally-skiff stays latest during dispersal')
 const tAfter=MIST_OFFSET+MIST_GATHER_SECS+MIST_PEAK_SECS+MIST_DISPERSE_SECS+30
 assert.equal(mistHookCycle(tAfter).active,false,'completely dispersed once air clears')
 for(let i=0;i<MIST_BOATS.length;i++)assert.equal(mistHookBoatPose(i,tAfter).visible,false,`boat ${i} gone in clear air`)

 // 3. Clear-air vs Fog collision, residents (voice-ready, unspoiled intruder role), doings, and floating cork-float relic!
 const centerW=toWorld(s,0,0)
 assert.equal(siteFloor(centerW.x,centerW.z,s.y,.62,tClear),-Infinity,'zero phantom deck floor in clear air')
 assert.ok(Math.abs(siteFloor(centerW.x,centerW.z,s.y,.62,peakT)-(s.y+floatHeightAt(s,0,0,peakT)))<.02,'solid wave-heaved deck floor in fog')
 const verner=s.settle.people.find(p=>p.id==='verner')
 assert.equal(verner.name,'Man in the Navy Coat','intruder overhead label does not spoil Customs identity')
 for(const p of s.settle.people){
  assert.ok(!p.voiceAfter,`mist-hook.${p.id} has a voice`)
  assert.equal(personAt(s,p,tClear,{rain:0,storm:0}).hidden,true,`mist-hook.${p.id} hidden in clear air`)
  assert.equal(personAt(s,p,peakT,{rain:0,storm:0}).hidden,false,`mist-hook.${p.id} visible in fog`)
  for(const arr of Object.values(p.lines||{})){
   for(const line of Array.isArray(arr)?arr:[arr])assert.ok(!line.includes('\u2014'),`no em dash in mist-hook.${p.id}`)
  }
 }
 const clearW={time:tClear,province:{sites:{found:{},open:{},state:{}}}}
 const peakW={time:peakT,province:{sites:{found:{},open:{},state:{}}}}
 const hornMark=s.marks.find(m=>m.id==='do.horn-call')
 const corkMark=s.marks.find(m=>m.id==='find.cork-float')
 const heronMark=s.marks.find(m=>m.id==='find.heron-lot')
 assert.equal(available(hornMark.doing,s,clearW),false,'fog doings unavailable in clear air')
 assert.equal(available(hornMark.doing,s,peakW),true,'fog doings available during fog')
 assert.equal(corkMark.when(clearW.province.sites,0,clearW),true,'cork-float relic left behind in clear air')
 assert.equal(corkMark.when(peakW.province.sites,0,peakW),false,'cork-float hidden while full ring is assembled')
 assert.equal(heronMark.when(peakW.province.sites,0,peakW),false,'Blind Heron crate locked before twin horn call')

 // 4. Two-player blind playtest: skiff boarding in fog, twin fog-horn call -> +120 s & The Blind Heron & heron-lot -> clear-air relic!
 const world=new World(atlas)
 world.w.time=peakT
 bridgeClock(world.w,world.w.province)
 // Skiff approaches south catwalk (local 0, 10.6) in fog and boards dry-shod onto deck!
 const skW=toWorld(s,0,10.6)
 const boat={x:skW.x,z:skW.z,yaw:Math.PI/2,y:0}
 assert.equal(floats(chart,world.w.province,boat),true,'skiff floats cleanly alongside Mist-Hook south catwalk in fog')
 const step=landing(chart,world.w.province,boat,Math.PI/2)
 assert.ok(step&&step.y>=.35,`players disembark skiff dry-shod onto Mist-Hook deck (got ${step?.y})`)

 const makePlayer=(id,name,lx,lz)=>{
  const wp=toWorld(s,lx,lz)
  const p=world.add(id,name)
  p.first={s:9};p.gold=100;p.goods={}
  p.travel={x:wp.x,z:wp.z,y:s.y,yaw:0,pitch:0,steps:0,swim:false,depth:0}
  return p
 }
 const p1=makePlayer(11,'Maude',-.4,-1.9)
 const p2=makePlayer(12,'Benoit',.4,-1.9)
 siteAction(world,p1,{site:'mist-hook',mark:'do.horn-call'})
 assert.ok(p1.pair,'first horn blower waits for second hand on starboard bellows')
 siteAction(world,p2,{site:'mist-hook',mark:'do.horn-call'})
 const st=world.w.province.sites.state
 assert.equal(st['mist-hook.horn']?.paired,true,'paired twin fog-horn state recorded')
 assert.ok(p1.tales.includes('mist-hook-horn-call')&&p2.tales.includes('mist-hook-horn-call'),'both players record mist-hook-horn-call tale')

 // Verify extended fog window (+120 s), Boat 10 (The Blind Heron) docking, AND claiming heron-lot!
 const tExtend=MIST_OFFSET+MIST_GATHER_SECS+MIST_PEAK_SECS+60
 assert.equal(mistHookCycle(tExtend,null).phase,'dispersing','without horn call, fog would already be dispersing')
 assert.equal(mistHookCycle(tExtend,st).phase,'gathered','two-player horn call extends full fog window by +120 s')
 assert.equal(mistHookBoatPose(10,peakT+22,st).lashed,true,'The Blind Heron docks at north catwalk after twin horn call')
 assert.equal(heronMark.when(world.w.province.sites,0,{...world.w,time:peakT+22}),true,'heron-lot unlocked by twin horn call')
 world.w.time=peakT+22
 const hw=toWorld(s,0,-6.2)
 p1.travel.x=hw.x;p1.travel.z=hw.z
 siteAction(world,p1,{site:'mist-hook',mark:'find.heron-lot'})
 assert.ok(p1.tales.includes('find.mist-hook.find.heron-lot')&&p1.gold===132&&p1.goods.furs===3,'player claims Blind Heron unlocked waterproof crate (+32 crowns, 3 furs, Heron seal)')

 // After extended dispersal finishes in clear air, deck vanishes and cork-float relic is inspectable!
 world.w.time=tAfter+MIST_HORN_EXTEND+30
 assert.equal(siteFloor(centerW.x,centerW.z,s.y,.62,world.w.time),-Infinity,'deck floor gone once extended fog disperses')
 assert.equal(corkMark.when(world.w.province.sites,0,world.w),true,'cork-float relic remains bobbing in clear air after dispersal')

 // 5. Ways to find out when: Keeper's Mist Log on Survey Barge + Rumour on Céleste Moreau + live hint text (zero em dashes)!
 const barge=siteById.get('survey-barge')
 const mistLog=barge.marks.find(m=>m.id==='find.keeper-mist-log')
 assert.ok(mistLog&&typeof mistLog.read==='function','Survey Barge holds live Keeper Mist Log')
 const [logTitle,logBody]=mistLog.read(clearW)
 assert.ok(logTitle.includes('Mist Log')&&logBody.includes('southeast of Gull Rock')&&!logBody.includes('\u2014'),'Keeper Mist Log readable without em dashes')
 const pav=siteById.get('floating-pavilion')
 const celeste=pav.settle.people.find(p=>p.id==='celeste')
 assert.ok(celeste.deals?.some(d=>d.say.toLowerCase().includes('fog')),'Céleste Moreau offers rumour about the fog gathering')
 for(const t of [tClear,tSmell,tGatherMid,peakT,dispMid]){
  const hint=mistHookHintText(t,null)
  assert.ok(hint.length>30&&!hint.includes('\u2014'),`mistHookHintText clean at t=${t}`)
 }
})
