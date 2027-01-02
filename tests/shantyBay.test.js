import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {bridgeClock} from '../shared/bridgePlan.js'
import {siteById,siteBlocked,toWorld} from '../shared/sites.js'
import {beforeFire,personAt} from '../shared/settle/kit.js'
import {castPeople} from '../shared/population.js'

test('the same bay can be whole in one lake and burned in another',()=>{
 const a=new World(),b=new World(),s=siteById.get('shanty-bay')
 b.w.shanty.phase='after'
 const count=lake=>castPeople(lake,s,99,true).filter(o=>o.key.startsWith('shanty-bay.')).length
 for(const lake of [a,b]){
  lake.w.time=390
  bridgeClock(lake.w)
 }
 const whole=beforeFire(s)
 assert.equal(whole.y,s.y)
 assert.ok(whole.settle.buildings.every(o=>!o.ruin))
 assert.equal(count(a),25)
 assert.equal(count(b),2)
 for(const p of s.settle.people.filter(o=>o.taken)){
  assert.ok(personAt(s,p,390,undefined,b.w).hidden)
  assert.ok(!personAt(s,p,390,undefined,a.w).hidden)
 }
 for(const t of [0,400,1200,1660]){
  for(const id of ['wren','marrow','betsy','tom']){
   const p=s.settle.people.find(p=>p.id===id),q=personAt(s,p,t,{rain:1},a.w)
   const {x,z}=toWorld(s,q.x,q.z)
   assert.ok(!q.hidden&&s.y+q.y>0&&!siteBlocked(x,s.y+q.y,z,a.w.province.sites),id)
  }
 }
 a.w.shanty={phase:'raid',at:370}
 assert.equal(count(a),25)
 a.w.time+=12
 assert.equal(count(a),2)
})
