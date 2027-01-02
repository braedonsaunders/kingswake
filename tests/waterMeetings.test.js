import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {tidings} from '../shared/tidings.js'
import {COOL_MIN,HAT_OWNER_DELAY,LOON_RACE_DIST,LOON_RACE_TIME,MAX_STORM_WAVE,MAX_WAVE,NEW_PLAYER_SECONDS,QUIET_SECONDS,TEARAFT_SOLO_DELAY,canMeetAction,isMeetingNight,meetingAt,meetingPrompt,meetingSea} from '../shared/waterMeetings.js'
import {initWaterMeetings,meetingAction,spawnWaterMeeting,tickWaterMeetings,waterMeetings} from '../server/waterMeetings.js'

// Open deep water in central Lake Nipissing well clear (>1.5 km) of any site, port, or reserve.
const OPEN_X=4200,OPEN_Z=-2600

function makeRng(seed=1337){
 let a=seed>>>0
 return ()=>{
  a=(a+0x6d2b79f5)>>>0
  let t=Math.imul(a^(a>>>15),1|a)
  t=(t+Math.imul(t^(t>>>7),61|t))^t
  return ((t^(t>>>14))>>>0)/4294967296
 }
}

function openWorld(seed=1337){
 const events=[]
 const world=new World(null,m=>events.push(m))
 // Keep weather and RNG fully deterministic so tests never depend on chance.
 initWaterMeetings(world,{rng:makeRng(seed),sea:()=>0.45})
 return {world,events}
}

function putRower(world,key,name,x,z,yaw=0,v=3.5){
 const p=world.add(key,name)
 const id='sk:'+p.id
 world.w.province.skiffs??={}
 world.w.province.skiffs[id]={x,z,yaw,y:0,v,l:0,r:0,at:world.w.time}
 p.travel={x,z,y:-.5,yaw,pitch:0,row:id,seat:0,swim:false}
 return p
}

function advance(world,seconds){
 const steps=Math.round(seconds*10)
 for(let i=0;i<steps;i++){
  world.w.time=Math.round((world.w.time+.1)*10)/10
  tickWaterMeetings(world)
 }
}

test('water meetings live nowhere in world.save()',()=>{
 const {world}=openWorld()
 const p=putRower(world,'a','Alice',OPEN_X,OPEN_Z)
 world.waterMeetings.newUntil.delete(p.id)
 spawnWaterMeeting(world,p,'moose',{dist:100})
 assert.equal(waterMeetings(world).length,1)
 const saved=world.save()
 assert.equal(saved.meetings,undefined)
 assert.equal(saved.waterMeetings,undefined)
 assert.equal(saved.w.meetings,undefined)
 assert.equal(saved.w.waterMeetings,undefined)
 assert.equal(JSON.stringify(saved).includes('wm1'),false)
})

test('the meetings read the forecast of the lake itself, calm at one hour and rough at another',()=>{
 const heights=Array.from({length:160},(_,i)=>meetingSea({time:i*15},OPEN_X,OPEN_Z))
 assert.ok(Math.min(...heights)<.3,'calm '+Math.min(...heights))
 assert.ok(Math.max(...heights)>.6,'rough '+Math.max(...heights))
})

test('new player 10-minute grace blocks meetings until 600 s elapsed',()=>{
 const {world}=openWorld()
 const p=putRower(world,'newbie','Newbie',OPEN_X,OPEN_Z)
 advance(world,QUIET_SECONDS+30)
 assert.equal(waterMeetings(world).length,0,'must not spawn during first 10 minutes')
 // Advance past 600 s grace + 180 s quiet cruising.
 world.w.time=NEW_PLAYER_SECONDS+5
 world.waterMeetings.lastSweep=Math.floor(world.w.time)-1
 advance(world,QUIET_SECONDS+2)
 assert.equal(waterMeetings(world).length,1,'should spawn after grace + 3 min quiet')
})

