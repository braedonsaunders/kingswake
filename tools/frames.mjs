// Repeatable frame-time benchmark across eight 20s trips at 1600x900 with 4x CPU throttle.
// Usage:
//   node tools/frames.mjs
//   CPU=1 QUALITY=high SECS=60 TRIPS=deep-forest,horse-road,fly-low OUT_JSON=output/pace.json node tools/frames.mjs
// JSON slowestCallbacks ranks the ten longest callbacks independently of pacing.
// JSON slowFrames pairs each interval over 25 ms with the work at its start.
//   TRIPS=village,own-town SECS=20 CPU=4 QUALITY=balanced OUT_JSON=output/base.json SNAP_DIR=output/snaps node tools/frames.mjs
process.env.VITE_DIAG='1'
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs'
import {resolve} from 'node:path'
const {voyage,wait}=await import('../tests/harness.mjs')
import {district} from '../shared/streets.js'
import {siteById} from '../shared/sites.js'
import {roadLines} from '../shared/roads.js'
import {ahead,vehicle,wrap} from '../shared/transport.js'
import {byRoad} from '../shared/marches.js'
import {nearbyGrove} from '../shared/grove.js'
import {fighters} from '../shared/combat.js'

const [W,H]=(process.env.SIZE||'1600x900').split('x').map(Number)
const SECS=+(process.env.SECS||20)
const CPU=+(process.env.CPU||4)
const QUALITY=process.env.QUALITY||'balanced'
const VILLAGE=process.env.VILLAGE||'riviere-aux-joncs'
const SAVE=process.env.SAVE
const NATIVE=process.env.NATIVE==='1'
const HEADED=process.env.HEADED==='1'
const SNAP_DIR=process.env.SNAP_DIR?resolve(process.env.SNAP_DIR):null
const OUT_JSON=process.env.OUT_JSON?resolve(process.env.OUT_JSON):null
const ALL=['west-market','sail-harbour','deep-forest','village','car-road','fly-low','fight','own-town']
const WANT=(process.env.TRIPS?process.env.TRIPS.split(',').map(s=>s.trim()).filter(Boolean):ALL)

if(SNAP_DIR)mkdirSync(SNAP_DIR,{recursive:true})

