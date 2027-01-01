import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {castLane,seam,rank} from '../shared/angling.js'
import {seeded} from '../shared/rules.js'
import {siteById,toWorld,siteFloor} from '../shared/sites.js'
import {tickAngling} from '../server/angling.js'
import {readJob,stepTarget} from '../shared/jobs.js'
import {herbsNear,standing} from '../shared/herbs.js'
import {yearStartFor} from '../shared/season.js'
import {hasFlag} from '../shared/colours.js'
import {onJobClearKill,tickJobs} from '../server/jobs.js'
import {dens} from '../shared/greatBeasts.js'

const line='corkwater.line',site=siteById.get('corkwater')
function shore(world,p,q){
 const {x,z}=q
 p.travel={x,z,y:Math.max(world.atlas.height(x,z),siteFloor(x,z,9)),yaw:0,pitch:0,steps:0}
}
function fish(world,p){
 shore(world,p,toWorld(site,0,44.2))
 p.travel.yaw=site.yaw+Math.PI
 const send=(op,a)=>world.action(p,{type:'angling',op,...a})
 const tick=()=>{world.w.time+=.1;tickAngling(world)}
 const lane=castLane(world.atlas,p.travel,rank(p.angling.xp))
 assert.ok(lane,'open water at long pier')
 const held=Math.acos(1-2*seam(p.travel,lane,world.w.time))*1.32/Math.PI
 send('wind',{lure:0})
 for(let i=0;i<Math.round(held*10);i++)tick()
 send('cast',{held})
 for(let i=0;i<220&&p.fishing.phase!=='bite';i++)tick()
 assert.equal(p.fishing.phase,'bite')
 for(let i=0;i<5;i++)tick()
 send('strike')
 let reeling=false
 for(let i=0;i<800&&p.fishing.phase==='fight';i++){
  const f=p.fishing
  if(f.tension<.38)reeling=true
  if(f.tension>.63)reeling=false
  send('play',{lean:-f.side,reeling});tick()
 }
 assert.equal(p.fishing.phase,'net')
 send('net')
 assert.ok(p.angling.landed)
 send('harvest',{choice:'cook'})
}
function pick(l,p){
 const h=herbsNear(l.atlas,site.x,site.z,300).find(h=>h.k==='willow'&&standing(l.w,h))
 assert.ok(h)
 shore(l,p,h)
 l.action(p,{type:'pick',id:h.id})
}
function doStep(l,p,id,choice=0){
 const e=readJob(id,p.jobs),target=stepTarget(e,l.w.time,l.w,p.id)
 shore(l,p,target)
 l.action(p,{type:'job',op:'step',id,choice,rev:p.jobs.rev})
 assert.ok(p.jobs.done[id]||p.jobs.open[id]?.s>e.index,id+' '+e.index+' '+e.step.do)
}
function load(edit){
 const a=new World(),p=a.add('old','Reed')
 a.remove(p)
 delete p.jobs.westWaters
 edit(p)
 const w=new World(JSON.parse(JSON.stringify(a.save())))
 return [w,w.add('old','Reed')]
}
test('old rights follow a berth, a visit or an elven job once, and never a new purchase',()=>{
 for(const edit of [p=>p.ship.known.push('pine'),p=>p.jobs.done['oak.stone']=1,p=>p.places.push('elm'),p=>p.ship.owned.push('mackinaw')]){
  const [,p]=load(edit);assert.equal(p.jobs.warren,true)
 }
 const [l,p]=load(p=>p.ship.known.push('drift'))
 assert.ok(!p.jobs.warren)
 l.remove(p);p.ship.owned.push('mackinaw')
 assert.ok(!l.add('old','Reed').jobs.warren)
})
const early=['shanty.morning','shanty.cut',line,'still.witness','still.boat','oak.stone','drift.things','bell.blood']
test('a journal at any old handoff keeps one open story, its branch and its next speaker',()=>{
 for(const [i,id] of early.entries()){
  const rec={s:id===line?3:id==='drift.things'?2:0,n:0,b:id==='drift.things'||id===line?[1]:[]}
  const [l,p]=load(p=>{
   p.jobs.done=Object.fromEntries(early.slice(0,i).map(k=>[k,1]))
   p.jobs.open={[id]:rec};p.jobs.track=id
  })
  assert.equal(p.jobs.track,id)
  assert.deepEqual(Object.keys(p.jobs.open),[id])
  assert.deepEqual(p.jobs.open[id],id===line?{...rec,s:5,supper:3}:rec)
  if(i>=3)assert.ok(p.jobs.done['haddo.light'])
  if(id===line){doStep(l,p,id);assert.ok(p.jobs.open['haddo.light'])}
 }
})
test('a companion’s landing and loose goods cannot fill a second sailor’s bowl',()=>{
 const l=new World(),p=l.add('p','Rowan'),q=l.add('q','Reed')
 l.w.time=720;l.w.yearStart=yearStartFor(l.w.time,7,10);l.anglerRandom=seeded(791)
 for(const a of [p,q]){
  a.jobs.open={[line]:{s:5,n:0,b:[1]}};a.jobs.track=line
  a.kin=[a===p?q.id:p.id];a.goods.willow=2;a.goods.fish=1
 }
 fish(l,p);pick(l,q)
 assert.equal(p.jobs.open[line].supper,1)
 assert.equal(q.jobs.open[line].supper,2)
 pick(l,p)
 const t=stepTarget(readJob(line,p.jobs),l.w.time,l.w,p.id)
 shore(l,q,t)
 l.action(q,{type:'job',op:'step',id:line,rev:q.jobs.rev})
 doStep(l,p,line)
 assert.ok(q.jobs.open[line]&&q.shipless&&p.jobs.open['haddo.light'])
})
