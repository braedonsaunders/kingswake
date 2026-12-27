import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {whereabouts} from '../shared/crewmates.js'
const pair=()=>{
 const said=[],world=new World(null,m=>said.push(m)),a=world.add('a'.repeat(64),'Rowan'),b=world.add('b'.repeat(64),'Iris'),port=id=>world.atlas.ports.find(p=>p.id===id)
 const sail=(p,x,z)=>{p.travel=null;p.atYard=false;Object.assign(p.ship,{active:true,anchor:false,sail:2,canvas:.5,x,z,yaw:.4,speed:5,hitAt:0})}
 const land=(p,id)=>{p.ship.port=id;Object.assign(p.ship,{x:port(id).x,z:port(id).z});world.action(p,{type:'expedition',op:'land',port:id})}
 return {world,a,b,said,sail,land,port,join:(p,o)=>{world.rejoined?.clear();said.length=0;world.action(p,{type:'rejoin',id:o.id});return said.find(m=>m.type==='rejoin')}}
}
const gap=(a,b)=>{const p=whereabouts(a),q=whereabouts(b);return Math.hypot(p.x-q.x,p.z-q.z)}
test('a friend forty kilometres off can be joined on foot',()=>{
 const {a,b,land,join}=pair();land(a,'west');land(b,'bell')
 assert.ok(gap(a,b)>40000)
 assert.equal(join(b,a).where,'foot');assert.ok(gap(a,b)<3.5&&gap(a,b)>.8,gap(a,b));assert.equal(b.ship.port,'west');assert.equal(b.ship.active,false);assert.ok(Math.abs(b.travel.y-a.travel.y)<.8)
})
test('and at sea, with a ship of one’s own beside theirs',()=>{
 const {world,a,b,land,sail,join}=pair();let x=0,z=0
 for(let i=0;i<400;i++){x=-9000+i*40;z=-3000;if([0,150,-150].every(d=>world.atlas.height(x+d,z)<-6&&world.atlas.height(x,z+d)<-6))break}
 sail(a,x,z);land(b,'crown')
 assert.equal(join(b,a).where,'sea');assert.ok(b.ship.active);assert.equal(b.travel,null);assert.ok(gap(a,b)>30&&gap(a,b)<120,gap(a,b));assert.ok(world.atlas.height(b.ship.x,b.ship.z)<-3)
 for(let i=0;i<30;i++)world.tick()
 assert.ok(b.ship.active&&b.ship.hp>0)
})
test('from the lake to somebody at the homestead, and to somebody in the yard',()=>{
 const {a,b,land,join,world}=pair();land(b,'elm')
 assert.equal(whereabouts(a),null);assert.equal(join(b,a).where,'home');assert.equal(b.travel,null);assert.equal(b.ship.active,false)
 a.ship.port='salt';world.action(a,{type:'expedition',op:'yard'});land(b,'elm')
 assert.equal(join(b,a).where,'yard');assert.ok(b.atYard)
})
test('nobody can run from a fight this way, or carry freight',()=>{
 const {a,b,land,sail,join,world}=pair();land(a,'west');sail(b,-8000,-4000)
 world.w.time=100;b.ship.hitAt=world.w.time;world.w.time+=5;assert.equal(join(b,a),undefined)
 world.w.time+=60;b.ship.bill={from:'west',to:'salt',cargo:3,pay:20};assert.equal(join(b,a),undefined)
 b.ship.bill=null;assert.equal(join(b,a).where,'foot')
 world.action(b,{type:'rejoin',id:a.id});assert.ok(!b.dead)
 world.action(b,{type:'rejoin',id:999});world.action(b,{type:'rejoin',id:b.id});world.action(b,{type:'rejoin'})
})
test('whoever comes by invitation starts beside the one who sent it, and in the same crew',()=>{
 const {world,a,b,land}=pair();land(a,'west');world.remove(b)
 Object.assign(a,{district:'',travel:{x:-18390,z:2271,y:world.atlas.height(-18390,2271),yaw:.4,pitch:0,steps:0}})
 const c=world.add('c'.repeat(64),'Ash',true)
 assert.ok(gap(a,c)<3.5&&gap(a,c)>.8,gap(a,c));assert.equal(c.mate,a.id);assert.equal(c.ship,a.ship);assert.equal(c.own.id,c.id)
 world.remove(c);assert.equal(c.ship.id,c.id);assert.ok(!c.mate)
 // The second time they come back to wherever they were.
 const at={...c.travel},d=world.add('c'.repeat(64),'Ash',true);assert.equal(d,c);assert.equal(d.travel.x,at.x);assert.ok(!d.mate)
})
test('and on her deck, if she is out on the water',()=>{
 const {world,a,b,land,sail}=pair();land(a,'west');world.remove(b);sail(a,-9000,-3000);a.atYard=true
 const c=world.add('c'.repeat(64),'Ash',true);assert.equal(c.ship,a.ship);assert.equal(whereabouts(c).x,a.ship.x);assert.equal(whereabouts(c).ship,true)
 for(let i=0;i<20;i++)world.tick();assert.ok(a.ship.active)
})
