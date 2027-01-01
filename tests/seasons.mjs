import {voyage,wait} from './harness.mjs'
import {townSpot} from './townSpot.mjs'
import {yearStartFor,months} from '../shared/season.js'
import assert from 'node:assert/strict'
const month=Number(process.env.MONTH||7)
const v=await voyage('seasons',({ashore,w,p})=>{
 const q=townSpot('west',0,28)
 p.shipless=false;w.time=Number(process.env.HOUR||670)
 w.yearStart=yearStartFor(w.time,month,5)
 if(process.env.OPEN_ICE)ashore(-21760,400,.075,Math.PI)
 else ashore(q.x,q.z,q.y,q.yaw)
},{width:1440,height:810})
try{
 if(process.env.OPEN_ICE)await v.page.evaluate(()=>{
  // One fixed eye point, even when the character is swimming in July.
  kw.night.pose=c=>{c.position.set(-21760,1.72,400);c.lookAt(-21760,.72,420);return false}
 })
 await wait(5500)
 const clock=await v.page.locator('#lake-clock').innerText({timeout:5000})
 assert(clock.startsWith(months[month-1]))
 console.log(clock)
 if(process.env.PACE){
  const frames=await v.page.evaluate(async()=>{
   const samples=[]
   let last
   const root=kw.scenery,sea=root.getObjectByName('Lake Nipissing'),edge=root.getObjectByName('Cut ice')
   const cost={},slow={},safe=kw.safe
   let measure=false,draws=0
   const seen={programs:new Set(),edges:new Set(),maps:new Set()}
   const draw=sea.onBeforeRender
   sea.onBeforeRender=function(...a){if(measure)draws++;draw.apply(this,a)}
   kw.safe=(name,fn,...args)=>{
    if(!measure)return safe(name,fn,...args)
    const t=performance.now()
    try{return safe(name,fn,...args)}finally{
     const elapsed=performance.now()-t
     cost[name]=Math.max(cost[name]||0,elapsed)
     if(elapsed>15)slow[name]=(slow[name]||0)+1
    }
   }
   for(let i=0;i<900;i++){
    const t=await new Promise(requestAnimationFrame)
    if(i===299)measure=true
    if(measure){
     if(i>=300)samples.push(t-last)
     seen.programs.add(KWR._pipelines.caches.size)
     seen.edges.add(edge?.geometry.id)
     seen.maps.add(sea.material.uniforms.iceTiles?.value?.version)
    }
    last=t
   }
   kw.safe=safe;sea.onBeforeRender=draw
   samples.sort((a,b)=>a-b)
   const profile={draws,vertices:sea.geometry.attributes.position.count,programs:[...seen.programs],edges:seen.edges.size,maps:seen.maps.size,slow,max:Object.entries(cost).sort((a,b)=>b[1]-a[1]).slice(0,4)}
   return {profile,mean:samples.reduce((s,v)=>s+v,0)/samples.length,median:samples[300],p95:samples[570],p99:samples[594],over25:samples.filter(x=>x>25).length}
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
