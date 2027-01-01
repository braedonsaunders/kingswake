import {helm} from './helm.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {helmsman,aboard} from '../server/mates.js'
import {settle,pullUp} from '../server/navy.js'
import {offset,specs} from '../shared/navy.js'
import {gangway} from '../shared/gangway.js'
import {friendly,wayUp} from '../shared/crewmates.js'
const two=(kin=true)=>{
 const said=[],world=new World(null,m=>said.push(m)),a=world.add('a'.repeat(64),'Rowan'),b=world.add('b'.repeat(64),'Iris'),west=world.atlas.ports.find(p=>p.id==='west')
 // Iris has not bought a boat yet: that is no reason to be left in the water.
 a.shipless=false;b.shipless=true
 for(const p of [a,b]){pullUp(world,p.ship,west);p.travel=null;world.action(p,{type:'expedition',op:'land',port:'west'})}
 if(kin){world.action(a,{type:'clan',op:'invite',id:b.id});const c=world.w.clans?.[0];if(c)world.action(b,{type:'clan',op:'join',id:c.id});a.kin=[b.id];b.kin=[a.id]}
 const sail=()=>{helm(a);world.action(a,{type:'navy',op:'depart',rev:a.ship.rev,port:'west'});settle(world,a.ship);a.ship.grace=a.ship.ambush=1e9;Object.assign(a.ship,{anchor:true,speed:0,sail:0})}
 const up=()=>{said.length=0;world.action(b,{type:'mate',op:'aboard',id:a.id});return said.find(m=>m.type==='rejoin'&&m.only===b.id)}
 const put=(side,o)=>{const q=offset(a.ship,side*(specs(a.ship).B/2+1.4),2);b.travel={x:q.x,z:q.z,y:-.55,yaw:0,pitch:0,steps:0,...o};b.district=''}
 return {world,a,b,said,sail,up,put}
}
test('a clan friend climbs out of the water onto either side of her',()=>{
 for(const side of [-1,1]){
  const {world,a,b,sail,up,put}=two();sail();put(side,{swim:true,depth:0})
  assert.equal(wayUp(world.atlas,world.w.province,a.ship,b.travel),'climb')
  const m=up();assert.equal(m?.where,'sea');assert.equal(m.ship,a.ship.id)
  assert.equal(b.ship,a.ship);assert.ok(aboard(b)&&!b.travel);assert.equal(helmsman(world,a.ship),a.id)
  const at=world.helms.get(b.id).deck;assert.ok(at.x*side>0,'over the rail they were under')
  for(let i=0;i<20;i++)world.tick();assert.ok(aboard(b))
  // And her own boat is still waiting where it was.
  world.action(b,{type:'mate',op:'leave'});assert.notEqual(b.ship,a.ship);assert.ok(b.travel)
 }
})
test('from a skiff, and off the beach while she lies at anchor',()=>{
 const {world,a,b,sail,up,put}=two();sail();put(1,{row:'own.'+b.id,seat:0});assert.equal(up()?.where,'sea');assert.ok(aboard(b))
 const c=two();c.sail();c.put(1,{y:.5});Object.assign(c.b.travel,{x:c.a.ship.x+40});assert.equal(wayUp(c.world.atlas,c.world.w.province,c.a.ship,c.b.travel),'row')
 assert.equal(c.up()?.where,'sea');assert.ok(aboard(c.b))
})
test('up the plank at a pier, onto her deck',()=>{
 const {world,a,b,up}=two(),g=gangway(world.atlas,world.w.province,a.ship),to=g.foot||g.distant
 b.travel={x:to.x,z:to.z,y:to.y,yaw:0,pitch:0,steps:0}
 const m=up();assert.equal(m?.where,'foot');assert.ok(b.travel.aboard&&b.ship===a.ship&&!a.ship.active)
})
test('strangers, ships too far off or under way too fast stay out of reach',()=>{
 const s=two(false);s.sail();s.put(1,{swim:true,depth:0});assert.ok(!friendly(s.a,s.b));assert.equal(s.up(),undefined);assert.notEqual(s.b.ship,s.a.ship)
 const {a,b,sail,up,put}=two();sail();put(1,{swim:true,depth:0});b.travel.x+=60;assert.equal(up(),undefined)
 put(1,{swim:true,depth:0});a.ship.speed=5;assert.equal(up(),undefined);assert.notEqual(b.ship,a.ship)
 a.ship.speed=0;b.down={};assert.equal(up(),undefined)
})
test('a ship of their own left out on the lake is moored, and they are told where',()=>{
 const {a,b,said,sail,up,put}=two();sail();b.shipless=false;const own=b.ship
 Object.assign(own,{active:true,anchor:true,x:a.ship.x+60,z:a.ship.z,hp:own.hp||100});put(1,{swim:true,depth:0})
 assert.equal(up()?.where,'sea');assert.ok(!own.active&&b.own===own)
 assert.ok(said.some(m=>m.only===b.id&&m.text?.startsWith(own.name+' is moored at ')),JSON.stringify(said.map(m=>m.text)))
})
test('leaving a moored crew puts you back at the foot of their plank, even on reload',()=>{
 for(const how of ['leave','captain','reload','restart']){
  const {world,a,b,up,said}=two()
  b.shipless=false
  const g=gangway(world.atlas,world.w.province,a.ship)
  b.travel={...g.foot,yaw:0,pitch:0,steps:0}
  assert.equal(up()?.where,'foot')
  assert.ok(b.travel.aboard)
  assert.ok(Math.hypot(b.own.x-g.deck.x,b.own.z-g.deck.z)>10)
  let p=b
  said.length=0
  if(how==='leave')world.action(b,{type:'mate',op:'leave'})
  if(how==='captain')world.remove(a)
  if(how==='reload'){world.remove(b);p=world.add('b'.repeat(64),b.name)}
  if(how==='restart')p=new World(JSON.parse(JSON.stringify(world.save()))).add('b'.repeat(64),b.name)
  assert.equal(p.ship.id,p.id,how)
  assert.ok(!p.mate&&!p.travel.aboard&&!p.travel.gang,how)
  assert.ok(Math.hypot(p.travel.x-g.foot.x,p.travel.z-g.foot.z)<.01,how)
  if(how==='leave'||how==='captain')assert.ok(said.some(m=>m.type==='rejoin'&&m.only===b.id&&m.where==='foot'&&m.ship===p.id))
 }
})
