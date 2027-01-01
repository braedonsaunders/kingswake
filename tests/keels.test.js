import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {crewDeck} from '../shared/crewDeck.js'
import {hullPlan} from '../shared/hullDeck.js'
import {hulls,range,drive,vessel,specs,sailing} from '../shared/navy.js'

test('Bow to stern on the boards of every hull',()=>{
 for(const [key,h] of Object.entries(hulls)){
  const plan=hullPlan(key),d=crewDeck(key)
  const points=[...plan.spots].sort((a,b)=>a.z-b.z)
  const q={...points[0]},end=points.filter(o=>o.z>points.at(-1).z-.3).sort((a,b)=>Math.abs(a.x)-Math.abs(b.x))[0]
  assert.ok(q.z<-.25*h.L&&end.z>.29*h.L,key+' ends')
  const path=d.way(q,end)
  assert.ok(path,key)
  for(const to of path)plan.pacing(q,to.x-q.x,to.z-q.z)
  assert.ok(range(q,end)<.7,key+' short by '+range(q,end))
 }
})
test('A full reach and a burst stay within the engraved speed including leeway',()=>{
 for(const [key,h] of Object.entries(hulls)){
  const s=vessel(1,{x:0,z:0},key),v=specs(s)
  Object.assign(s,{anchor:false,sail:3,burst:true,oars:1})
  let peak=0
  for(let i=0;i<1100;i++){
   const q=drive(s,v,sailing(s,i*.1,v),i>980?.5:0,.1)
   peak=Math.max(peak,range(q,s)*10/.44704)
   Object.assign(s,q)
  }
  assert.ok(Math.abs(peak-h.mph)<.001,key+' '+peak)
 }
})
for(const [key,rating] of [['launch',124],['schooner',205]])test('A saved '+key+' keeps her hold and refit across two loads and 1200 ticks',()=>{
 const lake=new World(),p=lake.add('oak','Oak')
 p.gold=933
 const saved=JSON.parse(JSON.stringify(lake.save())),o=saved.people.oak,s=o.ship
 delete s.hullVersion
 Object.assign(s,{hull:key,name:'Salt Wind',rating,hp:rating-4,owned:[key,'iron']})
 s.fit.paint='orc';s.goods.wood=9
 const spare=structuredClone(s)
 Object.assign(spare,{id:999,uid:999,hull:'alligator',name:'Low Water',hp:240,rating:240})
 o.ships=[spare]
 const notices=[]
 function load(save){
  const w=new World(save,m=>{if(m.text?.includes('new hulls'))notices.push(m)})
  const q=w.add('oak','Oak')
  assert.equal(q.gold,933)
  for(const [i,ship] of [q.ship,q.ships[0]].entries()){
   assert.equal(ship.name,i?'Low Water':'Salt Wind')
   assert.equal(ship.fit.paint,'orc')
   assert.equal(ship.goods.wood,9)
   assert.ok(specs(ship).hp>=(i?240:rating))
   assert.equal(ship.hp,ship.rating-(i?0:4))
  }
  return w
 }
 const w=load(saved)
 for(let i=0;i<1200;i++)w.tick()
 load(JSON.parse(JSON.stringify(w.save()))).tick()
 assert.equal(notices.length,1)
})
