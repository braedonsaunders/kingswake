import test from 'node:test'
import assert from 'node:assert/strict'
import {campTask,tentSlots,campBunks,prisonerPoint,coverSpots} from '../shared/campLife.js'
import {marches,hideouts} from '../shared/marches.js'
import {coves} from '../shared/anchorages.js'
import {campPoint,campObstacle} from '../shared/combat.js'
import {outlawOps} from '../server/combat.js'
import {occupy,cutRope,freePrisoner} from '../server/outlaws.js'
import {tickCoves} from '../server/anchorages.js'
import {rope} from '../shared/bell.js'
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

test('outer sentry challenges before aggro, then escalates when the player stays',()=>{
 const events=[],w=new World(null,e=>events.push(e)),p=w.add('c1','Scout')
 const c=hideouts.find(o=>o.id==='den-blind')
 const q=p.travel={...campPoint(c,0,22),id:p.id,yaw:0,hp:100}
 q.y=w.atlas.height(q.x,q.z);w.w.time=700
 const ops={...outlawOps,sight:()=>true,fight:()=>{}}
 occupy(w.marches,c,[q],ops)
 const lookout=w.marches.w.enemies.find(e=>e.group===c.id&&!e.beast)
 lookout.angle=Math.atan2(lookout.x-q.x,lookout.z-q.z)
 // Place player at 19m (inside daylight reach, outside immediate 14m ambush threshold).
 q.x=lookout.x-Math.sin(lookout.angle)*19;q.z=lookout.z-Math.cos(lookout.angle)*19;q.y=w.atlas.height(q.x,q.z)
 w.w.time+=.1;occupy(w.marches,c,[q],ops)
 assert.equal(lookout.act,'warn')
 assert.equal(lookout.target,undefined)
 assert.ok(events.some(m=>m.type==='outlaw'&&m.key==='challenge'))
 w.w.time+=3;occupy(w.marches,c,[q],ops)
 assert.equal(lookout.target,p.id)
})

test('yard dog barks wake sleeping bandits inside tents',()=>{
 const events=[],w=new World(null,e=>events.push(e)),p=w.add('c2','Night')
 const c=hideouts.find(o=>o.id==='den-farm')
 const q=p.travel={...campPoint(c,0,34),id:p.id,yaw:0,hp:100}
 q.y=w.atlas.height(q.x,q.z);w.w.time=1850
 const ops={...outlawOps,sight:()=>true,fight:()=>{}}
 occupy(w.marches,c,[q],ops)
 const crew=w.marches.w.enemies.filter(e=>e.group===c.id)
 const dog=crew.find(e=>e.beast),sleeper=crew.find(e=>e.act==='sleep')
 assert.ok(dog&&sleeper,'den-farm spawns a yard dog and a night sleeper')
 // Approach the dog closely so it barks and wakes sleepers within 22m.
 q.x=dog.x+5;q.z=dog.z;q.y=w.atlas.height(q.x,q.z)
 w.w.time+=.1;occupy(w.marches,c,[q],ops)
 assert.equal(dog.target,p.id)
 assert.equal(sleeper.target,p.id)
 assert.notEqual(sleeper.act,'sleep')
 assert.ok(events.some(m=>m.type==='outlaw'&&m.key==='dog'))
})

