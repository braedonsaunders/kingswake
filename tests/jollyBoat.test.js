import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {draught,hulls,offset,plot} from '../shared/navy.js'
import {jollyId} from '../shared/shipTrades.js'
import {floats,landing,launch,pull,spotOn,seats} from '../shared/skiffs.js'
import {boatOffer} from '../src/jolly.js'
import {tickSkiffs} from '../server/skiffs.js'
import {Mason} from '../src/portsMason.js'
import {jollyBoat} from '../src/shipwright.js'
import {iceClock} from '../shared/ice.js'
import {yearStartFor} from '../shared/season.js'

function lake(hull='trader'){
 const world=new World(),p=world.add('owner','Rowan'),s=p.ship,{w}=world
 p.travel=null;w.fleet.enemies=[]
 Object.assign(s,{x:2369,z:3759,yaw:.4,active:true,anchor:true,hp:100,hull,speed:0})
 const act=(o,op,id=jollyId(s))=>world.action(o,{type:'skiff',op,id})
 const climb=o=>world.action(o,{type:'cabin',op:'climb'})
 const offer=o=>boatOffer({p:o,w,players:[...world.active.values()],report:(type,a)=>world.action(o,{type,...a})})
 return {world,p,s,act,climb,w,offer}
}
test('Only tiers four to seven carry a jolly boat. Their oars and second seat lie within reach of the ladder',()=>{
 const {world,p,s,act,climb,w,offer}=lake()
 const b=world.add('mate','Jane')
 b.travel=null;b.own=b.ship;b.ship=s;b.mate=p.id
 for(const [key,h] of Object.entries(hulls)){
  s.hull=key
  const id=jollyId(s)
  if(h.tier<4){
   assert.ok(!offer(p));act(p,'lower','jolly.'+s.uid);assert.ok(!p.travel);continue
  }
  assert.equal(offer(p).op,'lower',key)
  p.atYard=true // A returning helm can still have the yard flag.
  offer(p).go()
  assert.equal(p.atYard,false)
  assert.equal(p.travel?.row,id,key)
  assert.equal(p.travel.seat,0)
  const boat=w.province.skiffs[id]
  assert.ok(floats(world.atlas,w.province,boat),key)
  act(b,'lower')
  assert.equal(w.province.skiffs[id],boat)
  assert.equal(offer(b).op,'joinBoat')
  offer(b).go()
  assert.equal(b.travel?.seat,1)
  climb(p);assert.ok(!p.travel,key)
  act(p,'recover');assert.equal(w.province.skiffs[id],boat)
  climb(b);assert.ok(!b.travel,key)
  assert.equal(offer(p).op,'recover')
  offer(p).go()
  assert.ok(!w.province.skiffs[id])
 }
})
test('The skiff stroke carries both hands. A different ship cannot recall them, and an empty boat persists through a save',()=>{
 const {world,p,s,act,climb,w}=lake('frigate'),id=jollyId(s)
 const b=world.add('friend','Jane'),land=w.province
 act(p,'lower')
 const boat=land.skiffs[id]
 b.travel={...boat,steps:0}
 act(b,'take')
 assert.equal(b.travel.seat,1)
 const to=offset(boat,0,-.6)
 world.action(p,{type:'skiff',op:'move',...to,yaw:boat.yaw,look:s.yaw,pitch:0,v:1,l:1,r:1})
 tickSkiffs(world)
 assert.ok(Math.abs(boat.x-to.x)<.001)
 const at=spotOn(boat,seats[1].u,0)
 assert.equal(b.travel.x,at.x);assert.equal(b.travel.z,at.z)
 act(b,'leave');climb(p)
 Object.assign(b.ship,{active:true,anchor:true,hull:'trader',speed:0})
 b.travel=null
 act(b,'recover',id)
 assert.ok(land.skiffs[id])
 w.time+=1500;tickSkiffs(world)
 const restored=new World(JSON.parse(JSON.stringify(world.save()))),owner=restored.add('owner','Rowan')
 assert.equal(jollyId(owner.ship),id)
 assert.equal(restored.w.province.skiffs[id].x,boat.x)
})
test('A crew rows into the shallows east of the Long Slip and steps onto the bank beyond the frigate’s draught',()=>{
 const {world,p,s,act,w}=lake('frigate'),land=w.province,chart=world.atlas
 Object.assign(s,{x:2448,z:3640,yaw:0})
 const friend=world.add('mate','Jean')
 friend.travel=null;friend.own=friend.ship;friend.ship=s;friend.mate=p.id
 act(p,'lower');act(friend,'joinBoat')
 const boat=land.skiffs[jollyId(s)],b=launch(boat.x,boat.z,boat.yaw)
 for(let i=0;i<600;i++){
  w.time+=.05
  pull(b,{fwd:1},.05,{chart,land})
  world.action(p,{type:'skiff',op:'move',x:b.x,z:b.z,yaw:b.yaw,look:0,pitch:0,l:b.l,r:b.r,v:-b.vz})
  tickSkiffs(world)
  if(-chart.height(boat.x,boat.z)<draught(hulls.frigate)&&landing(chart,land,boat,0)?.y>.1)break
 }
 assert.ok(-chart.height(boat.x,boat.z)<draught(hulls.frigate))
 for(const hand of [p,friend]){
  assert.equal(hand.travel.row,jollyId(s))
  act(hand,'leave')
  assert.ok(!hand.travel.row&&!hand.travel.swim&&hand.travel.y>0)
 }
 assert.equal(s.z,3640)
})
test('A fleet recall takes the empty boat with the hull, but a failed recall leaves it alone',()=>{
 const {world,p,s,act,w}=lake()
 const id=jollyId(s),land=w.province,port=world.atlas.ports.find(o=>o.id==='oak')
 act(p,'lower')
 const send=()=>world.action(p,{type:'fleet',op:'send',uid:s.uid})
 send();assert.ok(land.skiffs[id])
 act(p,'leave')
 w.time+=4
 p.travel={x:port.landX,z:port.landZ,y:1,yaw:0,steps:0}
 send()
 assert.ok(!land.skiffs[id])
 assert.equal(s.port,port.id)
})
test('Launch requires a safe anchored ship, open water and the right hull',()=>{
 const {world,p,s,act,w}=lake()
 const id=jollyId(s)
 for(const key of ['board','pilotage','fire','lift','ballast','turnIn','winterCamp','lost','speed']){
  s[key]=1;act(p,'lower');assert.ok(!p.travel,key);s[key]=0
 }
 s.anchor=false;act(p,'lower');assert.ok(!p.travel)
 s.anchor=true;act(p,'lower',id+'0');assert.ok(!p.travel)
 w.fleet.enemies=[{x:s.x,z:s.z,hp:50}]
 act(p,'lower');assert.ok(!p.travel)
 w.fleet.enemies=[]
 w.yearStart=yearStartFor(w.time,1,3);iceClock(world.atlas,w,plot)
 act(p,'lower');assert.ok(!p.travel)
 Object.assign(s,{x:2369,z:3546})
 act(p,'lower');assert.ok(!p.travel)
 assert.ok(!w.province.skiffs[id])
})
test('The boat in the water uses the very same planks. The empty chocks stand on their own',()=>{
 const rack=new Mason(),deck=new Mason(),lake=new Mason()
 jollyBoat(deck,rack)
 const lines=jollyBoat(lake.at(0,-.5,0),null)
 assert.ok(rack.batches.oak.used>0)
 assert.ok(!lake.batches.canvas)
 assert.ok(deck.batches.canvas.used>0)
 const a=deck.batches.oak.vertices,b=lake.batches.oak.vertices
 for(let i=0;i<18*5*2*4;i++){
  assert.equal(a[11*i],b[11*i])
  assert.ok(Math.abs(a[11*i+1]-.5-b[11*i+1])<.0001)
  assert.equal(a[11*i+2],b[11*i+2])
 }
 assert.ok(lines.within(0,lines.floor)>.29)
})
