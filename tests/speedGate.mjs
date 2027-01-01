// VITE_DIAG=1 npm run build, then BUILT=$PWD node tests/speedGate.mjs [travel]
// First and second visit, or fifteen minutes over six ports in the same tab.
// Shader bytes are submitted WGSL per pipeline. Transfer counts are completed
// HTTP resource entries only. GPU counts exclude driver and surface caches.
import {appendFileSync,writeFileSync} from 'node:fs'
import {voyage,wait} from './harness.mjs'
import {monitor} from './gpuMemory.mjs'
import {district} from '../shared/streets.js'
const travel=process.argv[2]==='travel',quality='low'
const stops=travel?['veil','elm','saint','kiln','white','pine']:['saint']
let route
async function throttle(page){
 const cdp=await page.context().newCDPSession(page)
 await cdp.send('Emulation.setCPUThrottlingRate',{rate:4})
}
function install(){
 performance.setResourceTimingBufferSize(8000)
 const p=GPUDevice.prototype,modules=new WeakMap(),pipelines=[]
 let start=0,ready
 document.addEventListener('click',e=>{if(e.target.closest('[data-do=continue]'))start=performance.now()},true)
 for(const key of ['createShaderModule','createRenderPipeline','createRenderPipelineAsync','createComputePipeline','createComputePipelineAsync']){
  const orig=p[key]
  p[key]=function(desc){
   const obj=orig.call(this,desc)
   if(desc.code)modules.set(obj,desc.code.length)
   else pipelines.push([desc.label||desc.vertex?.module.label||'', [desc.vertex,desc.fragment,desc.compute].reduce((b,m)=>b+(modules.get(m?.module)||0),0)])
   return obj
  }
 }
 function stats(){
  const files=performance.getEntriesByType('resource').filter(e=>e.transferSize).map(e=>[e.name.split('/').slice(3).join('/'),e.transferSize])
  return {ms:Math.round(performance.now()-start),n:pipelines.length,size:pipelines.reduce((a,b)=>a+b[1],0),mb:+(files.reduce((a,b)=>a+b[1],0)/1e6).toFixed(2),files:files.sort((a,b)=>b[1]-a[1]),pipes:pipelines.slice(),mem:minuteStats()}
 }
 new MutationObserver(()=>{if(start&&!ready&&document.getElementById('loading')?.hidden)ready=stats()}).observe(document,{subtree:true,attributes:true,attributeFilter:['hidden']})
 window.report=()=>[ready,stats()]
}
const v=await voyage('speedGate',({world,p,w,ashore})=>{
 w.time=travel?400:660;p.shipless=false;p.ship.active=false;p.god=travel
 route=stops.map(id=>{
  const d=district(world.atlas.source,world.atlas.ports.find(o=>o.id===id)),q=d.world(0,-12)
  const y=d.ground(q.x,q.z)
  return {...q,y:travel?Math.max(6,y)+38:y,yaw:d.yaw}
 })
 const a=route[0]
 ashore(a.x,a.z,travel?world.atlas.height(a.x,a.z):a.y,a.yaw);p.district=stops[0]
},{width:1600,height:900,quality,options:{chosenFor:'benchmark'},nativeFrames:true,before:async page=>{
 await page.addInitScript(monitor,false)
 if(!travel){await throttle(page);await page.addInitScript(install)}
}})
const {page}=v
async function visits(){
 for(const k of ['cold','warm']){
  if(k==='warm'){
   await page.reload();await page.click('[data-do=continue]')
   await page.waitForFunction(()=>window.kw&&document.getElementById('loading')?.hidden)
  }
  await wait(10000)
  const sample=await page.evaluate(()=>report())
  if(sample[0]?.mem.quality!==quality)throw Error("Unexpected preset at landfall")
  writeFileSync(v.out+'/'+k+'.json',JSON.stringify(sample))
  console.log(k,sample.map(t=>t&&[t.ms,t.n,t.size,t.mb,t.mem.bytes]))
 }
}
async function tour(){
 await v.key('F4');await page.waitForFunction(()=>window.kw?.soar?.body)
 await throttle(page)
 const unit=+(process.env.LEG||150)
 await page.evaluate(({route,unit})=>{
  const start=performance.now()
  function steer(){
   const n=Math.min(6,(performance.now()-start)/1000/unit),i=Math.min(5,Math.floor(n)),p=route[i],q=route[Math.min(5,i+1)]
   const t=(n-i),turn=Math.PI*4*t,u=Math.max(0,Math.min(1,(t-.5)*2))
   const w=u*u*(3-2*u),x=p.x+(q.x-p.x)*w,z=p.z+(q.z-p.z)*w,y=p.y+(q.y-p.y)*w+Math.sin(Math.PI*u)*180
   Object.assign(kw.soar.body,{x:x-Math.sin(turn)*56,z:z+Math.cos(turn)*56,y,yaw:turn,pitch:-.55})
   if(n<6)requestAnimationFrame(steer)
  }
  minuteStats();steer()
 },{route,unit})
 const start=Date.now()
 for(let i=1;i<=30;i++){
  await wait(Math.max(0,start+i*unit*200-Date.now()))
  const row=await page.evaluate(()=>({...minuteStats(),x:Math.round(kw.soar.body.x),z:Math.round(kw.soar.body.z)}))
  console.log(i,Math.round(row.bytes/1048576),row.mode,row.x,row.z,row.frames)
  appendFileSync(v.out+'/route.jsonl',JSON.stringify({...row,elapsed:Date.now()-start})+'\n')
 }
}
try{
 if(travel)await tour()
 else await visits()
 if(v.errors.length)throw Error(v.errors.join())
}finally{await v.close()}
