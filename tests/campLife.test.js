import test from 'node:test'
import assert from 'node:assert/strict'
import {campTask,tentSlots,campBunks,prisonerPoint,coverSpots,campStrength} from '../shared/campLife.js'
import {marches,hideouts} from '../shared/marches.js'
import {coves} from '../shared/anchorages.js'
import {campPoint,campObstacle} from '../shared/combat.js'
import {outlawOps} from '../server/combat.js'
import {occupy,cutRope,freePrisoner,spikeGun,tripChute,ignite} from '../server/outlaws.js'
import {leader,takings,strongholdRumours} from '../shared/outlaws.js'
import {notices} from '../shared/notices.js'
import {ports} from '../shared/harbors.js'
import {furniture} from '../shared/workshop.js'
import {workshopAction} from '../server/workshop.js'
import {DAY} from '../shared/holds.js'
import {tickCoves} from '../server/anchorages.js'
import {rope} from '../shared/bell.js'
import {World} from './sailors.js'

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

test('twelve new lonely camps and three new strongholds are distinct, sized 3-16, and have trophies',()=>{
 const newCamps=['cedar','barge','marsh','birch','slate','ashpit','hemlock','boulder','driftwood','trestle','flint','wolfden']
 const newForts=['mouth','depot','wreck']
 for(const k of newCamps){
  const c=hideouts.find(o=>o.kind===k)
  assert.ok(c,`missing new camp ${k}`)
  assert.ok(c.members.length>=3&&c.members.length<=12,`${k} size ${c.members.length}`)
 }
 for(const k of newForts){
  const c=hideouts.find(o=>o.kind===k)
  assert.ok(c&&c.size===2,`missing new stronghold ${k}`)
  assert.ok(c.members.length>=15,`${k} has stronghold garrison`)
  assert.ok(c.trophy&&furniture[c.trophy]?.trophy,`${k} awards a placeable home trophy`)
 }
 assert.equal(new Set(hideouts.map(c=>c.name)).size,hideouts.length,'every hideout has a unique name')
})

test('High Skidway field gun fires on the road until spiked, and log chute crushes gate defenders',()=>{
 const w=new World(),c=hideouts.find(o=>o.kind==='depot'),p=w.add('t1','Tester')
 const road=campPoint(c,0,24)
 const q=p.travel={x:road.x,y:w.atlas.height(road.x,road.z),z:road.z,yaw:0,pitch:0,id:p.id,hp:100}
 p.hp=100;w.w.time=700
 const ops={...outlawOps,sight:()=>true,fight:()=>{}}
 const hpBefore=q.hp
 occupy(w.marches,c,[q],ops)
 const s=w.w.province.encounters[c.id]
 assert.ok(s?.spawned,'High Skidway spawned')
 assert.ok(q.hp<hpBefore,'field gun fired down the road')
 // Flank right up to the gun and spike it -> gun stops firing.
 const fg=c.objects.find(o=>o[0]==='fieldgun'),gunAt=campPoint(c,fg[1],fg[2])
 Object.assign(q,{x:gunAt.x,y:w.atlas.height(gunAt.x,gunAt.z),z:gunAt.z})
 assert.equal(spikeGun(w.marches,q,c.id),true)
 assert.equal(s.gunSpiked,true)
 // Walk up to the chute and trip it -> crushes defenders in the chute lane and clears obstacle.
 const ch=c.objects.find(o=>o[0]==='chute'),chAt=campPoint(c,ch[1],ch[2])
 const victim=w.w.province.enemies.find(e=>e.group===c.id&&!e.beast)
 const lane=campPoint(c,-7,9)
 victim.x=lane.x;victim.z=lane.z;victim.y=w.atlas.height(lane.x,lane.z)
 Object.assign(q,{x:chAt.x,y:w.atlas.height(chAt.x,chAt.z),z:chAt.z})
 assert.equal(tripChute(w.marches,q,c.id),true)
 assert.equal(s.chuteTripped,true)
 assert.ok(victim.hp<victim.full,'log chute damaged defender in lane')
})

