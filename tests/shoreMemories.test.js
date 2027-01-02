import test from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {World} from './sailors.js'
import {attend} from '../shared/attend.js'
import {district} from '../shared/streets.js'
import {shoreStories} from '../shared/shoreMemories.js'
import {readJob,emptyJobs,stepTarget,resolvePerson} from '../shared/jobs.js'
import {createJobs} from '../src/jobs.js'
import {benchWork,workPose} from '../src/oarWork.js'
import {lotAt} from '../shared/lots.js'
import {reserveAt} from '../shared/reserves.js'
import {siteById,siteFloor} from '../shared/sites.js'
import {speaker,resident} from '../shared/regard.js'
import {castMember} from '../shared/cast.js'
import {keeperOf} from '../shared/keepers.js'
import {workTalk} from '../shared/workTalk.js'
import {shoreTalk} from '../shared/shoreTalk.js'
import {makeKeeper} from '../src/keeper.js'
import {counterPeople} from '../src/counterPeople.js'

const palette=Object.fromEntries(['plain','oak','bark','rock','brass','hemp','brick','stone','bough'].map(name=>[name,{name}]))
function handle(g,entry,read){
 const root=new Group(),cards=[]
 const a=benchWork.make(root,{card:x=>cards.push(x),sound(){},read},g,entry)
 a.begin()
 a.update(0,0)
 assert.ok(a.list().length>=2,entry.id)
 for(let i=0;i<8&&a.list().length;i++){
  const piece=a.list()[0]
  assert.ok(piece.p.every(Number.isFinite)&&piece.action)
  a.use(true,i+1,piece)
  a.update(.2,i+1.7)
 }
 assert.equal(a.list().length,0)
 a.update(.2,20)
 assert.ok(cards.every(Boolean))
 assert.ok(root.children.length)
 root.traverse(o=>{
  if(!o.isMesh)return
  const v=o.geometry.attributes.position
  assert.ok((v.data||v).array.every(Number.isFinite),entry.step.work)
 })
}
for(const pair of [false,true])test('human memories, both endings of each job '+(pair?'with a friend':'alone'),async t=>{
 t.mock.timers.enable({apis:['setInterval']})
 const world=new World(),p=world.add('a','Rowan'),w=world.w
 const friend=pair&&world.add('b','Kit')
 if(pair){p.kin=[friend.id];friend.kin=[p.id]}
 w.time=600
 for(const port of world.atlas.ports)attend(district(world.atlas,port),w.time)
 const sites=new Set()
 let mark
 const g={p,w,sites:{palette},get walker(){return p.travel},handiwork:{begin(e,f){handle(g,e,f)}}}
 const ui=createJobs(g,{chart:()=>world.atlas,converse:(_,o)=>{mark=o},resume(){},
  send:(type,data)=>world.action(p,{type,...data})})
 const send=(p,id,op,choice)=>world.action(p,{type:'job',id,op,choice,rev:p.jobs.rev})
 for(const {id,steps,skill,giver} of shoreStories)for(const choice of [0,1]){
  const book=p.jobs=emptyJobs()
  if(pair)friend.jobs=emptyJobs()
  const visit=e=>{
   const q=stepTarget(e,w.time,w,p.id)
   assert.ok(q&&!q.hidden&&Number.isFinite(q.x+q.z),id)
   assert.equal(ui.pin().x,q.x)
   p.travel={x:q.x,z:q.z,y:world.atlas.height(q.x,q.z),yaw:e.step?.yaw||0,pitch:0,steps:20}
   if(pair)friend.travel={...p.travel}
  }
  const pick=i=>{
   const c=mark.talk.nodes.first.choices[i]
   assert.ok(!c.why,id+' '+c.why)
   const rev=book.rev
   mark.pick(c)
   assert.ok(book.rev>rev,id+' '+c.say)
   t.mock.timers.tick(51)
  }
  send(p,id,'track')
  visit(readJob(id,book))
  await ui.conversations(...giver.split('.')).find(o=>o.job.id===id).run()
  assert.equal(mark.talk.voice,resolvePerson(giver,'',w.time,false,w).name)
  pick(0)
  assert.ok(book.open[id],id)
  if(pair){
   send(friend,id,'join')
   assert.ok(friend.jobs.open[id],id)
  }
  for(const step of steps.filter(s=>s.work)){
   const e=readJob(id,book)
   assert.equal(e.step.work,step.work)
   const rev=book.rev
   send(p,id,'step')
   assert.equal(book.rev,rev,'cannot work from afar '+step.work)
   visit(e)
   const pose=workPose(e,w)
   assert.ok(Math.abs(Math.max(world.atlas.height(pose.x,pose.z),siteFloor(pose.x,pose.z,pose.y+.5))-pose.y)<.12,step.work)
   mark=null
   await ui.offer().go()
   assert.equal(mark.talk.nodes.first.text,step.text)
   pick(0)
   sites.add(step.stone)
   if(pair)assert.equal(readJob(id,friend.jobs).index,e.index+1,id)
  }
  const opt=steps.at(-1).options
  assert.equal(readJob(id,book).step.do,'choose')
  const good=Object.keys(opt[choice].reward)[0],before=p.goods[good]||0
  await ui.offer().go()
  pick(choice)
  assert.equal(book.done[id]?.e,opt[choice].end,id)
  assert.equal(p.goods[good],before+opt[choice].reward[good],id+' '+good)
  assert.ok(p.growth.xp[skill]>0,skill)
  if(pair){
   assert.ok(!friend.jobs.done[id],id)
   send(friend,id,'step',1-choice)
   assert.equal(friend.jobs.done[id]?.e,opt[1-choice].end,id)
   assert.ok(friend.growth.xp[skill]>0,skill)
  }
 }
 assert.equal(shoreStories.length,12)
 assert.equal(sites.size,15)
})

