// Fly a round trip twice in one tab. The only control inputs after
// loading are keys and relative pointer travel, including the turns.
// TRIP=towns|length|forest QUALITY=high SIZE=1920x1080 CPU=1 LEGS=4 node tools/leap.mjs
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {once} from 'node:events'
import {district} from '../shared/streets.js'
process.env.VITE_DIAG='1'
const {voyage,wait}=await import('../tests/harness.mjs')
const {TRIP='towns',QUALITY='high',SIZE='1920x1080',CPU='1',LEGS='4'}=process.env
const [width,height]=SIZE.split('x').map(Number)
const folder=resolve(process.env.OUT||'output/leap/'+[TRIP,QUALITY,SIZE,CPU].join('-'))
mkdirSync(folder,{recursive:true})
process.env.OUT=folder
const routes={towns:['west','thorn'],length:[[-41000,2000],'crown'],forest:[[-5000,-16400],[-5000,17100]]}
let ends
const heading=(a,b)=>Math.atan2(b.x-a.x,a.z-b.z)
function setup({world,p,w,ashore}){
 const chart=world.atlas
 ends=routes[TRIP].map(id=>{
  if(Array.isArray(id))return {x:id[0],z:id[1],y:chart.height(...id)}
  const d=district(chart.source,chart.ports.find(p=>p.id===id)),q=d.world(0,-12)
  return {...q,y:d.ground(q.x,q.z)}
 })
 const [a,b]=ends
 w.time=660;p.shipless=false;p.ship.active=false
 ashore(a.x,a.z,a.y,heading(a,b))
 p.district=TRIP==='towns'?'west':''
}

