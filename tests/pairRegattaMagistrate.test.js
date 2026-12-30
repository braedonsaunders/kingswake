import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {siteAction} from '../server/places.js'
import {doingAction,tickDoing} from '../server/doing.js'
import {siteById,markAt} from '../shared/sites.js'
import {pairOfferFor,pairSpotLabel,pairBarOpen,MAX_PAIR_WAIT} from '../shared/pair.js'
import {slipOf,floats} from '../shared/skiffs.js'
import {moving} from '../src/wonders/motion.js'

const regatta=siteById.get('bathtub-regatta')
const heatMark=regatta.marks.find(m=>m.id==='do.regatta-heat')
const magistrate=siteById.get('the-magistrate')
const biscuitMark=magistrate.marks.find(m=>m.id==='do.biscuit')

const pressRegatta=(world,p)=>siteAction(world,p,{site:regatta.id,mark:heatMark.id})
const pressMagistrate=(world,p)=>siteAction(world,p,{site:magistrate.id,mark:biscuitMark.id})

function makeRegatta(two=true){
 const events=[],world=new World(undefined,m=>events.push(m))
 world.w.time=600
 const at=markAt(regatta,heatMark,world.w.time,world.w)
 const finish=markAt(regatta,heatMark.doing.to,world.w.time,world.w)
 const a=world.add('alice','Alice')
 a.first={s:9}
 a.travel={x:at.x,y:0,z:at.z,yaw:0,pitch:0,steps:0,row:'regatta:1',seat:0}
 let b=null
 if(two){
  b=world.add('ben','Ben')
  b.first={s:9}
  b.travel={x:at.x+8,y:0,z:at.z-6,yaw:0,pitch:0,steps:0,row:'regatta:2',seat:0}
 }
 return {world,a,b,at,finish,events}
}

function makeMagistrate(two=true){
 const events=[],world=new World(undefined,m=>events.push(m))
 world.w.time=600
 const at=markAt(magistrate,biscuitMark,world.w.time,world.w)
 const a=world.add('alice','Alice')
 a.first={s:9};a.goods.trailbread=2
 a.travel={x:at.x+.8,y:at.y,z:at.z+1.1,yaw:0,pitch:0,steps:0}
 let b=null
 if(two){
  b=world.add('ben','Ben')
  b.first={s:9};b.goods.trailbread=0
  b.travel={x:at.x+4.2,y:at.y,z:at.z+4.4,yaw:0,pitch:0,steps:0}
 }
 return {world,a,b,at,events}
}

test('two unrelated players race side by side at the Tin-Tub Regatta with clear winner and runner-up',()=>{
 const {world,a,b,finish,events}=makeRegatta(true)
 assert.ok(!a.kin?.includes(b.id)&&!b.kin?.includes(a.id),'no clan needed')

 // Both public regatta skiff slips exist at bathtub-regatta.
 const s1=slipOf(world.atlas,'regatta:1'),s2=slipOf(world.atlas,'regatta:2')
 assert.ok(s1&&s2,'two public regatta skiffs moored at jetty')
 assert.ok(floats(world.atlas,world.w.province,s1)&&floats(world.atlas,world.w.province,s2),'both regatta skiffs float in deep water')

 // Alice pulls up in regatta:1 and starts the wait (<= 10 s).
 pressRegatta(world,a)
 assert.ok(a.pair,'host enters waiting offer')
 assert.equal(a.pair.s,regatta.id)
 assert.equal(a.pair.m,heatMark.id)
 assert.ok(a.pair.u-world.w.time<=MAX_PAIR_WAIT,'wait never exceeds 10 s')

 // Ben gets the passing prompt from his skiff (regatta:2) without needing a clan.
 const snap=world.snap()
 const bSnap=snap.players.find(p=>p.id===b.id)
 const sent=[]
 const pass=pairOfferFor({p:bSnap,w:snap.w,players:snap.players},bSnap.travel,(t,m)=>sent.push([t,m]))
 assert.ok(pass,'second rower receives passing prompt')
 assert.equal(pass.text,'Race Alice')
 pass.go()
 assert.deepEqual(sent,[['site',{site:regatta.id,mark:heatMark.id}]])

 // On foot (not in a skiff), a nearby passerby does NOT get the water race prompt.
 const ashoreOffer=pairOfferFor({p:bSnap,w:snap.w,players:snap.players},{...bSnap.travel,row:null},()=>{})
 assert.equal(ashoreOffer,null,'water race prompt never offers to someone ashore')

 // Ben accepts -> synchronized heat begins for both skiffs.
 world.w.time+=1.5
 pressRegatta(world,b)
 assert.equal(a.pair,undefined)
 assert.equal(b.pair,undefined)
 assert.equal(a.course?.pair,b.id)
 assert.equal(b.course?.pair,a.id)
 assert.equal(a.course.start,b.course.start)
 assert.equal(a.course.boat,'regatta:1')
 assert.equal(b.course.boat,'regatta:2')

 // While racing, passing prompt is suppressed for both players.
 const racingSnap=world.snap()
 assert.equal(pairOfferFor({p:racingSnap.players.find(p=>p.id===b.id),w:racingSnap.w,players:racingSnap.players},b.travel,()=>{}),null)

 // Ben reaches the spar buoy first (within 6.5 m) at 18.2 s.
 world.w.time+=18.2
 b.travel.x=finish.x+3;b.travel.z=finish.z-2
 events.length=0
 tickDoing(world)
 assert.equal(b.course,undefined,'winner finishes heat')
 assert.ok(b.tales.includes('regatta-raced'),'winner earns regatta-raced flag')
 assert.ok(a.course,'runner-up stays on course to finish')
 assert.ok(events.some(e=>e.type==='notice'&&e.only===b.id&&e.text.includes('beat Alice')),'winner notice names rival')
 assert.ok(events.some(e=>e.type==='notice'&&e.only===a.id&&e.text.includes('Ben reached the spar buoy first')),'runner-up alerted')

 // Alice pulls through 2.4 s later and still finishes cleanly.
 world.w.time+=2.4
 a.travel.x=finish.x-2;a.travel.z=finish.z+1
 events.length=0
 tickDoing(world)
 assert.equal(a.course,undefined,'runner-up finishes heat')
 assert.ok(a.tales.includes('regatta-raced'),'runner-up also earns regatta-raced flag')
 assert.ok(events.some(e=>e.type==='notice'&&e.only===a.id&&e.text.includes('just behind Ben')),'runner-up notice names winner')
})

