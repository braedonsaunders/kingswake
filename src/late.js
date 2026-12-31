// A pipeline is a program for the graphics card, and preparing one can keep a
// core busy for a second. Windows prepares as many at a time as the computer has
// cores, and then nothing else gets a turn: the picture stands still for as long
// as the whole pile takes. In play a third of the cores do it, behind the
// loading screen all but two.
const own=o=>Array.isArray(o)?o.map(own):o&&typeof o==='object'&&!/^GPU[A-Z][A-Za-z]+$/.test(Object.prototype.toString.call(o).slice(8,-1))?Object.fromEntries(Object.entries(o).map(([k,v])=>[k,own(v)])):o
export function takeTurns(device,many=()=>false,cores=globalThis.navigator?.hardwareConcurrency||8){
 const create=device.createRenderPipelineAsync.bind(device),line=[]
 let busy=0
 const turns=device.turns={get waiting(){return line.length+busy},done:0}
 function next(){
  while(line.length&&busy<(many()?Math.max(2,cores-2):Math.max(2,Math.floor(cores/3)))){
   const {what,resolve,reject}=line.shift()
   busy++
   create(what).then(resolve,reject).finally(()=>{busy--;turns.done++;next()})
  }
 }
 // Three uses one description over and over, so keep a copy for later.
 device.createRenderPipelineAsync=what=>new Promise((resolve,reject)=>{line.push({what:own(what),resolve,reject});next()})
}

// Three skips a draw until the pipeline exists. In r188 the switch between
// synchronous and asynchronous creation is the list of promises passed to
// the backend. Supply one even for objects first seen during a frame.
export function patience(renderer){
 const backend=renderer.backend
 const late=renderer.late={on:false,all:false,pending:0,made:0,settle:0,sweep:()=>late.pending}
 if(backend.device)takeTurns(backend.device,()=>late.all)
 // Three can build a graph in the middle of drawing or between frames.
 // The delay shows up on this or the following animation timestamp.
 const created=renderer.debug.onNodeBuilderCreated
 renderer.debug.onNodeBuilderCreated=(...args)=>{late.settle=2;created?.(...args)}
 for(const [name,count] of [['createRenderPipeline',1],['createComputePipeline',2]]){
  const create=backend[name]
  backend[name]=function(...args){
   const list=args[count]??=[],start=list.length
   create.apply(this,args)
   for(let i=start;i<list.length;i++){
    late.settle=2
    late.pending++;late.made++
    list[i].finally(()=>late.pending--)
   }
  }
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
