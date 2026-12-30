// Three skips a draw until the pipeline exists. In r188 the switch between
// synchronous and asynchronous creation is the list of promises passed to
// the backend. Supply one even for objects first seen during a frame.
export function patience(renderer){
 const backend=renderer.backend
 const late=renderer.late={on:false,all:false,pending:0,sweep:()=>late.pending}
 for(const [name,count] of [['createRenderPipeline',1],['createComputePipeline',2]]){
  const create=backend[name]
  backend[name]=function(...args){
   const list=args[count]??=[],start=list.length
   create.apply(this,args)
   for(let i=start;i<list.length;i++){
    late.pending++
    list[i].finally(()=>late.pending--)
   }
  }
 }
 // The draw path checks readiness, the compute path doesn't.
 const compute=backend.compute
 backend.compute=function(group,node,bindings,pipeline,size){
  if(this.get(pipeline).pipeline)compute.call(this,group,node,bindings,pipeline,size)
 }
 late.prepare=(scene,camera)=>{
  const target=renderer.getRenderTarget(),mrt=renderer.getMRT()
  try{
   if(late.world){renderer.setRenderTarget(late.world);renderer.setMRT(late.buffers)}
   renderer.compileAsync(scene,camera).catch(e=>console.warn('Preparing the scene',e))
  }finally{renderer.setMRT(mrt);renderer.setRenderTarget(target)}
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
