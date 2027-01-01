import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {tickMarches} from '../server/marches.js'
import {nightWatch,heavy,armCaptain,captainRole,damageAgainst} from '../shared/heavy.js'
import {hideouts} from '../shared/marches.js'
import {takings,leader} from '../shared/outlaws.js'
import {startSpot} from '../shared/start.js'
import {distance} from '../shared/rules.js'

const landing=startSpot(new World().atlas)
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
 assert.equal(camps.length,15)
 for(const c of camps){
  assert.ok(distance(c,landing)>6000)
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
  assert.ok(distance(c,landing)>6000)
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
   const [target]=targetsAt({w:{time:t},combat:{frames:[]}},[e],{poses:[row]})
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

import {Vector3} from 'three'
import {captainWeapon} from '../shared/heavy.js'
import {campPoint} from '../shared/combat.js'
import {obstacle} from '../shared/cover.js'
import {leaveLoot} from '../server/loot.js'
import {fight} from '../server/combat.js'

test('every named camp leader drops the advertised weapon, including when using a sidearm',()=>{
 for(const c of hideouts){
  const {world,v}=visit(c,32,700),e=v.enemies.find(o=>o.group===c.id&&o.leader)
  assert.ok(e,c.kind)
  const k=captainWeapon(c)
  for(let i=0;i<6;i++){
   const bag=leaveLoot(world,{...e,id:800+i,close:true})
   assert.equal(bag.weapon?.key,k,c.name)
   assert.equal(bag.goods[k],1)
  }
 }
})
test('at Juniper Run the maul rises above the head and stays down after contact',()=>{
 const who=makePerson('mauler'),e={move:'crush',target:1,wind:2,duration:1.44}
 assert.equal(who.weapon.name,'maul')
 for(let i=1;i<=66;i++){
  const t=i*.04
  if(t>=2){e.swung=2;e.wind=0}
  who.update(t,0,0,false,e,t);who.group.updateMatrixWorld(true)
  const head=who.weapon.localToWorld(new Vector3(0,0,-.71))
  const tip=new Vector3()
  assert.ok(who.edge(new Vector3(),tip))
  assert.ok(tip.distanceTo(head)<.19)
  if(i===38)assert.ok(head.y>2.35)
  if(i===50)assert.ok(head.y>1&&head.y<1.55&&head.z< -1.25)
  if(i===60)assert.ok(head.y<.8)
  if([38,50,60].includes(i)){
   const grip=who.weapon.worldToLocal(who.bones['hand-1'].localToWorld(new Vector3(0,-.07,0)))
   assert.ok(grip.z<-.055&&Math.hypot(grip.x,grip.y)<.05)
  }
 }
})
test('a sidestep leaves the hammer open for a full second',()=>{
 const c=hideouts.find(o=>o.kind==='still'),{world,v,w,p}=visit(c,32,700),e=v.enemies.find(o=>o.group===c.id&&o.leader)
 const q=p.travel
 Object.assign(e,{move:'crush',target:p.id,alert:720,angle:0,wind:700,stun:0})
 Object.assign(q,{x:e.x+1.9,y:e.y,z:e.z})
 const before=q.hp
 fight(world.marches,e,c,[q])
 assert.equal(q.hp,before)
 assert.ok(e.open>701&&e.next>701.7)
 const start={...e}
 w.time=701
 fight(world.marches,e,c,[q])
 assert.equal(distance(start,e),0)
})
test('the log wall at Iron Toll occludes a name, the open gate does not',()=>{
 const c=hideouts.find(o=>o.kind==='gate'),a=new World().marches
 const at=(x,z)=>{const q=campPoint(c,x,z);return {...q,y:a.t.height(q.x,q.z)+1.5}}
 assert.ok(obstacle(a,at(-9,16),at(-9,12),[]))
 assert.ok(!obstacle(a,at(0,16),at(0,12),[]))
})