const inTown=['shore-cache','shore-sill','shore-keg','shore-plate']
test('each working place is on open ground and will point a passer-by to its human teller',()=>{
 const world=new World(),p=world.add('a','Rowan'),w=world.w
 w.time=600
 const g={p,w,get walker(){return p.travel}}
 const ui=createJobs(g,{chart:()=>world.atlas,send:(type,data)=>world.action(p,{type,...data})})
 for(const job of shoreStories){
  const [home,personId]=job.giver.split('.'),site=siteById.get(home)
  assert.equal(site?.settle?speaker(site,{personId}):resident(home,personId),'human',job.giver)
  const who=resolvePerson(job.giver,'',w.time,false,w)
  for(const {stone,work,x,z,yaw} of job.steps){
   if(!stone)continue
   assert.ok(!reserveAt(x,z)&&!world.atlas.water(x,z),stone)
   // In a town the work stands against a house; whoever handles it does not.
   if(inTown.includes(work))assert.ok(lotAt(x+Math.sin(yaw)*.98,z-Math.cos(yaw)*.98,2.5)&&!lotAt(x,z,.3),stone)
   else assert.ok(!lotAt(x,z,4),stone)
   p.jobs=emptyJobs()
   p.travel={x,z,y:world.atlas.height(x,z),yaw,pitch:0}
   const offer=ui.offer()
   assert.ok(offer?.text.includes(who.name),stone)
   offer.go()
   assert.equal(p.jobs.track,job.id)
   assert.equal(ui.pin().x,who.x)
  }
 }
})

test('family stories appear only at their speakers, including the three inn menus',()=>{
 const world=new World(),p=world.add('a','Rowan'),w=world.w
 const g={p,w,walker:{x:0,z:0},jobs:{lead(){}}}
 let page
 const inn=makeKeeper(g,{names:{},send(){},converse:(_,m)=>page=m.talk})
 for(const [town,voice,say,text,kin='human'] of shoreTalk){
  const port=world.atlas.ports.find(q=>q.id===town)
  if(voice==='inn-'+town){
   assert.deepEqual(port.people,['human'])
   inn.open(keeperOf(town))
   assert.equal(page.voice,voice)
   assert.ok(page.nodes.first.choices.some(c=>c.say===say&&c.to==='shore'))
   assert.equal(page.nodes.shore.text,text)
   continue
  }
  const d=district(world.atlas,port)
  const role=['market','court','local'].find(k=>castMember(town,k)?.name===voice)
  const counter=d.shops.flatMap(l=>l.shop.counters).find(c=>c.keeper.name===voice)
  const people=role?resident(town,role):counterPeople(d,counter)
  assert.equal(people,kin,voice)
  const {nodes,choices}=workTalk(g,people,voice,town,role||'general')
  assert.ok(choices.some(c=>c.say===say&&c.to==='shore'))
  assert.equal(nodes.shore.text,text)
  assert.equal(nodes.shore.voice,voice)
  assert.ok(!workTalk(g,kin==='elf'?'vesk':'elf',voice,town,role||'general').nodes.shore)
 }
})
