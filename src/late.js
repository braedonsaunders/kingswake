// A pipeline is a program for the graphics card, and preparing one can keep a
// core busy for a second. Windows prepares as many at a time as the computer has
// cores, and then nothing else gets a turn: the picture stands still for as long
// as the whole pile takes. In play a third of the cores do it, behind the
// loading screen all but two.
const own=o=>Array.isArray(o)?o.map(own):o&&typeof o==='object'&&!/^GPU[A-Z][A-Za-z]+$/.test(Object.prototype.toString.call(o).slice(8,-1))?Object.fromEntries(Object.entries(o).map(([k,v])=>[k,own(v)])):o
// Some are for things that are nowhere near yet: a bear, a crowd, a balloon. They
// are asked for early so that no meeting drops a frame, but they are spare. Nobody
// waits for them, so on a computer that takes long over each they are left until
// they are really wanted. Chrome has little room to remember programs until the
// next visit, and the first to come fill it. Behind the loading screen the order
// is all the same to the player, so the longest go first: those cost the most to
// prepare again. Two things made of one program never go side by side: while the
// first is being prepared the second would do all of it over, and straight after
// it there is hardly anything left to do.
const brisk=250
export function takeTurns(device,many=()=>false,cores=globalThis.navigator?.hardwareConcurrency||8){
 const create=device.createRenderPipelineAsync.bind(device),line=[],spare=new Set()
 const length=new WeakMap(),shader=device.createShaderModule?.bind(device)
 if(shader)device.createShaderModule=what=>{const m=shader(what);length.set(m,what.code.length);return m}
 const weigh=what=>(length.get(what.vertex?.module)||0)+(length.get(what.fragment?.module)||0)
 const going=new Map()
 function first(){
  let best=-1,rank=-1
  const all=many()
  for(let i=0;i<line.length;i++){
   const m=line[i].half
   if(m&&going.has(m))continue
   if(!all){best=i;break}
   if(line[i].weight>rank){best=i;rank=line[i].weight}
  }
  return best<0?null:line.splice(best,1)[0]
 }
 let busy=0,idle=0,took=0
 const turns=device.turns={get waiting(){return line.length+busy},get spare(){return spare.size+idle},done:0,pace:null,
  // Set while asking: who it is for, and whether anybody is waiting for it.
  owner:null,later:false,
  promote(owner){
   for(const e of spare)if(e.owner===owner){spare.delete(e);line.push(e);e.wanted?.();next();return true}
   return false
  },next}
 function start(e,done){
  const from=performance.now(),m=e.half
  if(m)going.set(m,(going.get(m)||0)+1)
  create(e.what).then(e.resolve,e.reject).finally(()=>{const ms=performance.now()-from;took++;turns.pace=turns.pace===null?ms:turns.pace+(ms-turns.pace)/Math.min(took,12);if(m)going.get(m)>1?going.set(m,going.get(m)-1):going.delete(m);done();turns.done++;next()})
 }
 function next(){
  const few=turns.pace!==null&&turns.pace>=brisk?2:Math.max(2,Math.floor(cores/3))
  while(line.length&&busy<(many()?Math.max(2,cores-2):few)){
   const e=first()
   if(!e)break
   busy++;start(e,()=>busy--)
  }
  if(!line.length&&!busy&&!idle&&!many()&&spare.size&&turns.pace!==null&&turns.pace<brisk){
   const [e]=spare;spare.delete(e);idle++;start(e,()=>idle--)
  }
 }
 // Three uses one description over and over, so keep a copy for later.
 device.createRenderPipelineAsync=what=>new Promise((resolve,reject)=>{
  const e={what:own(what),half:what.fragment?.module,weight:weigh(what),resolve,reject,owner:turns.owner,wanted:turns.wanted}
  if(turns.later&&e.owner)spare.add(e);else line.push(e)
  next()
 })
}

// Made ahead of time, with nothing in it yet.
export function unused(o){
 const g=o.geometry
 return o.warmOnly||g.drawRange.count===0||o.isInstancedMesh&&o.count===0||g.isInstancedBufferGeometry&&g.instanceCount===0
}

// Somebody who walks up must be seen from the first step, raiders above all.
export const spares=o=>unused(o)&&!o.userData?.approach&&!/^Posed · (people|bodies|heads)$/.test(o.name)