test('Regatta solo fallback against Cecil Armitage works alone, on second E, and after 10 s cap',()=>{
 // 1. Completely alone -> immediate solo heat vs Cecil Armitage.
 {
  const {world,a,finish,events}=makeRegatta(false)
  pressRegatta(world,a)
  assert.equal(a.pair,undefined)
  assert.equal(a.course?.solo,'cecil')
  assert.equal(a.course.beat,18)
  assert.equal(world.w.province.sites.state['bathtub-regatta.heat']?.solo,'cecil')
  // Beat Cecil's 18 s pace.
  world.w.time+=14.4
  a.travel.x=finish.x;a.travel.z=finish.z
  events.length=0
  tickDoing(world)
  assert.equal(a.course,undefined)
  assert.ok(a.tales.includes('regatta-raced'))
  assert.ok(events.some(e=>e.type==='notice'&&e.only===a.id&&e.text.includes('beat Cecil Armitage')))
 }

 // 2. Another player nearby, waiter presses E again -> immediate solo vs Cecil.
 {
  const {world,a}=makeRegatta(true)
  pressRegatta(world,a)
  assert.ok(a.pair)
  world.w.time+=1
  const snap=world.snap(),aSnap=snap.players.find(p=>p.id===a.id)
  const label=pairSpotLabel({p:aSnap,w:snap.w,players:snap.players},regatta,heatMark)
  assert.ok(label.includes('Row against Cecil Armitage'))
  pressRegatta(world,a)
  assert.equal(a.pair,undefined)
  assert.equal(a.course?.solo,'cecil')
 }

 // 3. Wait expires after 10 s -> automatic fallback to Cecil, finish behind 18 s pace.
 {
  const {world,a,finish,events}=makeRegatta(true)
  pressRegatta(world,a)
  world.w.time=a.pair.u+.05
  tickDoing(world)
  assert.equal(a.pair,undefined)
  assert.equal(a.course?.solo,'cecil')
  world.w.time+=22.2
  a.travel.x=finish.x;a.travel.z=finish.z
  events.length=0
  tickDoing(world)
  assert.equal(a.course,undefined)
  assert.ok(a.tales.includes('regatta-raced'))
  assert.ok(events.some(e=>e.type==='notice'&&e.only===a.id&&e.text.includes('behind Cecil Armitage')))
 }
})

