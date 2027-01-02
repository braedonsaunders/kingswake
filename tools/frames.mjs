// Repeatable frame-time benchmark across eight 20s trips at 1600x900 with 4x CPU throttle.
// City gate at the ascent at noon and dusk, the quay and the gate.
//   HEADED=1 NATIVE=1 SIZE=2560x1440 QUALITY=high CPU=1 SECS=12 TRIPS=square,dusk,quay,gate node tools/frames.mjs
//   HEADED=1 NATIVE=1 SIZE=1600x900 QUALITY=low CPU=4 SECS=12 TRIPS=square,dusk,quay,gate node tools/frames.mjs
// Usage:
//   node tools/frames.mjs
//   CPU=1 QUALITY=high SECS=60 TRIPS=deep-forest,horse-road,fly-low OUT_JSON=output/pace.json node tools/frames.mjs
// FAIL_ON_PIPELINE=1 fails the run if any trip requests a new pipeline during play.
// JSON slowestCallbacks ranks the ten longest callbacks independently of pacing.
// JSON slowFrames pairs each interval over 25 ms with the work at its start.
//   TRIPS=village,own-town SECS=20 CPU=4 QUALITY=balanced OUT_JSON=output/base.json SNAP_DIR=output/snaps node tools/frames.mjs
process.env.VITE_DIAG='1'
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs'
import {resolve} from 'node:path'
const {voyage,wait}=await import('../tests/harness.mjs')
import {ports} from '../shared/harbors.js'
import {vessel} from '../shared/navy.js'
import {reportCrime} from '../server/reputation.js'
import {district} from '../shared/streets.js'
import {siteById} from '../shared/sites.js'
import {journeys,station} from '../shared/wayfarers.js'
import {roadLines} from '../shared/roads.js'
import {ahead,vehicle,wrap} from '../shared/transport.js'
import {byRoad} from '../shared/marches.js'
import {nearbyGrove} from '../shared/grove.js'
import {fighters} from '../shared/combat.js'

const [W,H]=(process.env.SIZE||'1600x900').split('x').map(Number)
const SECS=+(process.env.SECS||20)
const CPU=+(process.env.CPU||4)
const QUALITY=process.env.QUALITY||'balanced'
const PORT_ID=process.env.PORT_ID||'west'
const VILLAGE=process.env.VILLAGE||'shanty-bay'
const SAVE=process.env.SAVE
const NATIVE=process.env.NATIVE==='1'
const HEADED=process.env.HEADED==='1'
const SNAP_DIR=process.env.SNAP_DIR?resolve(process.env.SNAP_DIR):null
const OUT_JSON=process.env.OUT_JSON?resolve(process.env.OUT_JSON):null
const ALL=['west-market','sail-harbour','deep-forest','village','buggy-road','fly-low','fight','own-town']
const WANT=(process.env.TRIPS?process.env.TRIPS.split(',').map(s=>s.trim()).filter(Boolean):ALL)

if(SNAP_DIR)mkdirSync(SNAP_DIR,{recursive:true})

// In-page WebGPU + rAF instrumentation injected before the app starts.
const instrInit=()=>{
 const kwErrors=window.__kwErrors=[]
 const safeErrRe=/\[[^\]]+\]\s*(?:[A-Z]\w*Error|Error)\b/
 const fmtArg=a=>{
  if(a instanceof Error)return (a.name||'Error')+': '+(a.message||'')
  if(typeof a==='string')return a
  try{return String(a)}catch{return '[unprintable]'}
 }
 const pushErr=msg=>{
  if(!msg||/vite|24678|status of 403/.test(msg))return
  if(kwErrors.length<200)kwErrors.push(msg.slice(0,300))
 }
 for(const lvl of ['error','warn','log']){
  const orig=console[lvl]?.bind(console)
  if(!orig)continue
  console[lvl]=function(...args){
   const text=args.map(fmtArg).join(' ')
   if(lvl==='error'||safeErrRe.test(text))pushErr(text)
   return orig(...args)
  }
 }
 window.addEventListener('error',e=>pushErr(e?.error?fmtArg(e.error):(e?.message||'window error')))
 window.addEventListener('unhandledrejection',e=>{
  // The harness disables Vite's HMR socket on its temporary server.
  if(e.reason?.message==='WebSocket closed without opened.'&&e.reason.stack?.includes('/@vite/client'))return
  pushErr('UnhandledRejection: '+fmtArg(e.reason))
 })
 const rec=window.__perfRec={
  on:false,lastStart:0,frames:[],partFrame:{},stack:[],
  partTotals:{},partMax:{},partCounts:{},
  renderShadowMs:0,renderSceneMs:0,renderPostMs:0,
  shadowCalls:0,sceneCalls:0,postCalls:0,
  startPrograms:0,
  startTime:0,endTime:0
 }
 // WebGPU frame graph adapter. Drain completed timestamp pairs without waiting.
 const readGPU=rec.readGPU=()=>window.KWR.drainFrameTimes?.()||[]
 rec.gpuMs=[]
 const origRAF=window.requestAnimationFrame.bind(window)
 window.requestAnimationFrame=cb=>origRAF(ts=>{
  if(window.__tripStep)window.__tripStep(ts)
  if(!rec.on)return cb(ts)
  const r=window.KWR
  const counters=rec.web
  const rf0=r?.info?.render?.calls??-1
  if(counters){
   counters.fCompiles=counters.fCompileMs=counters.fTexUp=counters.fTexBytes=counters.fBufUp=counters.fBufBytes=0
   counters.labels=[];counters.builds=[]
  }
  rec.partFrame={};rec.stack.length=0
  rec.renderShadowMs=rec.renderSceneMs=rec.renderPostMs=0
  rec.shadowCalls=rec.sceneCalls=rec.postCalls=0
  const t0=performance.now()
  try{cb(ts)}finally{
   const t1=performance.now()
   const rf1=r?.info?.render?.calls??-1
   const rendered=rf1!==rf0||rec.renderSceneMs||rec.renderPostMs
   if(!rendered)return
   const frameMs=rec.lastStart?t0-rec.lastStart:0
   rec.lastStart=t0
   const cpuMs=t1-t0
   rec.gpuMs.push(...readGPU())
   const calls=r?.info?.render?.drawCalls??0
   const tris=r?.info?.render?.triangles||0
   const heap=performance.memory?.usedJSHeapSize||0
   if(rec.renderShadowMs)rec.partFrame['render.shadow']=(rec.partFrame['render.shadow']||0)+rec.renderShadowMs
   if(rec.renderSceneMs)rec.partFrame['render.scene']=(rec.partFrame['render.scene']||0)+rec.renderSceneMs
   if(rec.renderPostMs)rec.partFrame['render.post']=(rec.partFrame['render.post']||0)+rec.renderPostMs
   for(const [k,v] of Object.entries(rec.partFrame)){
    rec.partTotals[k]=(rec.partTotals[k]||0)+v
    if(v>(rec.partMax[k]||0))rec.partMax[k]=v
    rec.partCounts[k]=(rec.partCounts[k]||0)+1
   }
   let topParts=null
   if(frameMs>25||cpuMs>5||counters?.fCompiles||counters?.fTexUp){
    topParts=Object.entries(rec.partFrame).sort((a,b)=>b[1]-a[1]).slice(0,8).map(([k,v])=>[k,+v.toFixed(2)])
   }
   rec.frames.push({
    t:+(t0-rec.startTime).toFixed(1),
    frameMs:+frameMs.toFixed(2),
    cpuMs:+cpuMs.toFixed(2),
    calls,tris,
    sCalls:rec.shadowCalls,wCalls:rec.sceneCalls,pCalls:rec.postCalls,
    heap,
    pipelines:counters?.labels?.slice(),builds:counters?.builds?.slice(),buildMs:+(rec.partFrame['render.shaders']||0).toFixed(2),
    sh:counters?.fCompiles||0,shMs:+(counters?.fCompileMs||0).toFixed(2),
    texUp:counters?.fTexUp||0,texB:counters?.fTexBytes||0,
    bufUp:counters?.fBufUp||0,bufB:counters?.fBufBytes||0,
    scale:+(window.kw?.renderScale||1).toFixed(3),
    top:topParts
   })
  }
 })
}

