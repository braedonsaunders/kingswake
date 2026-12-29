// VITE_DIAG=1 build. No speed or vsync switches except for the comparison
// called 'pulse', which is the usual fixed clock of the browser test suite.
import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {yearStartFor} from '../shared/season.js'
import {townSpot} from './townSpot.mjs'

const sample=async count=>{
 const gl=KWR.getContext(),dbg=gl.getExtension('WEBGL_debug_renderer_info')
 const time=[],elapsed=[],cpu=[],shadows=[],programs=new Set()
 let gc=0,before=0,slowGC=0,slowShadow=0
 const safe=kw.safe
 let frame=0,due=false
 kw.safe=(key,fn,...a)=>{
  const t=key==='world'?performance.now():0
  try{return safe(key,fn,...a)}finally{if(t)frame+=performance.now()-t}
 }
 const shadow=KWR.shadowMap.render
 KWR.shadowMap.render=function(...a){
  if(this.needsUpdate)due=true
  return shadow.apply(this,a)
 }
 const start=performance.now()
 let then=0,actual=0
 while(time.length<count){
  const t=await new Promise(requestAnimationFrame),now=performance.now()
  if(then){
   time.push(t-then);elapsed.push(now-actual);cpu.push(frame);shadows.push(+due)
   programs.add(KWR.info.programs.length)
   const heap=performance.memory?.usedJSHeapSize
   if(heap<before){gc++;if(t-then>25)slowGC++}
   if(due&&t-then>25)slowShadow++
   before=heap
  }
  then=t;actual=now;frame=0;due=false
  if(now-start>75000)break
 }
 kw.safe=safe;KWR.shadowMap.render=shadow
 const rounded=n=>+n.toFixed(2)
 const dist=series=>{
  const a=series.slice().sort((a,b)=>a-b),n=a.length
  return [a.reduce((s,v)=>s+v,0)/n,...[.5,.95,.99].map(p=>a[Math.floor(n*p)]),a.filter(n=>n>25).length,a.filter(n=>n>50).length].map(rounded)
 }
 return {n:time.length,gc,slowGC,slowShadow,raf:dist(time),wall:dist(elapsed),cpu:dist(cpu),shadow:shadows.reduce((a,b)=>a+b),programs:[...programs],gpu:dbg&&gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL),timer:!!gl.getExtension('EXT_disjoint_timer_query_webgl2'),size:[gl.drawingBufferWidth,gl.drawingBufferHeight],scale:kw.renderScale,game:kw.mode,visible:document.visibilityState}
}
const list=(key,def)=>(process.env[key]||def).split(',')
for(const mode of list('MODES','window,headless'))for(const place of list('AREAS','lake,day,night,forest')){
 const width=1440,height=900
 const v=await voyage('pacing',({w,p,world,ashore})=>{
  p.first={s:5}
  w.time=place==='night'?1580:580
  w.yearStart=yearStartFor(w.time,7,5)
  w.fleet.enemies=[]
  if(place==='lake'){ashore(-21760,400,-.59,Math.PI);p.travel.swim=true;delete p.district}
  else if(place==='forest'){ashore(-23040,-2150,world.atlas.height(-23040,-2150),0);delete p.district}
  else{
   const q=townSpot('west',0,-29,-.32)
   ashore(q.x,q.z,q.y,q.yaw)
  }
 },{width,height,quality:'high',options:{resolution:'full'},framed:true,headed:mode==='window',nativeFrames:mode!=='pulse'})
 try{
  await v.page.bringToFront()
  for(const size of list('SIZES','1440,3840')){
   const W=+size,H=W===3840?2160:900
   if(W!==v.page.viewportSize().width)await v.page.setViewportSize({width:W,height:H})
   if(place==='lake')await v.frame.evaluate(()=>{kw.night.pose=c=>{c.position.set(-21760,1.72,400);c.lookAt(-21760,.72,420);return false}})
   await wait(W===width?5500:3500)
   const row=await v.frame.evaluate(sample,Number(process.env.FRAMES||600))
   console.log(JSON.stringify({mode,place,width:W,...row}))
   assert.deepEqual(row.size,[W,H])
   assert.equal(row.scale,1)
   assert.equal(row.visible,'visible')
   assert.equal(row.game,'play')
   await v.snap(mode+'-'+place+'-'+size)
   if(process.env.GPU)await (await import('./passTimes.mjs')).measure(v.frame)
   if(process.env.ISOLATE){
    // Keep the world updating and issuing the same GL commands, with
    // the canvas taken out of composition. Then leave the UI alone.
    for(const test of ['hidden canvas','skip world']){
     await v.frame.evaluate(k=>{
      if(k==='hidden canvas')KWR.domElement.style.visibility='hidden'
      else {kw.previousSafe=kw.safe;kw.safe=(key,...args)=>key==='world'?undefined:kw.previousSafe(key,...args)}
     },test)
     await wait(500)
     console.log(JSON.stringify({test,mode,place,W,...await v.frame.evaluate(sample,90)}))
    }
    await v.frame.evaluate(()=>{KWR.domElement.style.visibility='';kw.safe=kw.previousSafe;delete kw.previousSafe})
   }
   assert.deepEqual(v.errors,[])
  }
 }finally{await v.close()}
}