test('two friends rowing within 400 m share one group timer and one shared meeting',()=>{
 const {world,events}=openWorld()
 const a=putRower(world,'a','Alice',OPEN_X,OPEN_Z,0,3.8)
 const b=putRower(world,'b','Bob',OPEN_X+85,OPEN_Z+40,0,3.8)
 world.waterMeetings.newUntil.clear()
 advance(world,QUIET_SECONDS+2)
 const list=waterMeetings(world)
 assert.equal(list.length,1,'friends within 400 m must share ONE meeting, not block or duplicate')
 const m=list[0]
 // Move Bob into reach of the meeting; Bob acts and BOTH Alice and Bob receive the notice.
 const at=meetingAt(m,world.w.time)
 world.w.province.skiffs[b.travel.row].x=at.x-8
 world.w.province.skiffs[b.travel.row].z=at.z
 world.w.province.skiffs[a.travel.row].x=at.x-60
 world.w.province.skiffs[a.travel.row].z=at.z
 events.length=0
 meetingAction(world,b,{type:'meeting',id:m.id})
 const notices=events.filter(e=>e.type==='meeting')
 assert.equal(notices.length,2,'both friends nearby must see the shared reaction')
 assert.deepEqual(new Set(notices.map(e=>e.only)),new Set([a.id,b.id]))
})

test('guards: storm > 1.2 m, race, fight, and port within 400 m block spawning',()=>{
 // 1. Storm > 1.2 m permits ONLY stormSafe meetings (kite); gale > 2.2 m blocks all!
 {
  const {world}=openWorld()
  const p=putRower(world,'a','Alice',OPEN_X,OPEN_Z)
  world.waterMeetings.newUntil.clear()
  world.waterMeetings.sea=()=>MAX_WAVE+.25
  advance(world,QUIET_SECONDS+10)
  const list=waterMeetings(world)
  assert.ok(list.length<=1)
  if(list.length)assert.equal(list[0].kind,'kite','waves > 1.2 m must allow only stormSafe meetings')
 }
 {
  const {world}=openWorld()
  const p=putRower(world,'a','Alice',OPEN_X,OPEN_Z)
  world.waterMeetings.newUntil.clear()
  world.waterMeetings.sea=()=>MAX_STORM_WAVE+.2
  advance(world,QUIET_SECONDS+10)
  assert.equal(waterMeetings(world).length,0,'extreme gale > 2.2 m must block all meetings')
 }
 // 2. Active race
 {
  const {world}=openWorld()
  const p=putRower(world,'a','Alice',OPEN_X,OPEN_Z)
  world.waterMeetings.newUntil.clear()
  p.race={course:'test'}
  advance(world,QUIET_SECONDS+10)
  assert.equal(waterMeetings(world).length,0,'active race must block meetings')
 }
 // 3. Nearby fleet enemy (< 400 m)
 {
  const {world}=openWorld()
  const p=putRower(world,'a','Alice',OPEN_X,OPEN_Z)
  world.waterMeetings.newUntil.clear()
  world.w.fleet={enemies:[{id:1,hp:50,x:OPEN_X+150,z:OPEN_Z}]}
  advance(world,QUIET_SECONDS+10)
  assert.equal(waterMeetings(world).length,0,'nearby fight must block meetings')
 }
 // 4. Port within 400 m
 {
  const {world}=openWorld()
  const port=world.atlas.ports[0]
  const p=putRower(world,'a','Alice',port.x+120,port.z+60)
  world.waterMeetings.newUntil.clear()
  advance(world,QUIET_SECONDS+10)
  assert.equal(waterMeetings(world).length,0,'port within 400 m must block meetings')
 }
})

