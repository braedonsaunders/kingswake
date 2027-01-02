// Compare repeated paths in the same world. Keep survey, simulation,
// roads and civic furniture live. Collect indirect counts separately
// from timing samples so their atomic counters do not tax one side.
import {voyage,wait} from './harness.mjs'
import {yearStartFor} from '../shared/season.js'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const x=33887.6,z=-9054.4
let floor
const game=await voyage('lotFrames',({p,w,ashore})=>{
 w.time=680;w.yearStart=yearStartFor(w.time,7,9)
 p.atYard=false;p.shipless=true;p.safe=w.time+150
 ashore(x,z);p.district='crown'
 floor=p.travel.y
},{width:1280,height:720,source:true,nativeFrames:true,quality:'balanced',options:{chosenFor:'benchmark',resolution:'full'},
 before:page=>page.route(/\/src\/webgpu\/stage\.js(\?|$)/,async route=>{
  const response=await route.fetch()
  const body=(await response.text()).replace('const count=!limits.live||!!limits.stats','const count=true')
   .replace('words[78]=count?1:0','words[78]=window.countStage?1:0')
   .replace('if(count)read(pass)','if(window.countStage)read(pass)')
   .replace('worlds.set(scene,stage)','window.measuredStage=stage;worlds.set(scene,stage)')
  await route.fulfill({response,body})
 })})
const {page}=game,mode=process.env.YARDS?'yards':'drawing'
try{
 await page.addStyleTag({content:'body > *:not(#game){visibility:hidden!important}'})
 await page.evaluate(()=>{
  const r=KWR,draw=r.render
  window.shadowPasses=0
  r.render=function(scene,camera,...args){
   if(camera?.sunEye&&scene!==window.measuredStage.scene)window.shadowPasses++
   return draw.call(this,scene,camera,...args)
  }
  if(!window.measuredStage)throw Error('No indirect counters on the stage')
 })
 const count=Number(process.env.SAMPLES||(process.env.FLIGHT?56:12))
 const rows=[]
 for(const view of process.env.FLIGHT?['flight']:['street','east','flight']){
  await page.evaluate(({view,x,z,floor,mode})=>{
   window.toggleLots=kw.lots[mode]
   const fly=view==='flight'
   window.pose=k=>{
    const p=view==='east'?{x:33900,y:165,z:-8800,pitch:-.54,yaw:0}:
     {x:x-k*(fly?.9:.075),y:floor+(fly?60:1.66),z:z-k*(fly?45:6),pitch:fly?-.42:.08,yaw:.014}
    kw.night.pose=c=>{c.position.set(p.x,p.y,p.z);c.rotation.set(p.pitch,-p.yaw,0,'YXZ');return false}
   }
   toggleLots(true);pose(0)
  },{view,x,z,floor,mode})
  await wait(1050)
  const ready=()=>!kw.lots.stats().pending&&!kw.lots.stats().indexing
  if(mode==='yards')await page.waitForFunction(ready,null,{timeout:18000})
  else await page.waitForFunction(ready,null,{timeout:5000}).catch(()=>{})
  console.log(view,await page.evaluate(()=>[kw.lots.stats(),kw.fog?.inside,kw.weather,KWR.gpu.chip,KWR.backend.device.features.has('timestamp-query')]))
  await game.snap(view)
  if(mode==='yards'){
   await page.evaluate(()=>toggleLots(false))
   await wait(420)
   await game.snap(view+'-before')
  }
  for(const on of [true,false,true,false]){
   const row=await page.evaluate(async({view,on,count})=>{
    const r=KWR,frame=()=>new Promise(requestAnimationFrame),samples=[],gpu=[]
    pose(0);toggleLots(on)
    for(let i=0;i<3;i++)await frame()
    window.countStage=true
    for(let i=0;i<3;i++)await frame()
    window.countStage=false
    for(let i=0;i<3;i++)await frame()
    const stage=measuredStage.counts()
    let last=await frame()
    r.drainFrameTimes()
    window.shadowPasses=0
    for(let i=0;i<count;i++){
     pose((i+1)/count)
     const t=await frame(),a=r.info.render
     samples.push({ms:t-last,draws:a.drawCalls,triangles:a.triangles,shadow:window.shadowPasses,lot:kw.lots.stats().ms})
     last=t;window.shadowPasses=0
     gpu.push(...r.drainFrameTimes())
    }
    return {view,on,samples,gpu,stage}
   },{view,on,count})
   rows.push(row)
   writeFileSync(game.out+'/frames.json',JSON.stringify(rows))
  }
 }
 function times(values){
  const a=values.slice().sort((a,b)=>a-b),n=a.length
  const round=v=>Math.round(v*1000)/1000
  return {n,median:round((a[n>>1]+a[(n-1)>>1])/2),p95:round(a[Math.ceil(n*.95)-1]),max:round(a[n-1])}
 }
 const report={}
 for(const view of new Set(rows.map(r=>r.view)))for(const on of [true,false]){
  const passes=rows.filter(r=>r.view===view&&r.on===on)
  const samples=passes.flatMap(r=>r.samples)
  const result={frame:times(samples.map(s=>s.ms)),gpu:times(passes.flatMap(r=>r.gpu)),
   lot:times(samples.map(s=>s.lot)),shadows:samples.reduce((n,s)=>n+s.shadow,0)}
  for(const k of ['draws','triangles']){
   result[k]=times(samples.map(s=>s[k])).median
   result['stage'+k]=times(passes.map(r=>r.stage[k])).median
  }
  report[view+(on?' on':' off')]=result
  console.log(view,on,JSON.stringify(result))
 }
 writeFileSync(game.out+'/pacing.json',JSON.stringify(report,null,2))
 assert.deepEqual(game.errors,[])
 assert.ok(rows.every(r=>r.gpu.length&&r.stage.draws))
}finally{await game.close()}
