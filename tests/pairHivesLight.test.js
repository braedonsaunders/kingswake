import test from 'node:test'
import assert from 'node:assert/strict'
import {siteById,markAt,toLocal} from '../shared/sites.js'
import {pairOfferFor,pairSpotLabel,cecilTubPos,MAX_PAIR_WAIT} from '../shared/pair.js'
import {World} from '../server/world.js'
import {siteAction} from '../server/places.js'
import {doingAction,tickDoing} from '../server/doing.js'
import {moving} from '../src/wonders/motion.js'

const atlas={
 water:()=>false,
 land:()=>true,
 height:()=>2,
 fast:()=>2,
 floor:()=>2,
 ports:[],
 towns:[],
 caves:[]
}

const regatta=siteById.get('bathtub-regatta')
const regattaMark=regatta.marks.find(m=>m.id==='do.regatta-heat')
const hives=siteById.get('the-tuned-hives')
const duetMark=hives.marks.find(m=>m.id==='do.hive-duet')
const light=siteById.get('inland-light')
const signalMark=light.marks.find(m=>m.id==='do.signal-watch')

function makeSite(site,mark,withSecond=true){
 const world=new World(atlas)
 world.w.time=600
 const events=[]
 world.emit=e=>events.push(e)
 const at=markAt(site,mark,world.w.time,world.w)
 const a=world.add('alice','Alice')
 a.travel={x:at.x,y:at.y,z:at.z+.8,yaw:0,pitch:0}
 a.hp=100;a.district=''
 let b=null
 if(withSecond){
  b=world.add('ben','Ben')
  b.travel={x:at.x+3.5,y:at.y,z:at.z+1.4,yaw:0,pitch:0}
  b.hp=100;b.district=''
 }
 return {world,a,b,events,at}
}

const press=(world,p,site,mark)=>siteAction(world,p,{site:site.id,mark:mark.id})

test('Cecil in his tin washtub starts abreast of the rower, pulls slightly ahead in the first third, and bails periodically',()=>{
 const world=new World(atlas)
 world.w.time=560
 const a=world.add('alice','Alice')
 const at=markAt(regatta,regattaMark,world.w.time,world.w)
 a.travel={x:at.x,y:-.5,z:at.z,yaw:0,pitch:0,row:'regatta:2'}
 a.hp=100;a.district=''
 press(world,a,regatta,regattaMark)
 const heat=world.w.province.sites.state['bathtub-regatta.heat']
 assert.equal(heat.solo,'cecil')
 const loc=toLocal(regatta,a.travel.x,a.travel.z)
 // Abreast at t=0: same longitudinal z (within rounding) and ~3.4 m to the side.
 const p0=cecilTubPos(heat,heat.start,regattaMark.doing.to)
 assert.equal(p0.racing,true)
 assert.ok(p0.z-loc.z>=2.0&&p0.z-loc.z<=4.2,'starts abreast of skiff bow in forward view')
 assert.ok(Math.abs(p0.x-loc.x)>=2.5&&Math.abs(p0.x-loc.x)<=4.5,'starts cleanly beside the rower')
 // Slightly ahead of linear pace during the first third.
 const pFirst=cecilTubPos(heat,heat.start+4,regattaMark.doing.to)
 assert.ok(pFirst.u>4/(heat.beat||18)+.04,'pulls slightly ahead during the first third')
 // Periodic tin-bailer cycle triggers during the race.
 const pBail=cecilTubPos(heat,heat.start+2.3,regattaMark.doing.to)
 assert.ok(pBail.bailing>0,'Cecil actively bails water on his 3 s cycle')
 const pEnd=cecilTubPos(heat,heat.start+(heat.beat||18),regattaMark.doing.to)
 assert.equal(pEnd.u,1,'reaches finish line on beat')
})