test('cooldown (4-6 min) and never same meeting kind twice in a row',()=>{
 const {world}=openWorld(4242)
 const p=putRower(world,'a','Alice',OPEN_X,OPEN_Z,0,4.0)
 world.waterMeetings.newUntil.clear()
 advance(world,QUIET_SECONDS+2)
 assert.equal(waterMeetings(world).length,1)
 let prevKind=waterMeetings(world)[0].kind
 // Expire first meeting and verify cooldown blocks immediate respawn.
 world.waterMeetings.live.clear();world.waterMeetings.dirty=true
 advance(world,COOL_MIN-30)
 assert.equal(waterMeetings(world).length,0,'cooldown must block early respawn')
 // Advance past max cooldown + quiet window across 25 consecutive spawns (including boat swaps & group expiry).
 for(let round=0;round<25;round++){
  for(let s=0;s<400&&!waterMeetings(world).length;s++)advance(world,1)
  assert.equal(waterMeetings(world).length,1,'expected spawn on round '+round)
  const kind=waterMeetings(world)[0].kind
  assert.notEqual(kind,prevKind,'must never spawn the same kind twice in a row (round '+round+')')
  prevKind=kind
  world.waterMeetings.live.clear();world.waterMeetings.dirty=true
  if(round===10){
   // Simulate switching skiffs and expiring group record: playerLastKind still prevents a repeat!
   const newSk='sk:swap'
   world.w.province.skiffs[newSk]={x:OPEN_X,z:OPEN_Z,yaw:0,y:0,v:4.0,l:0,r:0,at:world.w.time}
   p.travel.row=newSk
   world.waterMeetings.groups.clear()
  }
 }
 // Prolonged storm (>1.2 m where only kite is stormSafe): spawns kite once and never repeats it twice in a row.
 {
  const {world:sw}=openWorld(777)
  sw.waterMeetings.sea=()=>1.5
  putRower(sw,'s','Stormy',OPEN_X,OPEN_Z,0,4.0)
  sw.waterMeetings.newUntil.clear()
  advance(sw,QUIET_SECONDS+2)
  assert.equal(waterMeetings(sw).length,1)
  assert.equal(waterMeetings(sw)[0].kind,'kite')
  sw.waterMeetings.live.clear();sw.waterMeetings.dirty=true
  advance(sw,420)
  assert.equal(waterMeetings(sw).length,0,'storm-only kite must not repeat twice in a row')
 }
})

test('moose cannot be hurried and loon race awards win/loss cleanly',()=>{
 // Moose stays exact same speed after being tapped, then leaves on its own.
 {
  const {world}=openWorld()
  const p=putRower(world,'a','Alice',OPEN_X,OPEN_Z,0,3.5)
  const m=spawnWaterMeeting(world,p,'moose',{dist:15})
  const before=meetingAt(m,world.w.time)
  assert.equal(canMeetAction(m,{x:OPEN_X,z:OPEN_Z},world.w.time,false),true)
  meetingAction(world,p,{type:'meeting',id:m.id})
  const updated=waterMeetings(world)[0]
  assert.equal(updated.state,'acted')
  const after=meetingAt(updated,world.w.time+3)
  assert.equal(after.speed,before.speed,'moose must never hurry when tapped')
  assert.ok(Math.abs(after.lookBack)>0.5,'moose should glance slowly toward the boat')
 }
 // Loon race win & lose paths.
 {
  const {world,events}=openWorld()
  const p=putRower(world,'a','Alice',OPEN_X,OPEN_Z,0,4.5)
  const m=spawnWaterMeeting(world,p,'loon',{dist:18})
  meetingAction(world,p,{type:'meeting',id:m.id})
  assert.equal(waterMeetings(world)[0].state,'racing')
  // Move player across the 135 m finish line ahead of the loon.
  const rm=waterMeetings(world)[0]
  world.w.province.skiffs[p.travel.row].x=rm.rx
  world.w.province.skiffs[p.travel.row].z=rm.rz-LOON_RACE_DIST-5
  advance(world,1)
  assert.equal(waterMeetings(world)[0].state,'won')
  assert.ok(events.some(e=>e.type==='meeting'&&e.op==='won'))
 }
 {
  const {world,events}=openWorld()
  const p=putRower(world,'a','Alice',OPEN_X,OPEN_Z,0,1.0)
  const m=spawnWaterMeeting(world,p,'loon',{dist:18})
  meetingAction(world,p,{type:'meeting',id:m.id})
  advance(world,LOON_RACE_TIME+1)
  assert.equal(waterMeetings(world)[0].state,'lost')
  assert.ok(events.some(e=>e.type==='meeting'&&e.op==='lost'))
 }
})

