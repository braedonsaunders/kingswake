import {structureCollision} from '../shared/rules.js'
import {open} from '../server/holds.js'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {townPlaces} from '../shared/townRoom.js'
import {workCollision} from '../shared/works.js'
import {evening,advanceCamp} from './livingCamp.js'
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
function start(){
 const world=new World(),p=world.add('rowan','Rowan'),r=world.add('iris','Iris')
 return {world,p,r,...evening(world,p,r)}
}
test('arrivals have dry footing outside the bonfire, including the last boat',()=>{
 const {h,d,world,b}=start()
 assert.equal(d.folk.length,6)
 for(const q of d.folk)assert.ok(!workCollision(b,q.x,b.y,q.z,.18),q.n+' in the fire at '+[q.x-h.x,q.z-h.z])
})
test('night, morning and a fresh server keep the hearth together',()=>{
 const {h,b,d,v,world,p,r,horse}=start()
 const {w,atlas}=world
 const errors=new Set()
 function inspect(){
  const spots=townPlaces(h,d,w,atlas,[p,r])
  const held=[horse,p.companion,...p.flock.heads]
  const walls=(o,key)=>{
   for(const house of v.builds){
    if(house.done&&structureCollision(house,{x:o.x,z:o.z,y:o.y??atlas.height(o.x,o.z)},.12))errors.add(key+' inside '+house.kind)
   }
  }
  for(const [q,a] of spots){
   walls(a,q.n)
   for(const [k,other] of spots)if(k!==q&&gap(a,other)<.58)errors.add(q.n+' on '+k.n)
   for(const keeper of [p,r])if(gap(a,keeper.travel)<.56)errors.add(q.n+' on '+keeper.name)
   if(gap(h,a)<1||workCollision(b,a.x,b.y,a.z,.12))errors.add(q.a+' on fire or in camp wall at '+[a.x-h.x,a.z-h.z])
   for(const o of held)if(gap(a,o)<.64)errors.add(q.a+' on '+o.kind)
  }
  for(const o of held){
   walls(o,o.kind)
   for(const other of held)if(other!==o&&gap(o,other)<.6)errors.add(o.kind+' overlaps '+other.kind)
  }
 }
 inspect()
 advanceCamp(world,24,inspect)
 w.time=1620;advanceCamp(world,76,inspect)
 assert.ok(d.folk.some(q=>q.a==='sleep'))
 w.time=2610;advanceCamp(world,35,inspect)
 world.action(r,{type:'livestock',op:'scatter',id:b.id})
 world.action(p,{type:'livestock',op:'eggs',id:b.id})
 const copy=new World(JSON.parse(JSON.stringify(world.save())))
 const owner=copy.add('rowan','Rowan'),guest=copy.add('iris','Iris'),land=copy.w.province
 assert.equal(guest.goods.grain,3)
 assert.equal(owner.mount,horse.id);assert.equal(land.vehicles[owner.mount].name,'Sorrel')
 assert.equal(owner.companion.id,p.companion.id)
 assert.deepEqual(owner.flock.heads.map(q=>q.id),p.flock.heads.map(q=>q.id))
 assert.deepEqual(land.builds.find(o=>o.id===b.id).roost,b.roost)
 assert.equal(land.hearths[h.id].folk.length,d.folk.length)
 assert.deepEqual([...errors],[])
})

test('both keepers are home on the copy when Grubb lands and the dog sounds the alarm',()=>{
 const {world,h}=start()
 world.w.time=1620
 advanceCamp(world,80)
 world.w.time=2650
 advanceCamp(world,7)
 const copy=new World(JSON.parse(JSON.stringify(world.save())))
 const p=copy.add('rowan','Rowan'),r=copy.add('iris','Iris')
 const {w}=copy,c=open(copy,w.province.holds[0]),{d}=c
 assert.ok(p.travel&&r.travel)
 d.raidAt=w.time+1
 advanceCamp(copy,6)
 assert.ok(c.h.warning)
 w.time=d.raidAt-.5
 advanceCamp(copy,10)
 assert.equal(c.call?.st,'sail',JSON.stringify([d.boat?.k,d.raidAt,c.h.warning,w.time,c.call?.st]))
 w.time=d.boat.in-.5
 advanceCamp(copy,5)
 assert.ok(c.call.men.length)
 advanceCamp(copy,36)
 assert.equal(c.call.st,'talk')
 w.time+=49
 advanceCamp(copy,12)
 assert.ok(p.companion.bark>0)
 assert.equal(w.province.holds[0].id,h.id)
})