test('The Tuned Hives: two unrelated players pair for the golden eleven-hive chord and one-time sugar bonus',()=>{
 const {world,a,b,events}=makeSite(hives,duetMark,true)
 assert.ok(!a.kin?.includes(b.id)&&!b.kin?.includes(a.id),'no clan needed')

 press(world,a,hives,duetMark)
 assert.ok(a.pair,'host enters wait when another player is nearby')
 assert.equal(a.pair.s,hives.id)
 assert.equal(a.pair.m,duetMark.id)
 assert.ok(a.pair.u-world.w.time<=MAX_PAIR_WAIT,'wait never exceeds 10 s')

 const snap=world.snap()
 const bSnap=snap.players.find(p=>p.id===b.id)
 const sent=[]
 const pass=pairOfferFor({p:bSnap,w:snap.w,players:snap.players},bSnap.travel,(t,m)=>sent.push([t,m]))
 assert.ok(pass,'second player sees passing duet prompt')
 assert.equal(pass.text,'Sound the hives with Alice')
 pass.go()
 assert.deepEqual(sent,[['site',{site:hives.id,mark:duetMark.id}]])

 const aSugar0=a.goods.sugar||0,bSugar0=b.goods.sugar||0
 world.w.time+=1.5
 events.length=0
 press(world,b,hives,duetMark)
 assert.equal(a.pair,undefined)
 assert.equal(b.pair,undefined)
 assert.equal(a.doing?.k,'duet')
 assert.equal(b.doing?.k,'duet')
 assert.equal(a.doing.track.pair,b.id)
 assert.equal(b.doing.track.pair,a.id)
 assert.equal(a.doing.track.role,0)
 assert.equal(b.doing.track.role,1)
 assert.equal(moving(a,world.w.time+1),undefined,'duet does not lock camera')
 assert.equal(moving(b,world.w.time+1),undefined,'duet does not lock camera')
 assert.equal(world.w.province.sites.state['the-tuned-hives.duet']?.paired,true)
 assert.ok(a.tales.includes('hive-chord')&&b.tales.includes('hive-chord'))
 assert.equal(a.goods.sugar,aSugar0+1,'host receives one-time paired bonus')
 assert.equal(b.goods.sugar,bSugar0+1,'guest receives one-time paired bonus')
 assert.ok(events.some(e=>e.type==='site'&&e.site===hives.id&&e.paired===true))

 // Repeating a second paired duet does not farm additional sugar.
 world.w.time=a.doing.track.until+.5
 tickDoing(world)
 press(world,a,hives,duetMark)
 press(world,b,hives,duetMark)
 assert.equal(a.goods.sugar,aSugar0+1,'sugar bonus is strictly once per player')
 assert.equal(b.goods.sugar,bSugar0+1,'sugar bonus is strictly once per player')
})

test('The Tuned Hives: solo fallback with Émile Turcotte, freeing both at once, and rider dismount rule',()=>{
 // Alone -> immediate Émile fallback (awards hive-chord, no paired sugar bonus).
 {
  const {world,a}=makeSite(hives,duetMark,false)
  const s0=a.goods.sugar||0
  press(world,a,hives,duetMark)
  assert.equal(a.pair,undefined)
  assert.equal(a.doing?.k,'duet')
  assert.equal(a.doing.track.solo,'emile')
  assert.equal(world.w.province.sites.state['the-tuned-hives.duet']?.paired,false)
  assert.ok(a.tales.includes('hive-chord'))
  assert.equal(a.goods.sugar||0,s0,'solo fallback does not grant paired-only bonus')
 }
 // Second E press + 10 s cap -> Émile fallback.
 {
  const {world,a}=makeSite(hives,duetMark,true)
  press(world,a,hives,duetMark)
  const snap=world.snap(),aSnap=snap.players.find(p=>p.id===a.id)
  assert.ok(pairSpotLabel({p:aSnap,w:snap.w,players:snap.players},hives,duetMark).includes('Émile Turcotte'))
  world.w.time+=1
  press(world,a,hives,duetMark)
  assert.equal(a.doing?.track?.solo,'emile')
 }
 {
  const {world,a}=makeSite(hives,duetMark,true)
  press(world,a,hives,duetMark)
  world.w.time=a.pair.u+.05
  tickDoing(world)
  assert.equal(a.doing?.track?.solo,'emile')
 }
 // Walking away, stepping away, disconnecting, and being attacked free both players immediately.
 {
  const {world,a,b}=makeSite(hives,duetMark,true)
  press(world,a,hives,duetMark);press(world,b,hives,duetMark)
  a.travel.x+=5
  tickDoing(world)
  assert.equal(a.doing,undefined)
  assert.equal(b.doing,undefined)
  assert.ok(world.w.province.sites.state['the-tuned-hives.duet'].until<=world.w.time)
 }
 {
  const {world,a,b}=makeSite(hives,duetMark,true)
  press(world,a,hives,duetMark);press(world,b,hives,duetMark)
  doingAction(world,b,{})
  assert.equal(a.doing,undefined);assert.equal(b.doing,undefined)
 }
 {
  const {world,a,b}=makeSite(hives,duetMark,true)
  press(world,a,hives,duetMark);press(world,b,hives,duetMark)
  world.remove(a)
  assert.equal(b.doing,undefined)
 }
 {
  const {world,a,b}=makeSite(hives,duetMark,true)
  press(world,a,hives,duetMark);press(world,b,hives,duetMark)
  b.hp=Math.max(1,b.hp-12)
  tickDoing(world)
  assert.equal(a.doing,undefined);assert.equal(b.doing,undefined)
 }
 // Rider dismount rule.
 {
  const {world,a,events}=makeSite(hives,duetMark,true)
  a.travel.ride='horse'
  events.length=0
  press(world,a,hives,duetMark)
  assert.equal(a.pair,undefined)
  assert.ok(events.some(e=>e.type==='notice'&&e.only===a.id&&e.text==='Dismount first.'))
 }
})