test('losing the captain breaks morale into surrender and flight and clears the camp',()=>{
 const events=[],w=new World(null,e=>events.push(e)),p=w.add('c3','Breaker')
 const c=hideouts.find(o=>o.id==='den-mill')
 const q=p.travel={...campPoint(c,0,16),id:p.id,yaw:0,hp:100}
 q.y=w.atlas.height(q.x,q.z);w.w.time=700
 const ops={...outlawOps,sight:()=>true,fight:()=>{}}
 occupy(w.marches,c,[q],ops)
 const crew=w.marches.w.enemies.filter(e=>e.group===c.id&&!e.beast)
 const captain=crew.find(e=>e.leader)
 const state=w.marches.w.encounters[c.id]
 // Kill captain and reduce active count below half.
 w.marches.strike(captain,{ally:true},captain.hp);state.leaderDown=true
 for(const e of crew.filter(o=>o!==captain).slice(2))w.marches.strike(e,{ally:true},e.hp)
 for(const e of w.marches.w.enemies)if(e.group===c.id&&e.beast)w.marches.strike(e,{ally:true},e.hp)
 w.w.time+=2;occupy(w.marches,c,[q],ops);w.w.time+=.1;occupy(w.marches,c,[q],ops)
 const survivors=crew.filter(e=>e.hp>0)
 assert.ok(survivors.length>=2)
 assert.ok(survivors.every(e=>e.surrendered||e.fled),'survivors either surrender or flee')
 assert.ok(events.some(m=>m.key==='yield'||m.key==='flee'))
 assert.equal(state.cleared,true)
})

test('prisoners can be freed once for crowns and a dressing and stay synced across players',()=>{
 const w=new World(),p=w.add('c4','Rescuer'),p2=w.add('c5','Partner')
 const c=hideouts.find(o=>o.id==='den-farm')
 const at=prisonerPoint(c)
 assert.ok(at&&at.name)
 p.travel={...campPoint(c,0,28),id:p.id,yaw:0,hp:100};p.travel.y=w.atlas.height(p.travel.x,p.travel.z)
 w.w.time=700;occupy(w.marches,c,[p.travel],outlawOps)
 p.travel.x=at.x;p.travel.z=at.z+.8;p.travel.y=w.atlas.height(p.travel.x,p.travel.z)
 const goldBefore=p.gold||0,dressBefore=p.goods.dressing||0
 assert.equal(freePrisoner(w.marches,p.travel,c.id),true)
 assert.equal(w.w.province.encounters[c.id].freed,true)
 assert.ok(p.gold>goldBefore&&p.goods.dressing===dressBefore+1)
 // Second player cannot free the same prisoner twice.
 p2.travel={...p.travel,id:p2.id}
 assert.equal(freePrisoner(w.marches,p2.travel,c.id),false)
})

test('bell ropes can be cut on road camps and pirate anchorages to silence alarms',()=>{
 const w=new World(),p=w.add('c6','Cutter')
 const road=marches.find(c=>c.id==='road-thorn')
 assert.ok(road?.bell)
 w.w.province.encounters[road.id]={spawned:true}
 const rAt=rope(road)
 const q=p.travel={x:rAt.x,z:rAt.z+1,y:w.atlas.height(rAt.x,rAt.z),yaw:0,id:p.id,hp:100}
 assert.equal(cutRope(w.marches,q,2,()=>true),true)
 assert.equal(w.w.province.encounters[road.id].cut,true)
 // Cutting a cove bell stops shore contact from ringing anchored ships.
 const cove=coves.find(c=>c.id==='haven-hook')
 assert.ok(cove?.bell)
 w.w.province.encounters[cove.id]={spawned:true}
 const cRope=rope(cove)
 Object.assign(q,{x:cRope.x,z:cRope.z+1,y:w.atlas.height(cRope.x,cRope.z),yaw:0})
 assert.equal(cutRope(w.marches,q,2,()=>true),true)
 assert.equal(w.w.province.encounters[cove.id].cut,true)
 w.w.time=700;tickCoves(w)
 const guard=w.w.province.enemies.find(e=>e.group===cove.id)
 if(guard)guard.target=p.id
 w.w.time+=1;tickCoves(w)
 assert.ok(!(w.w.fleet.havens?.[cove.id]?.alarm>w.w.time),'cut cove bell kept ships quiet')
})

test('coverSpots yields sheltered points behind camp objects away from attacker',()=>{
 const c=hideouts.find(o=>o.id==='den-gate')
 const spots=coverSpots(c,campPoint(c,0,22))
 assert.ok(spots.length>=2,'stronghold has multiple cover spots')
})
