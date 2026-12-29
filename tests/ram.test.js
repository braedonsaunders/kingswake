import {test} from 'node:test'
import assert from 'node:assert/strict'
import {vessel,specs} from '../shared/navy.js'
import {collision} from '../shared/ram.js'
import {contact} from '../server/navy.js'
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