function install(){
 const raf=window.leapRAF||requestAnimationFrame.bind(window)
 let loop,current,start,rows
 window.requestAnimationFrame=cb=>raf(t=>{
  if(!rows||loop&&cb!==loop)return cb(t)
  const r=window.KWR
  if(!loop){
   const n=r.info.calls
   cb(t)
   if(n!==r.info.calls)loop=cb
   return
  }
  const now=performance.now()
  if(current)current.ms=now-current.at
  if(window.stopLeap){rows=null;current=null;return cb(t)}
  const f=current={at:now,cpu:{},gpu:{},buffers:0,textures:0,uploads:0,binds:0,pipelines:[],added:0,removed:0}
  rows.push(f)
  r.traceFrame=f.gpu
  const timer=r.backend.beginTimer()
  try{cb(t)}finally{
   f.callback=performance.now()-now
   r.backend.endTimer(timer).then(q=>f.gpu.total=q?.delta)
   r.traceFrame=null
   const b=kw.soar.body,c=kw.streaming(),s=__kwStream()
   Object.assign(f,{x:b.x,y:b.y,z:b.z,pitch:b.pitch,yaw:b.yaw,clock:kw.clock,
    ...c,queued:s.queued,near:s.pendingNear,inFlight:s.inFlight,
    pending:!!r.late?.pending,uploadQueue:window.__kwUploads?.().queued||0,scale:kw.renderScale,
    draws:r.info.render.drawCalls,triangles:r.info.render.triangles,heap:performance.memory?.usedJSHeapSize})
   const prev=rows.at(-2)
   if(prev)f.speed=Math.hypot(f.x-prev.x,f.z-prev.z)/Math.max(.001,f.clock-prev.clock)
  }
 })
 window.observeFlight=()=>{
  const stack=[],r=KWR
  // Accumulate exclusive times, keeping work between callbacks with the
  // preceding frame so a long interval and its cause have the same index.
  function hook(o,k,name,count){
   const orig=o[k]
   o[k]=function(...args){
    if(!current)return orig.apply(this,args)
    count?.(current,...args)
    if(!name)return orig.apply(this,args)
    const key=typeof name==='string'?name:name(...args)
    const start=performance.now(),i=stack.length
    stack.push(0)
    try{return orig.apply(this,args)}finally{
     const took=performance.now()-start,self=took-stack.pop()
     if(i)stack[i-1]+=took
     if(self>0)current.cpu[key]=(current.cpu[key]||0)+self
    }
   }
   return orig
  }
  const safe=hook(kw,'safe',name=>name)
  kw.safe.seen=safe.seen
  hook(r,'render',(s,c)=>c.sunEye?'sun':s===kw.scene?'view':s.name==='Stage'?'stage':'other render')
  hook(r,'compute','compute')
  hook(kw.scene,'onBeforeRender','cull')
  const backend=r.backend
  const builder=backend.createNodeBuilder
  backend.createNodeBuilder=function(...args){
   const node=builder.apply(this,args)
   const build=node.build
   node.build=function(...args){
    if(!current)return build.apply(this,args)
    const began=performance.now()
    try{return build.apply(this,args)}finally{
     const ms=performance.now()-began
     if(ms>=1)(current.builds??=[]).push([this.material?.name||this.object?.name||'unnamed',ms])
    }
   }
   hook(node,'build','shader')
   return node
  }
  let obj=kw.scene
  while(!Object.hasOwn(obj,'add'))obj=Object.getPrototypeOf(obj)
  for(const [method,key] of [['add','added'],['remove','removed']])hook(obj,method,null,(f,...args)=>{if(args.length===1)f[key]++})
  const d=backend.device
  for(const k of ['createComputePipeline','createComputePipelineAsync','createRenderPipeline','createRenderPipelineAsync']){
   hook(d,k,'pipeline',(f,q)=>f.pipelines.push(q.label||k))
  }
  hook(d,'createBindGroup',null,f=>f.binds++)
  hook(d.queue,'writeBuffer','buffer',(f,b,offset,data,at=0,n)=>{
   const w=data.BYTES_PER_ELEMENT||1
   f.buffers+=n==null?data.byteLength-at*w:n*w;f.uploads++
  })
  hook(d.queue,'writeTexture','texture',(f,d,data,layout)=>{f.textures+=data.byteLength-(layout.offset||0);f.uploads++})
  hook(d.queue,'copyExternalImageToTexture','texture',(f,src,d,size)=>{
   f.textures+=(size.width??size[0])*(size.height??size[1])*4;f.uploads++
  })
  hook(d.queue,'submit','submit')
  const gap=()=>{if(current)current.messages=(current.messages||0)+1}
  const send=WebSocket.prototype.send
  let watching
  WebSocket.prototype.send=function(data){
   if(!watching){this.addEventListener('message',gap);watching=true}
   if(current&&typeof data==='string'&&data.includes('"soar"'))current.soar=(current.soar||0)+1
   return send.apply(this,arguments)
  }
  performance.mark('leap-clock')
  window.leapEpoch=performance.getEntriesByName('leap-clock').at(-1).startTime
 }
 window.newLeg=()=>{
  window.stopLeap=false
  window.flight=rows=[]
  start=performance.now()
 }
 // Use the same relative mouse events as the walking tests. The controller
 // aims beyond the current velocity's stopping distance on the descent.
 window.steer=({goal,up,turn})=>{
  const b=kw.soar.body,{x,y,z}=b
  const dx=goal.x-x,dz=goal.z-z,d=Math.hypot(dx,dz),h=y-goal.y
  const r=rows?.at(-1),u=rows?.at(-3)
  const dt=u?Math.max(.001,r.clock-u.clock):1
  const drift=u?Math.min(.18,.182-dt/4):0
  const ex=dx-(u?(r.x-u.x)/dt*drift:0),ez=dz-(u?(r.z-u.z)/dt*drift:0)
  const left=Math.hypot(ex,ez),rise=u?(r.y-u.y)/dt*drift:0
  const yaw=Math.atan2(ex,-ez),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
  // Keep diving while the vertical glide would carry us underground.
  // Levelling out there spends the remaining glide beyond the port.
  const pitch=up?-.12:left>9700?-.024:Math.max(-1.36,-Math.atan2(Math.max(h*.26,h+rise-4),Math.max(1,left)))
  const move=(angle,n)=>Math.max(-n,Math.min(n,Math.round(angle/.0021)))
  if(turn||left>6&&ex*dx+ez*dz>0){
   for(let i=0;i<16;i++){
    const movementX=move(wrap(yaw-b.yaw),110),movementY=move(b.pitch-pitch,90)
    if(!movementX&&!movementY)break
    document.dispatchEvent(new PointerEvent('pointermove',{movementX,movementY}))
   }
  }
  return {x,y,z,d,h,left,speed:r?.speed,aligned:Math.abs(wrap(yaw-b.yaw))<.002&&Math.abs(pitch-b.pitch)<.003,
   stop:!up&&(left<10||ex*dx+ez*dz<0)&&h<28,lock:!!document.pointerLockElement,elapsed:performance.now()-start}
 }
}