const pct=(arr,p)=>{
 if(!arr.length)return 0
 const s=[...arr].sort((a,b)=>a-b)
 return s[Math.min(s.length-1,Math.max(0,Math.ceil(s.length*p)-1))]
}
const statsOf=arr=>{
 if(!arr.length)return {p50:0,p95:0,p99:0,worst:0,mean:0}
 const mean=arr.reduce((a,b)=>a+b,0)/arr.length
 return {p50:+pct(arr,.5).toFixed(2),p95:+pct(arr,.95).toFixed(2),p99:+pct(arr,.99).toFixed(2),worst:+Math.max(...arr).toFixed(2),mean:+mean.toFixed(2)}
}

async function hookApp(page){
 await page.evaluate(()=>{
  const g=window.kw,r=window.KWR,rec=window.__perfRec
  if(g&&!g.__safeHooked){
   const origSafe=g.safe
   g.safe=(name,fn,otherwise)=>{
    if(!rec.on)return origSafe(name,fn,otherwise)
    const entry={name,t0:performance.now(),child:0}
    rec.stack.push(entry)
    try{return origSafe(name,fn,otherwise)}finally{
     const dt=performance.now()-entry.t0
     rec.stack.pop()
     if(rec.stack.length)rec.stack[rec.stack.length-1].child+=dt
     const self=Math.max(0,dt-entry.child)
     rec.partFrame[name]=(rec.partFrame[name]||0)+self
    }
   }
   g.safe.seen=origSafe.seen
   g.__safeHooked=true
  }
  if(r&&!r.__renderHooked){
   const web=rec.web={},backend=r.backend,q=backend.device.queue
   const builder=backend.createNodeBuilder
   backend.createNodeBuilder=function(...args){
    const node=builder.apply(this,args),build=node.build
    node.build=function(...args){
     if(!rec.on)return build.apply(this,args)
     const t=performance.now()
     try{return build.apply(this,args)}finally{
      const ms=performance.now()-t
      if(ms>=1)web.builds.push([this.material?.kw?.key||this.material?.name||this.object?.name||'unnamed',+ms.toFixed(2)])
      rec.partFrame['render.shaders']=(rec.partFrame['render.shaders']||0)+ms
     }
    }
    return node
   }
   const prepare=g.scene.onBeforeRender
   g.scene.onBeforeRender=function(...args){
    const stage=rec.partFrame['render.stage']||0
    const t=performance.now(),result=prepare.apply(this,args)
    if(rec.on)rec.partFrame['render.prepare']=(rec.partFrame['render.prepare']||0)+performance.now()-t-((rec.partFrame['render.stage']||0)-stage)
    return result
   }
   // Count pipeline requests and CPU submission time. Completion is asynchronous.
   for(const key of ['createRenderPipeline','createComputePipeline']){
    const create=backend[key]
    backend[key]=function(...args){
     if(!rec.on)return create.apply(this,args)
     const start=performance.now(),o=args[0]
     try{return create.apply(this,args)}finally{
      const label=o.material?.kw?.key||o.material?.name||o.object?.name||o.name||key,ms=performance.now()-start
      web.labels.push(label)
      web.fCompiles++;web.fCompileMs+=ms
      // Async loads can also submit between animation callbacks.
      rec.pipelines.push(label);rec.compileMs+=ms
     }
    }
   }
   const texture=q.writeTexture,buffer=q.writeBuffer
   q.writeTexture=function(...args){
    if(rec.on){web.fTexUp++;web.fTexBytes+=args[1].byteLength}
    return texture.apply(this,args)
   }
   q.writeBuffer=function(...args){
    if(rec.on){
     const [,,data,at=0,n]=args,b=data.BYTES_PER_ELEMENT||1
     web.fBufUp++;web.fBufBytes+=n==null?data.byteLength-at*b:n*b
    }
    return buffer.apply(this,args)
   }
   const render=r._renderScene
   r._renderScene=function(scene,camera,...rest){
    if(!rec.on)return render.call(this,scene,camera,...rest)
    const c=r.info.render.drawCalls,t=performance.now()
    const result=render.call(this,scene,camera,...rest)
    const ms=performance.now()-t,draws=r.info.render.drawCalls-c
    if(scene.name==='Stage')rec.partFrame['render.stage']=(rec.partFrame['render.stage']||0)+ms
    else if(camera.sunEye){rec.renderShadowMs+=ms;rec.shadowCalls+=draws}
    else if(scene===g.scene){rec.renderSceneMs+=ms;rec.sceneCalls+=draws}
    else{rec.renderPostMs+=ms;rec.postCalls+=draws}
    return result
   }
   r.__renderHooked=true
  }

 })
}

