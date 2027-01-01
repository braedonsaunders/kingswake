// Simulate a slower main thread and extra pixel work on the host GPU.
// The adapter name exercises preset selection. It cannot emulate a driver.
import {writeFileSync} from 'node:fs'
import {district} from '../shared/streets.js'
process.env.VITE_DIAG='1'
const {voyage,wait}=await import('./harness.mjs')
const {CPU='4',SCALE='1.35',SECONDS_PLAY='21.5',SCENE='market',CHIP='NVIDIA GeForce RTX 3050 Ti Laptop GPU'}=process.env
const water=SCENE==='water'
if(!water&&SCENE!=='market')throw Error('SCENE must be water or market')
function simulate(name){
 const raf=window.requestAnimationFrame.bind(window)
 window.requestAnimationFrame=fn=>raf(t=>{
  const start=performance.now()
  try{return fn(t)}finally{
   window.laptopCpu=Math.max(window.laptopCpu||0,performance.now()-start)
  }
 })
 const request=GPU.prototype.requestAdapter
 GPU.prototype.requestAdapter=async function(...args){
  const a=await request.apply(this,args)
  if(a&&name)Object.defineProperty(a,'info',{value:{description:name,vendor:'nvidia',architecture:'ampere'}})
  return a
 }
}
for(const QUALITY of (process.env.QUALITY??'').split(',')){
 let v
 const timer=setTimeout(()=>{process.exitCode=1;v?.close()},145000)
 try{
  v=await voyage('laptop',({world,p,w,ashore})=>{
   w.time=660;p.shipless=false;p.ship.active=false
   if(water){
    p.travel=null;p.atYard=false;p.district=''
    Object.assign(p.ship,{active:true,anchor:false,x:-5000,z:-5000,yaw:0,sail:3,speed:4.5,canvas:.7,port:'west',grace:1e8,ambush:1e8})
    return
   }
   const d=district(world.atlas.source,world.atlas.ports.find(o=>o.id==='west')),s=d.world(0,-12)
   ashore(s.x,s.z,d.ground(s.x,s.z),d.yaw)
  },{width:1920,height:1080,quality:QUALITY,nativeFrames:true,before:page=>page.addInitScript(simulate,CHIP)})
  const {page}=v,cdp=await page.context().newCDPSession(page)
  const control=await page.evaluate(()=>new Promise(done=>{
   const start=performance.now()
   let n=0
   function count(){
    n++
    const elapsed=performance.now()-start
    if(elapsed>4000)done({fps:Math.round(n*1000/elapsed),scale:kw.renderScale})
    else requestAnimationFrame(count)
   }
   requestAnimationFrame(count)
  }))
  console.log('Unthrottled warm-up',control)
  const chosen=await page.evaluate(scale=>{
   let world=kw.renderScale
   Object.defineProperty(kw,'renderScale',{get:()=>world*scale,set:n=>world=n})
   const {canvas,renderer}=kw.view,frames=[],start=performance.now()
   // The built page minifies callback names. Keep the longest animation
   // callback and time the draw explicitly through the game's error guard.
   const safe=kw.safe
   let last=start,compose=0
   kw.safe=function(name){
    if(name!=='compose')return safe.apply(this,arguments)
    const start=performance.now()
    try{return safe.apply(this,arguments)}finally{compose+=performance.now()-start}
   }
   kw.safe.seen=safe.seen
   renderer.traceFrame={}
   renderer.drainFrameTimes?.()
   function observe(){
    const now=performance.now()
    frames.push({quality:kw.options.quality,s:(now-start)/1000,ms:now-last,cpu:window.laptopCpu,compose,passes:renderer.traceFrame,world,width:canvas.width,height:canvas.height,gpu:renderer.drainFrameTimes?.()||[]})
    last=now;compose=0;window.laptopCpu=0;renderer.traceFrame={}
    requestAnimationFrame(observe)
   }
   requestAnimationFrame(observe)
   window.laptopFrames=frames
   const {maxBufferSize,maxStorageBufferBindingSize,maxTextureDimension2D}=renderer.gpu.device.limits
   return {auto:!!kw.options.autoQuality,chip:renderer.gpu.chip,maxBufferSize,maxStorageBufferBindingSize,maxTextureDimension2D,quality:kw.options.quality,width:canvas.width,height:canvas.height,world}
  },Number(SCALE))
  console.log('Simulated',SCENE,chosen)
  if(!QUALITY&&!chosen.auto)throw Error('Expected automatic quality')
  await cdp.send('Performance.enable')
  const metrics=async()=>Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(m=>[m.name,m.value]))
  const before=await metrics()
  await cdp.send('Emulation.setCPUThrottlingRate',{rate:Number(CPU)})
  try{
   const end=Date.now()+Number(SECONDS_PLAY)*1000
   await page.keyboard.down('KeyW')
   await wait(water?900:6500)
   await page.keyboard.up('KeyW')
   while(Date.now()<end){
    if(!water)await page.evaluate(()=>{kw.walker.yaw+=.35})
    await wait(1200)
   }
  }finally{await cdp.send('Emulation.setCPUThrottlingRate',{rate:1})}
  const after=await metrics()
  const frames=await page.evaluate(()=>laptopFrames.slice(1))
  const times={}
  for(const key of ['TaskDuration','ScriptDuration','LayoutDuration','RecalcStyleDuration']){
   times[key]=+((after[key]-before[key])*1000/frames.length).toFixed(2)
  }
  console.log('Milliseconds per frame',times,'final preset',frames.at(-1)?.quality)
  if(v.errors.length||!frames.length)throw Error(JSON.stringify(v.errors))
  writeFileSync(v.out+'/'+(water?'water-':'')+(QUALITY||'auto')+'.json',JSON.stringify({chosen,cpu:+CPU,scale:+SCALE,control,times,frames}))
  const quant=(a,q)=>a.sort((a,b)=>a-b)[Math.floor(a.length*q)]
  for(const name of ['ms','compose']){
   const values=frames.map(t=>t[name])
   console.log(name,'median / p95 / worst',...[quant(values,.5),quant(values,.95),Math.max(...values)].map(t=>t.toFixed(1)))
  }
  for(let i=0;i<frames.at(-1).s-1;i+=4){
   const f=frames.filter(t=>t.s>=i&&t.s<i+4),ms=f.map(t=>t.ms)
   if(!f.length)continue
   console.log(i,'s',Math.round(f.length*1000/ms.reduce((a,b)=>a+b)),'fps, p50/p95',quant(ms,.5).toFixed(1),quant(ms,.95).toFixed(1),'ms, CPU',quant(f.map(t=>t.cpu),.5)?.toFixed(1),'GPU',quant(f.flatMap(t=>t.gpu),.5)?.toFixed(1),'scale',f.at(-1).world.toFixed(2))
  }
 }finally{
  clearTimeout(timer)
  await v?.close()
 }
}
