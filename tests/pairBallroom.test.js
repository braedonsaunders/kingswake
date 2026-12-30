import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {siteAction} from '../server/places.js'
import {doingAction,tickDoing} from '../server/doing.js'
import {leavePair} from '../server/pair.js'
import {siteById,markAt} from '../shared/sites.js'
import {pairOfferFor,pairSpotLabel,MAX_PAIR_WAIT} from '../shared/pair.js'
import {tidings} from '../shared/tidings.js'
import {moving,waltzPose} from '../src/wonders/motion.js'
import {weatherAt} from '../shared/skies.js'

const ballroom=siteById.get('pine-ballroom')
const danceMark=ballroom.marks.find(m=>m.id==='do.dance')

function clearNight(){
 for(let t=1650;t<1650+2400*12;t+=2400){
  if(weatherAt(t,ballroom.x,ballroom.z).rain<.1)return t
 }
 return 1650
}

function makeRoom(two=true){
 const events=[],world=new World(undefined,m=>events.push(m))
 world.w.time=clearNight()
 const at=markAt(ballroom,danceMark,world.w.time,world.w)
 const a=world.add('alice','Alice')
 a.first={s:9};a.travel={x:at.x-1.2,y:at.y,z:at.z+.8,yaw:0,pitch:0,steps:0}
 let b=null
 if(two){
  b=world.add('ben','Ben')
  b.first={s:9};b.travel={x:at.x+4.8,y:at.y,z:at.z+3.2,yaw:0,pitch:0,steps:0}
 }
 return {world,a,b,at,events}
}

const pressDance=(world,p)=>siteAction(world,p,{site:ballroom.id,mark:danceMark.id})

test('two unrelated players pair at the Ballroom without a clan and dance face to face',()=>{
 const {world,a,b}=makeRoom(true)
 // No clan relationship between Alice and Ben.
 assert.ok(!a.kin?.includes(b.id)&&!b.kin?.includes(a.id))

 // Alice steps onto the floor and opens the handshake.
 pressDance(world,a)
 assert.ok(a.pair,'host enters waiting state')
 assert.equal(a.pair.s,ballroom.id)
 assert.equal(a.pair.m,danceMark.id)
 assert.ok(a.pair.u-world.w.time<=MAX_PAIR_WAIT,'wait never exceeds 10 s')
 assert.equal(a.sign?.k,'wave')

 // Ben gets the passing prompt from his side without needing a clan.
 const snap=world.snap()
 const bSnap=snap.players.find(p=>p.id===b.id)
 const sent=[]
 const pass=pairOfferFor({p:bSnap,w:snap.w,players:snap.players},bSnap.travel,(t,m)=>sent.push([t,m]))
 assert.ok(pass,'second player receives passing prompt')
 assert.equal(pass.text,'Dance with Alice')
 pass.go()
 assert.deepEqual(sent,[['site',{site:ballroom.id,mark:danceMark.id}]])

 // Ben accepts: both start the synchronized waltz immediately.
 world.w.time+=1.2
 pressDance(world,b)
 assert.equal(a.pair,undefined)
 assert.equal(b.pair,undefined)
 assert.equal(a.doing?.k,'dance')
 assert.equal(b.doing?.k,'dance')
 assert.equal(a.doing.track.pair,b.id)
 assert.equal(b.doing.track.pair,a.id)
 assert.equal(a.doing.track.start,b.doing.track.start)
 assert.equal(a.doing.track.until,b.doing.track.until)
 assert.equal(a.doing.track.slot,b.doing.track.slot)
 assert.notEqual(a.doing.track.role,b.doing.track.role)
 assert.ok(a.tales.includes('ballroom-eighth'))
 assert.ok(b.tales.includes('ballroom-eighth'))

 // Mid-waltz: both stay 1.56 m apart, face to face, inside the maple floor.
 const tMid=a.doing.track.start+3.5
 const pa=moving(a,tMid),pb=moving(b,tMid)
 const dist=Math.hypot(pb.x-pa.x,pb.z-pa.z)
 assert.ok(Math.abs(dist-1.56)<.02,'partner span '+dist)
 const toB=[(pb.x-pa.x)/dist,(pb.z-pa.z)/dist]
 const fwdA=[Math.sin(pa.yaw),-Math.cos(pa.yaw)]
 const fwdB=[Math.sin(pb.yaw),-Math.cos(pb.yaw)]
 assert.ok(fwdA[0]*toB[0]+fwdA[1]*toB[1]>.999,'Alice faces Ben')
 assert.ok(fwdB[0]*-toB[0]+fwdB[1]*-toB[1]>.999,'Ben faces Alice')
 for(const q of [pa,pb]){
  assert.ok(Math.abs(q.x-ballroom.x)<5.5&&Math.abs(q.z-ballroom.z)<5.5,'stays on maple floor')
 }
})