async function startRec(page){
 await page.evaluate(()=>{
  const rec=window.__perfRec,r=window.KWR
  rec.readGPU()
  rec.gpuMs=[]
  rec.frames=[];rec.partTotals={};rec.partMax={};rec.partCounts={};rec.lastStart=0
  rec.pipelines=[];rec.compileMs=0
  rec.startPrograms=r?._pipelines?.caches.size||0
  if(rec.web)Object.assign(rec.web,{fCompiles:0,fCompileMs:0,labels:[],builds:[]})
  rec.startTime=performance.now()
  rec.on=true
 })
}

async function stopRec(page){
 await wait(120)
 return page.evaluate(()=>{
  const rec=window.__perfRec,r=window.KWR
  rec.on=false
  rec.endTime=performance.now()
  // Scene census: visible meshes grouped by top-level scene child.
  const census={}
  const rootScene=window.kw?.scenery
  if(rootScene){
   const walk=(o,top)=>{
    if(!o.visible)return
    const k=top||(o.name||o.type||'unnamed')
    if(o.isMesh||o.isPoints||o.isLine){
     const g=o.geometry
     let tris=0
     if(o.isBatchedMesh){
      const c=o._multiDrawCounts,n=o._multiDrawCount||0
      for(let i=0;i<n;i++)tris+=(c[i]||0)/3
     }else if(g){
      const idx=g.index?g.index.count:(g.attributes?.position?.count||0)
      const cnt=o.isInstancedMesh?(o.count||0):1
      const range=g.drawRange?.count<Infinity?Math.min(idx,g.drawRange.count):idx
      tris=(range/3)*cnt
     }
     const e=census[k]??={draws:0,tris:0,shadow:0,autoMat:0}
     e.draws++
     e.tris+=tris
     if(o.castShadow)e.shadow++
     if(o.matrixAutoUpdate)e.autoMat++
    }
    for(const ch of o.children)walk(ch,k)
   }
   for(const ch of rootScene.children)walk(ch,ch.name||ch.type||'unnamed')
  }
  const topScene=Object.entries(census)
   .map(([name,v])=>({name,draws:v.draws,kTris:Math.round(v.tris/1000),shadow:v.shadow,autoMat:v.autoMat}))
   .sort((a,b)=>b.draws-a.draws||b.kTris-a.kTris)
   .slice(0,10)
  return {
   elapsedSec:+((rec.endTime-rec.startTime)/1000).toFixed(2),
   frames:rec.frames,
   gpuMs:rec.gpuMs,
   gpuSupported:!!rec.gpuMs.length,
   partTotals:rec.partTotals,
   partMax:rec.partMax,
   memInfo:{...(r?.info?.memory||{})},
   pipelines:rec.pipelines,compileMs:+rec.compileMs.toFixed(2),
   programsStart:rec.startPrograms,
   programsEnd:r?._pipelines?.caches.size||0,
   topScene,
   consoleErrors:(window.__kwErrors||[]).slice(),
   safeSeen:window.kw?.safe?.seen?[...window.kw.safe.seen.entries()]:[]
  }
 })
}

const flyFrom=ports.find(p=>p.id==='west')
const highway=roadLines.find(r=>r.traffic&&r.class==='king')
const roadPts=[]
if(highway){for(let i=0;i<highway[3].length;i+=2)roadPts.push([highway[3][i],highway[3][i+1]])}

// Oak moved between releases. The eastern pier at white is unchanged,
// so both versions can start on the same stretch of water.
const seaTrial=(port,yaw,full=true)=>({
  label:'Wind-Runner approaching '+ports.find(p=>p.id===port).name+(full?' at 75 mph':' under ordinary sail'),
  preload:'./tests/fightFixture.mjs',
  setup({world,p,w}){
   const d=district(world.atlas.source,world.atlas.ports.find(o=>o.id===port))
   const q=d.world(0,d.tip+100),distance=33.528*SECS+85
   w.time=660;p.shipless=false;p.travel=null;p.atYard=false;p.district=''
   Object.assign(p.ship,vessel(p.id,{id:port,...q},'heron'),{active:true,anchor:true,x:q.x-distance*Math.sin(yaw),z:q.z+distance*Math.cos(yaw),yaw,port,grace:1e8,ambush:1e8,total:9000})
   // Keep the same 75 mph Wind-Runner as the original measurements.
   p.ship.hullVersion=1
   p.ship.fit.cloth=full?'silk':'linen'
  },
  async prepare(v){
   const actual=await v.page.evaluate(()=>window.kw.options.quality)
   console.log('Verified quality',actual)
   if(actual!==QUALITY)throw Error('Wrong preset')
   await v.ask('({p,w,arg})=>Object.assign(p.ship,{anchor:false,canvas:1,sail:3,...(arg?{speed:33.528,gust:w.time+180,order:"sheet"}:{speed:28.18})})',full)
  },
  async run(v,secs){
   const read=()=>v.ask('({p:{ship:s},w})=>[s.x,s.z,w.time,s.speed]')
   // Sample the actual town queue and the same locals that the camera sees.
   await v.page.evaluate(port=>{
    const g=window.kw,p=g.shore.ports.find(o=>o.id===port)
    const samples=window.underWay=[]
    window.sounding=setInterval(()=>{
     const s=g.p.ship,{town,coast,forest,grid,woodlot,landing}=g.streaming(p)
     const d=Math.round(Math.hypot(p.landX-s.x,p.landZ-s.z))
     let people=0,prepared=0,meshed=0,clothed=0,who
     while((who=g.towns.person(p.id,people))){
      // prepared() is a visibility check too. On Low, culling at
      // 85 m is intentional even when the visitor is already dressed.
      if(who.actor.prepared())prepared++
      if(who.actor.group.children[0].geometry.attributes.position.count>3)meshed++
      if(who.actor.clothed)clothed++
      people++
     }
     samples.push({d,grid,woodlot,landing,people,prepared,meshed,clothed,outfitted:clothed,town,forest:forest.pending,stands:forest.stands,tiles:coast.pending,workers:coast.workers})
    },500)
   },port)
   const a=await read()
   await wait(secs*1000)
   const b=await read()
   const samples=await v.page.evaluate(()=>{clearInterval(window.sounding);return window.underWay})
   console.log('Approach',JSON.stringify(samples))
   const mph=Math.hypot(b[0]-a[0],b[1]-a[1])/(b[2]-a[2])/.44704
   console.log('Track mph',mph,a,b)
   return {mph,a,b,samples}
  }
 })

