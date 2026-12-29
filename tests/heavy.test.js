import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {tickMarches} from '../server/marches.js'
import {nightWatch,heavy,captainRole,damageAgainst} from '../shared/heavy.js'
import {hideouts} from '../shared/marches.js'
import {takings,leader} from '../shared/outlaws.js'
import {ports} from '../shared/harbors.js'
import {distance} from '../shared/rules.js'

function visit(c,d,time){
 const world=new World(),p=world.add('test','Walker'),w=world.w
 const x=c.x+d,z=c.z
 w.time=time
 p.travel={x,z,y:world.atlas.height(x,z),yaw:0,pitch:0,steps:0}
 p.district=''
 tickMarches(world)
 return {world,w,p,v:w.province}
}
test('seven captains have a warrant, a larger prize and the right weapon',()=>{
 const camps=hideouts.filter(captainRole)
 assert.equal(camps.length,7)
 for(const c of camps){
  assert.ok(distance(c,ports[0])>6000)
  const {v}=visit(c,32,700),e=v.enemies.find(o=>o.group===c.id&&o.leader)
  assert.equal(e?.name,leader(c,0),c.kind)
  assert.equal(e.danger,captainRole(c))
  assert.equal(e.hp,heavy[e.danger].hp)
  assert.ok(takings(c,0).marks>=44)
 }
})
test('the shield stops a frontal hit but leaves the back and head exposed',()=>{
 const e={danger:'axe'}
 assert.equal(damageAgainst(e,30,1,false,4),10)
 assert.equal(damageAgainst(e,30,-1,false,4),50)
 assert.ok(damageAgainst(e,30,1,true,4)>=112)
 e.open=5
 assert.equal(damageAgainst(e,30,1,false,4),50)
})
test('road patrols stay away by day and until their return date',()=>{
 for(const c of nightWatch){
  assert.ok(distance(c,ports[0])>6000)
  const {world,w,v}=visit(c,75,700),watch=()=>v.enemies.find(e=>e.group===c.id)
  assert.ok(!watch())
  v.encounters[c.id]={back:1850}
  w.time=1800;tickMarches(world);assert.ok(!watch())
  w.time=1851;tickMarches(world);assert.equal(watch()?.danger,c.role)
  w.time=1852;tickMarches(world);assert.ok(watch().walk)
  w.time=3100;tickMarches(world);assert.ok(!watch())
 }
})