test('tidings sends zero idle meeting diffs while meeting drifts',()=>{
 const {world}=openWorld()
 const p=putRower(world,'a','Alice',OPEN_X,OPEN_Z,0,3.5)
 const tale=tidings(()=>false)
 const view=tale.view(p.id)
 tale.look(world.snap())
 let rev=tale.rev
 spawnWaterMeeting(world,p,'moose',{dist:90})
 tale.look(world.snap())
 const spawnMsg=JSON.parse(tale.since(rev,view))
 assert.ok(spawnMsg.w?.[0]?.meetings?.length===1,'spawn must be sent once')
 rev=tale.rev
 // Next 20 ticks without interaction: ZERO meeting diff sent.
 for(let i=0;i<20;i++){
  world.w.time=Math.round((world.w.time+.1)*10)/10
  tickWaterMeetings(world)
  tale.look(world.snap())
  const diff=JSON.parse(tale.since(rev,view))
  assert.equal(diff.w?.[0]?.meetings,undefined,'drifting meeting must produce zero diff bytes')
  rev=tale.rev
 }
})

test('performance: 20 underway boats stays well under 0.05 ms per server tick',()=>{
 const {world}=openWorld()
 for(let i=0;i<20;i++){
  // Spread 20 boats across open water in 10 pairs
  const p=putRower(world,'b'+i,'Boat'+i,OPEN_X+(i%10)*700+(i>=10?90:0),OPEN_Z+(i>=10?50:0),0,3.8)
  world.waterMeetings.newUntil.delete(p.id)
 }
 // Warmup
 advance(world,5)
 // The quickest of three stretches. A busy machine slows one, not the work itself.
 const ticks=200 // 20 seconds = 200 ticks (20 full 1 Hz sweeps)
 let msPerTick=Infinity
 for(let n=0;n<3;n++){
  const t0=performance.now()
  for(let i=0;i<ticks;i++){
   world.w.time=Math.round((world.w.time+.1)*10)/10
   tickWaterMeetings(world)
  }
  msPerTick=Math.min(msPerTick,(performance.now()-t0)/ticks)
 }
 console.log(`20-boat water meetings tick: ${msPerTick.toFixed(4)} ms/tick`)
 assert.ok(msPerTick<0.05,`expected < 0.05 ms/tick with 20 boats, got ${msPerTick.toFixed(4)} ms`)
})

test('natural spawns place meetings 70-120 m ahead',()=>{
 const {world}=openWorld()
 const p=putRower(world,'a','Alice',OPEN_X,OPEN_Z,0,3.8)
 world.waterMeetings.newUntil.clear()
 for(let trial=0;trial<6;trial++){
  world.waterMeetings.live.clear();world.waterMeetings.dirty=true
  if(trial)world.w.time+=400
  for(const g of world.waterMeetings.groups.values())g.quiet=QUIET_SECONDS-1
  advance(world,trial===0?QUIET_SECONDS+2:3)
  const list=waterMeetings(world)
  assert.equal(list.length,1)
  const m=list[0],at=meetingAt(m,world.w.time)
  const d=Math.hypot(at.x-OPEN_X,at.z-OPEN_Z)
  assert.ok(d>=65&&d<=135,'expected spawn 70-120 m ahead (with cross offset), got '+d.toFixed(1))
 }
})

test('sofa raft: bow pushing with normal rowing speaks at start, halfway and shore',()=>{
 const {world,events}=openWorld()
 const p=putRower(world,'a','Alice',OPEN_X,OPEN_Z,0,4.2)
 world.waterMeetings.newUntil.clear()
 const s=world.w.province.skiffs[p.travel.row]
 // Spawn sofa right ahead of skiff with target shore 90 m north
 const m=spawnWaterMeeting(world,p,'sofa',{
  x0:OPEN_X,z0:OPEN_Z-5,vx:0,vz:0,yaw:0,sx:OPEN_X,sz:OPEN_Z-95,sdist:90,seed:1
 })
 events.length=0
 // Row skiff bow up against the raft continuously toward the shore (north, -Z)
 for(let step=0;step<350;step++){
  const cur=meetingAt(world.waterMeetings.live.get(m.id),world.w.time)
  if(world.waterMeetings.live.get(m.id).state==='landed')break
  // Keep skiff bow tucked right behind the raft logs, rowing north (yaw = 0)
  s.x=cur.x;s.z=cur.z+3.6;s.yaw=0;s.v=4.0;s.l=0.9;s.r=0.9
  p.travel.x=s.x;p.travel.z=s.z
  world.w.time=Math.round((world.w.time+.1)*10)/10
  tickWaterMeetings(world)
 }
 const done=world.waterMeetings.live.get(m.id)
 assert.equal(done.state,'landed','sofa raft should land when pushed to shore')
 assert.equal(done.stage,3)
 const ops=events.filter(e=>e.type==='meeting'&&e.kind==='sofa').map(e=>e.op)
 assert.deepEqual(ops,['start','half','shore'],'should speak once at start, halfway, and shore')
 const texts=events.filter(e=>e.type==='meeting'&&e.kind==='sofa').map(e=>e.text)
 assert.equal(new Set(texts).size,3,'start, halfway, and shore lines must all be distinct')
 for(const line of texts)assert.ok(!line.includes('\u2014'),'no em dashes')
})

