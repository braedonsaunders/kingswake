import {tidings,heed} from '../shared/tidings.js'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {district} from '../shared/streets.js'
import {tied,boiler,perLog,lowSteam} from '../shared/floatplane.js'
import {bankLimit} from '../shared/flying.js'
import {driver} from './driver.mjs'
import {ahead,vehicle} from '../shared/transport.js'

const command=(world,p,op,data)=>world.action(p,{type:'transport',op,...data})
const waters={drift:{x:-5187.92,z:2567.74,yaw:-2.88},bell:{x:42034,z:2109,yaw:-2.88}}
function afloat(port='bell'){
 const world=new World(),p=world.add('rowan','Rowan'),id=++world.w.serial
 p.shipless=false
 const plane=world.w.province.vehicles[id]=vehicle(id,'plane',p.id,waters[port])
 p.travel={...ahead(plane,0,-2),y:-.59,yaw:0,pitch:0,swim:true,steps:0}
 const action=(op,data)=>command(world,p,op,data)
 action('take',{id})
 const v=world.w.province.vehicles[p.travel.ride]
 assert.equal(v.kind,'plane')
 return {world,p,v,me:driver(world,p),action}
}
test('both water starts have a real takeoff run, and a soft approach keeps the floats intact',()=>{
 for(const port of ['drift','bell']){
  const {world,p,v,me,action}=afloat(port)
  me.go({go:1,climb:1},38)
  assert(v.v>11&&!v.air)
  me.go({go:1,climb:1},36)
  assert(v.air&&v.y>6)
  action('stop')
  assert.equal(p.travel.ride,v.id)
  assert.equal(world.snap().players.find(o=>o.id===p.id).travel.ride,v.id)
  for(let i=0;i<150&&!tied(v);i++)me.go({go:-1,climb:-.6,brake:true})
  assert.equal(me.back,null)
  assert(tied(v));assert.equal(v.hp,100)
  assert(v.fuel<boiler&&v.fuel>boiler-20)
  action('stop');assert(p.travel.swim)
  const other=world.add('bee','Bee')
  other.travel={...p.travel}
  command(world,other,'take',{id:v.id})
  assert(!other.travel.ride)
  world.remove(p)
  const restored=new World(JSON.parse(JSON.stringify(world.save())))
  const owner=restored.add('rowan','Rowan')
  assert.deepEqual(restored.w.province.vehicles[v.id],v)
  command(restored,owner,'take',{id:v.id})
  assert.equal(owner.travel.ride,v.id)
 }
})
test('stall and impact cost condition, repairs and fuel cost supplies',()=>{
 const {v,p,me,action}=afloat()
 p.goods.wood=3;p.goods.ore=1
 me.go({go:1,climb:1},90)
 assert(v.air)
 action('service')
 assert.equal(p.goods.wood,3,'a full boiler takes nothing')
 let lostLift=false
 for(let i=0;i<30;i++){
  me.go({go:-1,climb:1})
  lostLift||=me.s.slow>.5&&v.vy<0
 }
 assert(lostLift)
 for(let i=0;i<100&&!tied(v);i++)me.go({go:-1,turn:1,climb:-1})
 assert(tied(v)&&v.hp<100)
 action('stop');action('take',{id:v.id});me.again()
 action('service');assert.equal(v.hp,100)
 assert.equal(p.goods.ore,0);assert.equal(p.goods.wood,1)
 v.fuel=0
 me.go({go:1,climb:1},30)
 assert(v.v===0&&v.throttle===0)
 action('service');assert.equal(v.fuel,perLog)
 action('service');assert.equal(v.fuel,perLog)
 assert.equal(p.goods.wood,0)
})
test('with the boiler out she glides down, and can be fed and flown on without landing',()=>{
 const {world,v,p,me,action}=afloat(),said=[];world.msg=m=>said.push(m)
 p.goods.wood=9;me.go({go:1,climb:1},260)
 assert(v.air&&v.y>40,'high enough '+v.y)
 v.fuel=lowSteam+.05;me.s.fuel=v.fuel;me.go({go:0},4);assert.match(said.join(),/Boiler low/)
 v.fuel=0;me.s.fuel=0
 // However hard one pulls, she comes down, and does not fall.
 me.go({go:1,climb:1},25);const y=v.y;me.go({go:1,climb:1},40)
 assert(v.y<y-6&&v.air&&v.throttle<.05,JSON.stringify([y,v.y,v.throttle]));assert(v.v>12)
 action('service');assert.equal(p.goods.wood,5);assert.equal(v.fuel,boiler)
 me.s.fuel=v.fuel;const low=v.y;me.go({go:1,climb:1},120);assert(v.air&&v.y>low+5)
 // What is in the locker is burnt before what is carried.
 v.fuel=0;world.w.province.trunks={[v.id]:{goods:{wood:1}}};action('service')
 assert.equal(world.w.province.trunks[v.id].goods.wood,0);assert.equal(p.goods.wood,2)
})
test('the floats lose way after backing up and the pilot can leave',()=>{
 const {p,v,me,action}=afloat()
 me.go({go:-1},20)
 assert(v.v<-1.5)
 me.go({},50)
 assert(tied(v)&&v.v===0)
 action('stop')
 assert(p.travel.swim&&!p.travel.ride)
})
test('the plane can tie up at a real pier, leave on foot and be boarded again',()=>{
 const {world,p,v,action,me}=afloat()
 const d=district(world.atlas,world.atlas.ports.find(o=>o.id==='west'))
 Object.assign(v,d.world(0,d.tip+2.4),{yaw:d.yaw+Math.PI/2})
 me.again().go()
 action('stop')
 assert(!p.travel.swim&&!p.travel.ride)
 assert.equal(p.travel.y,d.piers[0].y)
 action('take',{id:v.id});assert.equal(p.travel.ride,v.id)
})
test('bank, recover from low speed and park safely after the pilot leaves',()=>{
 const {world,p,v,me}=afloat()
 me.go({go:1,climb:1},80).go({go:1,turn:1},24)
 assert(v.air&&v.bank>.55&&v.turn>0&&v.bank<=bankLimit+.005&&v.bank<=50*Math.PI/180)
 const safe=v.lastWater
 v.y=90;v.v=12
 me.again().go({go:1,climb:-1},22)
 assert(!me.s.slow&&v.v>16&&v.air)
 world.remove(p)
 assert(tied(v)&&v.y===0&&v.hp===100)
 assert.equal(v.x,safe.x);assert.equal(v.z,safe.z)
 assert(!p.travel.ride&&p.travel.swim)
})

