import test from 'node:test'
import assert from 'node:assert/strict'
import {vessel,hulls,loadTime} from '../shared/navy.js'
import {hullPlan} from '../shared/hullDeck.js'
import {shipLife,watches,orders,makeRoom} from '../shared/shipLife.js'

const ship=(hull,id=7)=>vessel(id,{x:-17000,z:1500},hull)
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)
test('Each hand walks a clear path and changes stations on every hull',()=>{
 for(const hull in hulls){
  const s=ship(hull),plan=hullPlan(hull),tracks=watches(hull)
  assert.ok(tracks.length>=Math.min(9,Math.floor(hulls[hull].hands/2)),hull)
  for(const [i,route] of tracks.entries()){
   const start=shipLife(s,610,i)
   let far=0
   for(let t=610;t<730;t+=.25){
    const p=shipLife(s,t,i)
    far=Math.max(far,distance(p,start))
    const floor=plan.free(p.x,p.z,p.y)
    assert.ok(floor&&Math.abs(p.y-floor[0])<.17,hull+' '+i+' '+JSON.stringify(p))
   }
   assert.ok(far>.4,hull+' '+i)
   for(const prev of tracks.slice(0,i))for(const a of prev.path)for(const b of route.path)
    assert.ok(distance(a,b)>.6,hull+' '+i)
  }
 }
})
test('A late arrival sees the same watch on the same stair',()=>{
 const s=ship('swift'),copy=structuredClone(s),plan=hullPlan(s.hull)
 let stair=false
 for(let t=640;t<700;t+=.125){
  const p=shipLife(s,t,2)
  assert.deepEqual(p,shipLife(copy,t,2))
  if(plan.free(p.x,p.z,p.y)?.[1]===.5)stair=true
 }
 assert.ok(stair)
})

test('The gun crew serves the fired bank in the ship clock, then repairs damage',()=>{
 for(const id of [3,-34]){
  const s=ship('swift',id)
  s.ready.right=704
  for(const [progress,job] of [[.2,'sponge'],[.48,'load'],[.82,'run'],[1,'aim']]){
   const t=704-(1-progress)*loadTime(s,'right')*(id<0?1.5:1)
   const q=shipLife(s,t,0)
   assert.equal(q.job,job)
   assert.equal(q.track.bank,'right')
   assert.ok(Math.abs(q.progress-progress)<.001)
  }
  s.hitAt=705
  assert.equal(shipLife(s,705.2,1).job,'duck')
  s.repair=10
  assert.equal(orders(s,716).repair,true)
 }
})
test('The captain has room to pass the hands without pushing one through the other',()=>{
 const s=ship('swift')
 for(let t=620;t<680;t+=.25){
  const watch=[0,1,2,3].map(i=>shipLife(s,t,i))
  const p={...watch[0]}
  makeRoom(s.hull,watch,[p])
  for(const [i,q] of watch.entries())if(!q.hidden){
   assert.ok(distance(p,q)>.57)
   assert.ok(watch.slice(i+1).every(a=>a.hidden||distance(a,q)>.56))
  }
 }
})
