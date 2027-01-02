import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {lampJob as id,ridgeLamp} from '../shared/corkLine.js'
import {readJob,guideLine} from '../shared/jobs.js'
import {yearStartFor,untilEvening} from '../shared/season.js'
import {ridgeDusk} from '../server/duskWatch.js'

function start(n=1,month=5){
 const events=[],world=new World(null,m=>events.push(m)),{w}=world
 w.time=2985;w.yearStart=yearStartFor(w.time,month,5)
 const party=Array.from({length:n},(_,i)=>{
  const p=world.add('reader'+i,'Reader '+i)
  const x=ridgeLamp.x+i*.76,z=ridgeLamp.z+1
  p.travel={x,z,y:world.atlas.height(x,z),yaw:0,pitch:0,steps:0}
  p.jobs.open={[id]:{s:1,b:[],n:0}};p.jobs.track=id
  p.jobs.done={'shanty.morning':1,'shanty.cut':1,'corkwater.line':1}
  p.awakened=true
  return p
 })
 const press=(p,op='waitDusk')=>world.action(p,{type:'job',op,id,rev:p.jobs.rev})
 const tick=n=>{for(let i=0;i<n;i++)world.tick()}
 return {world,w,events,party,press,tick}
}
test('both sides of the ridge watch agree, with a third sailor still playing elsewhere',()=>{
 const {world,w,events,party:[p,q,r],press,tick}=start(3)
 r.travel.x+=500
 p.kin=[q.id];q.kin=[p.id]
 const entry=readJob(id,p.jobs,true,w)
 assert.match(entry.logs.at(-1),/dusk in \d+m \d+s.*Fish.*sit/)
 assert.ok(guideLine(entry,p,w).text.includes(entry.logs.at(-1)))
 press(r);assert.ok(!events.some(m=>m.op==='evening'))
 press(p);tick(10)
 assert.ok(events.some(m=>m.only===q.id&&m.phase==='invite'))
 assert.ok(!events.some(m=>m.phase==='sit'))
 press(q)
 assert.equal(events.filter(m=>m.phase==='sit').length,2)
 tick(40);press(p,'step');assert.ok(!p.jobs.done[id])
 tick(26)
 assert.ok(ridgeDusk(world,p)&&ridgeDusk(world,q)&&!ridgeDusk(world,r))
 assert.ok(!events.some(m=>m.only===r.id&&m.op==='evening'))
 assert.ok(untilEvening(w,40)>700)
 assert.equal(w.time,2992.6)
 assert.ok(w.province.tracks['den:borrower/0'])
 press(p,'step')
 assert.ok(p.jobs.done[id]&&q.jobs.done[id])
})
test('January, a single sitter can stand early or stay to light the wick',()=>{
 const {world,w,party:[p],press,tick}=start(1,1)
 press(p);tick(25);press(p,'stand');tick(45)
 assert.ok(!ridgeDusk(world,p))
 press(p);tick(63);assert.ok(ridgeDusk(world,p))
 assert.ok(untilEvening(w,40)>0)
 press(p,'step');assert.ok(p.jobs.done[id])
 p.travel.x-=90;tick(1);assert.ok(!ridgeDusk(world,p))
})
test('a walker without the page can join but cannot start, and leaving interrupts the shot',()=>{
 const {world,events,party:[p,q],press,tick}=start(2)
 delete q.jobs.open[id]
 press(q);assert.ok(!events.some(m=>m.phase==='sit'))
 press(p);press(q);tick(12);q.travel.x+=10;tick(60)
 assert.ok(!ridgeDusk(world,p))
 assert.ok(events.some(m=>m.phase==='end'&&m.only===p.id))
})

test('the wick takes precedence over trading with the other sitter when both rise',async()=>{
 const {createJobs}=await import('../src/jobs.js')
 const {world,w,party:[p,q],events,press,tick}=start(2)
 p.kin=[q.id];q.kin=[p.id]
 const g={p,w,walker:p.travel},jobs=createJobs(g,{chart:()=>world.atlas,send:(type,a)=>world.action(p,{type,...a})})
 const wait=jobs.offer()
 assert.match(wait.text,/Wait for dusk/)
 wait.go()
 press(q);tick(61)
 jobs.event(events.find(m=>m.only===p.id&&m.phase==='ready'))
 assert.ok(!p.jobs.done[id])
 const wick=jobs.offer()
 assert.equal(wick.urgent,true)
 assert.match(wick.text,/Light the ridge lamp/)
 wick.go()
 assert.ok(p.jobs.done[id]&&q.jobs.done[id])
})

test('a late visitor can join the watch without restarting the scene',()=>{
 const {world,events,party:[p,q],press,tick}=start(2)
 q.travel.x+=90
 p.gifts={borrowedstep:{at:1}}
 press(p);tick(66)
 assert.ok(ridgeDusk(world,p))
 q.travel.x-=90;press(q)
 assert.ok(ridgeDusk(world,q))
 assert.equal(events.filter(m=>m.phase==='sit').length,1)
})
