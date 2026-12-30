import test from 'node:test'
import assert from 'node:assert/strict'
import {stampGround} from '../shared/lakeside.js'
import {World} from '../server/world.js'
import {tidings,heed} from '../shared/tidings.js'
import {canTrade} from '../shared/barter.js'
import {whereabouts} from '../shared/crewmates.js'
import {vehicle,travelSeat,driverOf} from '../shared/transport.js'
import {flightPath} from '../src/air.js'

const pose={x:-18390,y:12,z:2271,yaw:1,pitch:-.15,speed:0}
function together(){
 const world=new World(),a=world.add('watch','Watch'),b=world.add('swift','Swift')
 for(const p of [a,b])p.travel={x:pose.x,z:pose.z,y:world.atlas.height(pose.x,pose.z),yaw:0,pitch:0,steps:0}
 for(const p of [a,b])stampGround(world.atlas,p.travel)
 const news=tidings(),send=(p,op,q)=>world.action(p,{type:'soar',op,...q})
 news.look(world.snap())
 function client(p){
  const view=news.view(p.id)
  let state=heed(null,JSON.parse(JSON.stringify({rev:news.rev,...news.welcome(view)})))
  return ()=>{
   const m=JSON.parse(news.since(state.rev,view));state=heed(state,m)
   return {other:state.players.find(o=>o.id!==p.id),delta:m.p.find(([id])=>id!==p.id)}
  }
 }
 const watch=client(a),fly=client(b)
 return {world,a,b,send,watch,fly,tell:()=>news.look(world.snap())}
}
test('flight from the saddle moves the rider on both screens and leaves the horse behind',()=>{
 const {world,a,b,send,watch,fly,tell}=together()
 const v=vehicle(++world.w.serial,'horse',b.id,b.travel)
 world.w.province.vehicles={[v.id]:v}
 world.action(b,{type:'transport',op:'take',id:v.id})
 assert.equal(b.travel.ride,v.id)
 v.v=5;v.turn=.3
 send(b,'up',pose)
 world.action(b,{type:'sign',k:'wave'})
 world.action(b,{type:'transport',op:'stop'})
 assert.equal(v.v,0);assert.equal(v.turn,0)
 assert.equal(driverOf(v,[a,b]),b)
 const paths=new Map()
 for(const dx of [5,20,40]){
  const q={...pose,x:pose.x+dx,speed:30}
  b.soar.at-=100;send(b,'view',q);tell()
  const rider=watch().other
  assert.deepEqual(whereabouts(rider),q)
  assert.equal(rider.sign?.k,'wave')
  assert.deepEqual(fly().other.travel,a.travel)
  flightPath(paths,rider,world.w,.1)
 }
 send(b,'down');tell()
 const back=watch().other
 assert.equal(back.travel.ride,v.id);assert.ok(!back.soar)
 flightPath(paths,back,world.w,.1)
 assert.ok(!paths.has(b.id))
 send(b,'up',pose);send(b,'land',{...pose,x:pose.x+7});tell()
 assert.ok(!watch().other.travel.ride)
 assert.equal(driverOf(v,[a,b]),null)
})
test('a passenger can fly without stopping the carriage or losing the seat',()=>{
 const {world,a,b,send,tell,watch}=together()
 const v=vehicle(++world.w.serial,'carriage',a.id,a.travel)
 world.w.province.vehicles={[v.id]:v}
 a.travel=travelSeat(v);b.travel=travelSeat(v,1);v.v=6
 send(b,'up',pose);tell()
 assert.deepEqual(watch().other.air,pose)
 assert.equal(v.v,6)
 send(b,'down');tell()
 assert.equal(watch().other.travel.passenger,1)
})
test('two clients see the same flight above a walker and across the lake',()=>{
 const {world,a,b,send,watch,fly,tell}=together(),start={...b.travel}
 send(b,'up',pose);tell()
 assert.deepEqual(whereabouts(watch().other),pose)
 assert.ok(fly().other.gear)
 tell();assert.deepEqual(watch().delta,[b.id])
 b.soar.at-=150
 const high={...pose,y:3600,speed:10000}
 send(b,'view',high);tell()
 const above=watch()
 assert.deepEqual(above.delta,[b.id,{air:high}])
 assert.ok(above.other.gear);assert.ok(fly().other.gear)
 b.soar.at-=150
 send(b,'view',{...high,x:0});tell()
 assert.equal(watch().other.gear,undefined);assert.equal(fly().other.gear,undefined)
 b.soar.at-=100
 send(b,'view',{...high,x:1000});tell()
 assert.deepEqual(watch().delta,[b.id,{air:{...high,x:1000}}])
 send(a,'up',pose);a.soar.at-=200
 send(a,'view',{...high,x:980});tell()
 assert.ok(watch().other.gear);assert.ok(fly().other.gear)
 assert.deepEqual(b.travel,start)
 send(b,'down');tell()
 assert.equal(watch().other.air,undefined)
 assert.deepEqual(b.travel,start)
})
test('a report cannot move the ground position, enter a save or outrun the controls',()=>{
 const {world,b,send}=together(),start={...b.travel}
 send(b,'view',pose);assert.equal(b.soar,false)
 send(b,'up',pose)
 const first=b.soar.air
 for(const patch of [{x:Infinity},{z:NaN},{yaw:null},{pitch:'0'},{speed:NaN},{speed:-1},{speed:180000},{y:-1},{y:3601},{x:-48001},{x:48001,z:4000},{z:-21001},{x:47000}]){
  send(b,'view',{...pose,...patch});assert.equal(b.soar.air,first)
 }
 const saved=JSON.parse(JSON.stringify(world.save()))
 assert.equal(saved.people.swift.soar,undefined);assert.equal(saved.people.swift.air,undefined)
 world.remove(b);const back=world.add('swift','Swift')
 assert.equal(back.soar,false);assert.deepEqual(back.travel,start)
})