async function fly(v,goal){
 const {page}=v,k=page.keyboard,steer=(up,turn=false)=>page.evaluate(args=>steer(args),{up,turn,goal})
 await page.evaluate(()=>newLeg())
 let q
 for(let i=0;i<32;i++){
  q=await steer(true,true)
  if(q.aligned)break
 }
 if(!q.aligned)throw Error('Cannot face the next port '+JSON.stringify(q))
 await page.evaluate(()=>newLeg())
 const half=q.d/2
 let up=true
 await k.down('ShiftLeft')
 try{
  await Promise.all([k.down('KeyW'),k.down('Space')])
  for(;;){
   q=await steer(up)
   if(up&&q.d<=half+Math.min(240,(q.speed||0)*.045)){
    up=false
    await Promise.all([steer(false),k.up('Space')])
   }
   if(q.stop)break
   if(q.elapsed>40000)throw Error('Flight missed its approach '+JSON.stringify(q))
   await wait(up&&q.d-half>1200?38:12)
  }
 }finally{
  await Promise.all([k.up('Space'),k.up('KeyW'),k.up('ShiftLeft')])
 }
 const arrived=await page.evaluate(()=>performance.now())
 await wait(3100)
 await page.evaluate(()=>window.stopLeap=true)
 await wait(180)
 const result=await page.evaluate(()=>({frames:flight.filter(f=>f.ms!=null),epoch:leapEpoch,seen:[...(kw.safe.seen?.keys()||[])]}))
 return {...result,arrived,goal}
}