test('Regatta frees both racers at once on abandon skiff, disconnect, attack, and timeout',()=>{
 // Abandoning skiff frees both racers immediately.
 {
  const {world,a,b,events}=makeRegatta(true)
  pressRegatta(world,a);pressRegatta(world,b)
  assert.ok(a.course&&b.course)
  a.travel.row=null
  events.length=0
  tickDoing(world)
  assert.equal(a.course,undefined)
  assert.equal(b.course,undefined)
  assert.ok(events.some(e=>e.type==='notice'&&e.only===b.id&&e.text.includes('pulled out')))
 }

 // Disconnecting frees the remaining racer immediately.
 {
  const {world,a,b,events}=makeRegatta(true)
  pressRegatta(world,a);pressRegatta(world,b)
  events.length=0
  world.remove(a)
  assert.equal(b.course,undefined)
  assert.ok(events.some(e=>e.type==='notice'&&e.only===b.id&&e.text.includes('left the heat')))
 }

 // Taking damage frees both racers immediately.
 {
  const {world,a,b,events}=makeRegatta(true)
  pressRegatta(world,a);pressRegatta(world,b)
  b.hp=Math.max(1,b.hp-15)
  events.length=0
  tickDoing(world)
  assert.equal(a.course,undefined)
  assert.equal(b.course,undefined)
  assert.ok(events.some(e=>e.type==='notice'&&e.only===a.id&&e.text.includes('called off')))
 }

 // 90 s heat cap frees both racers cleanly.
 {
  const {world,a,b}=makeRegatta(true)
  pressRegatta(world,a);pressRegatta(world,b)
  world.w.time=a.course.until+.1
  tickDoing(world)
  assert.equal(a.course,undefined)
  assert.equal(b.course,undefined)
 }
})

test('two unrelated players stand witness at The Magistrate, lifting the bar for both on one biscuit',()=>{
 const {world,a,b,events}=makeMagistrate(true)
 assert.ok(!a.kin?.includes(b.id)&&!b.kin?.includes(a.id),'no clan needed')

 // Alice offers trail bread: enters wait WITHOUT paying early.
 pressMagistrate(world,a)
 assert.ok(a.pair,'host waits for a witness')
 assert.equal(a.pair.s,magistrate.id)
 assert.equal(a.pair.m,biscuitMark.id)
 assert.ok(a.pair.u-world.w.time<=MAX_PAIR_WAIT,'wait never exceeds 10 s')
 assert.equal(a.goods.trailbread,2,'biscuit not deducted while merely waiting')
 assert.equal(pairBarOpen(magistrate,{kind:'witness'},world.w),false,'bar still down while waiting')

 // Ben has zero trail bread, yet still receives the passing witness prompt.
 const snap=world.snap()
 const bSnap=snap.players.find(p=>p.id===b.id)
 const sent=[]
 const pass=pairOfferFor({p:bSnap,w:snap.w,players:snap.players},bSnap.travel,(t,m)=>sent.push([t,m]))
 assert.ok(pass,'second player receives witness prompt')
 assert.equal(pass.text,'Stand witness for Alice')
 pass.go()
 assert.deepEqual(sent,[['site',{site:magistrate.id,mark:biscuitMark.id}]])

 // Ben stands witness: Host pays 1 biscuit, Ben pays 0, bar lifts, both earn magistrate-passed.
 world.w.time+=1.2
 events.length=0
 pressMagistrate(world,b)
 assert.equal(a.pair,undefined)
 assert.equal(b.pair,undefined)
 assert.equal(a.goods.trailbread,1,'host paid exactly 1 trail bread')
 assert.equal(b.goods.trailbread,0,'witness paid nothing')
 assert.equal(pairBarOpen(magistrate,{kind:'witness'},world.w),true,'bar is now open')
 assert.equal(a.doing?.k,'witness')
 assert.equal(b.doing?.k,'witness')
 assert.equal(a.doing.track.pair,b.id)
 assert.equal(b.doing.track.pair,a.id)
 assert.equal(a.doing.track.role,0)
 assert.equal(b.doing.track.role,1)
 assert.equal(moving(a,world.w.time+1),undefined,'witness does not lock camera or teleport')
 assert.equal(moving(b,world.w.time+1),undefined,'witness does not lock camera or teleport')
 assert.ok(a.tales.includes('magistrate-passed'),'host cleared court')
 assert.ok(b.tales.includes('magistrate-passed'),'witness cleared court too')
 assert.ok(events.some(e=>e.type==='notice'&&e.only===b.id&&e.text.includes('stand witness for Alice')))

 // While the bar is open (< 16 s), no second toll can be started and passing prompt is hidden.
 const snapOpen=world.snap()
 assert.equal(pairOfferFor({p:snapOpen.players.find(p=>p.id===b.id),w:snapOpen.w,players:snapOpen.players},b.travel,()=>{}),null)
})

