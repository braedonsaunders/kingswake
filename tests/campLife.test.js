import test from 'node:test'
import assert from 'node:assert/strict'
import {campTask,tentSlots,campBunks} from '../shared/campLife.js'
import {marches,hideouts} from '../shared/marches.js'
import {coves} from '../shared/anchorages.js'
import {campPoint,campObstacle} from '../shared/combat.js'
import {outlawOps} from '../server/combat.js'
import {occupy} from '../server/outlaws.js'
import {World} from '../server/world.js'

const all=[...marches,...hideouts,...coves]

test('every outlaw camp, hideout, stronghold and anchorage has sleeping tents and deterministic routine',()=>{
 for(const c of all){
  const tents=tentSlots(c)
  assert.ok(tents.length>=1,`${c.id} has at least one tent`)
  const bunks=campBunks(c)
  assert.ok(bunks.length>=2,`${c.id} has at least two straw bunks`)
  // Day: nobody carries a lamp; routine is deterministic for identical inputs.
  const n=Math.max(2,c.members?.length||c.guards||3)
  for(let i=0;i<n;i++){
   const d1=campTask(c,i,n,700,null,0)
   const d2=campTask(c,i,n,700,null,0)
   assert.deepEqual(d1,d2)
   assert.equal(d1.lamp,false,`${c.id}#${i} carries no lamp in daytime`)
  }
  // Night: at least one sentry carries a lamp and at least one sleeps in a bunk.
  const nightActs=Array.from({length:n},(_,i)=>campTask(c,i,n,1850,null,0))
  assert.ok(nightActs.some(p=>p.act==='sentry'&&p.lamp),`${c.id} has a night sentry with lamp`)
  assert.ok(nightActs.some(p=>p.act==='sleep'&&p.bunk),`${c.id} has a sleeper in a tent at night`)
 }
})

test('no idle bandit stays on one daytime non-sitting/non-guard spot longer than 30 seconds',()=>{
 const c=marches[3]
 for(let i=1;i<c.members.length;i++){
  const seen=new Set()
  for(let t=600;t<=720;t+=24){
   const p=campTask(c,i,c.members.length,t,null,0)
   seen.add(`${p.act}:${Math.round(p.u*10)},${Math.round(p.v*10)}`)
  }
  assert.ok(seen.size>=2,`${c.id}#${i} rotates camp tasks`)
 }
})

test('tent interior bunks are walkable for sleepers while canvas blocks projectiles',()=>{
 const w=new World(),c=marches[0]
 const bunk=campBunks(c)[0]
 const pt=campPoint(c,bunk.u,bunk.v)
 const at={x:pt.x,y:w.atlas.height(pt.x,pt.z)+.5,z:pt.z}
 assert.equal(campObstacle(w.w,at,w.atlas,false),false)
 assert.equal(campObstacle(w.w,at,w.atlas,true),true)
})

test('Split Log Toll spawns its company even when the player stands near the road post',()=>{
 const w=new World(),p=w.add('scout','Scout')
 const c=hideouts.find(o=>o.id==='den-toll')
 const post=campPoint(c,...c.posts[0])
 const q=p.travel={...post,id:p.id,yaw:0,hp:100,y:w.atlas.height(post.x,post.z)}
 w.w.time=700
 occupy(w.marches,c,[q],outlawOps)
 const crew=w.marches.w.enemies.filter(e=>e.group===c.id)
 assert.ok(w.marches.w.encounters[c.id]?.spawned&&crew.length>=2,'den-toll spawned its gang')
})