test('solo fallback with Beatrice Cowl works alone, on second E press, and after 10 s cap',()=>{
 // 1. Completely alone -> immediate solo waltz with Beatrice Cowl.
 {
  const {world,a}=makeRoom(false)
  pressDance(world,a)
  assert.equal(a.pair,undefined)
  assert.equal(a.doing?.track?.solo,'beatrice')
  const tMid=a.doing.track.start+2.5
  const pa=moving(a,tMid)
  const beatrice=waltzPose(ballroom,danceMark.doing,a.doing.track,tMid,1)
  const d=Math.hypot(beatrice.x-pa.x,beatrice.z-pa.z)
  assert.ok(Math.abs(d-1.56)<.02,'Beatrice waltzes face to face')
 }

 // 2. Another player nearby, waiter presses E a second time -> immediate solo fallback.
 {
  const {world,a}=makeRoom(true)
  pressDance(world,a)
  assert.ok(a.pair)
  world.w.time+=.5
  const snap=world.snap(),aSnap=snap.players.find(p=>p.id===a.id)
  const label=pairSpotLabel({p:aSnap,w:snap.w,players:snap.players},ballroom,danceMark)
  assert.ok(label.includes('Dance with Beatrice Cowl'))
  pressDance(world,a)
  assert.equal(a.pair,undefined)
  assert.equal(a.doing?.track?.solo,'beatrice')
 }

 // 3. Nobody waits more than 10 s -> auto-starts with Beatrice at <= 10 s.
 {
  const {world,a}=makeRoom(true)
  pressDance(world,a)
  const startedAt=world.w.time
  assert.ok(a.pair.u-startedAt<=10)
  world.w.time=startedAt+9.5
  tickDoing(world)
  assert.ok(a.pair,'still waiting before 10 s')
  world.w.time=startedAt+10
  tickDoing(world)
  assert.equal(a.pair,undefined,'never waits longer than 10 s')
  assert.equal(a.doing?.track?.solo,'beatrice')
 }
})

test('walking away, stepping off, disconnecting and being attacked free both players at once',()=>{
 // Walking away while waiting cancels the offer cleanly.
 {
  const {world,a,at}=makeRoom(true)
  pressDance(world,a)
  assert.ok(a.pair)
  a.travel.x=at.x+8
  tickDoing(world)
  assert.equal(a.pair,undefined)
  assert.equal(a.doing,undefined)
 }

 // Walking away while dancing frees both partners on the same tick.
 {
  const {world,a,b}=makeRoom(true)
  pressDance(world,a);world.w.time+=.5;pressDance(world,b)
  assert.ok(a.doing&&b.doing)
  a.travel.x+=5
  tickDoing(world)
  assert.equal(a.doing,undefined)
  assert.equal(b.doing,undefined)
 }

 // Pressing E to step off frees both partners immediately.
 {
  const {world,a,b}=makeRoom(true)
  pressDance(world,a);world.w.time+=.5;pressDance(world,b)
  doingAction(world,b,{})
  assert.equal(a.doing,undefined)
  assert.equal(b.doing,undefined)
 }

 // Disconnecting frees the remaining partner immediately.
 {
  const {world,a,b}=makeRoom(true)
  pressDance(world,a);world.w.time+=.5;pressDance(world,b)
  world.remove(a)
  assert.equal(b.doing,undefined)
 }

 // Being attacked (hp loss or roadThreat or direct hit) frees both immediately.
 {
  const {world,a,b}=makeRoom(true)
  pressDance(world,a);world.w.time+=.5;pressDance(world,b)
  b.hp-=15
  tickDoing(world)
  assert.equal(a.doing,undefined)
  assert.equal(b.doing,undefined)
 }
 {
  const {world,a,b}=makeRoom(true)
  pressDance(world,a);world.w.time+=.5;pressDance(world,b)
  world.w.province.enemies.push({id:999,hp:40,x:a.travel.x+2,z:a.travel.z,y:a.travel.y})
  tickDoing(world)
  assert.equal(a.doing,undefined)
  assert.equal(b.doing,undefined)
 }
 {
  const {world,a,b}=makeRoom(true)
  pressDance(world,a);world.w.time+=.5;pressDance(world,b)
  leavePair(world,a,'attack')
  assert.equal(a.doing,undefined)
  assert.equal(b.doing,undefined)
 }
})

