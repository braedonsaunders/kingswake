import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {meetingAction,spawnWaterMeeting,tickWaterMeetings,waterMeetings} from '../server/waterMeetings.js'
import {inSeason,roomFor} from '../server/lakeHazards.js'
import {boomArm,crossesNet} from '../shared/lakeHazards.js'
import {canMeetAction} from '../shared/waterMeetings.js'

function pair(kind='boom'){
 const events=[],w=new World(null,e=>events.push(e)),a=w.add('one','One'),b=w.add('two','Two')
 w.w.time=730
 for(const p of [a,b]){
  p.travel=null
  Object.assign(p.ship,{active:true,anchor:false,victories:2,x:12600,z:-3800,speed:10})
 }
 const m=spawnWaterMeeting(w,a.ship,kind,{x0:12600,z0:-4200,yaw:0,seed:4})
 const act=p=>meetingAction(w,p,{id:m.id}),live=()=>waterMeetings(w)[0]
 return {w,a,b,m,act,live,events}
}
const wood=p=>p.goods.wood+p.held.wood+p.ship.goods.wood
test('Only a gale and a clear approach put a boom across the lane',()=>{
 const {w,a,b,m}=pair()
 assert.ok(inSeason(m.kind,{...a.ship,z:m.z0,isShip:true},730))
 assert.ok(!inSeason(m.kind,{...a.ship,z:m.z0,isShip:false},730))
 assert.ok(roomFor(w,m.x0,m.z0,()=>true))
 Object.assign(b.ship,{x:m.x0+150,z:m.z0,anchor:true})
 assert.ok(!roomFor(w,m.x0,m.z0,()=>true))
 b.ship.active=false
 w.w.time+=.1
 assert.ok(!roomFor(w,m.x0,m.z0,()=>true))
})
test('Each flag takes one hook, and two boats split a single load',()=>{
 const {w,a,b,m,act,live}=pair(),first=wood(a),second=wood(b)
 act(a)
 assert.equal(live().state,'idle')
 Object.assign(a.ship,boomArm(m,-1,w.w.time))
 act(a)
 assert.equal(live().held,-1)
 assert.ok(!canMeetAction(live(),a.ship,w.w.time,true))
 Object.assign(b.ship,boomArm(m,1,w.w.time))
 act(b);act(b)
 assert.equal(live().state,'safe')
 assert.equal(wood(a),first+4)
 assert.equal(wood(b),second+4)
})
test('One captain can take both ends. A scrape costs speed once, never a hull or the helm',()=>{
 const {w,a,b,m,act,live}=pair(),s=a.ship,hp=s.hp,first=wood(a)
 w.w.time+=9
 Object.assign(s,{x:m.x0,z:m.z0})
 Object.assign(b.ship,{x:m.x0,z:m.z0,victories:0})
 tickWaterMeetings(w)
 assert.equal(s.speed,5.5)
 assert.equal(b.ship.speed,10)
 s.speed=10
 tickWaterMeetings(w)
 assert.equal(s.speed,10)
 assert.ok(!s.fouled&&!s.anchor&&s.hp===hp)
 for(const side of [1,-1]){
  Object.assign(s,boomArm(live(),side,w.w.time))
  act(a)
 }
 assert.equal(wood(a),first+8)
})
test('A gale after three clear minutes gives a fast packet over 300 metres of warning',()=>{
 const {w,a,b}=pair()
 const st=w.waterMeetings
 st.live.clear();st.dirty=true;st.newUntil.clear()
 st.rng=()=>.999;st.sea=()=>1.5
 w.w.time=560
 a.ship.z=-4200;b.ship.z=-4180
 for(let i=0;i<184;i++){
  w.w.time++
  tickWaterMeetings(w)
 }
 const [m]=waterMeetings(w)
 assert.equal(m?.kind,'boom')
 assert.ok(Math.hypot(a.ship.x-m.x0,a.ship.z-m.z0)>=300)
})
test('Three knocks after the gale lead to one rescue. An accomplice can open the flap',()=>{
 const {w,a,b,m,act,live}=pair('wagon')
 const pos={x:m.x0,z:m.z0,isShip:true}
 assert.ok(inSeason('wagon',pos,890))
 assert.ok(!inSeason('wagon',pos,770))
 const gold=a.gold+b.gold
 Object.assign(a.ship,pos,{speed:1})
 act(a)
 assert.equal(live().state,'lifting')
 Object.assign(b.ship,pos)
 act(b)
 assert.equal(a.gold+b.gold,gold)
 w.w.time+=4
 act(b);act(b)
 assert.equal(live().state,'safe')
 assert.equal(a.gold+b.gold,gold+20)
 assert.equal(a.gold,b.gold)
})
test('A rushed lift loses the mail. One rescuer can still save the driver',()=>{
 const {w,a,m,act,live}=pair('wagon')
 const gold=a.gold
 Object.assign(a.ship,{x:m.x0,z:m.z0,speed:9})
 act(a)
 assert.ok(live().soaked)
 w.w.time+=4
 act(a)
 assert.equal(live().state,'safe')
 assert.equal(a.gold,gold+8)
})

test('The net gives way to reverse, a cut or three seconds sailing on, and Ned comes to count his nets',()=>{
 for(const way of ['reverse','cut','wait']){
  const {w,a,b,m,act,live,events}=pair('net')
  w.w.time+=10
  Object.assign(a.ship,{x:m.x0,z:m.z0+4,yaw:0})
  const hp=a.ship.hp
  tickWaterMeetings(w)
  assert.equal(live().state,'snag')
  assert.equal(a.ship.speed,7.4)
  if(way==='reverse')a.ship.oars=-1
  if(way==='cut')act(a)
  w.w.time+=way==='wait'?3.1:.1
  tickWaterMeetings(w)
  assert.equal(live().state,'safe')
  assert.equal(a.ship.speed,7.4)
  assert.ok(!a.ship.fouled&&!a.ship.anchor&&a.ship.hp===hp)
  w.w.time+=8
  tickWaterMeetings(w);tickWaterMeetings(w)
  const owner=events.filter(e=>e.only===a.id&&e.text?.includes('Ned Cork'))
  assert.equal(owner.length,1)
  assert.equal(owner[0].text.includes('two'),way==='cut')
  assert.equal(b.ship.speed,10)
 }
})
test('The bow clears the same lamp as the line swings away',()=>{
 const m={x0:0,z0:0,t0:0,yaw:0,seed:0},bow={x:15,z:6.7,yaw:0}
 const h={L:10,B:3}
 assert.ok(crossesNet(m,bow,h,Math.PI/.54))
 assert.ok(!crossesNet(m,bow,h,3*Math.PI/.54))
})
test('No slowdown for a new ship, a careful approach or a pursued crew',()=>{
 const {w,a,m,live}=pair('net')
 w.w.time+=12
 Object.assign(a.ship,{x:m.x0,z:m.z0+4,yaw:0,victories:0})
 tickWaterMeetings(w)
 assert.equal(a.ship.speed,10)
 Object.assign(a.ship,{victories:2,speed:4})
 tickWaterMeetings(w)
 assert.equal(a.ship.speed,4)
 a.ship.speed=10
 w.w.fleet.enemies.push({x:m.x0+320,z:m.z0,hp:36})
 tickWaterMeetings(w)
 assert.equal(a.ship.speed,10)
 assert.equal(live().state,'idle')
})
