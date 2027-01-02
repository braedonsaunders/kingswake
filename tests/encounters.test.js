import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {challengeAt} from '../server/encounters.js'
import {initWaterMeetings,spawnWaterMeeting,waterMeetings,meetingAction,tickWaterMeetings} from '../server/waterMeetings.js'
import {hitAnimal} from '../server/hunt.js'
import {refuge,inReeds} from '../shared/encounters.js'
import {meetingAt,meetingPrompt} from '../shared/waterMeetings.js'
import {puntAt} from '../shared/crossings.js'
import {journeys,livery} from '../shared/wayfarers.js'
import {coves} from '../shared/anchorages.js'
import {tickCoves} from '../server/anchorages.js'

function lake(seed=1){
 const events=[],world=new World(null,m=>events.push(m)),w=world.w,v=w.province
 w.time=1240
 initWaterMeetings(world,{rng:()=>seed/1000,sea:()=>.41})
 const row=(name,x)=>{
  const p=world.add(name,name)
  const b=v.skiffs[name]={x,z:175,v:2,yaw:0,id:name}
  p.travel={id:p.id,x,z:b.z,y:-.5,row:name,hp:p.hp,yaw:0,seat:0}
  return p
 }
 const p=row('Reed',-29990),q=row('Moss',-29993)
 world.waterMeetings.newUntil.clear()
 const step=(n=1)=>{while(n-->0){w.time++;tickWaterMeetings(world)}}
 return {world,w,v,p,q,events,step,list:()=>waterMeetings(world)}
}
test('one reed crossing brackets two canoes and one answer releases everyone',()=>{
 const {world,w,v,p,q,step,list}=lake()
 assert.ok(inReeds(world.atlas,p.travel))
 step(5)
 const [m]=list()
 assert.equal(m.kind,'reeds')
 assert.equal(list().length,1)
 assert.equal(meetingPrompt(m,false,p.id,w.time),'')
 assert.ok(puntAt(m,w.time,0).z<m.z&&puntAt(m,w.time,1).z>m.z)
 const id=m.id+'/0'
 step(6)
 assert.ok(v.tracks[id].calm)
 v.skiffs.Moss.v=0
 meetingAction(world,q,m)
 meetingAction(world,p,m)
 for(const o of [p,q])assert.equal(o.standing.vesk,2)
 assert.equal(list()[0].state,'left')
 assert.ok(!v.tracks[id])
 step(10)
 assert.ok(!challengeAt(world,p.travel,'band'))
 step(120)
 assert.ok(challengeAt(world,q.travel,'band'))
 assert.ok(!challengeAt(world,p.travel,'packs'))
})
test('both keepers bring their animal beside the bow and wait for terms',()=>{
 for(const [seed,kind] of [[1,'vesksnapper'],[3,'marshdrake']]){
  const {world,w,v,step,list}=lake(seed)
  step(11)
  const [m]=list(),e=v.tracks[m.id+'/0'],x=e.x
  assert.equal(e.kind,kind)
  for(let i=0;i<6;i++){
   const q=puntAt(m,w.time,0)
   assert.ok(e.calm&&Math.abs(Math.hypot(e.x-q.x,e.z-q.z)-2.92)<.02)
   assert.ok(!refuge(world,e,true))
   step()
  }
  assert.ok(Math.abs(e.x-x)>3)
 }
})
test('standing, fish and deep water are three different ways out',()=>{
 for(const mode of ['known','fish','deep']){
  const {world,v,p,q,step,list}=lake(3)
  p.goods.fish=2
  if(mode==='known')q.standing.vesk=22
  step(12)
  const [m]=list()
  if(mode==='fish'){
   meetingAction(world,p,m);meetingAction(world,p,m)
   assert.equal(p.goods.fish||0,0)
   assert.equal(q.standing.vesk,4)
  }else if(mode==='deep'){
   for(const o of [p,q])Object.assign(o.travel,{x:4200,z:-2600})
   step()
  }
  assert.equal(list()[0].state,'left')
  assert.ok(!v.tracks[m.id+'/0'])
 }
})
test('the beast waits for terms, warns, then shares the spoils even if both hands strike',()=>{
 const {world,v,p,q,step,list}=lake(3)
 step(25)
 const [m]=list(),e=v.tracks[m.id+'/0'],gold=p.gold
 assert.equal(e.kind,'marshdrake')
 assert.ok(e.calm)
 step(2)
 assert.ok(!e.calm&&e.next>world.w.time)
 hitAnimal(world.marches,e,p.travel,10)
 hitAnimal(world.marches,e,q.travel,e.hp)
 step(2)
 assert.equal(p.gold,gold+6)
 assert.equal(q.gold,gold+6)
 assert.ok(!v.taken[e.id]&&!v.tracks[e.id])
})
test('the moving wreck pays one share to each and the last chest goes if nobody acts',()=>{
 for(const seed of [0,1,2,3]){
  const {world,w,v,p,q,step,list}=lake(seed)
  const m=spawnWaterMeeting(world,p,'hulk',{x0:p.travel.x,z0:p.travel.z-9,vx:.065,seed})
  const gold=p.gold
  step(2)
  assert.ok(meetingAt(m,w.time).x>m.x0)
  if(seed===2){
   step(38)
   assert.equal(list()[0].state,'left')
   assert.equal(q.gold,gold)
  }else{
   meetingAction(world,p,m)
   const got=p.gold
   meetingAction(world,q,m)
   assert.ok(got>gold&&p.gold===got&&q.gold===got)
   assert.equal(list()[0].state,'acted')
  }
  assert.ok(!v.tracks[m.id+'/0'])
 }
})
test('a new claim releases an existing challenge and blocks the next one',()=>{
 const {world,v,p,step,list}=lake()
 step(13)
 const [m]=list()
 v.holds=[{x:p.travel.x+396,z:p.travel.z}]
 assert.ok(refuge(world,p.travel,true))
 step(2)
 assert.ok(!v.tracks[m.id+'/0'])
 step(330)
 assert.equal(list().length,0)
 for(const port of world.atlas.ports)assert.ok(refuge(world,port,true))
})
test('the next watch waits for an empty cove and changes hands',()=>{
 const {world,w,v,p,q}=lake()
 const c=coves.find(c=>c.id==='haven-till')
 for(const o of [p,q])Object.assign(o.travel,c)
 const hands=()=>v.enemies.filter(e=>e.group===c.id)
 tickCoves(world)
 assert.equal(new Set(hands().map(e=>e.people)).size,2)
 const gold=q.gold
 v.enemies=v.enemies.filter(e=>e.group!==c.id)
 w.time++;tickCoves(world)
 assert.equal(q.gold,gold+c.bounty)
 w.time+=4*2400;tickCoves(world)
 assert.equal(hands().length,0)
 for(const o of [p,q])o.travel.x=4200
 w.time++;tickCoves(world)
 p.travel.x=c.x
 w.time++;tickCoves(world)
 assert.equal(hands().length,3)
 assert.ok(hands().some(e=>e.name===c.names[1]))
})
test('the short hauls turn at the smiths and forest towns',()=>{
 for(const [job,ports,beast] of [['ore',['cairn','lamp'],'moose'],['mews',['oak','bell','pine'],'buck']]){
  const routes=journeys.filter(j=>j.role===job)
  assert.deepEqual(new Set(routes.map(j=>j.port)),new Set(ports))
  for(const j of routes)assert.equal(livery(j).mount,beast)
 }
})
test('on a high deck the line of attack is fixed and a brace saves the rudder',()=>{
 for(const act of ['brace','turn','wait']){
  const {world,w,p,q,step,list}=lake()
  const s=p.ship
  Object.assign(s,{x:p.travel.x,z:p.travel.z,yaw:0,speed:2,active:true})
  p.travel=null;q.down=true
  spawnWaterMeeting(world,p,'reeds',{x0:s.x,z0:s.z,seed:1,span:9})
  step(21)
  const [m]=list()
  assert.equal(m.ship,s.id)
  assert.ok(m.duration>0)
  step(2+m.duration)
  assert.equal(s.speed,2)
  if(act==='brace')s.brace=9
  if(act==='turn')s.x+=9
  step()
  assert.ok(act==='wait'?s.speed<1:s.speed===2)
  assert.ok(!w.province.tracks[m.id+'/0'])
 }
})
test('holding the float pays the two rowers once',()=>{
 const {world,p,q,v}=lake()
 for(const o of [p,q])for(const b of [o.travel,v.skiffs[o.travel.row]])Object.assign(b,{x:4200,z:-2600})
 const m=spawnWaterMeeting(world,p,'diving',{x0:4208,z0:-2600,yaw:1,seed:3})
 meetingAction(world,p,m)
 meetingAction(world,q,m)
 for(const o of [p,q]){
  assert.equal(o.standing.gral,2)
  assert.equal(o.goods.fish,2)
 }
})
test('a deep-water crossing offers one stationary float alongside the punt',()=>{
 const {world,p,q,v,step,list}=lake(900)
 for(const o of [p,q])for(const b of [o.travel,v.skiffs[o.travel.row]])Object.assign(b,{x:4200,z:-2600})
 step(180)
 const [m]=list()
 assert.equal(m.kind,'diving')
 const punt=puntAt(m,world.w.time+30,0)
 assert.equal(punt.x,m.x)
 assert.equal(punt.z,m.z)
 assert.equal(punt.yaw,Math.PI/2)
 assert.equal(m.vx,0)
})