test('a flyer can send a wave, speech and a ping but is out of the fight',()=>{
 const {world,b,send,tell,watch}=together(),start={...b.travel},events=[]
 world.emit=m=>events.push(m)
 world.tick();assert.ok(world.marches.active.has(b.id))
 send(b,'up',pose)
 world.action(b,{type:'say',text:'Over here'})
 world.action(b,{type:'point',x:pose.x,z:pose.z})
 world.action(b,{type:'sign',k:'wave'})
 world.action(b,{type:'expedition',op:'move',x:pose.x+2,y:pose.y,z:pose.z,yaw:0,pitch:0})
 send(b,'view',{...pose,x:pose.x+1})
 world.tick();tell()
 const {other}=watch()
 assert.ok(events.some(m=>m.type==='say'&&m.text==='Over here'))
 assert.equal(other.ping.x,pose.x);assert.equal(other.sign.k,'wave')
 assert.ok(!world.marches.active.has(b.id));assert.equal(b.travel.x,start.x)
 const {hp,food}=b
 b.hp-=10;b.food-=5
 world.tick()
 assert.equal(b.hp,hp);assert.equal(b.food,food)
 send(b,'land',pose);world.tick();tell()
 assert.equal(watch().other.air,undefined);assert.ok(world.marches.active.has(b.id))
})

test('a pass at 10 km/s stays continuous through 150 ms of delay and a turn across the yaw wrap',()=>{
 const paths=new Map(),p={id:1},w={}
 let last
 for(let frame=0;frame<90;frame++){
  w.time=frame/60
  const packet=Math.floor((w.time-.15)*10+1e-8)
  if(packet<0)continue
  w.stamp=packet/10
  p.air={...pose,x:packet*1000,yaw:packet%2?Math.PI-.03:-Math.PI+.03,speed:10000}
  const q=flightPath(paths,p,w,1/60)
  if(w.time>.26){
   assert.ok(Math.abs(q.x-last-10000/60)<.001)
   assert.ok(Math.abs(Math.cos(q.yaw)+1)<.001)
  }
  last=q.x
 }
 p.travel={...pose,x:last+1,y:1};delete p.air
 assert.equal(flightPath(paths,p,w,1/60).x,last)
 w.time+=.22
 const midway=flightPath(paths,p,w,1/60)
 assert.ok(midway.y<pose.y&&midway.y>1&&midway.pitch<0)
 w.time+=1
 assert.equal(flightPath(paths,p,w,1/60),undefined)
})

test('take-off starts at the feet and a repeated snapshot does not stop a pass',()=>{
 const paths=new Map(),p={id:1,travel:{...pose,y:7},air:pose},w={time:0,stamp:0}
 const draw=()=>flightPath(paths,p,w,.016)
 assert.equal(draw().y,7)
 w.time=w.stamp=.2
 assert.ok(draw().y>7&&draw().y<12)
 w.time=w.stamp=.4
 assert.equal(draw().y,12)
 p.air={...pose,speed:100,x:pose.x+10}
 w.time=w.stamp=.5;draw()
 w.time=w.stamp=.6;draw()
 p.air={...p.air,x:pose.x+30}
 w.time=w.stamp=.7;draw()
 w.time=.8
 assert.equal(draw().x,pose.x+15)
 delete p.air
 draw()
 w.time+=.61
 const knees=draw()
 assert.equal(knees.y,7);assert.ok(knees.bend>.8)
 w.time+=.25
 assert.equal(draw(),undefined);assert.equal(paths.size,0)
})

test('a walker can trade with a friend at the same spot only while they are on the ground',()=>{
 const {b,send,watch,tell}=together()
 assert.ok(canTrade(watch().other))
 send(b,'up',pose);tell()
 const flyer=watch().other
 assert.ok(flyer.travel)
 assert.ok(!canTrade(flyer))
 send(b,'down');tell()
 assert.ok(canTrade(watch().other))
})
