import assert from 'node:assert/strict'
import test from 'node:test'
import {World} from './sailors.js'
import {dockTarget,mooring} from '../shared/harbours.js'
import {helmPrompt} from '../src/helmUse.js'
import {settle,tickNavy} from '../server/navy.js'
import {specs,range,hulls,plot,maxWaypoints} from '../shared/navy.js'
const w=new World(),chart=w.atlas,oak=chart.ports.find(p=>p.id==='oak')
const p=w.add('a'.repeat(64),'Cole'),s=p.ship
p.shipless=false;p.travel=null;p.atYard=false
const act=(op,more={})=>w.action(p,{type:'navy',rev:s.rev,op,...more})
test('Sylhaven accepts the reported approaches even at anchor and facing away',()=>{
 for(const anchor of [false,true])for(const [u,v] of [[19,103],[10,106],[29,29],[28,37],[10,94],[-3,85]]){
  const {x,z}=district(chart,oak).world(u,v)
  p.travel=null
  Object.assign(s,{x,z,active:true,anchor,yaw:Math.PI,speed:anchor?0:4})
  const dock=dockTarget(chart,s,chart.ports)
  assert.equal(dock.port,oak);assert.ok(dock.near)
  const offer=helmPrompt({g:{},s,chart,port:oak,captain:true,leaving:true})
  assert.equal(offer.op,'dock');assert.match(offer.text,/Dock at Sylhaven/)
  act('dock',{port:offer.id})
  // With the packet in the way she waits where she is, and then goes in by herself.
  if(!s.pilotage)assert.ok(s.turnIn&&s.anchor)
  for(let i=0;i<1500&&!s.pilotage;i++){w.w.time+=.1;tickNavy(w)}
  assert.equal(s.pilotage?.kind,'in')
  settle(w,s);assert.equal(s.port,'oak')
 }
})

import {castOff,comeIn,pose,end,lasts,canvasOf} from '../shared/pilotage.js'
import {pierDepth} from '../shared/pierStrike.js'
import {callsAt} from '../shared/galleys.js'
import {district} from '../shared/streets.js'
test('the timber at every port stops a ship but leaves berths and their exits clear',()=>{
 for(const port of chart.ports){
  const d=district(chart,port)
  for(const b of [...d.piers,...d.walks.filter(b=>b.kind==='boom'),d.decks[0]]){
   assert.ok(pierDepth(chart,{...d.world(b.x,b.z),yaw:d.yaw},specs(s))>0,port.id)
  }
  for(const hull in hulls){
   const boat={hull,fit:{}},h=specs(boat),plan=castOff(chart,port,boat,1)
   const clear=q=>assert.equal(pierDepth(chart,q,h),0,hull+' '+port.id)
   clear(mooring(port,boat,chart))
   for(let i=0;i<=lasts(plan);i+=.25)clear(pose(plan,1+i))
   clear(end(plan))
   clear(end(comeIn(chart,port,{...boat,...end(plan)},1)))
  }
 }
})
test('Sylhaven mill stops Cole on the way in and a harder strike costs more',()=>{
 const damage=speed=>{
  const lake=new World(),a=lake.add('b'.repeat(64),'Arlo'),ship=a.ship
  a.travel=null;a.atYard=false;a.shipless=false
  Object.assign(ship,{...district(chart,oak).world(0,85),yaw:district(chart,oak).yaw,active:true,speed,anchor:false,canvas:speed/18,sail:speed>10?3:1,grace:1e7})
  const before=ship.hp
  for(let i=0;i<135;i++)lake.tick()
  // She is brought up by it and lies against it with her sails still set.
  assert.ok(!ship.anchor&&Math.abs(ship.speed)<1.5&&district(chart,oak).local(ship.x,ship.z).z>3,JSON.stringify([ship.speed,district(chart,oak).local(ship.x,ship.z),ship.anchor]))
  assert.ok(pierDepth(chart,ship,specs(ship))<.05)
  return before-ship.hp
 }
 const slow=damage(6.4)
 assert.ok(slow>0&&damage(16)>slow)
})

test('freight is plotted from the end of the actual cast off, before any helm input',()=>{
 const west=chart.ports.find(o=>o.id==='west')
 p.travel=null
 Object.assign(s,{port:west.id,bill:{from:west.id,to:oak.id,cargo:2,pay:17},active:true,route:[]})
 s.pilotage=castOff(chart,west,s,w.w.time)
 settle(w,s)
 assert.ok(s.route.length>0&&range(s.route.at(-1),oak)<1)
 for(const to of chart.ports)if(to!==west){
  const course=plot(chart,s,to)
  assert.ok(course.length&&course.length<=maxWaypoints,to.id+' '+course.length)
 }
})

test('the hands pole out at Still Water and show sail while making way into Sylhaven',()=>{
 const boat={hull:'swift',fit:{},...district(chart,oak).world(19,103),yaw:Math.PI,canvas:0,speed:0}
 const off=castOff(chart,chart.ports.find(p=>p.id==='west'),boat,0)
 const back=comeIn(chart,oak,boat,0)
 for(const plan of [off,back]){
  for(let t=0;t<lasts(plan);t+=.05){
   const knots=Math.abs(pose(plan,t).speed)*1.944
   if(canvasOf(plan,t)<.01)assert.ok(knots<11,plan.kind+' under bare poles at '+knots)
  }
 }
 assert.equal(canvasOf(back,lasts(back)),0)
})

test('waiting for the Augusta at Still Water lets her clear the berth',()=>{
 const lake=new World(),captain=lake.add('return','Wren'),ship=captain.ship
 captain.shipless=false;captain.travel=null
 const d=district(lake.atlas,lake.atlas.ports.find(p=>p.id==='west'))
 Object.assign(ship,{active:true,...d.world(9,93),yaw:d.yaw,speed:0,anchor:true})
 lake.w.time=callsAt('west',5000).find(c=>c.ship.id==='augusta').at-24
 lake.action(captain,{type:'navy',op:'dock',port:'west',rev:ship.rev})
 assert.ok(ship.turnIn)
 assert.ok(ship.turnIn.clearAt>lake.w.time&&ship.turnIn.clearAt<=ship.turnIn.until)
 const until=lake.w.province.galley.augusta.until
 for(let i=0;i<1600&&!ship.pilotage;i++){
  lake.w.time+=.1;tickNavy(lake)
  assert.ok((lake.w.province.galley.augusta.until||0)<=until)
 }
 assert.equal(ship.pilotage?.kind,'in')
})