// In-page WebGL2 + rAF instrumentation injected before the app starts.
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
 const bpp=fmt=>{
  switch(fmt){
   case 0x83F0:case 0x83F1:case 0x8C4C:case 0x8C4D:case 0x9274:case 0x9275:case 0x9276:case 0x9277:case 0x8DBB:case 0x8DBC:return 0.5 // DXT1/BC1, ETC2 RGB, RGTC1
   case 0x83F2:case 0x83F3:case 0x8C4E:case 0x8C4F:case 0x9278:case 0x9279:case 0x8E8C:case 0x8E8D:case 0x8E8E:case 0x8E8F:case 0x93B0:case 0x93D0:case 0x8DBD:case 0x8DBE:return 1 // DXT3/5, ETC2 RGBA, BC7/BPTC, ASTC 4x4, RGTC2
   case 0x1903:case 0x8229:case 0x1906:return 1 // RED, R8, ALPHA
   case 0x8227:case 0x822B:case 0x822D:case 0x81A5:return 2 // RG, RG8, R16F, DEPTH16
   case 0x1907:case 0x8051:case 0x8C41:return 3 // RGB, RGB8, SRGB8
   case 0x1908:case 0x8058:case 0x8C43:case 0x8C3A:case 0x822E:case 0x822F:case 0x81A6:case 0x88F0:case 0x8CAC:return 4
   case 0x881A:case 0x881B:case 0x8230:return 8 // RGBA16F, RGB16F, RG32F
   case 0x8814:case 0x8815:return 16 // RGBA32F, RGB32F
   default:return 4
  }
 }
 const typeScale=t=>{
  switch(t){
   case 0x1406:return 4 // FLOAT
   case 0x140B:return 2 // HALF_FLOAT
   case 0x1405:case 0x84FA:return 4 // UNSIGNED_INT, UNSIGNED_INT_24_8
   case 0x1403:return 2 // UNSIGNED_SHORT
   default:return 1
  }
 }
 const origGetCtx=HTMLCanvasElement.prototype.getContext
 HTMLCanvasElement.prototype.getContext=function(type,attrs){
  const ctx=origGetCtx.call(this,type,attrs)
  if(ctx&&(type==='webgl2'||type==='webgl')&&!ctx.__kwPerf){
   const st=ctx.__kwPerf={
    bufs:new Map(),texs:new Map(),rbs:new Map(),
    bufBytes:0,texBytes:0,rbBytes:0,
    compiles:0,links:0,compileMs:0,
    fCompiles:0,fCompileMs:0,fTexUp:0,fTexBytes:0,fBufUp:0,fBufBytes:0,
    ext:ctx.getExtension('EXT_disjoint_timer_query_webgl2'),
    queries:[],gpuMs:[],activeQuery:null
   }
   const setBuf=(b,sz)=>{
    if(!b)return
    const prev=st.bufs.get(b)||0
    st.bufBytes+=sz-prev
    st.bufs.set(b,sz)
   }
   const setTex=(t,key,sz)=>{
    if(!t)return
    let m=st.texs.get(t)
    if(!m){m=new Map();st.texs.set(t,m)}
    const prev=m.get(key)||0
    st.texBytes+=sz-prev
    m.set(key,sz)
   }
   const boundBuf=new Map(),tex2D=[],tex2DArr=[],tex3D=[],texCube=[]
   let activeUnit=0,boundRb=null
   const texSlot=t=>t===0x0DE1?tex2D:t===0x8C1A?tex2DArr:t===0x806F?tex3D:(t>=0x8513&&t<=0x851A)?texCube:tex2D
   const curTex=t=>texSlot(t)[activeUnit]
   const oBindBuf=ctx.bindBuffer
   if(oBindBuf)ctx.bindBuffer=function(t,b){boundBuf.set(t,b);return oBindBuf.call(this,t,b)}
   const oBufData=ctx.bufferData
   if(oBufData)ctx.bufferData=function(t,d,u,off,len){
    const sz=typeof d==="number"?d:(len?len*(d.BYTES_PER_ELEMENT||1):d?.byteLength||0)
    setBuf(boundBuf.get(t),sz);st.fBufUp++;st.fBufBytes+=sz
    return oBufData.apply(this,arguments)
   }
   const oBufSub=ctx.bufferSubData
   if(oBufSub)ctx.bufferSubData=function(t,off,d,srcOff,len){
    const sz=len?len*(d.BYTES_PER_ELEMENT||1):d?.byteLength||0
    st.fBufUp++;st.fBufBytes+=sz
    return oBufSub.apply(this,arguments)
   }
   const oDelBuf=ctx.deleteBuffer
   if(oDelBuf)ctx.deleteBuffer=function(b){
    const prev=st.bufs.get(b)||0;st.bufBytes-=prev;st.bufs.delete(b)
    return oDelBuf.call(this,b)
   }
   const oActTex=ctx.activeTexture
   if(oActTex)ctx.activeTexture=function(u){activeUnit=u-0x84C0;return oActTex.call(this,u)}
   const oBindTex=ctx.bindTexture
   if(oBindTex)ctx.bindTexture=function(t,tex){texSlot(t)[activeUnit]=tex;return oBindTex.call(this,t,tex)}
   const oTex2D=ctx.texImage2D
   if(oTex2D)ctx.texImage2D=function(t,lvl,internal,w,h,border,fmt,type){
    const isShort=arguments.length<=7,src=isShort?border:null
    const tw=isShort?(src?.width||src?.videoWidth||0):w,th=isShort?(src?.height||src?.videoHeight||0):h
    const tType=isShort?h:type
    const px=internal===0x1908||internal===0x1907||internal===0x1903?bpp(internal)*typeScale(tType):bpp(internal)
    const sz=tw*th*px
    setTex(curTex(t),(t<<6)|lvl,sz);st.fTexUp++;st.fTexBytes+=sz
    return oTex2D.apply(this,arguments)
   }
   const oTex3D=ctx.texImage3D
   if(oTex3D)ctx.texImage3D=function(t,lvl,internal,w,h,d,border,fmt,type){
    const px=internal===0x1908||internal===0x1907||internal===0x1903?bpp(internal)*typeScale(type):bpp(internal)
    const sz=w*h*d*px
    setTex(curTex(t),(t<<6)|lvl,sz);st.fTexUp++;st.fTexBytes+=sz
    return oTex3D.apply(this,arguments)
   }
   const oTexStor2D=ctx.texStorage2D
   if(oTexStor2D)ctx.texStorage2D=function(t,lvls,internal,w,h){
    let sz=0,cw=w,ch=h,px=bpp(internal)
    for(let i=0;i<lvls;i++){sz+=cw*ch*px;cw=Math.max(1,cw>>1);ch=Math.max(1,ch>>1)}
    setTex(curTex(t),-1,sz);st.fTexUp++;st.fTexBytes+=sz
    return oTexStor2D.call(this,t,lvls,internal,w,h)
   }
   const oTexStor3D=ctx.texStorage3D
   if(oTexStor3D)ctx.texStorage3D=function(t,lvls,internal,w,h,d){
    let sz=0,cw=w,ch=h,px=bpp(internal)
    for(let i=0;i<lvls;i++){sz+=cw*ch*d*px;cw=Math.max(1,cw>>1);ch=Math.max(1,ch>>1)}
    setTex(curTex(t),-1,sz);st.fTexUp++;st.fTexBytes+=sz
    return oTexStor3D.call(this,t,lvls,internal,w,h,d)
   }
   const oComp2D=ctx.compressedTexImage2D
   if(oComp2D)ctx.compressedTexImage2D=function(t,lvl,internal,w,h,border,data){
    const sz=data?.byteLength||0
    setTex(curTex(t),(t<<6)|lvl,sz);st.fTexUp++;st.fTexBytes+=sz
    return oComp2D.apply(this,arguments)
   }
   const oComp3D=ctx.compressedTexImage3D
   if(oComp3D)ctx.compressedTexImage3D=function(t,lvl,internal,w,h,d,border,data){
    const sz=data?.byteLength||0
    setTex(curTex(t),(t<<6)|lvl,sz);st.fTexUp++;st.fTexBytes+=sz
    return oComp3D.apply(this,arguments)
   }
   const oDelTex=ctx.deleteTexture
   if(oDelTex)ctx.deleteTexture=function(tex){
    const m=st.texs.get(tex)
    if(m){for(const v of m.values())st.texBytes-=v;st.texs.delete(tex)}
    return oDelTex.call(this,tex)
   }
   const oBindRb=ctx.bindRenderbuffer
   if(oBindRb)ctx.bindRenderbuffer=function(t,rb){boundRb=rb;return oBindRb.call(this,t,rb)}
   const oRbStor=ctx.renderbufferStorage
   if(oRbStor)ctx.renderbufferStorage=function(t,internal,w,h){
    const sz=w*h*bpp(internal),prev=st.rbs.get(boundRb)||0
    st.rbBytes+=sz-prev;st.rbs.set(boundRb,sz)
    return oRbStor.call(this,t,internal,w,h)
   }
   const oRbMS=ctx.renderbufferStorageMultisample
   if(oRbMS)ctx.renderbufferStorageMultisample=function(t,samples,internal,w,h){
    const sz=w*h*Math.max(1,samples)*bpp(internal),prev=st.rbs.get(boundRb)||0
    st.rbBytes+=sz-prev;st.rbs.set(boundRb,sz)
    return oRbMS.call(this,t,samples,internal,w,h)
   }
   const oDelRb=ctx.deleteRenderbuffer
   if(oDelRb)ctx.deleteRenderbuffer=function(rb){
    const prev=st.rbs.get(rb)||0;st.rbBytes-=prev;st.rbs.delete(rb)
    return oDelRb.call(this,rb)
   }
   const oCompSh=ctx.compileShader
   if(oCompSh)ctx.compileShader=function(sh){
    const t0=performance.now(),r=oCompSh.call(this,sh),dt=performance.now()-t0
    st.compiles++;st.compileMs+=dt;st.fCompiles++;st.fCompileMs+=dt
    return r
   }
   const oLinkPr=ctx.linkProgram
   if(oLinkPr)ctx.linkProgram=function(pr){
    const t0=performance.now(),r=oLinkPr.call(this,pr),dt=performance.now()-t0
    st.links++;st.compileMs+=dt;st.fCompiles++;st.fCompileMs+=dt
    return r
   }
  }
  return ctx
 }

 const rec=window.__perfRec={
  on:false,lastStart:0,lastRenderFrame:-1,frames:[],partFrame:{},stack:[],
  partTotals:{},partMax:{},partCounts:{},
  renderShadowMs:0,renderSceneMs:0,renderPostMs:0,
  shadowCalls:0,sceneCalls:0,postCalls:0,
  startCompiles:0,startLinks:0,startCompileMs:0,startPrograms:0,startMissed:0,
  startTime:0,endTime:0
 }
 // WebGPU frame graph adapter. Drain completed timestamp pairs without waiting.
 const readGPU=rec.readGPU=()=>window.KWR.drainFrameTimes?.()||[]
 rec.gpuMs=[]
 const origRAF=window.requestAnimationFrame.bind(window)
 window.requestAnimationFrame=cb=>origRAF(ts=>{
  if(window.__tripStep)window.__tripStep(ts)
  if(!rec.on)return cb(ts)
  const r=window.KWR,gl=r?.isWebGLRenderer?r.getContext():null,st=gl?.__kwPerf,ext=st?.ext
  const counters=st||rec.web
  const rf0=r?.info?.render?.frame??r?.info?.render?.calls??-1
  // Poll finished GPU timer queries.
  if(gl&&st&&ext){
   const disjoint=gl.getParameter(ext.GPU_DISJOINT_EXT)
   while(st.queries.length){
    const q=st.queries[0]
    if(!gl.getQueryParameter(q,gl.QUERY_RESULT_AVAILABLE))break
    st.queries.shift()
    if(!disjoint){
     const ns=gl.getQueryParameter(q,gl.QUERY_RESULT)
     st.gpuMs.push(ns/1e6)
    }
    gl.deleteQuery(q)
   }
  }
  if(counters){
   counters.fCompiles=counters.fCompileMs=counters.fTexUp=counters.fTexBytes=counters.fBufUp=counters.fBufBytes=0
   counters.labels=[];counters.builds=[]
  }
  rec.partFrame={};rec.stack.length=0
  rec.renderShadowMs=rec.renderSceneMs=rec.renderPostMs=0
  rec.shadowCalls=rec.sceneCalls=rec.postCalls=0
  let q=null
  if(gl&&st&&ext&&!st.activeQuery){
   q=gl.createQuery()
   if(q){gl.beginQuery(ext.TIME_ELAPSED_EXT,q);st.activeQuery=q}
  }
  const t0=performance.now()
  try{cb(ts)}finally{
   const t1=performance.now()
   const rf1=r?.info?.render?.frame??r?.info?.render?.calls??-1
   const rendered=rf1!==rf0||rec.renderSceneMs||rec.renderPostMs
   if(q&&gl&&st&&ext&&st.activeQuery===q){
    gl.endQuery(ext.TIME_ELAPSED_EXT)
    // Auxiliary callbacks were dragging the GPU median down to zero.
    if(rendered)st.queries.push(q)
    else gl.deleteQuery(q)
    st.activeQuery=null
   }
   if(!rendered)return
   rec.lastRenderFrame=rf1
   const frameMs=rec.lastStart?t0-rec.lastStart:0
   rec.lastStart=t0
   const cpuMs=t1-t0
   if(r?.isWebGPURenderer)rec.gpuMs.push(...readGPU())
   const calls=r?.info?.render?.drawCalls??r?.info?.render?.calls??0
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
  if(r?.isWebGPURenderer&&!r.__renderHooked){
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
      web.labels.push(o.material?.kw?.key||o.material?.name||o.object?.name||o.name||key)
      web.fCompiles++;web.fCompileMs+=performance.now()-start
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
  if(r?.isWebGLRenderer&&!r.__renderHooked){
   const origRender=r.render.bind(r)
   r.render=(scene,camera)=>{
    if(!rec.on)return origRender(scene,camera)
    const c0=r.info.render.calls,t0=performance.now()
    const out=origRender(scene,camera)
    const dt=performance.now()-t0,dc=r.info.render.calls-c0
    if(scene===g?.scenery){rec.renderSceneMs+=dt;rec.sceneCalls+=dc}
    else{rec.renderPostMs+=dt;rec.postCalls+=dc}
    return out
   }
   if(r.shadowMap?.render){
    const origShadow=r.shadowMap.render.bind(r.shadowMap)
    r.shadowMap.render=(lights,scene,camera)=>{
     if(!rec.on)return origShadow(lights,scene,camera)
     const c0=r.info.render.calls,t0=performance.now()
     const out=origShadow(lights,scene,camera)
     const dt=performance.now()-t0,dc=r.info.render.calls-c0
     rec.renderShadowMs+=dt;rec.shadowCalls+=dc
     return out
    }
   }
   r.__renderHooked=true
  }
 })
}

async function startRec(page){
 await page.evaluate(()=>{
  const rec=window.__perfRec,r=window.KWR,st=r?.isWebGLRenderer?r.getContext().__kwPerf:null
  if(r?.isWebGPURenderer)rec.readGPU()
  rec.gpuMs=[]
  rec.frames=[];rec.partTotals={};rec.partMax={};rec.partCounts={};rec.lastStart=0;rec.lastRenderFrame=-1
  if(st){
   st.gpuMs=[]
   rec.startCompiles=st.compiles;rec.startLinks=st.links;rec.startCompileMs=st.compileMs
  }
  rec.startPrograms=r?.info?.programs?.length||0
  rec.startMissed=r?.late?.missed||0
  if(rec.web)Object.assign(rec.web,{fCompiles:0,fCompileMs:0,labels:[],builds:[]})
  rec.startTime=performance.now()
  rec.on=true
 })
}

async function stopRec(page){
 await wait(120)
 return page.evaluate(()=>{
  const rec=window.__perfRec,r=window.KWR,st=r?.isWebGLRenderer?r.getContext().__kwPerf:null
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
   gpuMs:st?st.gpuMs.slice():rec.gpuMs,
   gpuSupported:!!st?.ext||!!rec.gpuMs.length,
   partTotals:rec.partTotals,
   partMax:rec.partMax,
   texMB:st?+((st.texBytes+st.rbBytes)/1048576).toFixed(2):0,
   bufMB:st?+(st.bufBytes/1048576).toFixed(2):0,
   memInfo:{...(r?.info?.memory||{})},
   compiles:st?st.compiles-rec.startCompiles:rec.frames.reduce((n,f)=>n+f.sh,0),
   links:st?st.links-rec.startLinks:0,
   compileMs:+(st?st.compileMs-rec.startCompileMs:rec.frames.reduce((n,f)=>n+f.shMs,0)).toFixed(2),
   programsStart:rec.startPrograms,
   programsEnd:r?.info?.programs?.length||0,
   lateMissed:(r?.late?.missed||0)-rec.startMissed,
   topScene,
   consoleErrors:(window.__kwErrors||[]).slice(),
   safeSeen:window.kw?.safe?.seen?[...window.kw.safe.seen.entries()]:[]
  }
 })
}