test('sofa raft: wakes up, looks round, and paddles off with a cushion if unfinished',()=>{
 const {world,events}=openWorld()
 const p=putRower(world,'a','Alice',OPEN_X,OPEN_Z,0,3.5)
 world.waterMeetings.newUntil.clear()
 const m=spawnWaterMeeting(world,p,'sofa',{
  x0:OPEN_X,z0:OPEN_Z-50,vx:0,vz:0,yaw:0,sx:OPEN_X,sz:OPEN_Z-180,sdist:130,ttl:60,seed:2
 })
 events.length=0
 // Advance to within SOFA_WAKE_SECS (28 s) of expiry without anyone finishing
 advance(world,34)
 const woke=world.waterMeetings.live.get(m.id)
 assert.equal(woke.state,'woke','unfinished sofa should wake up before expiry')
 const wakeEvent=events.find(e=>e.type==='meeting'&&e.kind==='sofa'&&e.op==='woke')
 assert.ok(wakeEvent,'should notify nearby players when he wakes and paddles off')
 assert.match(wakeEvent.text,/cushion/i)
 // Check kinematics: first looks round, then paddles away across the water
 const atLook=meetingAt(woke,woke.actAt+1.5)
 assert.equal(atLook.pose,'woke')
 assert.equal(atLook.paddle,0)
 const atPaddle=meetingAt(woke,woke.actAt+12)
 assert.ok(atPaddle.paddle>5,'should be actively paddling with cushion')
 assert.ok(Math.hypot(atPaddle.x-woke.px,atPaddle.z-woke.pz)>10,'raft should move away as he paddles')
})

test('floating mailbox: opens on action, drops flag, reads letter, zero idle diffs',()=>{
 const {world,events}=openWorld()
 const p=putRower(world,'a','Alice',OPEN_X,OPEN_Z,0,3.5)
 world.waterMeetings.newUntil.clear()
 const m=spawnWaterMeeting(world,p,'mailbox',{x0:OPEN_X,z0:OPEN_Z-10,vx:.25,vz:.1,yaw:.4,seed:4})
 const before=meetingAt(m,world.w.time+1)
 assert.equal(before.open,0)
 events.length=0
 meetingAction(world,p,{id:m.id})
 const after=world.waterMeetings.live.get(m.id)
 assert.equal(after.state,'acted')
 const ev=events.find(e=>e.type==='meeting'&&e.kind==='mailbox'&&e.op==='acted')
 assert.ok(ev&&ev.text.length>20,'opening mailbox should read somebody\u2019s letter')
 assert.ok(!ev.text.includes('\u2014'),'no em dashes')
 const opened=meetingAt(after,after.actAt+2)
 assert.equal(opened.open,1,'mailbox door should swing open and red flag drop')
 // Cannot be opened a second time
 events.length=0
 meetingAction(world,p,{id:m.id})
 assert.equal(events.length,0)
})

