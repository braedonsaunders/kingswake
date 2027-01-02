import test from 'node:test'
import assert from 'node:assert/strict'
import {startFrame} from '../shared/start.js'
import {cutPassage,readJob} from '../shared/jobs.js'
import {yearStartFor,dateLine} from '../shared/season.js'

const night=month=>({time:1530,yearStart:yearStartFor(1530,month,5)})
const spring=night(5),ice=night(1)

test('At 9:30 pm the Cut points to the canoe and then east to Corkwater',()=>{
 assert.match(dateLine(spring),/May.*9:30 pm/)
 const q={x:-35395,z:4930},boat={x:q.x,z:q.z+16}
 const line=cutPassage(q,boat,'E',spring)
 assert.match(line.text,/Canoe · 16 m south · E to board · Paddle east to Corkwater/)
 assert.equal(line.target.z,boat.z)
 assert.match(cutPassage(q,boat,'X',ice).text,/X to board · Paddle east along the dark water/)
 assert.match(cutPassage(q,null,'E',spring).text,/shallows, E to launch/)
 assert.match(cutPassage(q,{...boat,x:q.x+41},'X',spring).text,/X to launch/)
 assert.equal(cutPassage({...q,row:'own.1'},boat,'E',spring).text,'Paddle east to Corkwater’s long pier · Find Sella')
 assert.equal(cutPassage({x:-35144,z:5006},boat,'E',spring),undefined)
})

test('Notes in an open or completed book follow this season without changing progress',()=>{
 for(const id of ['shanty.cut','corkwater.line','haddo.light','still.colours']){
  const book={done:{[id]:{b:[1]}}}
  const logs=w=>readJob(id,book,false,w).logs.join(' ')
  assert.doesNotMatch(logs(spring),/dark (?:open )?water|winter|freezes/i)
  assert.match(logs(ice),/dark (?:open )?water|dark strip/i)
  assert.deepEqual(book,{done:{[id]:{b:[1]}}})
 }
 const id='corkwater.line',book={open:{[id]:{s:4,b:[1]}}}
 assert.match(readJob(id,book,true,spring).logs.at(-1),/^Ida needs a fish. Cast off the long pier\.$/)
 assert.match(readJob(id,book,true,ice).logs.at(-1),/dark strip/)
})

test('Ida’s entry on the wire and in the journal agree for all three first mornings',async()=>{
 const {starts,buildStart}=await import('../server/starts.js')
 const {stepTarget}=await import('../shared/jobs.js')
 const id='corkwater.line'
 for(const card of ['spring','july','january']){
  const notices=[]
  const world=buildStart(starts.get(card),[{key:'rowan',name:'Rowan'}],m=>{
   if(m.type==='job'&&m.op==='step')notices.push(m)
  })
  const p=world.people.rowan,{w}=world
  p.jobs.open={[id]:{b:[1],s:3}}
  p.jobs.track=id
  const {x,y,z}=stepTarget(readJob(id,p.jobs),w.time,w,p.id)
  Object.assign(p.travel,{x,y,z})
  world.action(p,{type:'job',op:'step',id,rev:p.jobs.rev})
  const last=readJob(id,p.jobs,true,w).logs.at(-1)
  assert.match(last,/Ida needs a fish/)
  assert.equal(last.includes('dark strip'),card==='january')
  assert.equal(notices.at(-1)?.log,last,card)
 }
})

test('Fire to canoe, past Little Cut and through the Cut with a passenger',async()=>{
 const {starts,buildStart}=await import('../server/starts.js')
 const {createJobs}=await import('../src/jobs.js')
 const {ownId}=await import('../shared/skiffs.js')
 const world=buildStart(starts.get('january'),[])
 world.w.shanty={phase:'after',at:0}
 world.add('iris','Iris');world.add('rowan','Rowan')
 const {iris:p,rowan:other}=world.people,{w}=world
 const q=p.travel,jobs=createJobs({w,p,walker:q,players:[p,other]},{chart:()=>world.atlas})
 assert.match(jobs.guide().text,/Keep left.*door/)
 const track=id=>{p.jobs.open={[id]:{b:[],s:0}};p.jobs.track=id}
 track('shanty.cut')
 Object.assign(q,startFrame().at(12,-3))
 assert.match(jobs.guide().text,/Canoe.*E to board.*dark water.*Big Cut/)
 Object.assign(q,startFrame().at(2.2,45.5),{row:ownId(other)})
 assert.ok(jobs.guide().target.z<q.z)
 assert.match(jobs.guide().text,/Little Cut/)
 Object.assign(q,{x:-36204,z:5031})
 assert.ok(jobs.guide().target.x>q.x)
 assert.match(jobs.guide().text,/dark water/)
 assert.doesNotMatch(cutPassage(q,null,'E',spring,true).text,/dark water/)
 Object.assign(q,{x:-35404,z:4918})
 assert.match(jobs.guide().text,/Scavengers/)
 track('corkwater.line')
 delete q.row
 Object.assign(q,{x:-35396,z:4932})
 w.province.skiffs[ownId(other)]={x:-35399,z:4922}
 assert.match(jobs.guide().text,/Canoe.*E to board/)
 assert.equal(jobs.guide().target.z,4922)
})

