import test from 'node:test'
import assert from 'node:assert/strict'
import {followRide} from '../src/rideMotion.js'
import {followHull} from '../src/followHull.js'
import {Group,Vector3} from 'three'
import {makePerson} from '../src/people.js'
import {pivot,approachFriend} from '../src/peerPose.js'
import {angleRod,onRod} from '../src/rodGrip.js'
import {ship} from '../src/dress.js'
import {tread} from '../src/tread.js'
import {heed,tidings} from '../shared/tidings.js'
import {offset} from '../shared/navy.js'

// WebSockets preserve order. Vary transit time, and miss one in fifty
// reports as happens when the browser's socket backs up.
for(const delay of [50,100,200])test('remote movement at '+delay+' ms and 2% missed reports',()=>{
 const t=tidings(),view=t.view(1),at={x:0,y:0,z:0,yaw:0,pitch:0,roll:0}
 const a={id:1,travel:at},p={id:2,travel:{...at}},s={id:3,ship:{id:3,...at,speed:12,sway:0,turn:0,active:true}}
 const ride=(kind,v)=>({...at,v,kind,turn:0})
 const vehicles={4:ride('horse',13),5:ride('wagon',24)}
 const snap={w:{time:0,province:{builds:[],vehicles}},players:[a,p,s]}
 const actors=[{}, {...at},{at:{...at}},{at:{...at}}],speed=[3,12,13,24]
 const queue=[],dt=1/60
 let state,last,rev=0,clock,missed=0
 for(let frame=0;frame<1200;frame++){
  const now=frame*dt
  if(frame%6===0){
   const n=frame/6
   p.travel.z=-3*now;s.ship.z=-12*now
   for(const v of Object.values(vehicles))v.z=-v.v*now
   snap.w.time=now;t.look(snap)
   if(n%50===23)missed++
   else{
    const text=rev?t.since(rev,view):JSON.stringify({...t.welcome(view),rev:t.rev})
    queue.push({at:now+delay/1000+(n%4)*.009,m:JSON.parse(text)});rev=t.rev
   }
  }
  while(queue[0]?.at<=now){
   state=heed(state,queue.shift().m);assert.ok(state)
   clock={stamp:state.w.time}
  }
  if(!state)continue
  clock.time=now
  const lag=now-delay/1000-clock.stamp,ship=state.players[2].ship
  const walker=tread(actors[0],state.players[1].travel,clock)
  followHull(actors[1],ship,offset(ship,0,-ship.speed*lag),1,lag,dt,false)
  for(const i of [2,3])followRide(actors[i],state.w.province.vehicles[i+2],null,dt,now)
  const positions=[walker.z,actors[1].z,actors[2].at.z,actors[3].at.z]
  if(now>1)for(const [i,z] of positions.entries()){
   const step=(last[i]-z)/(speed[i]*dt)
   assert.ok(step>=-.01&&step<2.6,'actor '+i+' step '+step)
   assert.ok(Math.abs(z/speed[i]+now-delay/1000)<.27,'actor '+i+' behind')
  }
  last=positions
 }
 assert.equal(missed,4)
})

test('a friend turns the short way and rises between the same two reports',()=>{
 const o={},q={x:0,y:2,z:0,yaw:Math.PI-.2},w={time:0,stamp:0}
 tread(o,q,w)
 const s=tread(o,{...q,x:1,yaw:-Math.PI+.2},{time:.05,stamp:.1},3,1)
 assert.ok(Math.abs(s.yaw-Math.PI)<1e-6)
 assert.ok(Math.abs(s.x-.5)<1e-6&&Math.abs(s.lift-.5)<1e-6)
 assert.equal(s.y,2)
})

