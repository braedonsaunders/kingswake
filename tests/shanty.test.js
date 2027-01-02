import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {tickJobs} from '../server/jobs.js'
import {tickAngling} from '../server/angling.js'
import {starts,buildStart} from '../server/starts.js'
import {readJob,stepTarget} from '../shared/jobs.js'
import {fishingMark,raidSeconds} from '../shared/shanty.js'
import {ownId} from '../shared/skiffs.js'
import {owns,holdTool,cargo} from '../shared/kit.js'
import {tierOf} from '../shared/ladder.js'
import {findLane} from '../shared/angling.js'
import {startSpot} from '../shared/start.js'

function step(world,p){
 const {w}=world,id=p.jobs.track,e=readJob(id,p.jobs)
 const to=stepTarget(e,w.time,w,p.id)
 assert.ok(to,id+' '+e.index)
 p.travel={x:to.x,z:to.z,y:to.y??world.atlas.height(to.x,to.z),pitch:0,yaw:0,steps:0}
 const a={type:'job',op:'step',id,rev:p.jobs.rev}
 world.action(p,a)
 assert.ok(p.jobs.done[id]||p.jobs.open[id]?.s===e.index+1,id+' '+e.index)
 const rev=p.jobs.rev
 world.action(p,a)
 assert.equal(p.jobs.rev,rev)
}
function make(world,p){
 assert.equal(p.jobs.track,'shanty.line')
 assert.deepEqual(cargo(p),['axe','pick','shovel','hammer','lantern'])
 assert.ok(!owns(p,'sword')&&!holdTool(p,'sword')&&!p.angling.rod&&!p.gear.skiff)
 assert.ok(!world.w.province.skiffs[ownId(p)])
 world.action(p,{type:'angling',op:'wind',lure:0})
 assert.equal(p.fishing,null)
 for(let i=0;i<3;i++)step(world,p)
 assert.ok(p.angling.rod&&!p.gear.skiff)
 assert.equal(p.jobs.track,'shanty.canoe')
 for(let i=0;i<6;i++)step(world,p)
 assert.equal(p.jobs.track,'shanty.watch')
 assert.ok(world.w.province.skiffs[ownId(p)])
 Object.assign(p.travel,startSpot(world.atlas))
}
function board(world,p){
 const id=ownId(p),b=world.w.province.skiffs[id]
 Object.assign(p.travel,{x:b.x,z:b.z,y:0})
 world.action(p,{type:'skiff',op:'take',id})
 assert.equal(p.travel.row,id)
 Object.assign(b,fishingMark)
 Object.assign(p.travel,fishingMark)
}
function cast(world,p){
 const {w}=world
 const lane=findLane(world.atlas,p.travel,0)
 assert.ok(lane)
 p.travel.yaw=lane.yaw
 world.action(p,{type:'job',op:'step',id:'shanty.watch',rev:p.jobs.rev})
 assert.equal(p.jobs.track,'shanty.watch')
 world.action(p,{type:'angling',op:'wind',lure:0})
 w.time+=.7
 tickJobs(world)
 assert.equal(w.shanty.phase,'before')
 world.action(p,{type:'angling',op:'cast',held:.7})
 assert.equal(p.fishing?.phase,'flight')
 w.time+=1.8
 tickAngling(world);tickJobs(world)
}
function forge(world,p){
 assert.equal(p.jobs.track,'shanty.morning')
 assert.ok(p.angling.rod&&p.gear.skiff&&!owns(p,'sword'))
 p.goods.wood=4
 for(let i=0;i<5;i++)step(world,p)
 assert.equal(p.jobs.track,'shanty.cut')
 assert.ok(owns(p,'sword')&&holdTool(p,'sword'))
 assert.equal(tierOf(p,'sword'),1)
 assert.ok(p.belt.includes('sword'))
}
const crew=[{key:'one',name:'One'},{key:'two',name:'Two'}]
for(const month of ['spring','july','january'])test(month+' · two makers, one raid, one returning during it, two cutlasses',()=>{
 const world=buildStart(starts.get(month),crew),{one,two}=world.people
 make(world,one);make(world,two)
 assert.notDeepEqual(world.w.province.skiffs[ownId(one)],world.w.province.skiffs[ownId(two)])
 board(world,one);cast(world,one)
 assert.equal(world.w.shanty.phase,'before')
 board(world,two);tickJobs(world)
 assert.equal(world.snap().w.shanty.phase,'raid')
 assert.equal(one.fishing,null)
 const {at}=world.w.shanty
 world.remove(two)
 const back=new World(JSON.parse(JSON.stringify(world.save())))
 back.w.time=at+20
 const b=back.add('two','Two'),a=back.add('one','One')
 assert.equal(back.w.shanty.at,at)
 assert.equal(b.jobs.track,'shanty.watch')
 back.w.time=at+raidSeconds+.1;tickJobs(back)
 assert.equal(back.w.shanty.phase,'after')
 forge(back,a);forge(back,b)
 const {gear,travel,jobs}=structuredClone(a)
 back.remove(a);back.add('one','One')
 assert.deepEqual(a.gear,gear);assert.deepEqual(a.travel,travel);assert.deepEqual(a.jobs,jobs)
 forge(back,back.add('late','Late'))
})
test('a minute after the first cast the raid reaches a straggler, even across a restart',()=>{
 const world=buildStart(starts.get('july'),crew)
 make(world,world.people.one)
 board(world,world.people.one);cast(world,world.people.one)
 const back=new World(structuredClone(world.save()))
 back.add('one','One');const b=back.add('two','Two')
 back.w.time=back.w.shanty.wait+59.9;tickJobs(back)
 assert.equal(back.w.shanty.phase,'before')
 back.w.time+=.2;tickJobs(back)
 assert.equal(back.w.shanty.phase,'raid')
 const c=back.add('three','Three')
 back.remove(b);back.w.time+=raidSeconds+.1;tickJobs(back)
 forge(back,back.add('two','Two'));forge(back,c)
})
test('a second fisher hears the page being spoken and still has a switch to choose',()=>{
 const heard=[]
 const world=buildStart(starts.get('july'),crew,m=>{if(m.op==='listen')heard.push(m)})
 const {one,two}=world.people,id='shanty.line',e=readJob(id,one.jobs)
 world.openingParty=true
 const target=stepTarget(e,world.w.time,world.w,one.id)
 for(const p of [one,two])Object.assign(p.travel,{x:target.x,y:target.y,z:target.z})
 const listen=page=>world.action(one,{type:'job',id,op:'listen',rev:one.jobs.rev,page})
 listen('offer')
 world.w.time++
 listen('step')
 assert.deepEqual(heard.map(m=>[m.only,m.text]),[[two.id,e.job.offer],[two.id,e.step.text]])
 step(world,one)
 assert.equal(two.jobs.open[id].s,0)
})
