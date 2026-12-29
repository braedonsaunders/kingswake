import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {tickMarches} from '../server/marches.js'
import {nightWatch,heavy,armCaptain,captainRole,damageAgainst} from '../shared/heavy.js'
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
test('plate catches frontal shots, comes loose under heavy blows and leaves the back exposed',()=>{
 const e={}
 armCaptain(e,'axe')
 assert.equal(damageAgainst(e,30,1,false,4,'pierce','repeater'),0)
 assert.ok(damageAgainst(e,30,-1,false,4)>30)
 assert.equal(damageAgainst(e,180,1,true,4),0)
 assert.equal(e.helm,false)
 assert.ok(damageAgainst(e,180,1,true,4)>=e.full/2)
 for(let i=0;i<5;i++)damageAgainst(e,30,1,false,4+i,'heavy')
 assert.equal(e.plate,0)
 assert.ok(damageAgainst(e,30,1,false,8)>damageAgainst(e,30,1,false,10))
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

import {makePerson} from '../src/people.js'
import {outfitCaptain} from '../src/heavy.js'
import {joints} from '../src/shotView.js'
import {targetsAt} from '../server/shotPose.js'
test('the server accepts shoulders, head and extended grips in motion at full scale',()=>{
 for(const [role,h] of Object.entries(heavy)){
  const e={id:300,x:0,y:0,z:0,walk:1,target:1,angle:0,beat:1}
  armCaptain(e,role)
  const who=makePerson(e.kind,h.as,false,h.weapon)
  outfitCaptain(who,e)
  for(let i=0;i<32;i++){
   const t=1+i*.04
   who.update(t,i<16?1:0,i<16?0:(i-16)/16,false,e,t)
   who.group.updateMatrixWorld(true)
   const row=joints(who.group.matrixWorld,who.bones,false,e.id)
   const [target]=targetsAt({},[e],{poses:[row]})
   assert.ok(target.bones,role+' '+i)
  }
 }
})
test('a wounded captain calls the surviving crew into the fight',()=>{
 const c=hideouts.find(o=>o.kind==='mill')
 const {world,v,p}=visit(c,32,700),crew=v.enemies.filter(o=>o.group===c.id)
 const e=crew.find(o=>o.leader)
 e.hp=50;e.plate=0
 world.marches.hit(e,p.travel,12,'cut',{x:e.x,y:e.y+1,z:e.z})
 assert.ok(e.lastStand)
 assert.ok(crew.length>1&&crew.every(o=>o.target===p.id))
})