test('a reed snapper can hurt a passive rower and a guarded rower can reach its jaws with the starting cutlass',()=>{
 for(const guard of [true,false]){
  const {world,w,v,p,q}=lake()
  world.remove(q)
  const b=v.skiffs.Reed
  Object.assign(b,{v:0,l:0,r:0})
  world.tick()
  const m=spawnWaterMeeting(world,p,'reeds',{x0:b.x,z0:b.z-8,seed:1,span:9})
  const gold=p.gold
  let jaws
  for(let i=0;i<480;i++){
   const e=v.tracks[m.id+'/0'],t=p.travel
   if(e&&!e.calm)jaws=e
   const look=e?Math.atan2(e.x-t.x,t.z-e.z):0
   const block=guard&&e?.wind>w.time&&e.wind-w.time<.5
   const cut=guard&&jaws&&e&&!block&&i%7===0&&Math.hypot(e.x-t.x,e.z-t.z)<4
   world.tick()
   if(p.gold>gold||!guard&&p.hp<100)break
   world.action(p,{type:'skiff',op:'move',x:b.x,z:b.z,yaw:0,look,pitch:-.45,v:0,tool:'sword',guard:block})
   if(cut)world.action(p,{type:'combat',move:'attack'})
  }
  assert.ok(jaws?.beat)
  if(guard){
   assert.equal(jaws.hp,0)
   assert.equal(p.gold,gold+6)
   assert.equal(p.goods.fish,2)
  }else assert.ok(p.hp<100&&jaws.tow)
 }
})