const trips={
 ...Object.fromEntries(ports.map(({id})=>[id+'-market',id==='west'?PORT_ID:id]).map(([key,port])=>[key,{
  label:ports.find(p=>p.id===port).name+' market',
  setup({world,p,w,ashore}){
   w.time=660;p.shipless=false;p.ship.active=false
   const d=district(world.atlas.source,world.atlas.ports.find(o=>o.id===port))
   const s=d.world(d.square?.bend?d.square.through[2][0]:0,-12)
   ashore(s.x,s.z,d.ground(s.x,s.z),d.yaw)
   p.district=port
  },
  async run(v,secs){
   const {page}=v
   await page.keyboard.down('KeyW')
   const end=Date.now()+secs*1000
   let step=0
   try{
    while(Date.now()<end){
     await wait(500);step++
     const turn=step%8<4?.08:-.08
     await page.evaluate(dy=>{if(window.kw?.walker)window.kw.walker.yaw+=dy},turn)
    }
   }finally{await page.keyboard.up('KeyW')}
  }
 }])),
 'sail-75':seaTrial('oak',1.58-Math.PI),
 'sail-white':seaTrial('white',Math.PI/2),
 'sail-white-plain':seaTrial('white',Math.PI/2,false),
 'sail-harbour':{
  label:'Sailing out of '+ports.find(p=>p.id===PORT_ID).name+' harbour',
  setup({world,p,w}){
   w.time=660;p.shipless=false;p.travel=null;p.atYard=false;p.district=''
   const d=district(world.atlas.source,world.atlas.ports.find(o=>o.id===PORT_ID))
   const p0=d.world(0,d.tip+30),p1=d.world(0,d.tip+120)
   const yaw=Math.atan2(p1.x-p0.x,p0.z-p1.z)
   Object.assign(p.ship,{active:true,anchor:false,x:p0.x,z:p0.z,yaw,sail:3,speed:4.5,canvas:.7,port:PORT_ID,grace:1e8,ambush:1e8})
  },
  async run(v,secs){
   const {page}=v
   const end=Date.now()+secs*1000
   await v.key('KeyW',Math.min(900,secs*1000))
   let i=0
   while(Date.now()<end){
    await wait(Math.min(2000,end-Date.now()));i++
    if(Date.now()>=end)break
    if(i%3===1)await v.key('KeyD',140)
    else if(i%3===2)await v.key('KeyA',140)
   }
  }
 },
 'deep-forest':{
  label:'Deep forest on foot',
  setup({world,p,w,ashore}){
   w.time=660;p.shipless=false;p.ship.active=false;p.district=''
   ashore(-25000,-2500,world.atlas.height(-25000,-2500),0)
  },
  async run(v,secs){
   const {page}=v
   await page.keyboard.down('ShiftLeft')
   await page.keyboard.down('KeyW')
   const end=Date.now()+secs*1000
   let step=0
   try{
    while(Date.now()<end){
     await wait(600);step++
     const turn=Math.sin(step*.5)*.07
     await page.evaluate(dy=>{if(window.kw?.walker)window.kw.walker.yaw+=dy},turn)
    }
   }finally{await page.keyboard.up('KeyW');await page.keyboard.up('ShiftLeft')}
  }
 },
 'village':{
  label:'Village ('+VILLAGE+')',
  setup({p,w,at}){
   w.time=700;p.shipless=false;p.ship.active=false;p.district=''
   const s=siteById.get('settle.'+VILLAGE)||siteById.get(VILLAGE)||[...siteById.values()].find(o=>o.settle?.id===VILLAGE)
   if(!s)throw Error('Unknown village: '+VILLAGE)
   const g=s.settle.paths?.[0]||[0,20,0,30]
   // Walk towards the houses, whichever end of the path is the landing.
   const dir=Math.hypot(g[0],g[1])>Math.hypot(g[2],g[3])?1:-1
   at(s.id,(g[0]+g[2])/2,(g[1]+g[3])/2,undefined,Math.atan2(dir*(g[2]-g[0]),dir*(g[1]-g[3]))-s.yaw)
   p.travel.pitch=-.04
  },
  async run(v,secs){
   const {page}=v
   await page.keyboard.down('KeyW')
   const end=Date.now()+secs*1000
   // Walk back along the main street before reaching the end of the row.
   let direction=1
   try{
    while(Date.now()<end){
     await wait(Math.min(5500,end-Date.now()))
     if(Date.now()>=end)break
     await page.evaluate(d=>{window.kw.walker.yaw+=Math.PI*d},direction)
     direction=-direction
    }
   }finally{await page.keyboard.up('KeyW')}
  }
 },
 'buggy-road':{
  label:'Road by buggy at full speed',
  setup({world,p,w,ashore},kind='buggy'){
   w.time=660;p.shipless=false;p.gold=200;p.ship.active=false;p.district=''
   const q=station(journeys.find(j=>roadLines[j.road]===highway),420,0)
   const {x,z}=ahead(q,0,-1.7)
   w.province.vehicles={[++w.serial]:vehicle(w.serial,kind,p.id,{...q,y:world.atlas.height(q.x,q.z)})}
   ashore(x,z,world.atlas.height(x,z),Math.atan2(q.x-x,z-q.z))
  },
  async prepare(v){
   await v.key('KeyE',1100)
   await v.until(s=>s.travel?.ride,8000)
   await wait(400)
  },
  async run(v,secs){
   const {page}=v
   await page.keyboard.down('KeyW')
   await page.keyboard.down('ShiftLeft')
   const end=Date.now()+secs*1000
   try{
    while(Date.now()<end){
     const cur=await page.evaluate(()=>window.kw?.walker?{x:window.kw.walker.x,z:window.kw.walker.z,yaw:window.kw.walker.yaw}:null)
     if(cur&&roadPts.length){
      let best=0,bd=Infinity
      for(let i=0;i<roadPts.length;i++){
       const d=Math.hypot(roadPts[i][0]-cur.x,roadPts[i][1]-cur.z)
       if(d<bd){bd=d;best=i}
      }
      const target=roadPts[Math.min(roadPts.length-1,best+3)]
      const want=Math.atan2(target[0]-cur.x,cur.z-target[1])
      const dy=wrap(want-cur.yaw)
      if(Math.abs(dy)>.06)await v.key(dy>0?'KeyD':'KeyA',Math.min(180,Math.round(Math.abs(dy)*420)))
     }
     await wait(120)
    }
   }finally{await page.keyboard.up('KeyW');await page.keyboard.up('ShiftLeft')}
  }
 },
 'rock-shore':{
  label:'Walking a broken granite shore',
  setup({world,p,w,ashore}){
   w.time=660;p.shipless=false;p.ship.active=false;p.district=''
   // The nearest dry footing to the roughest stretch of the south shore.
   let x=-10688,z=16384
   for(let r=0;r<400&&!(world.atlas.height(x,z)>1);r+=2){x=-10688+Math.cos(r)*r;z=16384+Math.sin(r)*r}
   ashore(x,z,world.atlas.height(x,z),1.2)
  },
  async run(v,secs){
   const {page}=v
   await page.keyboard.down('KeyW')
   const end=Date.now()+secs*1000
   let step=0
   try{
    while(Date.now()<end){
     await wait(500);step++
     await page.evaluate(dy=>{if(window.kw?.walker)window.kw.walker.yaw+=dy},step%8<4?.2:.05)
    }
   }finally{await page.keyboard.up('KeyW')}
  }
 },
 'fly-low':{
  label:'Flying low',
  setup({world,p,w,ashore}){
   w.time=660;p.shipless=false;p.ship.active=false;p.district=''
   const {landX:x,landZ:z}=flyFrom
   ashore(x,z,world.atlas.height(x,z),1.4)
  },
  async prepare(v){
   await v.page.evaluate(()=>window.kw.soar.start())
   await v.until(s=>s.soar,8000)
   await v.page.evaluate(()=>{
    const b=window.kw.soar.body
    b.y=42;b.yaw=1.45;b.pitch=-.18
   })
   await wait(500)
  },
  async run(v,secs){
   const {page}=v
   await page.evaluate(()=>{
    const {x,z}=window.kw.soar.body
    let t0=0
    window.__tripStep=ts=>{
     if(!t0)t0=ts
     const s=(ts-t0)/1000,b=window.kw?.soar?.body,ch=window.kw?.shore
     if(!b)return
     b.x=x+s*55
     b.z=z-s*12+Math.sin(s*.4)*40
     const g=ch?Math.max(0,ch.height(b.x,b.z)):0
     b.y=g+32
     b.yaw=1.35+Math.cos(s*.4)*.12
     b.pitch=-.18
    }
   })
   await wait(secs*1000)
   await page.evaluate(()=>{window.__tripStep=null})
  }
 },
 'fight':{
  label:'Fight at Ash road camp',
  setup({world,p,w,ashore}){
   w.time=660;p.shipless=false;p.ship.active=false;p.district='';p.tool='sword';p.god=true
   const camp=byRoad.get('road-ash')
   const x=camp.x-4,z=camp.z+6
   ashore(x,z,world.atlas.height(x,z),0)
   for(const n of nearbyGrove(world.atlas.source,camp.x,camp.z,32))w.province.felled[n.id]=-1
   Object.assign(w.province.encounters[camp.id],{spawned:true,looted:false,cleared:false,discovered:true})
   const offsets=[[0,-5],[3.5,-4],[-3.5,-4.5],[2,-7.5]]
   camp.members.forEach((kind,i)=>{
    const f=fighters[kind]||fighters.bandit,[ox,oz]=offsets[i%offsets.length]
    const ex=x+ox,ez=z+oz
    w.province.enemies.push({id:++w.serial,kind,wild:true,index:i,group:camp.id,hp:Math.max(f.hp*3,250),name:f.name,x:ex,z:ez,y:world.atlas.height(ex,ez),angle:Math.PI,walk:0,next:661+i*.4,wind:0,beat:0})
   })
  },
  async run(v,secs){
   const {page}=v
   const end=Date.now()+secs*1000
   let i=0
   try{
    while(Date.now()<end){
     const yaw=await page.evaluate(()=>{
      const g=window.kw,q=g?.walker,es=(g?.w?.province?.enemies||[]).filter(e=>e.hp>0)
      if(!q||!es.length)return null
      es.sort((a,b)=>Math.hypot(a.x-q.x,a.z-q.z)-Math.hypot(b.x-q.x,b.z-q.z))
      return Math.atan2(es[0].x-q.x,q.z-es[0].z)
     })
     if(yaw!=null)await page.evaluate(y=>{if(window.kw?.walker)window.kw.walker.yaw=y},yaw)
     if(i%4===0){await page.mouse.down({button:'left'});await wait(140);await page.mouse.up({button:'left'})}
     else if(i%4===1){await page.mouse.down({button:'right'});await wait(450);await page.mouse.up({button:'right'})}
     else if(i%4===2){await v.key('KeyA',320);await page.mouse.down({button:'left'});await wait(140);await page.mouse.up({button:'left'})}
     else{await v.key('KeyD',320);await v.key('KeyV',80)}
     await wait(160);i++
    }
   }finally{
    await page.mouse.up({button:'left'}).catch(()=>{})
    await page.mouse.up({button:'right'}).catch(()=>{})
   }
  }
 },
 'own-town':{
  label:SAVE?'Own town (save)':'Own town (272 pieces)',
  setup({world,p,w,ashore}){
   if(!SAVE){
    // Seventeen rows of four cabins lining a lane.
    const land=w.province
    for(let j=0;j<17;j++)for(const dx of [-17,-7,7,17]){
     const cx=-13100+dx,cz=-13930+j*10,y=world.atlas.height(cx,cz)+.45
     for(const x of [-1.5,1.5])for(const z of [-1.5,1.5]){
      const joinery={floor:{kind:'pine',r:0},roof:{kind:'gable',mat:'shake',r:1}}
      joinery[x<0?'e03':'e01']={kind:'window',mat:'lime'}
      joinery[z<0?'e02':'e00']={kind:z>0&&x<0?'door':'wall',mat:'timber'}
      land.builds.push({kind:'deck',x:cx+x,y,z:cz+z,r:0,id:++w.serial,owner:p.id,done:true,count:3,total:3,paid:{wood:3},cost:{wood:3},joinery,joinRev:1,furniture:[],trestle:true,posts:[1,1,1,1]})
     }
    }
    for(const n of nearbyGrove(world.atlas.source,-13100,-13850,96))land.felled[n.id]=-1
   }else{
    if(!existsSync(SAVE))throw Error('Missing save copy: '+SAVE)
    const raw=JSON.parse(readFileSync(SAVE,'utf8'))
    const src=raw.w?.province||{}
    for(const k of ['builds','holds','hearths','felled','logs','piles','roadside','vehicles','damage','taken']){
     if(src[k]!==undefined)w.province[k]=structuredClone(src[k])
    }
    if(Array.isArray(raw.earth))world.earth=structuredClone(raw.earth)
   }
   w.time=660;p.shipless=false;p.ship.active=false;p.district=''
   const hx=SAVE?-19638:-13100,hz=SAVE?-754:-13936
   ashore(hx,hz,world.atlas.height(hx,hz),Math.PI)
  },
  async run(v,secs){
   const {page}=v
   await page.keyboard.down('KeyW')
   const end=Date.now()+secs*1000
   let step=0
   try{
    while(Date.now()<end){
     await wait(700);step++
     const turn=step%8<4?.045:-.045
     await page.evaluate(dy=>{if(window.kw?.walker)window.kw.walker.yaw+=dy},turn)
    }
   }finally{await page.keyboard.up('KeyW')}
  }
 }
}

