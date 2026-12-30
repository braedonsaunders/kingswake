import {realmLand} from '../shared/lakeside.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {cities,leavePlots} from '../shared/cities/blocks.js'
import {overlap} from '../shared/cities/plan.js'
import {from} from '../shared/plan.js'
import {siteBlocked,siteFloor,markAt} from '../shared/sites.js'
import {barriers,touching,airDraft} from '../shared/fending.js'
import {crossings,roadFloor} from '../shared/roads.js'
import {hulls} from '../shared/navy.js'
import {loadAtlas} from '../server/atlas.js'
import {settleCities} from '../server/cities.js'

const a=loadAtlas(),city=cities[0]
test('the eight districts stand on rock with room for both squares and the streets',()=>{
 assert.equal(new Set(city.lots.map(b=>b.ward)).size,8)
 assert.ok(city.lots.length>=200&&city.lots.length<=400)
 assert.equal(new Set(city.lots.map(b=>b.id)).size,city.lots.length)
 leavePlots(city.lots.map(b=>b.id))
 try{
  for(const [i,b] of city.lots.entries()){
   assert.equal(a.country.soil(b.x,b.z),'rock')
   for(const u of [-1,1])for(const v of [-1,1]){
    const p=from(b,b.w*u/2,b.d*v/2)
    assert.ok(a.height(p.x,p.z)>.45,b.id)
   }
   assert.ok(!city.lots.slice(0,i).some(p=>overlap(p,b)),b.id)
   assert.ok(!city.streets.some(r=>overlap(r.path,b)),b.id)
   assert.ok(!city.squares.some(q=>overlap(q,b)),b.id)
  }
 }finally{leavePlots([])}
})

test('a visitor can walk from the north pavement to every counter',()=>{
 assert.equal(city.marks.length,12)
 for(const b of city.lots)if(b.mark){
  const at=markAt(city.site,b.mark)
  assert.ok(Math.hypot(at.x-b.x,at.z-b.z)<.001)
  for(let i=1;i<b.d/2+.25;i+=.18){
   const q=from(b,0,i)
   assert.ok(!siteBlocked(q.x,b.y,q.z),b.id)
   if(i<b.d/2-.05)assert.equal(siteFloor(q.x,q.z,b.y),b.y)
  }
  assert.ok(siteBlocked(b.x,b.y,b.z))
 }
})

test('the low crossing meets the steps and clears the tallest player mast when raised',()=>{
 const o=crossings.find(b=>b.id==='bridge72.0')
 assert.ok(o.clearance+o.travel>Math.max(...Object.values(hulls).map(airDraft))+8)
 for(const p of [o.p[0],o.p.at(-1)]){
  assert.equal(roadFloor(p[0],p[2],p[1]),p[1])
  assert.equal(siteFloor(p[0],p[2]+Math.sign(p[2]-o.z)*.18,p[1]),p[1])
 }
 const course=[[-30484,3844],[-30522,3861],[-30595,3877],[-30633,3900]]
 for(let i=1;i<course.length;i++){
  const [x,z]=course[i-1],[u,v]=course[i]
  for(let j=0;j<=100;j++){
   const p={x:x+(u-x)*j/100,z:z+(v-z)*j/100,yaw:Math.atan2(u-x,z-v)}
   assert.equal(touching(barriers({source:a},p,30),p,hulls.schooner),0)
  }
 }
})

test('old claims, tied ships and empty slips leave gaps permanently, and a displaced walker gets out',()=>{
 const house=city.lots[0],wall=city.quays[0].wall,slip=city.quays.at(-1).wall,b=city.lots.find(b=>b.mark)
 const old={builds:[{kind:'house',x:house.x,z:house.z},{kind:'harbour',x:slip.x,z:slip.z,r:0,done:true}],vehicles:{},holds:[],wayGone:['old']}
 const people={owner:{ship:{x:wall.x,z:wall.z},travel:{x:b.x,z:b.z,y:b.y}}}
 const load=(land,people)=>{const world={w:{province:land},people,atlas:realmLand(a,[])};settleCities(world,true);return land}
 try{
  const saved=structuredClone(old),p=structuredClone(people)
  load(saved,p)
  assert.deepEqual(saved.builds,old.builds)
  assert.deepEqual(p.owner.ship,people.owner.ship)
  assert.ok(house.plot.gone&&city.quays[0].plot.gone&&city.quays.at(-1).plot.gone)
  const q=p.owner.travel
  assert.ok(!siteBlocked(q.x,q.y,q.z))
  assert.ok(Math.hypot(q.x-b.x,q.z-b.z)<1.5)
  assert.deepEqual(load(structuredClone(old),structuredClone(people)),saved)
  const copy=structuredClone(saved)
  load(saved,p)
  assert.deepEqual(saved,copy)
 }finally{leavePlots([])}
})