test('lost hat: pick up floating hat, bareheaded owner arrives later, return restores hat',()=>{
 const {world,events}=openWorld()
 const p=putRower(world,'a','Alice',OPEN_X,OPEN_Z,0,3.8)
 world.waterMeetings.newUntil.clear()
 const s=world.w.province.skiffs[p.travel.row]
 const m=spawnWaterMeeting(world,p,'hat',{x0:OPEN_X,z0:OPEN_Z-12,vx:.2,vz:-.1,yaw:.3,seed:0})
 assert.equal(meetingAt(m,world.w.time).phase,'hat')
 assert.match(meetingPrompt(m,false),/hat/i)

 // Beat 1: Fish hat out of the water
 events.length=0
 meetingAction(world,p,{id:m.id})
 const seeking=world.waterMeetings.live.get(m.id)
 assert.equal(seeking.state,'seeking')
 assert.equal(meetingAt(seeking,world.w.time).hidden,true,'hat is aboard while waiting for owner')
 const pickEv=events.find(e=>e.type==='meeting'&&e.kind==='hat'&&e.op==='picked')
 assert.ok(pickEv&&pickEv.text.length>20,'picking hat should show stitched name inside brim')
 assert.ok(!pickEv.text.includes('\u2014'),'no em dashes')

 // Advance past HAT_OWNER_DELAY (22 s): bareheaded owner spawns ahead in his rowing skiff
 advance(world,HAT_OWNER_DELAY+2)
 const ownerM=world.waterMeetings.live.get(m.id)
 assert.equal(ownerM.state,'owner','owner should arrive searching after delay')
 const atOwner=meetingAt(ownerM,world.w.time)
 assert.equal(atOwner.phase,'owner')
 assert.equal(atOwner.hidden,false)
 assert.match(meetingPrompt(ownerM,false),/return/i)

 // Zero idle tidings diffs while bareheaded owner rows across searching
 const tale=tidings(()=>false)
 const view=tale.view(p.id)
 tale.look(world.snap())
 tale.since(0,view)
 let rev=tale.rev
 for(let i=0;i<15;i++){
  world.w.time=Math.round((world.w.time+.1)*10)/10
  tickWaterMeetings(world)
  tale.look(world.snap())
  const diff=JSON.parse(tale.since(rev,view))
  assert.equal(diff.w?.[0]?.meetings,undefined,'owner rowing should send zero idle diffs')
  rev=tale.rev
 }

 // Beat 2: Row up to the bareheaded owner and return his hat
 const curOwner=meetingAt(ownerM,world.w.time)
 s.x=curOwner.x;s.z=curOwner.z+10;p.travel.x=s.x;p.travel.z=s.z
 events.length=0
 meetingAction(world,p,{id:m.id})
 const returned=world.waterMeetings.live.get(m.id)
 assert.equal(returned.state,'returned')
 const retEv=events.find(e=>e.type==='meeting'&&e.kind==='hat'&&e.op==='returned')
 assert.ok(retEv&&retEv.text.length>20,'returning hat should thank the finder')
 assert.ok(!retEv.text.includes('\u2014'),'no em dashes')
 assert.notEqual(pickEv.text,retEv.text)
 const atDone=meetingAt(returned,returned.actAt+5)
 assert.equal(atDone.phase,'returned')
 assert.equal(atDone.restored,1)
})

test('mist fiddle: hovers playing in ring, claps trigger courtly bow and dissolve',()=>{
 const {world,events}=openWorld()
 const p=putRower(world,'a','Alice',OPEN_X,OPEN_Z,0,3.5)
 world.waterMeetings.newUntil.clear()
 const m=spawnWaterMeeting(world,p,'mist',{x0:OPEN_X,z0:OPEN_Z-14,vx:.1,vz:.05,yaw:.2,seed:1})
 const before=meetingAt(m,world.w.time+1)
 assert.equal(before.playing,true)
 assert.equal(before.bow,0)
 assert.equal(before.dissolve,0)

 // Zero idle tidings diffs while mist ring drifts & plays
 const tale=tidings(()=>false)
 const view=tale.view(p.id)
 tale.look(world.snap())
 tale.since(0,view)
 let rev=tale.rev
 for(let i=0;i<15;i++){
  world.w.time=Math.round((world.w.time+.1)*10)/10
  tickWaterMeetings(world)
  tale.look(world.snap())
  const diff=JSON.parse(tale.since(rev,view))
  assert.equal(diff.w?.[0]?.meetings,undefined,'drifting mist ring should send zero idle diffs')
  rev=tale.rev
 }

 // Clap for the unseen fiddler
 events.length=0
 meetingAction(world,p,{id:m.id})
 const acted=world.waterMeetings.live.get(m.id)
 assert.equal(acted.state,'acted')
 const ev=events.find(e=>e.type==='meeting'&&e.kind==='mist'&&e.op==='acted')
 assert.ok(ev&&ev.text.length>20,'clapping should show the unseen fiddle bowing')
 assert.ok(!ev.text.includes('\u2014'),'no em dashes')

 const atBow=meetingAt(acted,acted.actAt+1.6)
 assert.equal(atBow.playing,false)
 assert.ok(atBow.bow>0.5,'fiddle should dip in a courtly bow after clap')
 const atDissolve=meetingAt(acted,acted.actAt+8.5)
 assert.ok(atDissolve.dissolve>0.5,'mist ring should dissolve smoothly after the bow')
})