// Network events and GC slices use Chrome's monotonic clock. An instant
// in both clock domains ties them to the animation callback that ran.
async function trace(cdp){
 const events=[]
 let epoch,main
 await cdp.send('Network.enable')
 for(const [method,name] of [['requestWillBeSent','started'],['loadingFinished','finished'],['loadingFailed','failed']]){
  cdp.on('Network.'+method,e=>events.push({t:e.timestamp*1000,name:e.canceled?'cancelled':name,bytes:e.encodedDataLength}))
 }
 cdp.on('Network.webSocketFrameReceived',e=>events.push({t:e.timestamp*1000,name:'socket',bytes:e.response.payloadData.length}))
 cdp.on('Tracing.dataCollected',({value})=>{
  for(const e of value){
   if(e.name==='leap-clock'){epoch=e.ts/1000;main=e.tid}
   if(e.name==='V8.GC_SCAVENGER'||e.name==='V8.GC_MARK_COMPACTOR')events.push({t:e.ts/1000,name:'gc',ms:(e.dur||0)/1000,tid:e.tid})
  }
 })
 await cdp.send('Tracing.start',{categories:'blink.user_timing,disabled-by-default-v8.gc',transferMode:'ReportEvents'})
 return async legs=>{
  const done=once(cdp,'Tracing.tracingComplete',{signal:AbortSignal.timeout(10000)})
  await cdp.send('Tracing.end')
  await done
  if(epoch==null)throw Error('No clock marker in Chrome trace')
  events.sort((a,b)=>a.t-b.t)
  for(const {frames,epoch:page} of legs){
   let i=0
   for(const f of frames)f.net={started:0,finished:0,cancelled:0,failed:0,bytes:0,socket:0,chars:0}
   for(const e of events){
    const t=e.t-epoch+page
    if(t<frames[0].at)continue
    while(i<frames.length&&t>=frames[i].at+frames[i].ms)i++
    if(i===frames.length)break
    const f=frames[i]
    if(e.name==='gc'){if(e.tid===main)f.gc=(f.gc||0)+e.ms}
    else{
     f.net[e.name]++
     if(e.name==='finished')f.net.bytes+=e.bytes
     if(e.name==='socket')f.net.chars+=e.bytes
    }
   }
  }
 }
}
function chart({frames,arrived},title){
 const t=frames[0].at,span=frames.at(-1).at-t
 const x=f=>(70+1040*(f.at-t)/span).toFixed(2),y=v=>354-288*v
 const peak=Math.max(50,...frames.map(f=>f.ms)),top=Math.ceil(peak/25)*25
 const path=fn=>frames.map(f=>x(f)+','+y(fn(f)).toFixed(2)).join(' ')
 const line=(a,b,c,d,color)=>'<path d="M'+a+' '+b+'L'+c+' '+d+'" stroke="'+color+'"/>'
 const label=(x,y,s,c='#334155')=>'<text x="'+x+'" y="'+y+'" fill="'+c+'">'+s+'</text>'
 const a=x({at:arrived})
 let s='<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="420" font-family="sans-serif" font-size="15"><rect width="1200" height="420" fill="#ffffff"/>'
 s+=label(70,33,title)+label(740,33,'Frame interval (ms)','#a63a26')+label(933,33,'Elevation (m)','#14758c')
 for(let i=0;i<=4;i++){
  const u=y(i/4)
  s+=line(70,u,1110,u,'#cbd5e1')+label(17,u+5,top*i/4)+label(1120,u+5,900*i,'#14758c')
 }
 for(let i=0;i<span/1000;i+=2)s+=label(x({at:t+i*1000}),381,i+'s')
 s+='<polygon fill="#e1f2f4" points="70,354 '+path(f=>Math.max(0,f.y)/3600)+' 1110,354"/>'
 s+='<polyline fill="none" stroke="#14758c" stroke-width="2" points="'+path(f=>Math.max(0,f.y)/3600)+'"/>'
 s+=line(70,y(33/top),1110,y(33/top),'#e9a390')+line(a,64,a,354,'#475569')+label(a-23,57,'Release')
 return s+'<polyline fill="none" stroke="#a63a26" points="'+path(f=>f.ms/top)+'"/></svg>'
}
function report(leg,i){
 const {frames,arrived}=leg
 const times=frames.filter(f=>f.at<arrived).map(f=>f.ms).sort((a,b)=>b-a)
 const mean=a=>a.reduce((n,v)=>n+v,0)/a.length
 const end=frames.at(-1),ready=f=>!f.forest.pending&&!f.coast.pending&&!f.town&&!f.pending&&!f.near&&!f.uploadQueue
 const last=frames.findLast(f=>f.at>=arrived&&!ready(f))
 const seconds=last===end?'>3.1':last?((last.at+last.ms-arrived)/1000).toFixed(2):'0'
 const where=Math.round(Math.hypot(end.x-leg.goal.x,end.z-leg.goal.z))
 const title=[TRIP,QUALITY,SIZE,'CPU ×'+CPU,'leg '+i].join(' · ')
 const row=[i,(1000/mean(times)).toFixed(1),(1000/mean(times.slice(0,Math.ceil(times.length*.01)))).toFixed(1),times[0].toFixed(1),...[16.7,33,100].map(n=>times.filter(t=>t>n).length),seconds,where]
 console.log(row.join(' | '))
 writeFileSync(folder+'/'+i+'.json',JSON.stringify(leg))
 writeFileSync(folder+'/'+i+'.svg',chart(leg,title))
 return '| '+row.join(' | ')+' |'
}
const legs=[]
let v,cdp
const timeout=setTimeout(()=>process.emit('SIGALRM'),245000)
try{
 v=await voyage('leap',setup,{width,height,quality:QUALITY,
  // Use the harness's uncapped browser flags but keep Chrome's own
  // frame callback. The input tests normally inject a 16 ms timer.
  before:page=>page.addInitScript(()=>{window.leapRAF=requestAnimationFrame.bind(window)}),
  options:{resolution:'full',sensitivity:100,invert:false},init:install})
 const {page}=v
 page.on('pageerror',e=>console.error(e.message.slice(0,260)))
 cdp=await page.context().newCDPSession(page)
 if(+CPU!==1)await cdp.send('Emulation.setCPUThrottlingRate',{rate:+CPU})
 await v.key('F4')
 await v.until(s=>s.soar,5000)
 if(!await page.evaluate(()=>!!document.pointerLockElement))await page.mouse.click(420,320)
 await wait(600)
 const finish=await trace(cdp)
 await page.evaluate(()=>observeFlight())
 for(let i=0;i<+LEGS;i++){
  const leg=await fly(v,ends[1-i%2])
  legs.push(leg)
  console.log('Reached',i+1,leg.frames.length,Math.round(Math.max(...leg.frames.map(f=>f.y))))
  if(leg.seen.length||v.errors.length)throw Error(JSON.stringify([leg.seen,v.errors]).slice(0,550))
 }
 await finish(legs)
 const table=['| Leg | FPS | 1% low | Worst ms | >16.7 | >33 | >100 | Queue drain s | Miss m |','|---:|---:|---:|---:|---:|---:|---:|---:|---:|',...legs.map((leg,i)=>report(leg,i+1))]
 writeFileSync(folder+'/table.md',table.join('\n')+'\n')
}finally{
 clearTimeout(timeout)
 await v?.close()
}