// Same open water and hull for both runs. As in the server load test,
// the four patrols have a mark before the first helm packet arrives.
for(const attack of [false,true]){
 trips[attack?'sea-fight':'storm']={
  label:attack?'Five ships in action':'Open water in a storm',
  setup({p,w}){
   w.time=attack?800:625
   p.shipless=false;p.travel=null;p.atYard=false;p.district='';p.god=true
   Object.assign(p.ship,{active:true,anchor:false,x:5000,z:0,yaw:0,sail:2,speed:4,canvas:.6,port:'west',ambush:1e9})
   if(attack)for(const [x,z] of [[-64,-76],[44,-96],[86,-34],[-105,-30]]){
    const e=vessel(-++w.fleet.seq,{id:'west',x:5000+x,z,yaw:Math.atan2(-x,z)})
    Object.assign(e,{name:"Patrol "+(-e.id),active:true,anchor:false,lock:p.id,hunt:'raid',post:0,free:true})
    w.fleet.enemies.push(e)
   }
  },
  run:trips['sail-harbour'].run
 }
}

trips['six-stars']={
 label:'The sixth copy',
 preload:'./tests/fightFixture.mjs',
 setup({world,p,w}){
  w.time=710;p.shipless=false;p.travel=null;p.atYard=false;p.district=''
  p.jobs.done['elm.chain']=1
  Object.assign(p.ship,vessel(p.id,{x:5000,z:0,yaw:0},'brig'),{active:true,anchor:false,sail:2,speed:4,canvas:.6,port:'west',ambush:1e9})
  reportCrime(world,p,p.ship,'sinking',22,6)
  w.time+=90
 },
 async prepare(v){
  await v.ask('({world,p})=>{world.helms.get(p.id).calm=0}')
  await wait(1400)
  const n=await v.ask('({w,p})=>w.fleet.enemies.filter(e=>e.warrant===p.id).length')
  if(n!==5)throw Error('Expected five watch ships, saw '+n)
 },
 run:trips['sail-harbour'].run
}