test('moose turns calmly away and snorts if a boat crowds within 8 m',()=>{
 const {world,events}=openWorld()
 const p=putRower(world,'a','Alice',OPEN_X,OPEN_Z,0,2.0)
 const m=spawnWaterMeeting(world,p,'moose',{x0:OPEN_X,z0:OPEN_Z-14,vx:1.45,vz:0,yaw:Math.PI/2,seed:11})
 const origYaw=m.yaw
 // Move skiff within 6 m of moose and tick server.
 world.w.province.skiffs[p.travel.row].x=m.x0
 world.w.province.skiffs[p.travel.row].z=m.z0+6
 advance(world,1)
 const after=waterMeetings(world).find(o=>o.id===m.id)
 assert.ok(after.turnAt>0,'moose records turnAt when crowded within 9.5 m')
 assert.ok(after.snortAt>0,'moose records snortAt when crowded')
 assert.notEqual(after.yaw,origYaw,'moose angles away from crowding boat')
 const spd=Math.hypot(after.vx,after.vz)
 assert.ok(Math.abs(spd-1.45)<.05,'moose keeps unhurried pace while turning away')
 assert.ok(events.some(e=>e.kind==='moose'&&e.op==='shy'&&e.sound==='huff'),'moose emits snort event')
})

test('night paper lanterns: spawns only at night, lights lead lantern cleanly, zero idle diffs',()=>{
 const {world,events}=openWorld()
 assert.equal(isMeetingNight(600),false,'midday must not be night')
 assert.equal(isMeetingNight(1800),true,'midnight must be night')
 world.w.time=1800
 const p=putRower(world,'a','Alice',OPEN_X,OPEN_Z,0,3.2)
 const tale=tidings(()=>false),view=tale.view(p.id)
 const m=spawnWaterMeeting(world,p,'lanterns',{dist:16,seed:4})
 tale.look(world.snap());tale.since(0,view);const rev=tale.rev
 advance(world,6)
 tale.look(world.snap())
 assert.equal(JSON.parse(tale.since(rev,view)).w?.[0]?.meetings,undefined,'lanterns must send zero idle tidings diffs')
 assert.equal(meetingAt(m,world.w.time).lit,0)
 meetingAction(world,p,{type:'meeting',id:m.id})
 const litM=waterMeetings(world).find(o=>o.id===m.id)
 assert.equal(litM.state,'acted')
 const ev=events.find(e=>e.kind==='lanterns'&&e.op==='acted')
 assert.ok(ev&&ev.text.length>20&&!ev.text.includes('\u2014'))
 assert.ok(meetingAt(litM,world.w.time+2).lit>.95,'lead lantern illuminates smoothly')
})

