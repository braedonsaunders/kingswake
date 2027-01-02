import test from 'node:test'
import assert from 'node:assert/strict'
import {buildStart,starts} from '../server/starts.js'
import {World} from '../server/world.js'
import {tickJobs} from '../server/jobs.js'
import {hurry} from '../server/townLife.js'
import {canBuild} from '../server/goods.js'
import {fireSite,firstFire,grove,guestSpot,tillDark} from '../shared/firstFire.js'
import {stepTarget,readJob,stepTask} from '../shared/jobs.js'
import {makePeople} from '../src/peopleRegistry.js'
import {meeting,traveller} from '../shared/rook.js'
import {cookFire} from '../shared/cookFire.js'
import {warmAt} from '../shared/conditions.js'
import {manages} from '../shared/stores.js'
import {outpostError} from '../shared/lakeside.js'
import {layOfLand} from '../shared/holds.js'
import {warren} from '../shared/sluice.js'
import {yearStartFor} from '../shared/season.js'

const people=[{key:'rowan',name:'Rowan'},{key:'teal',name:'Teal'}]
function game(n=2){
 const world=buildStart(starts.get('bonfire'),people.slice(0,n))
 return [world,world.people.rowan,world.people.teal]
}
function light(world,p,at=fireSite,r=0){
 const v=world.w.province,wood=p.goods.wood
 world.action(p,{type:'expedition',op:'plan',kind:'camp',x:at.x,z:at.z,r})
 const camp=v.builds.find(b=>b.kind==='camp'&&b.x===at.x&&b.z===at.z)
 assert.ok(camp?.done,JSON.stringify(at))
 assert.equal(p.goods.wood,wood-2)
 assert.equal(v.holds.filter(h=>h.id===camp.id).length,1)
 return camp
}
function stand(world,p,{x,z}){
 p.travel={x,z,y:world.atlas.height(x,z),yaw:0,pitch:0,steps:0}
}
function greet(world,p){
 world.action(p,{type:'justice',op:'greet',key:'road.rook'})
 tickJobs(world)
}
test('a pair lights a single fire on snow, meets Rook and returns to Moss without moving a saved step',()=>{
 const [world,p,q]=game(),{w,atlas}=world
 assert.equal(tillDark(w),0)
 for(const o of [p,q]){
  const e=readJob(grove,o.jobs)
  assert.match(stepTask(e,o,w),/bonfire/)
  assert.equal(stepTarget(e,w.time,w,o.id).x,fireSite.x)
 }
 const b=light(world,p)
 assert.ok(manages(w.province.holds[0],q))
 tickJobs(world)
 for(const o of [p,q]){
  assert.ok(firstFire(o).guest)
  assert.equal(firstFire(o).id,b.id)
 }
 greet(world,p)
 assert.ok(!p.jobs.firstNight)
 stand(world,p,{x:b.x-1.5,z:b.z+1})
 assert.ok(warmAt(w,p,atlas))
 assert.equal(cookFire(atlas,w.province,p.travel)?.build.id,b.id)
 assert.equal(meeting(atlas,p,p.travel,4)?.visit.place,'bonfire')
 greet(world,p)
 assert.equal(p.jobs.firstNight,b.id)
 assert.equal(readJob(grove,p.jobs).step.who,'oak.court')
 assert.ok(firstFire(q).guest)
 world.remove(q);world.remove(p)
 const lake=new World(JSON.parse(JSON.stringify(world.save())))
 const friend=lake.add('teal','Teal'),owner=lake.add('rowan','Rowan')
 stand(lake,friend,guestSpot(firstFire(friend)))
 greet(lake,friend)
 assert.equal(friend.jobs.firstNight,b.id)
 assert.equal(owner.jobs.firstNight,b.id)
 assert.equal(lake.w.province.holds.length,1)
 assert.deepEqual(lake.w.province.hearths[b.id].stock,w.province.hearths[b.id].stock)
})
test('both friends can face the visitor across the cooking fire and look down to cook',()=>{
 const [world,p,q]=game(),{w,atlas}=world
 const b=light(world,p)
 tickJobs(world)
 for(const o of [p,q]){
  stand(world,o,o===p?{x:b.x+.65,z:b.z+.7}:{x:b.x+2.03,z:b.z+.03})
  const walker=o.travel,g={p:o,walker,w,mode:'play',clock:5}
  const [person]=traveller(g,atlas,walker,80)
  walker.yaw=Math.atan2(person.at.x-walker.x,walker.z-person.at.z)
  walker.pitch=-.05
  const one={person,key:person.key,hand:{shown:true,greet(){}},cast:{id:'road'},...person.at}
  g.population={live:new Map([[person.key,one]]),hold(){}}
  const people=makePeople(g)
  assert.equal(cookFire(atlas,w.province,walker)?.build.id,b.id)
  const talk=people.offer(walker)
  assert.match(talk.text,/Eben Rook/)
  assert.ok(talk.first&&talk.priority>2.45)
  walker.pitch=-.7
  assert.ok(people.offer(walker).priority<2.45)
  greet(world,o)
  assert.equal(o.jobs.firstNight,b.id)
 }
})

