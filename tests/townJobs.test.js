import test from 'node:test'
import assert from 'node:assert/strict'
import {attend} from '../shared/attend.js'
import {district} from '../shared/streets.js'
import {World} from './sailors.js'
import {dens} from '../shared/greatBeasts.js'
import {tickJobs} from '../server/jobs.js'
import {townJobs} from '../shared/townJobs.js'
import {readJob,emptyJobs,allBranches,stepTarget,optionBlock} from '../shared/jobs.js'

test('every town job can be accepted and finished at its speakers and landmarks',()=>{
 const world=new World(),p=world.add('a','Rowan'),w=world.w
 w.time=600
 for(const port of world.atlas.ports)attend(district(world.atlas,port),w.time)
 w.salvage={a:1,b:1,c:1}
 for(const {id,requires} of townJobs)for(const path of allBranches(readJob(id).job)){
  const book=p.jobs=emptyJobs()
  for(const pre of requires||[])book.done[pre]=1
  const act=(op,choice)=>world.action(p,{type:'job',op,id,choice,rev:book.rev})
  const visit=e=>{
   const t=stepTarget(e,w.time,w,p.id)
   assert.ok(Number.isFinite(t?.x+t?.z),id)
   p.travel={x:t.x,z:t.z,y:world.atlas.height(t.x,t.z),steps:80,yaw:0,pitch:0}
  }
  visit(readJob(id,book))
  act('accept')
  assert.ok(book.open[id],id)
  const choices=path.values()
  for(let i=0;i<20&&book.open[id];i++){
   const entry=readJob(id,book)
   if(entry.step.do==='find'){visit(entry);act('step');continue}
   if(entry.step.do==='slay'){
    visit(entry)
    p.gifts={[dens[entry.step.beast].gift]:{at:w.time}}
    tickJobs(world)
    continue
   }
   const choice=choices.next().value
   const e=readJob(id,book),opt=e.step.options[choice]
   visit(e)
   const site=e.step.site
   if(site?.endsWith('.road'))w.province.encounters['road-'+site.split('.')[0]]={cleared:true}
   p.tool=['climb','hands'].includes(opt.need)?'hands':opt.need||'hands'
   p.food=25;p.justice={record:1}
   p.skills.logging++;p.skills.mining++;p.angling.landed++;p.angling.released++
   p.gold=100;Object.assign(p.goods,{food:4,wood:4,stone:5,ore:2})
   assert.equal(optionBlock(w,p,e,opt),'',id+' '+opt.say)
   const rev=book.rev
   act('step',choice)
   assert.ok(book.rev>rev,id+' '+opt.say)
  }
  assert.ok(book.done[id],id)
  assert.ok(readJob(id,book).after,id)
 }
})

test('town choices require the tool, the goods and a visit',()=>{
 const world=new World(),p=world.add('a','Rowan'),id='town-bowls',b=p.jobs
 const choose=i=>world.action(p,{type:'job',op:'step',id,choice:i,rev:b.rev})
 const visit=()=>Object.assign(p.travel,stepTarget(readJob(id,b),world.w.time,world.w,p.id))
 b.open[id]={s:1,b:[0]}
 p.travel.x+=400
 p.tool='lantern';choose(0);assert.equal(b.open[id].s,1)
 visit();p.tool='hands';choose(0);assert.equal(b.open[id].s,1)
 p.tool='lantern';choose(0);assert.equal(b.open[id].s,2)
 visit();p.goods.food=1;choose(1);assert.equal(b.open[id].s,2)
 p.goods.food=2;choose(1);assert.equal(p.goods.food,0)
 assert.equal(b.done[id].e,'A breakfast crew')
})
