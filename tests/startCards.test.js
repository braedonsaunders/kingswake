import assert from 'node:assert/strict'
import test from 'node:test'
import {district} from '../shared/streets.js'
import {starts,buildStart} from '../server/starts.js'
import {createJobs} from '../src/jobs.js'
import {bearing,range} from '../shared/navy.js'
import {witness} from '../shared/millwright.js'
import {haul} from '../shared/lastHaul.js'
import {watchFire} from '../server/firstFire.js'

const crew=['Rowan','Iris'].map(name=>({name,key:name.toLowerCase()}))
function open(id){
 const point=starts.get(id),world=buildStart(point,crew)
 const [p,guest]=crew.map(({key,name})=>world.add(key,name))
 const jobs=createJobs({p,w:world.w,walker:p.travel},{chart:()=>world.atlas})
 return {world,p,guest,point,jobs}
}
for(const id of ['litter','flock','ship-ox','ship-snip','three-stars','six-stars']){
 test(id+' opens on the outing until the player chooses a quest',()=>{
  const {p,guest,world,jobs,point}=open(id)
  watchFire(world,p)
  assert.equal(jobs.guide().title,point.title)
  assert.equal(jobs.outing().text,point.line)
  assert.equal(jobs.pin(),null)
  if(point.group==='Animals')assert.equal(p.tool,'hands')
  if(point.stars)assert.match(guest.jobs.outing.text,/clean name/)
  if(id==='ship-ox'||id==='six-stars')assert.ok(p.ship.powder)
  const track=p.jobs.track
  p.jobs.track=''
  assert.ok(!jobs.outing())
  p.jobs.track=track
  world.w.time+=121
  assert.ok(!jobs.outing())
  assert.ok(jobs.guide().title)
 })
}
for(const [id,at] of [['millwright',witness],['lasthaul',haul]]){
 test(id+' opens within speaking distance for both players',()=>{
  const {p,guest,jobs}=open(id)
  assert.ok(!jobs.outing())
  for(const {travel:q} of [p,guest]){
   assert.ok(range(q,at)<3.1&&q.y>0)
   assert.equal(q.yaw,bearing(q,at))
  }
 })
}

test('the powder lesson begins with an offer from Rusk, before choosing oak',()=>{
 const {jobs,p,guest,point}=open('powder')
 for(const person of [p,guest]){
  assert.equal(person.gold,point.gold)
  assert.equal(person.jobs.track,'powder.keel')
  assert.ok(!person.jobs.open['powder.keel'])
 }
 assert.match(jobs.guide().text,/Talk to Rusk/)
 assert.ok(jobs.guide().spot.range<80)
})
for(const id of ['bank','ventures','metals']){
 test(id+' keeps both players outside the shop fittings',()=>{
  const {world,p,guest,jobs,point}=open(id)
  const d=district(world.atlas,world.atlas.ports.find(o=>o.id===p.district))
  for(const person of [p,guest]){
   assert.equal(person.tool,'hands')
   assert.ok(!d.blocked(person.travel.x,person.travel.z))
  }
  assert.equal(jobs.guide().text,point.line)
 })
}
