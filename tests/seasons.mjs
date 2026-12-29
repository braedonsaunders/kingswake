import {voyage,wait} from './harness.mjs'
import {townSpot} from './townSpot.mjs'
import {yearStartFor,months} from '../shared/season.js'
import assert from 'node:assert/strict'
const month=Number(process.env.MONTH||7)
const v=await voyage('seasons',({ashore,w,p})=>{
 const q=townSpot('west',0,28)
 p.first={s:4};w.time=Number(process.env.HOUR||670)
 w.yearStart=yearStartFor(w.time,month,5)
 ashore(q.x,q.z,q.y,q.yaw)
},{width:1440,height:810})
try{
 await wait(5500)
 const clock=await v.page.locator('#lake-clock').innerText({timeout:5000})
 assert(clock.startsWith(months[month-1]))
 console.log(clock)
 await v.snap(months[month-1])
 if(process.env.TOUR){
  // Only the isolated browser preview changes date here. The saved month
  // is controlled by MONTH and is shared by both sides throughout play.
  for(const m of [7,10,1,5]){
   const t=await v.page.evaluate(()=>window.kw.w.time)
   await v.page.evaluate(offset=>{window.kw.w.yearStart=offset},yearStartFor(t,m,6))
   await wait(1400)
   await v.snap(months[m-1]+'-pier')
   await v.page.evaluate(()=>{const g=window.kw
    g.night.pose=c=>{const q=g.walker;c.position.set(q.x,18,q.z);c.lookAt(q.x+74*Math.sin(q.yaw),1,q.z-74*Math.cos(q.yaw));return false}
   })
   await wait(1000);await v.snap(months[m-1]+'-roofs')
   await v.page.evaluate(()=>window.kw.night.pose=()=>false)
  }
 }
 assert.deepEqual(v.errors,[])
}finally{await v.close()}