const westCairn=roadLines.find(r=>r[0]==='west'&&r[1]==='cairn')
const roadPts=[]
if(westCairn){for(let i=0;i<westCairn[3].length;i+=2)roadPts.push([westCairn[3][i],westCairn[3][i+1]])}

const trips={
 'west-market':{
  label:'West Reach market',
  setup({world,p,w,ashore}){
   w.time=660;p.first={s:9};p.ship.active=false
   const d=district(world.atlas.source,world.atlas.ports.find(o=>o.id==='west'))
   const s=d.world(0,-12)
   ashore(s.x,s.z,d.ground(s.x,s.z),d.yaw)
   p.district='west'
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
 },
 'sail-harbour':{
  label:'Sailing out of West Reach harbour',
  setup({world,p,w}){
   w.time=660;p.first={s:9};p.travel=null;p.atYard=false;p.district=''
   const d=district(world.atlas.source,world.atlas.ports.find(o=>o.id==='west'))
   const p0=d.world(0,d.tip+30),p1=d.world(0,d.tip+120)
   const yaw=Math.atan2(p1.x-p0.x,p0.z-p1.z)
   Object.assign(p.ship,{active:true,anchor:false,x:p0.x,z:p0.z,yaw,sail:3,speed:4.5,canvas:.7,port:'west',grace:1e8,ambush:1e8})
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
   w.time=660;p.first={s:9};p.ship.active=false;p.district=''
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
   w.time=700;p.first={s:9};p.ship.active=false;p.district=''
   const s=siteById.get('settle.'+VILLAGE)||siteById.get(VILLAGE)||[...siteById.values()].find(o=>o.settle?.id===VILLAGE)
   if(!s)throw Error('Unknown village: '+VILLAGE)
   const g=s.settle.paths?.[0]||[0,20,0,30]
   at(s.id,(g[0]+g[2])/2,(g[1]+g[3])/2,undefined,Math.atan2(g[0]-g[2],g[3]-g[1])-s.yaw)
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
 'car-road':{
  label:'Road by car at full speed',
  setup({world,p,w,ashore},kind='car'){
   w.time=660;p.first={s:9};p.gold=200;p.ship.active=false;p.district=''
   const q={x:-22005.4,z:-889.6,yaw:.461,side:1}
   const {x,z}=ahead(q,0,-q.side*1.7)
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
 'fly-low':{
  label:'Flying low',
  setup({world,p,w,ashore}){
   w.time=660;p.first={s:9};p.ship.active=false;p.district=''
   ashore(-22200,-600,world.atlas.height(-22200,-600),1.4)
  },
  async prepare(v){
   await v.page.evaluate(()=>window.kw.soar.start())
   await v.until(s=>s.soar,8000)
   await v.page.evaluate(()=>{
    const b=window.kw.soar.body
    b.x=-22200;b.z=-600;b.y=42;b.yaw=1.45;b.pitch=-.18
   })
   await wait(500)
  },
  async run(v,secs){
   const {page}=v
   await page.evaluate(()=>{
    let t0=0
    window.__tripStep=ts=>{
     if(!t0)t0=ts
     const s=(ts-t0)/1000,b=window.kw?.soar?.body,ch=window.kw?.shore
     if(!b)return
     b.x=-22200+s*55
     b.z=-600-s*12+Math.sin(s*.4)*40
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
   w.time=660;p.first={s:9};p.ship.active=false;p.district='';p.tool='sword';p.god=true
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
   w.time=660;p.first={s:9};p.ship.active=false;p.district=''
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

// Keep the eight standard runs comparable. The same road also has a riding check.
trips['horse-road']={...trips['car-road'],label:'Road on horseback',setup:ctx=>trips['car-road'].setup(ctx,'horse')}

async function runTrip(id){
 const t=trips[id]
 if(!t)throw Error('Unknown trip: '+id)
 const v=await voyage('frames-'+id,t.setup,{width:W,height:H,dpr:1,quality:QUALITY,init:instrInit,nativeFrames:NATIVE,headed:HEADED})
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
  await hookApp(page)
  await wait(3000)
  if(t.prepare)await t.prepare(v)
  await wait(600)
  if(SNAP_DIR)await page.screenshot({path:`${SNAP_DIR}/${id}-start.png`})
  cdp=await page.context().newCDPSession(page)
  await cdp.send('Performance.enable')
  if(CPU>1)await cdp.send('Emulation.setCPUThrottlingRate',{rate:CPU})
  await startRec(page)
  await Promise.race([t.run(v,SECS),new Promise((_,fail)=>setTimeout(()=>fail(Error('Timeout '+id)),SECS*1000+30000).unref())])
  const data=await stopRec(page)
  const m1=await cdp.send('Performance.getMetrics')
  if(CPU>1)await cdp.send('Emulation.setCPUThrottlingRate',{rate:1})
  if(SNAP_DIR)await page.screenshot({path:`${SNAP_DIR}/${id}-end.png`})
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
   id,label:t.label,secs:data.elapsedSec,n:frames.length,cpuThrottle:CPU,quality:QUALITY,size:`${W}x${H}`,
   frameMs:statsOf(fMs),cpuMs:statsOf(cMs),gpuMs:statsOf(data.gpuMs),gpuSamples:data.gpuMs,gpuSupported:data.gpuSupported,
   over25:frames.filter(f=>f.frameMs>25).length,over33,over50,
   calls:statsOf(calls),tris:statsOf(tris),
   sCallsMean:+(frames.reduce((a,f)=>a+f.sCalls,0)/n).toFixed(1),
   wCallsMean:+(frames.reduce((a,f)=>a+f.wCalls,0)/n).toFixed(1),
   pCallsMean:+(frames.reduce((a,f)=>a+f.pCalls,0)/n).toFixed(1),
   texMB:data.texMB,bufMB:data.bufMB,
   geometries:data.memInfo.geometries||0,textures:data.memInfo.textures||0,
   allocMBs:+(allocB/1048576/elapsed).toFixed(2),
   gcMBs:+(gcB/1048576/elapsed).toFixed(2),
   gcCount:gcN,heapEndMB,
   shaderCompiles:data.compiles,programLinks:data.links,compileMs:data.compileMs,
   programs:`${data.programsStart}->${data.programsEnd}`,lateMissed:data.lateMissed,
   scaleStart:frames[0]?.scale||1,scaleEnd:frames.at(-1)?.scale||1,
   parts:parts.slice(0,12),
   topScene:data.topScene,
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
 if(OUT_JSON){
  mkdirSync(resolve(OUT_JSON,'..'),{recursive:true})
  writeFileSync(OUT_JSON,JSON.stringify(results,null,2))
 }
 const gStr=r.gpuSupported&&r.gpuMs.p50?`gpu ${r.gpuMs.p50}/${r.gpuMs.p95}/${r.gpuMs.worst}ms`:'gpu n/a'
 console.log(`\n[${r.id}] ${r.label}  (${r.n} frames in ${r.secs}s, scale ${r.scaleStart}->${r.scaleEnd})`)
 console.log(`  frameMs p50/p95/p99/worst: ${r.frameMs.p50} / ${r.frameMs.p95} / ${r.frameMs.p99} / ${r.frameMs.worst} ms  (>25ms: ${r.over25}, >33ms: ${r.over33}, >50ms: ${r.over50})`)
 console.log(`  cpuMs   p50/p95/p99/worst: ${r.cpuMs.p50} / ${r.cpuMs.p95} / ${r.cpuMs.p99} / ${r.cpuMs.worst} ms  (>25ms: ${r.cpuOver25.length})  |  ${gStr}`)
 console.log(`  draws   p50/p95/max: ${r.calls.p50}/${r.calls.p95}/${r.calls.worst} (shadow ${r.sCallsMean}, scene ${r.wCallsMean}, post ${r.pCallsMean})  tris p50/max: ${Math.round(r.tris.p50/1000)}k/${Math.round(r.tris.worst/1000)}k`)
 console.log(`  mem     tex ${r.texMB} MB (${r.textures} tex), buf ${r.bufMB} MB (${r.geometries} geo), heap ${r.heapEndMB} MB, alloc ${r.allocMBs} MB/s, gc ${r.gcMBs} MB/s (${r.gcCount}x)`)
 console.log(`  shaders compiles ${r.shaderCompiles}, links ${r.programLinks}, compileMs ${r.compileMs} ms, programs ${r.programs}, lateMissed ${r.lateMissed}`)
 console.log(`  JS top  ${r.parts.slice(0,8).map(p=>`${p.part}=${p.mean}(max ${p.max})`).join('  ')}`)
 if(r.topScene?.length)console.log(`  scene   ${r.topScene.slice(0,6).map(s=>`${s.name}:${s.draws}d/${s.kTris}kT(sh:${s.shadow},am:${s.autoMat})`).join('  ')}`)
 if(r.spikes.length){
  console.log(`  spikes  ${r.spikes.slice(0,3).map(s=>`@${s.t}ms f=${s.frameMs} cpu=${s.cpuMs} sh=${s.sh}(${s.shMs}ms) texUp=${s.texUp} bufUp=${s.bufUp} [${(s.top||[]).slice(0,3).map(a=>a[0]+':'+a[1]).join(',')}]`).join(' | ')}`)
 }
 if(r.errors.length)console.log(`  ERRORS  ${r.errors.join(' ; ')}`)
}

console.log('\n=== SUMMARY ===')
console.log('trip'.padEnd(14)+'f_p50'.padStart(7)+'f_p95'.padStart(7)+'f_p99'.padStart(7)+'f_max'.padStart(7)+'cpu50'.padStart(7)+'cpu99'.padStart(7)+'gpu50'.padStart(7)+'draws'.padStart(7)+'kTris'.padStart(7)+'texMB'.padStart(7)+'bufMB'.padStart(7)+'MB/s'.padStart(7)+'shdr'.padStart(6))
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
  String(r.texMB).padStart(7)+
  String(r.bufMB).padStart(7)+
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