test('following the chalk marker from either side of the landing clears Rush’s walls and the fish racks',async()=>{
 const {starts,buildStart}=await import('../server/starts.js')
 const {walkable}=await import('../shared/lakeside.js')
 const {startSpot}=await import('../shared/start.js')
 const {guideLine}=await import('../shared/jobs.js')
 for(const card of ['january','july']){
  const world=buildStart(starts.get(card),[]),{w,atlas}=world
  w.shanty={phase:'after',at:0}
  const p=world.add('iris','Iris'),entry=readJob('shanty.morning',p.jobs,true,w)
  for(const seat of [0,1]){
   const q=p.travel=startSpot(atlas,seat)
   for(let i=0;i<360;i++){
    const line=guideLine(entry,p,w),{x,z}=line.target
    if(line.spot.here)break
    const length=Math.hypot(x-q.x,z-q.z)
    assert.ok(length>.1)
    assert.ok(walkable(atlas,q,q.x+(x-q.x)*.2/length,q.z+(z-q.z)*.2/length,w.province),card+' · '+seat+' at '+q.x+', '+q.z)
    assert.ok(!q.swim)
   }
   assert.ok(guideLine(entry,p,w).spot.here)
  }
 }
})

test('at nine on a winter evening the way to Sella leads through the door, past the window',async()=>{
 const {starts,buildStart}=await import('../server/starts.js')
 const {walkable}=await import('../shared/lakeside.js')
 const {guideLine}=await import('../shared/jobs.js')
 const {atlas,w,people}=buildStart(starts.get('january'),[{key:'iris',name:'Iris'}])
 const p=people.iris,id='corkwater.line'
 p.jobs.open={[id]:{s:0,b:[]}}
 const entry=readJob(id,p.jobs,true,w)
 w.time=1490
 for(const [x,z] of [[-35135.04,5009.51],[-35143,5005]]){
  const q=p.travel={x,z,y:atlas.height(x,z),yaw:0}
  assert.equal(guideLine(entry,p,w).target.name,'Firth House')
  for(let i=0;i<110;i++){
   const line=guideLine(entry,p,w),dx=line.target.x-q.x,dz=line.target.z-q.z
   if(line.target.name==='Sella Firth'&&line.spot.range<=2.6)break
   const d=Math.hypot(dx,dz)
   assert.ok(d>.08&&walkable(atlas,q,q.x+dx*.17/d,q.z+dz*.17/d,w.province),'at '+q.x+', '+q.z)
  }
  assert.match(guideLine(entry,p,w).text,/Here/)
 }
})

test('Each Thumb Knot has its own marker until cast-off, then the guide returns to Haddo',async()=>{
 const {starts,buildStart}=await import('../server/starts.js')
 const {createJobs}=await import('../src/jobs.js')
 const {w,atlas,people}=buildStart(starts.get('january'),[{key:'iris',name:'Iris'},{key:'rowan',name:'Rowan'}])
 for(const [i,p] of Object.values(people).entries()){
  const id=p.jobs.track='haddo.light'
  p.jobs.open={[id]:{s:1,b:[],n:0}}
  const q=Object.assign(p.travel,{x:-35142,z:5012})
  const s=Object.assign(p.ship,{hull:'skiff',x:-35156-6*i,z:4966,name:'Thumb Knot',active:false,waiting:true})
  const helm={x:s.x,z:s.z+2}
  const jobs=createJobs({w,p,walker:q,dock:()=>({helm})},{chart:()=>atlas})
  assert.equal(jobs.guide().target.x,s.x)
  assert.match(jobs.guide().text,/long pier.*E to board/)
  assert.match(jobs.guide().spot.name,/lamp/i)
  Object.assign(q,helm,{aboard:true})
  assert.equal(jobs.guide().target,helm)
  assert.match(jobs.guide().text,/E to cast off/)
  s.waiting=false;s.active=true
  assert.match(jobs.guide().text,/lamp/i)
 }
})