test('a second player receives only the moving aircraft, with the right pilot',()=>{
 const {world,p,v,me}=afloat()
 const other=world.add('bee','Bee'),t=tidings(),land=world.w.province
 land.vehicles[++world.w.serial]={...v,id:world.w.serial,x:0,owner:other.id}
 const snap=world.snap()
 t.look(snap)
 const before=heed(null,JSON.parse(JSON.stringify({...snap,rev:t.rev})))
 me.go({go:1,climb:1},61)
 t.look(world.snap())
 const msg=JSON.parse(t.since(before.rev))
 assert.deepEqual(Object.keys(msg.vehicles[0]),[String(v.id)])
 const after=heed(before,msg)
 assert.equal(after.players.find(o=>o.id===p.id).travel.ride,v.id)
 assert(after.w.province.vehicles[v.id].air)
 assert.equal(after.w.province.vehicles[v.id].y,v.y)
})

test('a quick shallow approach flares, levels and runs out on the floats without a reset',()=>{
 const {me,v}=afloat()
 Object.assign(v,{v:34,air:true,y:3,bank:.22,pitch:-.11,vy:-4})
 me.again()
 for(let i=0;i<40&&v.air;i++){
  me.go({climb:-.5})
  assert(v.y>-.02)
 }
 assert(!v.air)
 assert.equal(v.hp,100)
 assert(v.v>25)
 assert(Math.abs(v.bank)<.06)
})
