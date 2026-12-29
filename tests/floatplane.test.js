import {tidings,heed} from '../shared/tidings.js'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {district} from '../shared/streets.js'
import {aerodromes,flyStep,tied,bankLimit} from '../shared/floatplane.js'
import {ahead,priceOf,stockAt} from '../shared/transport.js'

const command=(world,p,op,data)=>world.action(p,{type:'transport',op,...data})
function hangar(port='west'){
 const world=new World(),p=world.add('rowan','Rowan')
 const plane=aerodromes(world.atlas).find(o=>o.port===port)
 p.travel={...ahead(plane,0,-2),y:-.59,yaw:0,pitch:0,swim:true,steps:0}
 p.gold=300;p.first={s:3}
 const action=(op,data)=>command(world,p,op,data)
 action('take',{id:plane.id})
 const v=world.w.province.vehicles[p.travel.ride]
 assert.equal(v.kind,'plane')
 assert.equal(p.gold,300-priceOf(plane))
 assert(!stockAt(world.w,plane,5,world.atlas).length)
 function drive(go,climb,turn=0,brake=false){
  action('drive',{go,climb,turn,brake})
  world.tick()
 }
 return {world,p,v,drive,action,plane}
}
test('all three water starts have a real takeoff run, and a soft approach keeps the floats intact',()=>{
 for(const port of ['west','rook','bell']){
  const {world,p,v,drive,action,plane}=hangar(port)
  assert.equal(!!priceOf(plane),port!=='bell')
  for(let i=0;i<174;i++){
   drive(i<95?1:0,i<75?1:i<100?0:i<125?-.6:0,0,i>150)
   if(i===37)assert(v.v>11&&!v.air)
   if(i===73){
    assert(v.air&&v.y>6)
    action('stop')
    assert.equal(p.travel.ride,v.id)
    assert.equal(world.snap().players.find(o=>o.id===p.id).travel.ride,v.id)
   }
  }
  assert(tied(v));assert.equal(v.hp,100)
  assert(v.fuel<95&&v.fuel>80)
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
test('stall, impact, repair, boiler and fuel exhaustion are authoritative',()=>{
 const {v,p,drive,action}=hangar()
 p.goods.wood=3;p.goods.ore=1
 for(let i=0;i<90;i++)drive(1,1)
 assert(v.air)
 action('service')
 assert.equal(p.goods.wood,3)
 let lostLift=false
 for(let i=0;i<100&&v.air;i++){drive(0,0,0,true);lostLift||=v.stall&&v.vy<0}
 assert(lostLift);assert(tied(v)&&v.hp<100)
 action('service');assert.equal(v.hp,100)
 assert.equal(p.goods.ore,0);assert.equal(p.goods.wood,1)
 v.fuel=0
 for(let i=0;i<30;i++)drive(1,1)
 assert.equal(v.v,0)
 action('service');assert.equal(v.fuel,90)
 action('service');assert.equal(v.fuel,90)
 assert.equal(p.goods.wood,0)
})
test('the plane can tie up at a real pier, leave on foot and be boarded again',()=>{
 const {world,p,v,action,drive}=hangar()
 const d=district(world.atlas,world.atlas.ports.find(o=>o.id==='west'))
 Object.assign(v,d.world(0,d.tip+2.4),{yaw:d.yaw})
 drive(0,0)
 action('stop')
 assert(!p.travel.swim&&!p.travel.ride)
 assert.equal(p.travel.y,d.piers[0].y)
 action('take',{id:v.id});assert.equal(p.travel.ride,v.id)
})
test('bank, recover from low speed and park safely after the pilot leaves',()=>{
 const {world,p,v,drive}=hangar()
 for(let i=0;i<80;i++)drive(1,1)
 for(let i=0;i<24;i++)drive(1,0,1)
 assert(v.air&&v.bank>.55&&v.turn>0&&v.bank<=bankLimit&&v.bank<=50*Math.PI/180)
 const safe=v.lastWater
 v.y=90;v.v=12
 for(let i=0;i<22;i++)flyStep(world.atlas,world.w.province,v,{go:1,turn:0,climb:-1},.1)
 assert(!v.stall&&v.v>16&&v.air)
 world.remove(p)
 assert(tied(v)&&v.y===0&&v.hp===100)
 assert.equal(v.x,safe.x);assert.equal(v.z,safe.z)
 assert(!p.travel.ride&&p.travel.swim)
})

test('a second player receives only the moving aircraft, with the right pilot',()=>{
 const {world,p,v,drive}=hangar()
 const other=world.add('bee','Bee'),t=tidings(),land=world.w.province
 land.vehicles[++world.w.serial]={...v,id:world.w.serial,x:0,owner:other.id}
 const snap=world.snap()
 t.look(snap)
 const before=heed(null,JSON.parse(JSON.stringify({...snap,rev:t.rev})))
 for(let i=0;i<61;i++)drive(1,1)
 t.look(world.snap())
 const msg=JSON.parse(t.since(before.rev))
 assert.deepEqual(Object.keys(msg.vehicles[0]),[String(v.id)])
 const after=heed(before,msg)
 assert.equal(after.players.find(o=>o.id===p.id).travel.ride,v.id)
 assert(after.w.province.vehicles[v.id].air)
 assert.equal(after.w.province.vehicles[v.id].y,v.y)
})

test('a quick shallow approach flares, levels and runs out on the floats without a reset',()=>{
 const {world,v}=hangar()
 Object.assign(v,{v:34,air:true,y:3,bank:.22,pitch:-.11,vy:-4})
 for(let i=0;i<40&&v.air;i++){
  flyStep(world.atlas,world.w.province,v,{go:0,turn:0,climb:-.5},.1)
  assert(v.y>=0)
 }
 assert(!v.air)
 assert.equal(v.hp,100)
 assert(v.v>25)
 assert(Math.abs(v.bank)<.06)
})