// Keep the eight standard runs comparable. The same road also has a riding check.
trips['horse-road']={...trips['buggy-road'],label:'Road on horseback',setup:ctx=>trips['buggy-road'].setup(ctx,'horse')}

// Four fixed views through the city. The old gate moved uphill and
// became the notice board. Stand eleven metres in front of either.
for(const [id,x,z,turn,pitch,time] of [
 ['square',-1.45,-22.9,.11,.17,580],['dusk',-1.45,-22.9,.11,.17,1500],
 ['quay',0,30,.39,.04,580],['gate',0,null,0,.11,580]
]){
 trips[id]={
  capital:true,label:'Capital · '+id,
  setup({world,p,w,ashore}){
   w.time=time;p.shipless=false;p.ship.active=false
   const d=district(world.atlas.source,world.atlas.ports.find(o=>o.id==='crown'))
   const mark=d.lots.find(l=>l.type==='gate'||l.type==='notice')
   const q=d.world(x,z??mark.z+11)
   ashore(q.x,q.z,d.ground(q.x,q.z),d.yaw+turn)
   p.district='crown';p.travel.pitch=pitch
  },
  run:(v,secs)=>wait(1000*secs)
 }
}

// Count a separate set of frames so that attributing draws does not
// alter the timings. Indirect batches are absent from Three's counters.
// Also count the ward geometry going into GPU culling, by material.
async function capitalCost(page){
 return page.evaluate(async()=>{
  const r=window.KWR,g=window.kw,town=g.towns,info=r.info,orig=info.update,draw=r.backend.draw
  const groups={},wards={},goods={},frames=60
  let shadow=false
  function add(list,key,n){
   const o=list[key]??={calls:0,tris:0}
   o.calls++;o.tris+=n
  }
  r.backend.draw=function(o,...args){
   shadow=!!o.camera?.sunEye
   return draw.call(this,o,...args)
  }
  info.update=function(o,n,k){
   if(o?.isMesh){
    let top=o
    while(top.parent&&!top.parent.isScene)top=top.parent
    const label=[shadow?'shadow':'view',top.name||top.type,o.crowdType||o.name||o.material?.name||o.material?.kw?.key||o.type].join('/')
    add(groups,label,n*(k??1)/3)
   }
   return orig.apply(this,arguments)
  }
  try{
   for(let i=0;i<frames;i++)await new Promise(resolve=>requestAnimationFrame(resolve))
  }finally{info.update=orig;r.backend.draw=draw}
  town.pick?.(o=>{
   const geo=o.geometry
   if(!geo)return
   if(o.isGoods&&o.names&&o.lods){
    for(const [i,name] of o.names.entries()){
     if(o.broken?.has(i))continue
     const a=goods[name]??={n:0,levels:[0,0,0]}
     a.n++
     for(const [j,lod] of o.lods[i].entries())a.levels[j]+=lod[1]/3
    }
    return
   }
   const key=o.material?.name||o.material?.kw?.key||o.name||'other'
   add(wards,key,(geo.index?.count||geo.attributes.position?.count||0)*(o.isInstancedMesh?o.count:1)/3)
  })
  const eye=g.walker||{},lights=[]
  g.scene.traverseVisible(o=>{if(o.isLight&&o.intensity>0)lights.push(o.name||o.type)})
  return {frames,groups,wards,goods,lights,lamps:g.lamps?.info?.(),dark:g.lamps?.dark,day:g.day,time:g.w.time,people:town.count?.(),eye:[eye.x,eye.y,eye.z,eye.yaw,eye.pitch]}
 })
}

