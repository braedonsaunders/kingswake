// QUALITY=balanced HEIGHT=1080 node tests/allocations.mjs
import {writeFileSync} from 'node:fs'
import {district} from '../shared/streets.js'
import {monitor} from './gpuMemory.mjs'
process.env.VITE_DIAG='1'
const {voyage,wait}=await import('./harness.mjs')
const height=Number(process.env.HEIGHT||1080),width=Math.round(height*16/9),quality=process.env.QUALITY||'balanced'
const name=quality+'-'+height
let v
const timer=setTimeout(()=>{process.exitCode=1;v?.close()},210000)
try{
 v=await voyage('allocations',({world,p,w,ashore})=>{
  w.time=660;p.shipless=false;p.ship.active=false
  const d=district(world.atlas.source,world.atlas.ports.find(o=>o.id==='west')),s=d.world(0,-12)
  ashore(s.x,s.z,d.ground(s.x,s.z),d.yaw)
 },{width,height,quality,source:true,nativeFrames:true,before:page=>page.addInitScript(monitor,true)})
 const {page}=v
 // Under load the stream can still be handing over the full-size tree
 // and clothing sheets a minute after the first picture.
 await page.evaluate(async()=>{window.readStream=(await import('/src/streamQueue.js')).streamStats})
 await page.waitForFunction(()=>readStream().allFullMs,null,{polling:400,timeout:60000}).catch(e=>{if(e.name!=='TimeoutError')throw e})
 const start=Date.now()
 for(let i=0;i<12;i++){
  await page.evaluate(()=>{kw.walker.yaw+=Math.PI/6})
  await wait(Math.max(0,start+(i+1)*5050-Date.now()))
 }
 await page.evaluate(()=>finishGPU())
 const report=await page.evaluate(()=>({...minuteStats(),...largeResources(),stream:readStream()}))
 if(v.errors.length||report.quality!==quality)throw Error(JSON.stringify([v.errors,report.quality]))
 writeFileSync(v.out+'/'+name+'.json',JSON.stringify({width,height,...report},null,1))
 console.log(name,report.frames,'frames',report.large.length,'large allocations',Math.round(report.bytes/1048576),'MiB live',Math.round(report.peak/1048576),'MiB peak')
}finally{
 clearTimeout(timer)
 await v?.close()
}