test('passing prompt never steals E from the wheel, a door, or a person at hand',()=>{
 const {world,a,b}=makeRoom(true)
 pressDance(world,a)
 const snap=world.snap(),bSnap=snap.players.find(p=>p.id===b.id)
 const g={p:bSnap,w:snap.w,players:snap.players}
 const choose=own=>own&&!own.soft?own:pairOfferFor(g,bSnap.travel,()=>({}))||own

 // Wheel, door, or person at hand (all non-soft atHand offers) always win.
 const wheel={text:'Cast off Sloop',go:()=>{}}
 const door={text:'Open door',go:()=>{}}
 const person={text:'Beatrice Cowl · Dance mistress',who:{id:'beatrice'},go:()=>{}}
 assert.equal(choose(wheel),wheel)
 assert.equal(choose(door),door)
 assert.equal(choose(person),person)

 // Soft offer or empty atHand allows the passing prompt through.
 const soft={soft:true,text:'Row out to Sloop',go:()=>{}}
 assert.equal(choose(soft).text,'Dance with Alice')
 assert.equal(choose(null).text,'Dance with Alice')

 // Aboard ship / on steamer deck / riding never receives the foot passing prompt.
 assert.equal(pairOfferFor(g,{...bSnap.travel,aboard:true},()=>{}),null)
 assert.equal(pairOfferFor(g,{...bSnap.travel,deck:{id:'augusta'}},()=>{}),null)
 assert.equal(pairOfferFor(g,{...bSnap.travel,ride:'cart'},()=>{}),null)
})

test('state sent to others stays small and never leaks internal fields',()=>{
 const {world,a,b}=makeRoom(true)
 const far=world.add('far','Far')
 far.first={s:9};far.travel={x:ballroom.x+4000,y:10,z:ballroom.z+4000,yaw:0,pitch:0,steps:0}

 const feed=tidings()
 const viewNear=feed.view(b.id)
 const viewFar=feed.view(far.id)
 feed.look(world.snap())
 const rev0=feed.rev
 feed.welcome(viewNear)
 feed.welcome(viewFar)

 pressDance(world,a)
 const snap1=world.snap()
 // Internal HP tracker is stripped from snapshots.
 assert.equal('_pairHp' in snap1.players.find(p=>p.id===a.id),false)
 feed.look(snap1)
 const nearMsg=feed.since(rev0,viewNear)
 const farMsg=feed.since(rev0,viewFar)
 assert.ok(nearMsg.length<320,'compact nearby offer delta: '+nearMsg.length+' B')
 assert.ok(!nearMsg.includes('"sites"'),'waiting offer does not resend province.sites')
 assert.ok(!farMsg.includes('"pair"'),'far player does not receive pair offer')

 world.w.time+=1
 const rev1=feed.rev
 pressDance(world,b)
 feed.look(world.snap())
 const pairMsg=feed.since(rev1,viewNear)
 assert.ok(JSON.stringify(a.doing).length<200,'compact paired doing payload')
 assert.ok(pairMsg.length<600,'compact paired state delta: '+pairMsg.length+' B')
})