async function runTrip(id){
 const t=trips[id]
 if(!t)throw Error('Unknown trip: '+id)
 const started=performance.now()
 const v=await voyage('frames-'+id,t.setup,{preload:t.preload,width:W,height:H,dpr:1,quality:QUALITY,
  // An unlabelled Low preset asks the game to retest the adapter on
  // a fresh profile. Keep the requested preset for every trip.
  options:{chosenFor:'benchmark'},init:instrInit,nativeFrames:NATIVE,headed:HEADED})
 const startMs=Math.round(performance.now()-started)
 const {page}=v
 const extraErrors=[]
 const safeErrRe=/\[[^\]]+\]\s*(?:[A-Z]\w*Error|Error)\b/
 page.on('console',m=>{
  const text=m.text()
  if(/vite|24678|status of 403/.test(text))return
  if(m.type()==='error'||safeErrRe.test(text))extraErrors.push(text.slice(0,300))
 })
 let cdp=null
 try{
  const actual=await page.evaluate(()=>kw.options.quality)
  if(actual!==QUALITY)throw Error('Requested '+QUALITY+', running '+actual)
  await hookApp(page)
  await wait(3000)
  if(t.prepare)await t.prepare(v)
  await wait(600)
  if(SNAP_DIR)await page.screenshot({path:`${SNAP_DIR}/${id}-start.png`})
  cdp=await page.context().newCDPSession(page)
  await cdp.send('Performance.enable')
  if(CPU>1)await cdp.send('Emulation.setCPUThrottlingRate',{rate:CPU})
  await startRec(page)
  const track=await Promise.race([t.run(v,SECS),new Promise((_,fail)=>setTimeout(()=>fail(Error('Timeout '+id)),SECS*1000+30000).unref())])
  const data=await stopRec(page)
  const m1=await cdp.send('Performance.getMetrics')
  if(CPU>1)await cdp.send('Emulation.setCPUThrottlingRate',{rate:1})
  if(SNAP_DIR)await page.screenshot({path:`${SNAP_DIR}/${id}-end.png`})
  const capital=t.capital?await capitalCost(page):undefined
  const frames=data.frames.slice(1)
  if(!frames.length)throw Error('No frames for '+id)
  const fMs=frames.map(f=>f.frameMs)
  const cMs=data.frames.map(f=>f.cpuMs)
  const calls=frames.map(f=>f.calls)
  const tris=frames.map(f=>f.tris)
  let allocB=0,gcB=0,gcN=0
  for(let i=1;i<frames.length;i++){
   const d=frames[i].heap-frames[i-1].heap
   if(d>0)allocB+=d
   else if(d<-65536){gcB+=-d;gcN++}
  }
  const elapsed=Math.max(.1,data.elapsedSec)
  const n=Math.max(1,frames.length)
  const parts=Object.entries(data.partTotals)
   .map(([k,sum])=>({part:k,mean:+(sum/n).toFixed(2),max:+(data.partMax[k]||0).toFixed(2)}))
   .sort((a,b)=>b.mean-a.mean)
  // The gap ends at this callback. Its CPU work belongs to the next gap.
  const intervals=frames.map((f,i)=>({...data.frames[i],frameMs:f.frameMs}))
  const slowFrames=intervals.filter(f=>f.frameMs>25)
  const callbacks=data.frames.map((f,i)=>({...f,frameMs:data.frames[i+1]?.frameMs??null}))
  const slowestCallbacks=callbacks.sort((a,b)=>b.cpuMs-a.cpuMs).slice(0,10)
  const cpuOver25=callbacks.filter(f=>f.cpuMs>25)
  const spikes=intervals.sort((a,b)=>b.frameMs-a.frameMs).slice(0,5)
  const over33=frames.filter(f=>f.frameMs>33.33).length
  const over50=frames.filter(f=>f.frameMs>50).length
  const metric=(list,k)=>list.metrics.find(m=>m.name===k)?.value||0
  const heapEndMB=+(metric(m1,'JSHeapUsedSize')/1048576).toFixed(1)
  const errSet=new Set()
  const addErr=e=>{
   if(!e||/vite|24678|status of 403/.test(e))return
   errSet.add(e)
  }
  for(const e of data.consoleErrors||[])addErr(e)
  for(const e of extraErrors){
   // Skip Playwright's opaque JSHandle@error if instrInit already captured the real Error message.
   if(/JSHandle@error/.test(e)&&[...errSet].some(x=>x.startsWith(e.split('JSHandle@error')[0].trim())))continue
   addErr(e)
  }
  for(const e of v.errors){
   if(/JSHandle@error/.test(e)&&[...errSet].some(x=>x.startsWith(e.split('JSHandle@error')[0].trim())))continue
   addErr(e)
  }
  for(const [name,count] of data.safeSeen||[])addErr(`[safe:${name}] failed ${count}x`)
  const realErrors=[...errSet]
  return {
   id,label:t.label,startMs,...track&&{track},secs:data.elapsedSec,n:frames.length,cpuThrottle:CPU,quality:QUALITY,size:`${W}x${H}`,
   frameMs:statsOf(fMs),cpuMs:statsOf(cMs),gpuMs:statsOf(data.gpuMs),gpuSamples:data.gpuMs,gpuSupported:data.gpuSupported,
   over25:frames.filter(f=>f.frameMs>25).length,over33,over50,
   calls:statsOf(calls),tris:statsOf(tris),
   sCallsMean:+(frames.reduce((a,f)=>a+f.sCalls,0)/n).toFixed(1),
   wCallsMean:+(frames.reduce((a,f)=>a+f.wCalls,0)/n).toFixed(1),
   pCallsMean:+(frames.reduce((a,f)=>a+f.pCalls,0)/n).toFixed(1),
   geometries:data.memInfo.geometries||0,textures:data.memInfo.textures||0,
   allocMBs:+(allocB/1048576/elapsed).toFixed(2),
   gcMBs:+(gcB/1048576/elapsed).toFixed(2),
   gcCount:gcN,heapEndMB,
   shaderCompiles:data.pipelines.length,pipelineNames:data.pipelines,compileMs:data.compileMs,
   programs:`${data.programsStart}->${data.programsEnd}`,
   scaleStart:frames[0]?.scale||1,scaleEnd:frames.at(-1)?.scale||1,
   parts:capital?parts:parts.slice(0,12),
   topScene:data.topScene,capital,
   spikes,slowFrames,slowestCallbacks,cpuOver25,
   errors:realErrors
  }
 }finally{
  if(cdp)await cdp.detach().catch(()=>{})
  await v.close()
 }
}