test('The Iron Grounding pressurized boiler detonates on gunshot and awards the bronze signal horn',()=>{
 const w=new World(),c=hideouts.find(o=>o.kind==='wreck'),p=w.add('t2','Tester')
 const approach=campPoint(c,0,26)
 const q=p.travel={x:approach.x,y:w.atlas.height(approach.x,approach.z),z:approach.z,yaw:0,pitch:0,id:p.id,hp:100}
 w.w.time=700;occupy(w.marches,c,[q],outlawOps)
 const s=w.w.province.encounters[c.id]
 assert.ok(s?.spawned)
 const bObj=c.objects.find(o=>o[0]==='boiler'),bAt=campPoint(c,bObj[1],bObj[2])
 bAt.y=w.atlas.height(bAt.x,bAt.z)+.6
 const victim=w.w.province.enemies.find(e=>e.group===c.id&&!e.beast)
 victim.x=bAt.x+2;victim.z=bAt.z;victim.y=w.atlas.height(victim.x,victim.z)
 const hpBefore=victim.hp
 ignite(w.marches,q,bAt,(g,e,by,dmg)=>{e.hp-=dmg},()=>{})
 assert.equal(s.blown,true,'boiler blew up')
 assert.ok(victim.hp<hpBefore,'boiler blast damaged nearby pirates')
 // Looting strongroom chest grants the home trophy into p.stores.
 for(const e of w.w.province.enemies)if(e.group===c.id)e.hp=0
 w.w.time+=.2;occupy(w.marches,c,[q],outlawOps)
 const chestAt=campPoint(c,...c.chest)
 Object.assign(q,{x:chestAt.x,y:w.atlas.height(chestAt.x,chestAt.z),z:chestAt.z})
 w.w.time+=2;occupy(w.marches,c,[q],outlawOps)
 assert.equal(s.looted,true)
 assert.equal(p.stores.signalHorn,1,'the bronze signal horn placed in player stores')
 // Cannot buy trophy directly, CAN place it from stores in a home deck.
 const gy=w.atlas.height(c.x,c.z)
 const deck={id:999,kind:'cottage',x:c.x,y:gy,z:c.z,r:0,done:true,owner:p.id,furniture:[]}
 w.w.province.builds.push(deck)
 Object.assign(q,{x:c.x+2,y:gy,z:c.z+2});p.gold=999
 workshopAction(w,p,{op:'place',base:999,kind:'signalHorn',source:'buy',x:c.x-1,z:c.z-1,r:0})
 assert.equal(deck.furniture.length,0,'trophy cannot be bought directly')
 workshopAction(w,p,{op:'place',base:999,kind:'signalHorn',source:'stores',x:c.x-1,z:c.z-1,r:0})
 assert.equal(deck.furniture.length,1,'trophy placed in home from stores')
 assert.equal(p.stores.signalHorn,0)
})

test('Red Sluice spawns an armed sloop at its jetty and repopulates with a new captain after days',()=>{
 const w=new World(),c=hideouts.find(o=>o.kind==='mouth'),p=w.add('t3','Tester')
 const approach=campPoint(c,0,26)
 const q=p.travel={x:approach.x,y:w.atlas.height(approach.x,approach.z),z:approach.z,yaw:0,pitch:0,id:p.id,hp:100}
 w.w.time=700;occupy(w.marches,c,[q],outlawOps);tickCoves(w)
 const sloop=w.w.fleet.enemies.find(s=>s.haven===c.id)
 assert.ok(sloop,'Red Sluice moored armed sloop spawned')
 // Clear Red Sluice, leave far away, advance (3 + size) * DAY -> repopulates with a new captain face.
 const firstCaptain=leader(c,0)
 for(const e of w.w.province.enemies)if(e.group===c.id)e.hp=0
 w.w.time+=.2;occupy(w.marches,c,[q],outlawOps)
 assert.equal(w.w.province.encounters[c.id].cleared,true)
 Object.assign(q,{x:0,y:0,z:0})
 w.w.time+=(3+c.size)*DAY+10
 occupy(w.marches,c,[q],outlawOps)
 assert.equal(w.w.province.encounters[c.id].round,1)
 assert.notEqual(leader(c,1),firstCaptain,'repopulated stronghold has a fresh captain name')
})