test('The Inland Light: two unrelated players pair for the double-answer signal watch and one-time beacon oil bonus',()=>{
 const {world,a,b,events}=makeSite(light,signalMark,true)
 assert.ok(!a.kin?.includes(b.id)&&!b.kin?.includes(a.id),'no clan needed')

 press(world,a,light,signalMark)
 assert.ok(a.pair,'host enters wait when another player is nearby')
 assert.ok(a.pair.u-world.w.time<=MAX_PAIR_WAIT,'wait never exceeds 10 s')

 const snap=world.snap()
 const bSnap=snap.players.find(p=>p.id===b.id)
 const pass=pairOfferFor({p:bSnap,w:snap.w,players:snap.players},bSnap.travel,()=>{})
 assert.ok(pass,'second player sees passing signal-watch prompt')
 assert.equal(pass.text,'Keep watch with Alice')

 const aOil0=a.goods.oil||0,bOil0=b.goods.oil||0
 world.w.time+=1.2
 events.length=0
 press(world,b,light,signalMark)
 assert.equal(a.doing?.k,'signal')
 assert.equal(b.doing?.k,'signal')
 assert.equal(a.doing.track.pair,b.id)
 assert.equal(b.doing.track.pair,a.id)
 assert.equal(a.doing.track.role,0)
 assert.equal(b.doing.track.role,1)
 assert.equal(moving(a,world.w.time+1),undefined,'signal watch does not lock camera')
 assert.equal(world.w.province.sites.state['inland-light.signal']?.paired,true)
 assert.ok(a.tales.includes('inland-watch')&&b.tales.includes('inland-watch'))
 assert.ok(a.heard.includes('mary-bright')&&b.heard.includes('mary-bright'))
 assert.equal(a.goods.oil,aOil0+1,'host receives one-time oil bonus')
 assert.equal(b.goods.oil,bOil0+1,'guest receives one-time oil bonus')
 assert.ok(events.some(e=>e.type==='site'&&e.site===light.id&&e.paired===true))

 // Repeat paired watch does not farm extra oil.
 world.w.time=a.doing.track.until+.5
 tickDoing(world)
 press(world,a,light,signalMark)
 press(world,b,light,signalMark)
 assert.equal(a.goods.oil,aOil0+1)
 assert.equal(b.goods.oil,bOil0+1)
})

test('The Inland Light: solo fallback with Martin Oakes, freeing both at once, and compact wire state',()=>{
 // Alone -> Martin Oakes fallback (awards inland-watch, no paired oil bonus).
 {
  const {world,a}=makeSite(light,signalMark,false)
  const o0=a.goods.oil||0
  press(world,a,light,signalMark)
  assert.equal(a.doing?.k,'signal')
  assert.equal(a.doing.track.solo,'martin')
  assert.equal(world.w.province.sites.state['inland-light.signal']?.paired,false)
  assert.ok(a.tales.includes('inland-watch'))
  assert.equal(a.goods.oil||0,o0,'solo fallback does not grant paired-only oil bonus')
 }
 // 10 s cap -> Martin fallback.
 {
  const {world,a}=makeSite(light,signalMark,true)
  press(world,a,light,signalMark)
  world.w.time=a.pair.u+.05
  tickDoing(world)
  assert.equal(a.doing?.track?.solo,'martin')
 }
 // Walk / disconnect / attack free both at once, and wire snapshot stays compact.
 {
  const {world,a,b}=makeSite(light,signalMark,true)
  const base=JSON.stringify(world.snap().players).length
  press(world,a,light,signalMark);press(world,b,light,signalMark)
  const snap=world.snap()
  assert.equal(snap.players.find(p=>p.id===a.id)._pairHp,undefined)
  assert.ok(JSON.stringify(snap.players).length-base<420,'compact signal snapshot delta')
  a.hp=Math.max(1,a.hp-15)
  tickDoing(world)
  assert.equal(a.doing,undefined)
  assert.equal(b.doing,undefined)
 }
 {
  const {world,a,b}=makeSite(light,signalMark,true)
  press(world,a,light,signalMark);press(world,b,light,signalMark)
  world.remove(b)
  assert.equal(a.doing,undefined)
 }
})