const results=[]
console.log(`frames.mjs  size=${W}x${H}  quality=${QUALITY}  cpu=${CPU}x  secs=${SECS}  native=${NATIVE?1:0}  headed=${HEADED?1:0}`)
for(const id of WANT){
 const r=await runTrip(id)
 results.push(r)
 if(process.env.FAIL_ON_PIPELINE==='1'&&r.shaderCompiles){
  console.error(`[${id}] New pipelines during play: ${r.pipelineNames.join(', ')}`)
  process.exitCode=1
 }
 if(OUT_JSON){
  mkdirSync(resolve(OUT_JSON,'..'),{recursive:true})
  writeFileSync(OUT_JSON,JSON.stringify(results,null,2))
 }
 const gStr=r.gpuSupported&&r.gpuMs.p50?`gpu ${r.gpuMs.p50}/${r.gpuMs.p95}/${r.gpuMs.worst}ms`:'gpu n/a'
 console.log(`\n[${r.id}] ${r.label}  (${r.n} frames in ${r.secs}s, scale ${r.scaleStart}->${r.scaleEnd})`)
 console.log(`  frameMs p50/p95/p99/worst: ${r.frameMs.p50} / ${r.frameMs.p95} / ${r.frameMs.p99} / ${r.frameMs.worst} ms  (>25ms: ${r.over25}, >33ms: ${r.over33}, >50ms: ${r.over50})`)
 console.log(`  cpuMs   p50/p95/p99/worst: ${r.cpuMs.p50} / ${r.cpuMs.p95} / ${r.cpuMs.p99} / ${r.cpuMs.worst} ms  (>25ms: ${r.cpuOver25.length})  |  ${gStr}`)
 console.log(`  draws   p50/p95/max: ${r.calls.p50}/${r.calls.p95}/${r.calls.worst} (shadow ${r.sCallsMean}, scene ${r.wCallsMean}, post ${r.pCallsMean})  tris p50/max: ${Math.round(r.tris.p50/1000)}k/${Math.round(r.tris.worst/1000)}k`)
 console.log(`  mem     ${r.textures} textures, ${r.geometries} geometries, heap ${r.heapEndMB} MB, alloc ${r.allocMBs} MB/s, gc ${r.gcMBs} MB/s (${r.gcCount}x)`)
 console.log(`  pipeline requests ${r.shaderCompiles}, submitted in ${r.compileMs} ms, cached ${r.programs}`)
 console.log(`  JS top  ${r.parts.slice(0,8).map(p=>`${p.part}=${p.mean}(max ${p.max})`).join('  ')}`)
 if(r.topScene?.length)console.log(`  scene   ${r.topScene.slice(0,6).map(s=>`${s.name}:${s.draws}d/${s.kTris}kT(sh:${s.shadow},am:${s.autoMat})`).join('  ')}`)
 if(r.spikes.length){
  console.log(`  spikes  ${r.spikes.slice(0,3).map(s=>`@${s.t}ms f=${s.frameMs} cpu=${s.cpuMs} sh=${s.sh}(${s.shMs}ms) texUp=${s.texUp} bufUp=${s.bufUp} [${(s.top||[]).slice(0,3).map(a=>a[0]+':'+a[1]).join(',')}]`).join(' | ')}`)
 }
 if(r.errors.length)console.log(`  ERRORS  ${r.errors.join(' ; ')}`)
}

console.log('\n=== SUMMARY ===')
console.log('trip'.padEnd(14)+'f_p50'.padStart(7)+'f_p95'.padStart(7)+'f_p99'.padStart(7)+'f_max'.padStart(7)+'cpu50'.padStart(7)+'cpu99'.padStart(7)+'gpu50'.padStart(7)+'draws'.padStart(7)+'kTris'.padStart(7)+'MB/s'.padStart(7)+'shdr'.padStart(6))
for(const r of results){
 console.log(
  r.id.padEnd(14)+
  String(r.frameMs.p50).padStart(7)+
  String(r.frameMs.p95).padStart(7)+
  String(r.frameMs.p99).padStart(7)+
  String(r.frameMs.worst).padStart(7)+
  String(r.cpuMs.p50).padStart(7)+
  String(r.cpuMs.p99).padStart(7)+
  String(r.gpuSupported?r.gpuMs.p50:'-').padStart(7)+
  String(r.calls.p50).padStart(7)+
  String(Math.round(r.tris.p50/1000)).padStart(7)+
  String(r.allocMBs).padStart(7)+
  String(r.shaderCompiles).padStart(6)
 )
}

if(OUT_JSON)console.log('Wrote',OUT_JSON)

const allErrors=results.flatMap(r=>r.errors.map(e=>`[${r.id}] ${e}`))
if(allErrors.length){
 console.error(`\n=== ERRORS (${allErrors.length}) ===`)
 for(const e of allErrors)console.error('  '+e)
 process.exit(1)
}
