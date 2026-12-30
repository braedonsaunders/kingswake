import test from 'node:test'
import assert from 'node:assert/strict'
import {vessel,hulls} from '../shared/navy.js'
import {hullPlan} from '../shared/hullDeck.js'
import {shipLife,watches} from '../shared/shipLife.js'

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
