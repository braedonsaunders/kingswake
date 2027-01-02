import test from 'node:test'
import assert from 'node:assert/strict'
import {starts,buildStart} from '../server/starts.js'
import {readJob,stepTarget} from '../shared/jobs.js'
import {castPeople} from '../shared/population.js'
import {lookTurn,pickSiteMark} from '../shared/stopReach.js'
import {siteById,toWorld} from '../shared/sites.js'
import {createJobs} from '../src/jobs.js'
import {offerTrades} from '../src/barter.js'

test('the second spring player can follow Pip out of the smokehouse and get the firewood job',()=>{
 const world=buildStart(starts.get('spring'),[])
 world.w.shanty={phase:'after',at:0}
 world.add('a','Rook');world.add('b','Finch')
 const {w}=world,{a:host,b:p}=world.people,id='shanty.morning',key='shanty-bay.pip'
 const site=siteById.get('shanty-bay'),mark=site.marks.find(m=>m.id==='pip')
 const q=p.travel={...toWorld(site,36.25,5.33),y:site.y+site.settle.buildings.find(b=>b.id==='smokehouse')._y+.08,yaw:.63+.392-site.yaw,pitch:-.21}
 const g={w,p,walker:q,population:{live:new Map()}}
 const jobs=g.jobs=createJobs(g,{chart:()=>world.atlas})
 const find=time=>{
  w.time=time
  const pip=castPeople(world,q,110,true).find(o=>o.key===key)
  assert.ok(pip)
  g.population.live.set(key,pip)
  return pip
 }
 const answer=player=>world.action(player,{type:'job',op:'step',id,rev:player.jobs.rev})
 for(const player of [host,p]){
  player.jobs.open[id].s=1
  player.jobs.track=id
 }
 const morning=find(557)
 host.travel={x:morning.x,z:morning.z,y:morning.y,yaw:0,pitch:0}
 answer(host)
 assert.equal(host.jobs.open[id].s,2)
 assert.equal(p.jobs.open[id].s,1)
 const pip=find(597)
 const face=()=>pickSiteMark(q,[{site,mark,at:pip,d:Math.hypot(q.x-pip.x,q.z-pip.z),turn:lookTurn(q,pip,q.yaw)}])
 assert.equal(face(),null)
 assert.match(jobs.guide(null,null).text,/smokehouse.*Turn around/)
 q.yaw=Math.atan2(pip.x-q.x,q.z-pip.z)
 assert.equal(face().mark,mark)
 assert.match(jobs.guide(null,key).text,/Here/)
 assert.doesNotMatch(jobs.guide(null,null).text,/Here/)
 // The friend stands between the guest and Pip. Neither a new trade nor
 // an incoming offer should steal the conversation.
 g.players=[p,host]
 host.travel={...q,x:(q.x+pip.x)/2,z:(q.z+pip.z)/2}
 for(const pending of [null,{other:host.id}]){
  g.barter={pending:()=>pending}
  const offers=[],add=(_v,_at,o)=>offers.push(o.text)
  offerTrades(g,q,add,false,key)
  assert.deepEqual(offers,[])
  offerTrades(g,q,add,false,null)
  assert.match(offers[0],/trade with Rook/i)
 }
 find(680)
 assert.match(jobs.guide(null,null).text,/to the landing/i)
 const there=find(720)
 const late=jobs.guide(null,null)
 assert.match(late.text,/landing.*\d+ m/i)
 assert.equal(late.target.x,there.x)
 assert.equal(late.target.z,there.z)
 assert.equal(stepTarget(readJob(id,p.jobs),w.time,w,p.id).personKey,key)
 Object.assign(q,{x:there.x,z:there.z+1.5,y:there.y,yaw:0})
 assert.ok(jobs.conversations(site.id,mark.id,null,()=>{})[0]?.current)
 answer(p)
 assert.equal(p.jobs.open[id].s,2)
 assert.match(jobs.guide().text,/Firewood|fire for Annis/)
})