test('a stalled frame splits a step or take-off and catches up to the newest feet',()=>{
 const at=new Vector3(),q={x:.9,y:0,z:0}
 for(let frame=0;frame<25;frame++){
  if(frame===2){q.x=.5;q.y=5}
  const last=at.clone()
  approachFriend(at,q,.1)
  assert.ok(last.distanceTo(at)<.3)
 }
 assert.deepEqual(at.toArray(),[.5,5.1,0])
 approachFriend(at,{x:600,y:1,z:10})
 assert.equal(at.x,600)
})

test('the captain leaves the wheel to fish or fly without a second body on deck',()=>{
 const s={id:1,active:true},p={id:1,ship:s},q={id:2,ship:s},g={p:q,players:[p,q]}
 assert.equal(ship(g,s).steer,p)
 p.fishing={rail:{x:1,y:2,z:3}}
 const cast=ship(g,s)
 assert.equal(cast.steer,null)
 assert.equal(cast.angler,p)
 assert.deepEqual(cast.others,[q])
 s.wheel=q.id
 assert.equal(ship(g,s).steer,q)
 assert.equal(ship(g,s).others[0].deckhand,p.fishing.rail)
 delete s.wheel;delete p.fishing;p.soar=true
 assert.equal(ship(g,s).away,true)
 assert.deepEqual(ship(g,s).others,[q])
})

test('the backswing raises the wrist before the float has a position',()=>{
 const o=makePerson('player'),rod=new Group()
 function grip(phase,age){
  const f={phase,at:800}
  o.update(2,0,0,false,{tool:'hands'})
  angleRod(o,f,2,800+age)
  assert.ok(onRod(rod,f))
  return o.bones.hand1.getWorldPosition(new Vector3())
 }
 const high=grip('wind',.4)
 assert.ok(grip('flight',0).distanceTo(high)<.001)
 assert.ok(high.y>grip('flight',.2).y+.12)
})

test('a rod stays in the hand when the ship heels and the fish pulls',()=>{
 const o=makePerson('player'),rod=new Group(),deck=new Group()
 deck.add(o.group)
 o.group.scale.setScalar(.93)
 for(let i=0;i<20;i++){
  const f={phase:'fight',run:i>9}
  deck.position.set(i,3,-7)
  deck.rotation.set(.1,i*.25,.25*Math.sin(i))
  o.update(i/10,0,0,false,{tool:'hands'})
  angleRod(o,f,i/10)
  assert.ok(onRod(rod,f))
  const fist=o.bones.hand1.localToWorld(new Vector3(0,-.07,0))
  assert.ok(rod.localToWorld(new Vector3(0,-.85,0)).distanceTo(fist)<.001)
 }
})

test('a late half turn moves the feet without snapping the body about',()=>{
 const o=makePerson('player'),path={yaw:Math.PI,heading:0,v:0}
 let last=0,raised=false
 for(let i=0;i<60;i++){
  o.group.rotation.y=-path.yaw
  o.update(i/60,0,0,false,{tool:'hands'})
  pivot(o,path,1/60)
  assert.ok(Math.abs(o.group.rotation.y-last)<.201)
  if(o.bones.calf1.rotation.x<-.6||o.bones['calf-1'].rotation.x<-.6)raised=true
  last=o.group.rotation.y
 }
 assert.ok(raised)
 assert.ok(Math.abs(last+Math.PI)<.001)
})

test('the first bow gives the wearer one case, even when the bow is put away',()=>{
 const o=makePerson('player'),gear={}
 const wear=(tool,worn={})=>o.update(2,0,0,false,{tool,gear,worn})
 wear('hands')
 assert.ok(!o.bones.chest.getObjectByName('quiver'))
 gear.bow=1
 wear('bow')
 const case_=o.bones.chest.getObjectByName('quiver')
 assert.ok(case_.visible)
 assert.equal(case_.parent,o.bones.chest)
 wear('hands')
 assert.ok(case_.visible)
 gear.rangerBody=1
 wear('bow',{body:'rangerBody'})
 assert.ok(!case_.visible)
 delete gear.bow
 wear('hands')
 assert.ok(!case_.visible)
})
