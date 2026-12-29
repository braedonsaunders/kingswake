import {test} from 'node:test'
import assert from 'node:assert/strict'
import {vessel,specs,offset} from '../shared/navy.js'
import {craft} from '../shared/traffic.js'
import {survivors} from '../shared/marine.js'
import {tickWrecks} from '../server/marine.js'
import {collision,swept} from '../shared/ram.js'
import {contact,tickNavy} from '../server/navy.js'
import {World} from '../server/world.js'

const boat=(id,hull,z,yaw=0,speed=0)=>Object.assign(vessel(id,{x:0,z,yaw},hull),{speed,active:true,anchor:false})
const ram=(a,b)=>collision(a,specs(a),b,specs(b))
test('bow strike transfers momentum to the lighter ship, a bronze ram triples bow damage only',()=>{
 const a=boat(1,'frigate',20,0,12),b=boat(-2,'swift',0,Math.PI/2)
 const c=ram(a,b)
 assert(c.prow&&c.closing===12)
 assert(Math.abs(c.a.dv)<Math.abs(c.b.drift))
 assert(c.b.damage>c.a.damage)
 a.fit.frame='beak';b.fit.frame='beak'
 const d=ram(a,b)
 assert.equal(d.b.damage,3*c.b.damage)
 assert(d.a.damage<c.a.damage)
 assert(Math.abs(d.a.dv*specs(a).mass-d.b.drift*specs(b).mass)<1e-6)
})
test('parallel ships can lie close and a glancing blow preserves forward speed',()=>{
 const a=boat(1,'swift',0,0,13),b=boat(-2,'swift',3,0,12)
 b.x=specs(a).B+.01;assert(!ram(a,b))
 b.x-=.3;a.sway=1.2
 const c=ram(a,b)
 assert(c&&Math.abs(c.a.dv)<.001&&!c.a.damage)
 b.x=2;a.sway=-6
 assert(!ram(a,b).a.damage)
})
test('the server resolves a ship collision once and never tears two boarding decks apart',()=>{
 const w=new World(),p=w.add('captain','Captain'),s=p.ship
 w.w.time=300
 Object.assign(s,boat(s.id,'frigate',20,0,12))
 const e=boat(-9,'swift',0,Math.PI/2),hp=e.hp
 s.board={enemy:e.id}
 contact(w,s,e)
 assert.equal(e.hp,hp)
 s.board=null
 contact(w,s,e)
 assert(e.hp<hp&&s.hp<s.rating&&s.speed>0&&s.speed<12)
 assert(w.w.fleet.events.some(e=>e.kindOf==='ram'&&e.z<4))
 const once=e.hp
 Object.assign(s,{x:0,z:20,speed:12})
 Object.assign(e,{x:0,z:0,sway:0})
 contact(w,s,e)
 assert.equal(e.hp,once)
})

test('30 m/s sweeps catch even boats with no id and a crossing between endpoints',()=>{
 for(const [type,v] of Object.entries({...craft,steamer:{L:46,B:12},rowboat:{L:4.5,B:1.72},harbour:{L:6,B:2},raider:{L:6,B:2},wreck:{L:5,B:3},moored:{L:27,B:6}})){
  const a=boat(1,'packet',-40,0,30),b={...v,x:0,z:0,yaw:Math.PI/2,speed:0,mass:12}
  const c=swept(a,specs(a),b,b,{...a,z:40})
  assert.ok(c?.closing>29&&c.t>0&&c.t<1,type)
  const w=new World(),p=w.add('captain','Captain'),s=p.ship
  Object.assign(s,a,{z:14+v.B/2,id:p.id});p.travel=null
  contact(w,s,{...b,type,key:'test',name:type},true,{...s,z:s.z+3})
  assert.ok(s.hp<s.rating&&s.speed<30,type)
  assert.ok(w.w.fleet.events.some(e=>e.kind==='impact'&&e.material===type),type)
 }
})
test('At 50 knots the packet sinks a rowing boat, loses speed and can come back for its crew',()=>{
 const w=new World(),p=w.add('captain','Captain'),s=p.ship
 Object.assign(s,boat(p.id,'packet',15,0,25.72));p.travel=null
 const b={...craft.skiff,type:'skiff',key:'t123',x:0,z:0,yaw:Math.PI/2,speed:0}
 contact(w,s,b,true,{...s,z:18})
 const v=w.w.province,d=v.damageAtSea[b.key]
 assert.ok(d.sunk!=null&&v.loot.at(-1).wet)
 assert.ok(s.hp<s.rating&&s.speed>15&&s.speed<25.72)
 assert.equal(p.justice.level,3);assert.ok(p.justice.renown<0)
 w.w.time+=8;tickWrecks(w);assert.ok(!d.rescued)
 Object.assign(s,survivors(d,w.w.time),{speed:0,sway:0})
 tickWrecks(w);assert.equal(d.rescued,2)
 v.damageAtSea.lost={...d,rescued:0};w.w.time+=90;tickWrecks(w);assert.equal(v.damageAtSea.lost.drowned,2)
})
test('Two equal ships stop each other. A slow touch makes sound without damage',()=>{
 for(const speed of [.45,30]){
  const w=new World(),p=w.add('captain','Captain'),s=p.ship
  Object.assign(s,boat(p.id,'packet',15,0,speed))
  const b=boat(-5,'packet',-15,Math.PI,speed)
  contact(w,s,b)
  assert.ok(s.speed<=0&&b.speed<=0)
  assert.equal(s.hp<s.rating,speed>1);assert.equal(b.hp<b.rating,speed>1)
  assert.ok(w.w.fleet.events.some(o=>o.kind==='impact'))
  assert.ok(!p.justice?.level)
 }
})
test('The fleet tick catches a crossing skiff from a packet at 30 m/s',()=>{
 const w=new World(),p=w.add('captain','Captain'),s=p.ship
 p.travel=null
 Object.assign(s,boat(p.id,'packet',1500,.35,30),{x:-17000,sail:3,canvas:1,grace:1e8,ambush:1e8})
 w.w.province.skiffs={test:{...offset(s,0,-18),y:0,yaw:s.yaw+Math.PI/2,of:99,v:2,at:w.w.time}}
 for(let i=0;i<12;i++){w.w.time+=1/30;tickNavy(w)}
 assert.ok(w.w.province.damageAtSea?.rtest?.sunk!=null)
 assert.ok(s.hp<s.rating&&s.speed>0)
})