test('all 59 outlaw sites have rough strength strings and every stronghold has a rumour and town notice',()=>{
 for(const c of all){
  const s=campStrength(c)
  if(c.berths)assert.match(s,/^Pirate anchorage, \d+ ships?$/,c.id)
  else if(c.size===2)assert.match(s,/^Stronghold, about \d+$/,c.id)
  else if(c.size===1)assert.match(s,/^Hideout, about \d+$/,c.id)
  else assert.match(s,/^Bandit camp, about \d+$/,c.id)
 }
 const forts=hideouts.filter(c=>c.size===2)
 assert.equal(forts.length,5)
 for(const f of forts){
  assert.ok(strongholdRumours[f.kind]&&!strongholdRumours[f.kind].includes('—'),`rumour for ${f.id}`)
  assert.ok(takings(f).marks>=95,`${f.id} stronghold bounty worthwhile`)
 }
 // Across the lake's town notice boards, every one of the 5 strongholds is posted.
 const w=new World(),posted=new Set()
 for(const port of ports){
  const board=notices(w.w,port.id,port)
  for(const job of board.jobs)if(job.id)posted.add(job.id)
 }
 for(const f of forts)assert.ok(posted.has(f.id),`stronghold ${f.id} appears on at least one town notice board`)
})

test('multiplayer camp sync shares positions, wounds, alarms, prisoners and loot, and persists when one player leaves',()=>{
 const w=new World(),c=hideouts.find(o=>o.kind==='depot')
 const pA=w.add('m1','Alice'),pB=w.add('m2','Bob')
 const at=campPoint(c,0,28),gy=w.atlas.height(at.x,at.z)
 pA.travel={x:at.x-2,y:gy,z:at.z,yaw:0,pitch:0,id:pA.id,hp:100}
 pB.travel={x:at.x+2,y:gy,z:at.z,yaw:0,pitch:0,id:pB.id,hp:100}
 w.w.time=700
 occupy(w.marches,c,[pA.travel,pB.travel],outlawOps)
 const snap1=w.snap()
 const group1=snap1.w.province.enemies.filter(e=>e.group===c.id)
 assert.ok(group1.length>=6,'stronghold enemies present in shared world snapshot')
 // Alice wounds a bandit, cuts the alarm rope, trips the log chute, and frees the prisoner.
 const foe=group1[0],origHp=foe.hp
 foe.hp=Math.max(1,origHp-30)
 const rp=rope(c)
 pA.travel.x=rp.x;pA.travel.z=rp.z;pA.travel.y=w.atlas.height(rp.x,rp.z)
 assert.equal(cutRope(w.marches,pA.travel,2.6,()=>true),true)
 const chObj=c.objects.find(o=>o[0]==='chute'),ch=campPoint(c,chObj[1],chObj[2])
 pA.travel.x=ch.x;pA.travel.z=ch.z;pA.travel.y=w.atlas.height(ch.x,ch.z)
 assert.equal(tripChute(w.marches,pA.travel,c.id),true)
 const pr=prisonerPoint(c)
 pA.travel.x=pr.x;pA.travel.z=pr.z;pA.travel.y=w.atlas.height(pr.x,pr.z)
 assert.equal(freePrisoner(w.marches,pA.travel,c.id),true)
 // Both players read the exact same snapshot: wound, cut alarm, tripped chute, freed prisoner.
 const snap2=w.snap(),enc2=snap2.w.province.encounters[c.id]
 assert.equal(snap2.w.province.enemies.find(e=>e.id===foe.id).hp,origHp-30)
 assert.equal(enc2.cut,true)
 assert.equal(enc2.chuteTripped,true)
 assert.equal(enc2.freed,true)
 // Alice disconnects while Bob stays and continues fighting.
 w.remove(pA)
 w.w.time+=1.5
 occupy(w.marches,c,[pB.travel],outlawOps)
 const snap3=w.snap(),enc3=snap3.w.province.encounters[c.id]
 const kept=snap3.w.province.enemies.find(e=>e.id===foe.id)
 assert.ok(kept,'wounded enemy remains after Alice leaves')
 assert.equal(kept.hp,origHp-30,'wounds persist after Alice disconnects while Bob continues')
 assert.equal(enc3.cut,true,'cut alarm persists')
 assert.equal(enc3.chuteTripped,true,'tripped chute persists')
 assert.equal(enc3.freed,true,'freed prisoner persists')
 // Bob finishes the fight and loots the chest; shared encounter marks cleared & looted.
 for(const e of w.w.province.enemies)if(e.group===c.id)e.hp=0
 w.w.time+=.2;occupy(w.marches,c,[pB.travel],outlawOps)
 const chestAt=campPoint(c,...c.chest)
 Object.assign(pB.travel,{x:chestAt.x,y:w.atlas.height(chestAt.x,chestAt.z),z:chestAt.z})
 w.w.time+=2;occupy(w.marches,c,[pB.travel],outlawOps)
 assert.equal(w.snap().w.province.encounters[c.id].cleared,true)
 assert.equal(w.snap().w.province.encounters[c.id].looted,true)
})