// Three skips a draw until the pipeline exists. In r188 the switch between
// synchronous and asynchronous creation is the list of promises passed to
// the backend. Supply one even for objects first seen during a frame.
export function patience(renderer){
 const backend=renderer.backend
 const late=renderer.late={on:false,all:false,spare:false,pending:0,made:0,settle:0,sweep:()=>late.pending,want(){}}
 if(backend.device)takeTurns(backend.device,()=>late.all)
 late.curtain=curtain(backend.device?.turns)
 // Three can build a graph in the middle of drawing or between frames.
 // The delay shows up on this or the following animation timestamp.
 const created=renderer.debug.onNodeBuilderCreated
 renderer.debug.onNodeBuilderCreated=(...args)=>{late.settle=2;created?.(...args)}
 const turns=backend.device?.turns
 for(const [name,count] of [['createRenderPipeline',1],['createComputePipeline',2]]){
  const create=backend[name]
  backend[name]=function(...args){
   const list=args[count]??=[],start=list.length,owner=count===1&&turns?args[0].pipeline:null
   // Nobody counts a spare one until something is there to be drawn with it. A start
   // aboard ship draws straight away, empty things and all, without the survey.
   const spare=!!owner&&(late.spare||late.all&&!!args[0].object&&spares(args[0].object))
   let counted=!spare,over=false
   if(owner){turns.owner=owner;turns.later=spare;turns.wanted=()=>{if(!counted&&!over){counted=true;late.pending++}}}
   try{create.apply(this,args)}finally{if(owner){turns.owner=turns.wanted=null;turns.later=false}}
   for(let i=start;i<list.length;i++){
    late.settle=2
    if(counted)late.pending++
    late.made++
    list[i].finally(()=>{over=true;if(counted)late.pending--})
   }
  }
 }
 // Three asks this for everything it is about to draw.
 const pipelines=renderer._pipelines,isReady=pipelines?.isReady
 if(isReady&&turns){
  late.want=work=>{const p=pipelines.get(work).pipeline??work.pipeline;return !!p&&turns.promote(p)}
  pipelines.isReady=function(work){
   if(isReady.call(this,work))return true
   if(turns.spare&&!unused(work.object))late.want(work)
   return false
  }
 }
 // A warm layout needs the real pipeline and its bindings, but has
 // no triangles. Three r188 still submits drawIndexed(0) for it.
 const draw=backend.draw
 backend.draw=function(work,info){
  if(work.drawRange?.count===0&&!work.object.isBatchedMesh)return
  return draw.call(this,work,info)
 }
 // The draw path checks readiness, the compute path doesn't.
 const compute=backend.compute
 backend.compute=function(group,node,bindings,pipeline,size){
  if(this.get(pipeline).pipeline)compute.call(this,group,node,bindings,pipeline,size)
 }
 return late
}

// Three's internal mipmap draws bypass the material pipeline. Prepare the
// two formats used by the game's canvas uploads behind the loading screen.
export async function warmCopies(renderer){
 const {device,textureUtils}=renderer.backend
 const {mipmapShaderModule:module,transferPipelines}=textureUtils._getPassUtils()
 await Promise.all(['rgba8unorm','rgba8unorm-srgb'].map(async format=>{
  const key=format+'-2d-array'
  transferPipelines[key]=await device.createRenderPipelineAsync({label:'mipmap-'+key,layout:'auto',
   vertex:{module},fragment:{module,entryPoint:'main_2d_array',targets:[{format}]}})
 }))
}

// After an update a laptop has every program to prepare again, and that took ours
// seventy seconds: lifting the curtain after twelve only moved the wait into the
// game, where each one stops the picture. Past the usual twelve seconds the
// curtain stays for as long as there is a pile and it keeps getting smaller.
export const usual=12000,longest=90000,few=6
export function curtain(turns){
 let from=null,done=-1,moved=0
 return {
  // Is it still worth waiting?
  holds(ms){
   if(from===null){from=ms;moved=ms}
   if(turns&&turns.done!==done){done=turns.done;moved=ms}
   const gone=ms-from
   return gone<usual||!!turns&&turns.waiting>few&&gone<longest&&ms-moved<8000
  },
  // What to say meanwhile: nothing at first, since most waits are short.
  left:ms=>from!==null&&ms-from>4000&&turns?.waiting>few?turns.waiting:0,
  again(){from=null;done=-1}
 }
}

// Down in a mine nothing above is drawn, so all of it used to be prepared in the
// moment somebody climbed out. Now one picture in a while includes the surface,
// behind the rock where nobody sees it, until there is nothing new to prepare.
export function lookUp(now=()=>performance.now()){
 let next=0,made=-1,idle=0,at=null
 return (late,q)=>{
  const t=now()
  if(!late||late.all||late.pending>2||t<next)return false
  if(!at||Math.hypot(q.x-at.x,q.z-at.z)>90){at={x:q.x,z:q.z};idle=0}
  idle=late.made===made?idle+1:0;made=late.made
  if(idle>6)return false
  next=t+350
  return true
 }
}
