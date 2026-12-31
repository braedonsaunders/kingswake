import {RenderTarget,DepthTexture,FloatType,HalfFloatType,UnsignedByteType,RedFormat,RGFormat,RGBAFormat,NearestFilter,GPUTimer} from 'three/webgpu'
import {texture} from 'three/tsl'

const formats={
 r8unorm:[RedFormat,UnsignedByteType,1],rgba8unorm:[RGBAFormat,UnsignedByteType,4],
 r16float:[RedFormat,HalfFloatType,2],rg16float:[RGFormat,HalfFloatType,4],rgba16float:[RGBAFormat,HalfFloatType,8],
 r32float:[RedFormat,FloatType,4],rg32float:[RGFormat,FloatType,8],depth32float:[null,FloatType,4]
}

// A name has one producer. A pass without outputs, or marked keep, is a
// destination. Names without target declarations can order work on buffers.
// A previous-frame read keeps its producer but doesn't order this frame.
export function schedule(passes){
 const writers=new Map(),live=new Set(),visiting=new Set(),order=[],roots=[]
 for(const p of passes){
  if(!p.writes?.length||p.keep)roots.push(p)
  for(const name of p.writes||[]){
   if(writers.has(name))throw Error('Two writers for '+name)
   writers.set(name,p)
  }
 }
 function visit(p){
  if(live.has(p))return
  if(visiting.has(p))throw Error('Cycle at '+p.name)
  visiting.add(p)
  for(const input of p.reads||[]){
   const name=input.name??input,q=writers.get(name)
   if(!q)throw Error('No writer for '+name)
   if(input.before){if(!live.has(q)&&!visiting.has(q))roots.push(q)}
   else visit(q)
  }
  visiting.delete(p);live.add(p);order.push(p)
 }
 for(const p of roots)visit(p)
 return order
}

// Attachments drawn together live together. A slot can change hands after
// the last reader, never during it. History keeps both pictures to itself.
export function layout(order,targets,width,height){
 const last=new Map(),slots=[],names=new Map()
 order.forEach((p,i)=>{for(const input of p.reads||[])last.set(input.name??input,i)})
 order.forEach((p,i)=>{
  const outputs=p.writes?.filter(n=>targets.has(n))
  if(!outputs?.length)return
  let w,h,history=false,end=i,bytes=0,shared=0,depth=false
  const colours=[]
  for(const name of outputs){
   const t=targets.get(name),format=t.depth?'depth32float':t.format||'rgba16float'
   if(!Object.hasOwn(formats,format))throw Error('Unknown format '+format)
   const x=t.width??Math.max(1,Math.round(width*(t.scale??1))),y=t.height??Math.max(1,Math.round(height*(t.scale??1)))
   if(w!==undefined&&(w!==x||h!==y||depth&&t.depth))throw Error('Incompatible attachments for '+p.name)
   w=x;h=y;history||=!!t.history;end=Math.max(end,last.get(name)??i)
   bytes+=w*h*formats[format][2]
   if(t.depth)depth=true
   else{
    if(!t.history)shared+=w*h*formats[format][2]
    colours.push({name,format,nearest:!!t.nearest,history:!!t.history})
   }
  }
  const key=JSON.stringify([w,h,depth,colours.map(c=>[c.format,c.nearest])])
  let slot=!history&&slots.find(s=>s.key===key&&s.end<i)
  if(!slot){
   slot={key,w,h,depth,colours,history,bytes:history?bytes*2-shared:bytes,uses:[]}
   slots.push(slot)
  }
  slot.end=history?Infinity:end
  slot.uses.push(outputs)
  for(const n of outputs)names.set(n,{slot,index:colours.findIndex(c=>c.name===n)})
 })
 return {names,slots,bytes:slots.reduce((n,s)=>n+s.bytes,0)}
}

function allocate({w,h,colours,depth}){
 const target=new RenderTarget(w,h,{count:colours.length,depthBuffer:depth,depthTexture:depth?new DepthTexture(w,h,FloatType):null})
 colours.forEach(({name,format,nearest},i)=>{
  const t=target.textures[i],[channels,type]=formats[format]
  t.format=channels;t.type=type;t.name=name
  if(nearest||type===FloatType)t.minFilter=t.magFilter=NearestFilter
 })
 return target
}

