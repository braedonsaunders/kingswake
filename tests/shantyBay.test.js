import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {siteById,siteBlocked,toWorld} from '../shared/sites.js'
import {beforeFire,personAt} from '../shared/settle/kit.js'
import {castPeople} from '../shared/population.js'

test('the same bay can be whole in one lake and burned in another',()=>{
 const a=new World(),b=new World(),s=siteById.get('shanty-bay')
 b.w.shanty.phase='after'
 const count=lake=>castPeople(lake,s,99,true).filter(o=>o.key.startsWith('shanty-bay.')).length
 for(const lake of [a,b]){
  lake.w.time=390
 }
 const whole=beforeFire(s)
 // A shoulder-high wall of the barn is still there before the fire.
 const barn=whole.settle.buildings.find(b=>b.id==='barn')
 const barrier=whole.solids.filter(o=>o._b===barn).some(o=>{
  const {x,z}=toWorld(s,o.x,o.z),y=s.y+barn._y+.1
  return siteBlocked(x,y,z,a.w.province.sites)&&!siteBlocked(x,y,z,b.w.province.sites)
 })
 assert.ok(barrier)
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

test('the rod, canoe and blade each have two metres of working space in their own village',()=>{
 const {w,atlas}=new World(),s=siteById.get('shanty-bay')
 for(const [id,phase] of [['shanty.line','before'],['shanty.canoe','before'],['shanty.morning','after']]){
  w.shanty.phase=phase
  const work=s.settle.jobs.find(j=>j.id===id).steps.find(o=>o.do==='mend'&&o.personal)
  for(let i=-10;i<=10;i++)for(let j=-10;j<=10;j++){
   if(i*i+j*j>100)continue
   const {x,z}=toWorld(s,work.x+i*.2,work.z+j*.2)
   assert.ok(!siteBlocked(x,atlas.height(x,z),z,w.province.sites),id+' at '+[i,j])
  }
 }
})

test('the camera can rejoin the strike from a canoe or a house without moving the witness',async()=>{
 const {PerspectiveCamera}=await import('three')
 const {raidCamera,hillAt}=await import('../src/shantyRaid.js')
 const {fishingMark,raidSeconds}=await import('../shared/shanty.js')
 const {startFrame}=await import('../shared/start.js')
 const w={shanty:{phase:'raid',at:400}},p={jobs:{open:{'shanty.watch':{}}}}
 for(const q of [fishingMark,startFrame().at(-10,5)]){
  const walker={...q},g={w,p,walker}
  for(const t of [1,6,12,24,35,48,raidSeconds]){
   w.time=w.shanty.at+t
   const c=new PerspectiveCamera(70,16/9,.01,6000)
   c.position.set(q.x,1.5,q.z)
   assert.ok(raidCamera(g,c))
   assert.ok([...c.position,...c.quaternion,c.fov].every(Number.isFinite))
   assert.deepEqual(walker,q)
   if(t===6)assert.ok(Math.abs(c.position.x+35499)<35)
   if(t===raidSeconds){
    assert.equal(c.fov,70)
    assert.deepEqual(c.position.toArray(),[q.x,1.5,q.z])
   }
  }
  assert.equal(raidCamera({...g,p:{jobs:{}}},new PerspectiveCamera()),false)
 }
 assert.ok(hillAt(50).x>hillAt(39).x+160)
})

test('both thwarts clear the other paddler for the look back and settle to their own height',async()=>{
 const {PerspectiveCamera}=await import('three')
 const {raidCamera}=await import('../src/shantyRaid.js')
 const {fishingMark,raidSeconds}=await import('../shared/shanty.js')
 const w={shanty:{phase:'raid',at:100}},p={id:1,jobs:{open:{'shanty.watch':{}}}}
 const height=(t,seat,row)=>{
  w.time=100+t
  const c=new PerspectiveCamera()
  c.position.set(fishingMark.x,1,fishingMark.z)
  const walker={...fishingMark,row:'own.1',seat}
  raidCamera({w,p,walker,players:[p,{id:2,travel:{row}}]},c)
  return c.position.y
 }
 for(const seat of [0,1]){
  for(const t of [32,41])assert.equal(height(t,seat,'own.1'),2.25)
  for(const t of [0,raidSeconds])assert.equal(height(t,seat,'own.1'),1)
  assert.ok(height(1,seat,'own.1')>1&&height(1,seat,'own.1')<2.25)
 }
 assert.equal(height(32,0,'own.2'),1)
})