test('balanced tea raft: two boats steady opposite sides for a level pour, plus solo fallback',()=>{
 {
  const {world,events}=openWorld()
  const a=putRower(world,'a','Alice',OPEN_X-6,OPEN_Z,0,1.5)
  const b=putRower(world,'b','Bob',OPEN_X+6,OPEN_Z,0,1.5)
  a.hp=70;b.hp=75
  const m=spawnWaterMeeting(world,a,'tearaft',{x0:OPEN_X,z0:OPEN_Z,vx:.1,vz:0,yaw:0,seed:2})
  meetingAction(world,a,{type:'meeting',id:m.id})
  const held=waterMeetings(world).find(o=>o.id===m.id)
  assert.equal(held.state,'holding')
  assert.equal(held.holdBy,a.id)
  assert.ok(meetingPrompt(held,false,b.id,world.w.time).includes('far side'),'second boat sees level prompt')
  assert.equal(canMeetAction(held,{x:OPEN_X-6,z:OPEN_Z},world.w.time,false,a.id),false,'first boat waits briefly before solo fallback')
  events.length=0
  meetingAction(world,b,{type:'meeting',id:m.id})
  const done=waterMeetings(world).find(o=>o.id===m.id)
  assert.equal(done.state,'poured')
  assert.equal(a.hp,85,'Alice healed on shared tea toast')
  assert.equal(b.hp,90,'Bob healed on shared tea toast')
  const notices=events.filter(e=>e.kind==='tearaft'&&e.op==='poured')
  assert.equal(notices.length,2,'both boats receive the shared toast')
  assert.ok(notices[0].text.includes('Alice')&&notices[0].text.includes('Bob')&&!notices[0].text.includes('\u2014'))
  const atPour=meetingAt(done,world.w.time+1.5)
  assert.ok(atPour.level>.95&&atPour.pour>.5,'raft levels out and pours cleanly')
 }
 {
  const {world,events}=openWorld()
  const a=putRower(world,'a','Alice',OPEN_X-6,OPEN_Z,0,1.5)
  const m=spawnWaterMeeting(world,a,'tearaft',{x0:OPEN_X,z0:OPEN_Z,vx:.1,vz:0,yaw:0,seed:3})
  meetingAction(world,a,{type:'meeting',id:m.id})
  advance(world,TEARAFT_SOLO_DELAY+.5)
  const held=waterMeetings(world).find(o=>o.id===m.id)
  assert.equal(canMeetAction(held,{x:OPEN_X-6,z:OPEN_Z},world.w.time,false,a.id),true)
  meetingAction(world,a,{type:'meeting',id:m.id})
  const solo=waterMeetings(world).find(o=>o.id===m.id)
  assert.equal(solo.state,'solo')
  assert.ok(events.some(e=>e.kind==='tearaft'&&e.op==='solo'&&!e.text.includes('\u2014')))
 }
})

test('birch-towing beaver and storm-capable box-kite: actions, kinematics, zero idle diffs',()=>{
 {
  const {world,events}=openWorld()
  const p=putRower(world,'a','Alice',OPEN_X,OPEN_Z,0,3.0)
  const tale=tidings(()=>false),view=tale.view(p.id)
  const m=spawnWaterMeeting(world,p,'beaver',{dist:15,seed:7})
  tale.look(world.snap());tale.since(0,view);const rev=tale.rev
  advance(world,5)
  tale.look(world.snap())
  assert.equal(JSON.parse(tale.since(rev,view)).w?.[0]?.meetings,undefined)
  meetingAction(world,p,{type:'meeting',id:m.id})
  const acted=waterMeetings(world).find(o=>o.id===m.id)
  assert.equal(acted.state,'acted')
  assert.ok(meetingAt(acted,world.w.time+1.4).slap>.5,'beaver lifts tail for slap')
  assert.ok(meetingAt(acted,world.w.time+1.9).splash>.5,'beaver throws tail-slap spray')
  assert.ok(events.some(e=>e.kind==='beaver'&&e.op==='acted'&&!e.text.includes('\u2014')))
 }
 {
  const {world,events}=openWorld()
  const p=putRower(world,'a','Alice',OPEN_X,OPEN_Z,0,3.0)
  const tale=tidings(()=>false),view=tale.view(p.id)
  const m=spawnWaterMeeting(world,p,'kite',{dist:15,seed:9})
  tale.look(world.snap());tale.since(0,view);const rev=tale.rev
  advance(world,5)
  tale.look(world.snap())
  assert.equal(JSON.parse(tale.since(rev,view)).w?.[0]?.meetings,undefined)
  meetingAction(world,p,{type:'meeting',id:m.id})
  const acted=waterMeetings(world).find(o=>o.id===m.id)
  assert.equal(acted.state,'acted')
  assert.ok(meetingAt(acted,world.w.time+3.5).dip>.95,'kite reels smoothly down to read note')
  assert.ok(meetingAt(acted,world.w.time+11).dip<.05,'kite climbs back up into the breeze')
  assert.ok(events.some(e=>e.kind==='kite'&&e.op==='acted'&&!e.text.includes('\u2014')))
 }
})