test('Magistrate solo fallback with Barnaby Vatcher, missing-biscuit guard, and freeing both at once',()=>{
 // 1. Completely alone -> immediate solo witness with Barnaby Vatcher.
 {
  const {world,a}=makeMagistrate(false)
  pressMagistrate(world,a)
  assert.equal(a.pair,undefined)
  assert.equal(a.doing?.k,'witness')
  assert.equal(a.doing.track.solo,'vatcher')
  assert.equal(a.goods.trailbread,1)
  assert.ok(a.tales.includes('magistrate-passed'))
  assert.equal(pairBarOpen(magistrate,{kind:'witness'},world.w),true)
 }

 // 2. Waiter presses E a second time -> immediate Barnaby Vatcher fallback.
 {
  const {world,a}=makeMagistrate(true)
  pressMagistrate(world,a)
  assert.ok(a.pair)
  world.w.time+=1
  const snap=world.snap(),aSnap=snap.players.find(p=>p.id===a.id)
  const label=pairSpotLabel({p:aSnap,w:snap.w,players:snap.players},magistrate,biscuitMark)
  assert.ok(label.includes('Call Barnaby Vatcher as witness'))
  pressMagistrate(world,a)
  assert.equal(a.pair,undefined)
  assert.equal(a.doing?.track?.solo,'vatcher')
 }

 // 3. Wait expires after 10 s -> automatic Barnaby Vatcher fallback.
 {
  const {world,a}=makeMagistrate(true)
  pressMagistrate(world,a)
  world.w.time=a.pair.u+.05
  tickDoing(world)
  assert.equal(a.pair,undefined)
  assert.equal(a.doing?.track?.solo,'vatcher')
  assert.equal(a.goods.trailbread,1)
 }

 // 4. Host has no trail bread -> refused cleanly without entering wait.
 {
  const {world,a,events}=makeMagistrate(true)
  a.goods.trailbread=0
  events.length=0
  pressMagistrate(world,a)
  assert.equal(a.pair,undefined)
  assert.equal(a.doing,undefined)
  assert.ok(events.some(e=>e.type==='notice'&&e.only===a.id&&e.text.includes('empty hand')))
 }

 // 5. Host loses biscuit before witness accepts -> clears offer cleanly without spamming.
 {
  const {world,a,b,events}=makeMagistrate(true)
  pressMagistrate(world,a)
  a.goods.trailbread=0
  events.length=0
  pressMagistrate(world,b)
  assert.equal(a.pair,undefined)
  assert.equal(b.pair,undefined)
  assert.equal(a._pairHp,undefined)
  assert.equal(b._pairHp,undefined)
  assert.equal(a.doing,undefined)
  assert.equal(b.doing,undefined)
  // Ticking afterwards must not emit repeated notices.
  const countBefore=events.length
  world.w.time+=1
  tickDoing(world)
  assert.equal(events.length,countBefore)
 }

 // 6. Walking away, stepping away, disconnecting, and being attacked free both at once.
 {
  const {world,a,b}=makeMagistrate(true)
  pressMagistrate(world,a);pressMagistrate(world,b)
  a.travel.x+=5
  tickDoing(world)
  assert.equal(a.doing,undefined)
  assert.equal(b.doing,undefined)
 }
 {
  const {world,a,b}=makeMagistrate(true)
  pressMagistrate(world,a);pressMagistrate(world,b)
  doingAction(world,b,{})
  assert.equal(a.doing,undefined)
  assert.equal(b.doing,undefined)
 }
 {
  const {world,a,b}=makeMagistrate(true)
  pressMagistrate(world,a);pressMagistrate(world,b)
  world.remove(a)
  assert.equal(b.doing,undefined)
 }
 {
  const {world,a,b}=makeMagistrate(true)
  pressMagistrate(world,a);pressMagistrate(world,b)
  b.hp=Math.max(1,b.hp-10)
  tickDoing(world)
  assert.equal(a.doing,undefined)
  assert.equal(b.doing,undefined)
 }
})

test('wire state for Regatta and Magistrate stays compact and never leaks internal fields',()=>{
 {
  const {world,a,b}=makeRegatta(true)
  const base=JSON.stringify(world.snap().players).length
  pressRegatta(world,a);pressRegatta(world,b)
  const snap=world.snap()
  const aSnap=snap.players.find(p=>p.id===a.id)
  assert.equal(aSnap._pairHp,undefined)
  assert.ok(JSON.stringify(snap.players).length-base<420,'compact race snapshot delta')
 }
 {
  const {world,a,b}=makeMagistrate(true)
  const base=JSON.stringify(world.snap().players).length
  pressMagistrate(world,a);pressMagistrate(world,b)
  const snap=world.snap()
  const aSnap=snap.players.find(p=>p.id===a.id)
  assert.equal(aSnap._pairHp,undefined)
  assert.ok(JSON.stringify(snap.players).length-base<420,'compact witness snapshot delta')
 }
})

test("mounted rider is told Dismount first at a pair mark without opening a wait",()=>{
 const {world,a,events}=makeMagistrate(true)
 a.travel.ride="horse"
 events.length=0
 pressMagistrate(world,a)
 assert.equal(a.pair,undefined)
 assert.equal(a.doing,undefined)
 assert.equal(a.goods.trailbread,2)
 assert.ok(events.some(e=>e.type==="notice"&&e.only===a.id&&e.text==="Dismount first."))
})