export function frameGraph({renderer,timed,has}){
 const passes=[],targets=new Map(),stats=new Map(),nodes=new Map()
 // In r188 resolveTimestampsAsync is an empty compatibility stub. Three
 // collects GPUTimer queries at the next animation tick, including compute.
 const timer=timed&&has('timestamp-query')?new GPUTimer(renderer):null
 // Per-pass measurements can overlap. Time the whole frame separately.
 const total=timer?new GPUTimer(renderer):null,completed=[]
 renderer.drainFrameTimes=()=>completed.splice(0)
 let {width=1,height=1}=renderer.domElement||{},plan,order,active
 function release(){
  if(plan)for(const s of plan.slots)for(const rt of s.pair)rt.dispose()
  plan=null
 }
 // The old world is still a valid reflection when only the number
 // of pixels changes. Hand its last draw to the caller for one frame.
 function takeHistory(name){
  const slot=plan?.names.get(name)?.slot
  if(!slot?.history)return null
  const last=slot.pair.shift()
  release()
  return last
 }
 function prepare(frame){
  const enabled=passes.filter(p=>!p.when||p.when(frame))
  if(plan&&enabled.length===active.length&&enabled.every((p,i)=>p===active[i]))return
  release()
  active=enabled
  order=schedule(active)
  plan=layout(order,targets,width,height)
  for(const s of plan.slots){
   s.pair=[allocate(s)]
   if(!s.history)continue
   const a=s.pair[0],b=allocate(s)
   s.pair.push(b)
   // Both depth targets can write the same transient attachments.
   // Initialise both before a draw can cache a view of a shared texture.
   if(s.colours.some(c=>!c.history)){
    for(const [i,c] of s.colours.entries())if(!c.history)b.textures[i]=a.textures[i]
    renderer.initRenderTarget?.(a)
    renderer.initRenderTarget?.(b)
   }
  }
  for(const [name,both] of nodes)if(plan.names.has(name))bind(name,both)
 }
 function write(name){
  const entry=plan.names.get(name)
  if(!entry)throw Error('No live target '+name)
  return entry.slot.pair[0]
 }
 function bind(name,both){
  const {slot,index}=plan.names.get(name)
  for(const [i,node] of both.entries())if(node){
   const rt=slot.pair[i]
   node.value=index<0?rt.depthTexture:rt.textures[index]
  }
 }
 function read(name,{before=false}={}){
  if(before&&!targets.get(name)?.history)throw Error('No history for '+name)
  const i=+before
  if(!nodes.has(name))nodes.set(name,[])
  const both=nodes.get(name)
  if(!both[i]){
   const {index,slot}=plan.names.get(name),rt=slot.pair[i]
   both[i]=texture(index<0?rt.depthTexture:rt.textures[index])
  }
  return both[i]
 }
 function add(name,p,kind){
  if(stats.has(name))throw Error('Duplicate pass '+name)
  stats.set(name,{cpu:null,gpu:null,budget:p.budget??null})
  passes.push({...p,name,kind})
 }
 function run(frame){
  if(!total)return draw(frame)
  total.begin()
  try{draw(frame)}finally{
   total.end().then(t=>{
    if(!t)return
    if(completed.length>=240)completed.shift()
    completed.push(t.delta)
   })
  }
 }
 function draw(frame){
  prepare(frame)
  for(const s of plan.slots)if(s.history){
   s.pair.reverse()
   for(const name of s.uses[0])if(nodes.has(name))bind(name,nodes.get(name))
  }
  const context={renderer,read,write,frame}
  // Timestamp results arrive several frames later. Keep them with
  // the camera position and CPU work of the frame that issued them.
  const trace=import.meta.env?.VITE_DIAG&&renderer.traceFrame
  for(const p of order){
   const t=stats.get(p.name)
   timer?.begin()
   const start=performance.now()
   try{if(p.kind==='compute')p.run(context);else p.draw(context)}
   finally{
    t.cpu=performance.now()-start
    timer?.end().then(result=>{t.gpu=result?.delta??null;if(trace)trace[p.name]=t.gpu})
   }
  }
 }
 function describe(frame){
  if(!plan)prepare(frame)
  const lines=order.map(p=>p.kind+' '+p.name+' -> '+(p.writes?.join(', ')||'screen')+' ('+(p.budget??'–')+' ms)')
  for(const s of plan.slots)lines.push(s.uses.map(a=>a.join('+')).join(' / ')+' '+s.w+'×'+s.h+' '+[...s.colours.map(c=>c.format),...s.depth?['depth32float']:[]].join('+')+(s.history?' ×2':''))
  return [...lines,plan.bytes+' bytes'].join('\n')
 }
 return {
  target(name,options={}){targets.set(name,options);release()},
  pass:(name,p)=>add(name,p,'draw'),compute:(name,p)=>add(name,p,'compute'),
  picture(name){const e=plan?.names.get(name);return e?.slot.pair[0].textures[e.index]},
  run,describe,takeHistory,dispose:release,
  times:()=>Object.fromEntries(order?.map(p=>[p.name,{...stats.get(p.name)}])||[]),
  resize(w,h){if(width!==w||height!==h){width=w;height=h;release()}}
 }
}