test('the grove asks only beyond the lamps, accepts another site, and honours an old managed home at once',()=>{
 const [world,p]=game(1)
 const rec=p.jobs.open[grove]
 delete rec.fire
 stand(world,p,{x:warren.x-5,z:2300});tickJobs(world)
 assert.equal(readJob(grove,p.jobs).step.who,'oak.court')
 stand(world,p,{x:-29778,z:2419});tickJobs(world)
 assert.ok(firstFire(p))
 const b=light(world,p,{x:-29778,z:2414},2)
 assert.equal(firstFire(p).id,b.id)
 delete rec.fire
 const saved=JSON.parse(JSON.stringify(world.save())),lake=new World(saved)
 const old=lake.add('rowan','Rowan')
 tickJobs(lake)
 assert.equal(old.jobs.firstNight,b.id)
 assert.equal(old.jobs.open[grove].s,0)
 assert.equal(readJob(grove,old.jobs).step.who,'oak.court')
 assert.equal(lake.w.province.builds.length,1)
})
test('friends wait at the same fire, without skipping over the visit or granting building rights',()=>{
 const [world,p,q]=game(),{w}=world
 w.time=480;w.yearStart=yearStartFor(w.time,7,9)
 p.kin=[];q.kin=[]
 const b=light(world,p)
 assert.equal(canBuild(w,q,b),false)
 tickJobs(world)
 assert.ok(!firstFire(q).guest)
 const rest={type:'hold',op:'rest',hold:b.id}
 world.action(p,rest)
 assert.ok(p.resting&&!world.rest)
 world.action(q,rest)
 assert.ok(world.rest?.till>w.time)
 w.time=world.rest.till
 hurry(world)
 tickJobs(world)
 assert.ok(firstFire(p).guest&&firstFire(q).guest)
 assert.equal(canBuild(w,q,b),false)
})
test('an inland bonfire builds, crafts and keeps old protections far from navigable water',()=>{
 const [world,p]=game(1),{w,atlas}=world,v=w.province
 stand(world,p,{x:1000,z:9805})
 assert.ok(layOfLand(atlas,1000,9800).shore>75)
 const b=light(world,p,{x:1000,z:9800})
 assert.ok(!firstFire(p).id)
 assert.match(outpostError(v,atlas,{kind:'camp',r:0,x:1030,z:9800}),/Too close/)
 world.action(p,{type:'expedition',op:'plan',kind:'smallChest',x:1006,z:9800,r:0})
 assert.ok(v.builds.some(o=>o.kind==='smallChest'&&o.done))
 const stock=v.hearths[b.id].stock
 p.goods.wood=0;stock.wood=4;stock.ore=1;delete p.gear.axe
 world.action(p,{type:'craft',kind:'axe'})
 assert.ok(p.gear.axe)
 assert.equal(stock.wood,1)
})

test('both watchers see Rook at local nightfall while another player stays at noon',()=>{
 const [world,p,q]=game(),{w}=world
 w.time=680;w.yearStart=yearStartFor(w.time,7,9)
 const r=world.add('other','Someone else')
 const b=light(world,p)
 for(const [i,o] of [p,q].entries())stand(world,o,{x:b.x+1+i,z:b.z-.6})
 const entry=readJob(grove,p.jobs,true,w)
 assert.match(entry.logs.at(-1),/Nightfall in 13m 10s.*Cook.*tent/)
 assert.equal(stepTask(entry,p,w),entry.logs.at(-1))
 const wait=o=>world.action(o,{type:'job',id:grove,rev:o.jobs.rev,op:'waitDusk'})
 wait(p)
 for(let i=0;i<64;i++)world.tick()
 assert.ok(!firstFire(p).guest&&!firstFire(q).guest)
 wait(q)
 for(let i=0;i<64;i++)world.tick()
 assert.ok(firstFire(p).guest&&firstFire(q).guest)
 assert.equal(w.time,692.8)
 assert.ok(!r.resting&&!world.rest&&!firstFire(r)?.guest)
 assert.equal(firstFire(q).id,b.id)
 stand(world,p,guestSpot(firstFire(p)))
 greet(world,p)
 assert.equal(p.jobs.firstNight,b.id)
})
