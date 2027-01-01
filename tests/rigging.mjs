import {voyage,wait} from './harness.mjs'
import {shipOf,galleyAt} from '../shared/galleys.js'
import {toWorld} from '../shared/galleyDeck.js'
import assert from 'node:assert/strict'
const v=await voyage('rigging',({w,p,ashore,world})=>{
 w.time=+(process.env.HOUR||1770);p.shipless=false
 const s=galleyAt(world.atlas,shipOf.get('augusta'),w.time),q=toWorld(s,-40,7)
 ashore(q.x,q.z,-.59,s.yaw+Math.PI/2)
 p.travel.swim=true
},{width:1440,height:840})
try{
 for(const [name,r,h,at] of [['side',85,9,18],['above',67,94,16],['close',32,17,16]]){
  await v.page.evaluate(([r,h,at])=>{
   const g=window.kw
   g.night.pose=c=>{
    const s=g.galleys.list.find(l=>l.s.id==='augusta').at
    c.position.set(s.x-r*Math.cos(s.yaw),h,s.z-r*Math.sin(s.yaw))
    c.lookAt(s.x,at,s.z)
    return false
   }
  },[r,h,at])
  await wait(950);await v.snap(name)
 }
 assert.deepEqual(v.errors,[])
}finally{await v.close()}
