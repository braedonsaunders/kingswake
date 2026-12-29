import {voyage,wait} from './harness.mjs'
import {townSpot} from './townSpot.mjs'
import {yearStartFor,months} from '../shared/season.js'
import assert from 'node:assert/strict'
const month=Number(process.env.MONTH||7)
const v=await voyage('seasons',({ashore,w,p})=>{
 const q=townSpot('west',0,28)
 p.first={s:4};w.time=Number(process.env.HOUR||670)
 w.yearStart=yearStartFor(w.time,month,5)
 if(process.env.OPEN_ICE)ashore(-21760,400,.075,Math.PI)
 else ashore(q.x,q.z,q.y,q.yaw)
},{width:1440,height:810})
try{
 await wait(5500)
 const clock=await v.page.locator('#lake-clock').innerText({timeout:5000})
 assert(clock.startsWith(months[month-1]))
 console.log(clock)
 if(process.env.PACE){
  const frames=await v.page.evaluate(async()=>{
   const samples=[]
   let last
   for(let i=0;i<900;i++){
    const t=await new Promise(requestAnimationFrame)
    if(i>=300)samples.push(t-last)
    last=t
   }
   samples.sort((a,b)=>a-b)
   return {mean:samples.reduce((s,v)=>s+v,0)/samples.length,median:samples[300],p95:samples[570],p99:samples[594],over25:samples.filter(x=>x>25).length}
  })
  console.log(JSON.stringify(frames))
 }
 await v.snap(months[month-1])
 if(process.env.TOUR){
  // Keep the time in the test save. The server sends the same month to
  // every client, including the camera looking across the rooftops.
  await v.page.evaluate(()=>{const g=window.kw
   g.night.pose=c=>{const q=g.walker;c.position.set(q.x,18,q.z);c.lookAt(q.x+74*Math.sin(q.yaw),1,q.z-74*Math.cos(q.yaw));return false}
  })
  await wait(1800);await v.snap(months[month-1]+'-roofs')
  assert((await v.page.locator('#lake-clock').innerText()).startsWith(months[month-1]))
 }
 assert.deepEqual(v.errors,[])
}finally{await v.close()}
