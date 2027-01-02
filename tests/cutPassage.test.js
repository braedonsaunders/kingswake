import test from 'node:test'
import assert from 'node:assert/strict'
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
