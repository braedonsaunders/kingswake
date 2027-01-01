import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {yearStartFor} from '../shared/season.js'
import {iceHeight} from '../shared/ice.js'
const v=await voyage('ice',({ashore,w,p})=>{
 p.shipless=false;w.time=680;w.yearStart=yearStartFor(w.time,1,7)
 ashore(-21760,400,iceHeight,Math.PI)
},{width:1440,height:810})
try{
 await wait(2150)
 await v.snap('ice')
 await v.key('KeyW',1550)
 const q=(await v.state()).travel
 console.log('walk',q.x,q.y,q.z,q.swim)
 assert(q.z>403&&!q.swim&&q.y>=0)
 await v.page.evaluate(()=>{kw.night.pose=c=>{c.position.set(-21760,124,490);c.lookAt(-22140,0,865);return false}})
 await wait(1900);await v.snap('channel')
 assert.deepEqual(v.errors,[])
}finally{await v.close()}
