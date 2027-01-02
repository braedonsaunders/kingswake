import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {readJob,stepTarget} from '../shared/jobs.js'
import {siteById} from '../shared/sites.js'
import {firstLook} from '../src/firstLook.js'
import {breath} from '../src/audio.js'

const heard=[],lake=new World(undefined,m=>{if(m.op==='listen')heard.push(m)})
const p=lake.add('rowan','Rowan'),friend=lake.add('holly','Holly'),visitor=lake.add('reed','Reed')
const id='corkwater.line'
lake.w.time=790
p.kin=[friend.id]
function standTogether(){
 for(const o of [p,friend,visitor]){
  o.jobs.open={[id]:{s:0,b:[]}}
  const {x,y,z}=stepTarget(readJob(id,o.jobs),lake.w.time,lake.w,o.id)
  o.travel={x,y,z,yaw:0,pitch:0,steps:0}
 }
}
const ask=page=>lake.action(p,{type:'job',id,rev:p.jobs.rev,op:'listen',page})
test('Only a companion within earshot on the same page hears Sella, without losing control or advancing',()=>{
 standTogether()
 const rev=friend.jobs.rev
 ask('chain1')
 assert.equal(heard.length,1)
 assert.equal(heard[0].only,friend.id)
 assert.equal(heard[0].key,'corkwater.sella')
 assert.match(heard[0].text,/finger to her lips/)
 assert.equal(friend.jobs.rev,rev)
 assert.equal(friend.jobs.open[id].s,0)
 ask('chain1')
 lake.w.time+=8
 ask('not a line')
 friend.travel.x+=11
 ask('break0')
 lake.w.time+=8
 standTogether()
 friend.jobs.open[id].s=1
 ask('break1')
 lake.w.time+=8
 standTogether()
 p.travel.x+=30
 ask('chain0')
 assert.equal(heard.length,1)
})
test('The close views point at the built objects and keep the eye above the ground',()=>{
 for(const [id,s] of [['shanty.morning',0],['shanty.morning',2],['shanty.cut',1],['shanty.cut',3],['corkwater.line',1],['corkwater.line',2]]){
  const e=readJob(id,{open:{[id]:{s,b:[]}}}),{at,eye}=firstLook(e,lake.atlas)
  const target=stepTarget(e,lake.w.time,lake.w,p.id)
  assert.ok(Math.hypot(at.x-target.x,at.z-target.z)<2,id)
  assert.ok(eye.y>Math.max(0,lake.atlas.height(eye.x,eye.z)),id)
 }
})
test('A hand movement gets its own pause between recorded takes',()=>{
 const line=siteById.get('shanty-bay').settle.jobs.find(o=>o.id==='shanty.cut').steps[2].text
 const clips=[...line.matchAll(/“([^”]+)”/g)].map(([,text])=>({text,line}))
 assert.equal(breath({clips},clips[0]),1030)
 assert.equal(breath({clips},clips[1]),690)
 assert.equal(breath({clips},clips[2]),140)
})

test('a private invitation shares the witnesses, one camp and the fire, without clan privileges',async()=>{
 const {tickJobs,onJobClearKill}=await import('../server/jobs.js')
 const {sameCompany}=await import('../shared/jobs.js')
 const lines=[],world=new World(null,m=>{if(m.op==='listen')lines.push(m)})
 world.w.shanty.phase='after'
 world.openingParty=true
 const a=world.add('a','Rowan')
 world.active.delete(a.id)
 world.joining=new Map([['a',true]])
 const b=world.add('b','Holly')
 world.active.set(a.id,a)
 assert.ok(!sameCompany(world.w,a,b))
 const dx=a.travel.x-b.travel.x,dz=a.travel.z-b.travel.z
 assert.ok(Math.hypot(dx,dz)>1&&Math.abs(dx*Math.sin(a.travel.yaw)-dz*Math.cos(a.travel.yaw))<.1)
 const morning='shanty.morning',cut='shanty.cut'
 const stand=(p,id)=>Object.assign(p.travel,stepTarget(readJob(id,p.jobs),world.w.time,world.w,p.id))
 const step=(p,op='step')=>world.action(p,{type:'job',op,id:morning,page:'step',rev:p.jobs.rev})
 stand(a,morning)
 step(a)
 assert.equal(b.jobs.open[morning].s,0,'still on the pier')
 stand(b,morning)
 step(b)
 for(const p of [a,b])stand(p,morning)
 step(b,'listen')
 assert.equal(lines.length,1)
 assert.equal(lines[0].only,a.id)
 step(b)
 for(const p of [a,b]){
  assert.equal(p.jobs.open[morning].s,2)
  stand(p,morning)
 }
 a.goods.wood=12
 step(a)
 for(const o of [a,b]){
  for(let i=0;i<2;i++){stand(o,morning);step(o)}
  assert.equal(o.gear.sword,1)
 }
 for(const p of [a,b]){
  assert.equal(p.jobs.track,cut)
  stand(p,cut)
 }
 tickJobs(world)
 const raiders=world.w.province.enemies.filter(e=>e.jobSpawn?.jobId===cut)
 assert.equal(raiders.length,3)
 for(const e of raiders)onJobClearKill(world,b,e)
 for(const p of [a,b])assert.equal(p.jobs.open[cut].s,1)
 assert.ok(!sameCompany(world.w,a,b))
})

test('A second sailor can reach the same joint without offering a trade',async()=>{
 const {starts,buildStart}=await import('../server/starts.js')
 const {createJobs}=await import('../src/jobs.js')
 const world=buildStart(starts.get('chapter3'),[{key:'iris',name:'Iris'},{key:'rowan',name:'Rowan'}])
 const players=Object.values(world.people)
 for(const [i,p] of players.entries()){
  p.jobs.track='thorn.oars'
  p.jobs.open={'thorn.oars':{s:2,b:[],n:0}}
  const q=Object.assign(p.travel,{x:-28212.3,z:3383.79-.7*i,yaw:2.89})
  const jobs=createJobs({w:world.w,p,walker:q,players},{chart:()=>world.atlas})
  assert.match(jobs.offer().text,/Cut meat/)
  assert.equal(jobs.offer().urgent,true)
  p.jobs.track=''
  assert.ok(!jobs.offer()?.urgent)
 }
})
