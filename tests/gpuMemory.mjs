// WebGPU allocations visible to the page. Driver padding, swap chains and
// private caches are outside this count. Never keep the GPU objects alive.
export function monitor(detail=false){
 let buffers=0,textures=0,bytes=0,peak=0,last=0,frames=0,worst=0
 const refs=new WeakMap(),large=[],now=()=>performance.now()
 let peakTime=0
 function free(r){
  if(!r.live)return
  r.live=false;bytes-=r.size
  if(r.texture)textures--
  else buffers--
  if(r.id)r.end=now()
 }
 const garbage=new FinalizationRegistry(free)
 const stack=()=>new Error().stack.split('\n').filter(l=>l.includes('/src/')).map(l=>l.replace(/^.*\/src\//,'').replace(/\?.*?:([0-9]+):/g,':$1:').replace(/:\d+\)?$/,''))
 function size(t){
  const f=t.format,compressed=/^(bc|etc2|eac|astc)/.test(f),[bw,bh]=f.match(/^astc-(\d+)x(\d+)/)?.slice(1).map(Number)||[compressed?4:1,compressed?4:1]
  const texel=compressed?(/^(bc[14]|etc2-rgb8|eac-r11)/.test(f)?8:16):/^(rgba32)/.test(f)?16:/^(rgba16|rg32|depth32float-stencil8)/.test(f)?8:/^(r8|stencil8)/.test(f)?1:/^(r16|rg8|depth16)/.test(f)?2:4
  let n=0
  for(let i=0;i<t.mipLevelCount;i++){
   const blocks=(d,block)=>Math.ceil(Math.max(1,d>>i)/block)
   n+=blocks(t.width,bw)*blocks(t.height,bh)*Math.max(1,t.depthOrArrayLayers>>(t.dimension==='3d'?i:0))
  }
  return n*t.sampleCount*texel
 }
 for(const [key,proto,texture] of [['createBuffer',GPUBuffer.prototype,false],['createTexture',GPUTexture.prototype,true]]){
  const dev=GPUDevice.prototype,create=dev[key],destroy=proto.destroy
  dev[key]=function(...args){
   const o=create.apply(this,args),r={texture,live:true,size:texture?size(o):o.size}
   if(detail&&r.size>4000000){
    Object.assign(r,{id:large.length+1,start:now(),last:0,write:0,name:o.label,stack:stack(),usage:o.usage,
     format:texture?o.format:'buffer',dimensions:texture?[o.width,o.height,o.depthOrArrayLayers,o.mipLevelCount,o.sampleCount]:[]})
    large.push(r)
   }
   refs.set(o,r);garbage.register(o,r,r)
   if(texture)textures++
   else buffers++
   bytes+=r.size
   if(bytes>peak){peak=bytes;peakTime=now()}
   return o
  }
  proto.destroy=function(){
   const r=refs.get(this)
   if(r?.live){garbage.unregister(r);free(r)}
   return destroy.call(this)
  }
 }
 if(detail){
  // Follow views through bind groups, passes, cached bundles and finally
  // queue.submit. A buffer allocated and uploaded can still be unused.
  Error.stackTraceLimit=35
  const links=new WeakMap(),pipelines=new WeakMap()
  function bind(e,o){
   const label=pipelines.get(e)
   if(label){
    const record=r=>{if(!r.consumer)r.consumer=label}
    if(refs.get(o)?.id)record(refs.get(o))
    else if(links.has(o))for(const r of links.get(o))record(r)
   }
   add(links.get(e),o)
  }
  function add(set,o){
   const r=refs.get(o)
   if(r?.id)set.add(r)
   else if(links.has(o))for(const x of links.get(o))set.add(x)
  }
  function hook(type,key,after){
   const proto=type.prototype,call=proto[key]
   proto[key]=function(...a){
    const result=call.apply(this,a)
    after(this,a,result)
    return result
   }
  }
  hook(GPUTexture,'createView',(o,a,v)=>{if(refs.get(o)?.id)refs.set(v,refs.get(o))})
  hook(GPUDevice,'createBindGroup',(_, [d],o)=>{
   const set=new Set()
   for(const {resource:r} of d.entries)add(set,r.buffer||r)
   if(set.size)links.set(o,set)
  })
  for(const [type,key] of [[GPUCommandEncoder,'createCommandEncoder'],[GPURenderBundleEncoder,'createRenderBundleEncoder']]){
   hook(GPUDevice,key,(_,a,o)=>links.set(o,new Set()))
   hook(type,'finish',(e,a,o)=>links.set(o,links.get(e)))
  }
  for(const key of ['beginRenderPass','beginComputePass'])hook(GPUCommandEncoder,key,(e,[d],pass)=>{
   const set=links.get(e)
   links.set(pass,set)
   for(const a of d?.colorAttachments||[]){add(set,a?.view);add(set,a?.resolveTarget)}
   add(set,d?.depthStencilAttachment?.view)
  })
  for(const type of [GPURenderPassEncoder,GPURenderBundleEncoder,GPUComputePassEncoder]){
   hook(type,'setPipeline',(e,[p])=>pipelines.set(e,p.label?.replace(/^renderPipeline_|_\d+$/g,'')))
   hook(type,'setBindGroup',(e,a)=>bind(e,a[1]))
   if(type===GPUComputePassEncoder)hook(type,'dispatchWorkgroupsIndirect',(e,a)=>add(links.get(e),a[0]))
   else{
    hook(type,'setVertexBuffer',(e,a)=>bind(e,a[1]))
    for(const k of ['setIndexBuffer','drawIndirect','drawIndexedIndirect'])hook(type,k,(e,a)=>bind(e,a[0]))
   }
  }
  hook(GPURenderPassEncoder,'executeBundles',(e,[bundles])=>{for(const b of bundles)add(links.get(e),b)})
  for(const k of ['copyBufferToBuffer','copyTextureToTexture','copyTextureToBuffer','copyBufferToTexture']){
   hook(GPUCommandEncoder,k,(e,a)=>{
    for(const x of a)add(links.get(e),x.texture||x.buffer||x)
   })
  }
  const sources=new WeakMap()
  hook(Document,'createElement',(_,a,o)=>{
   if(a[0]==='canvas')sources.set(o,stack()[0])
  })
  for(const k of ['writeBuffer','writeTexture','copyExternalImageToTexture'])hook(GPUQueue,k,(_,a)=>{
   const o=a[k==='copyExternalImageToTexture'?1:0],r=refs.get(o.texture||o)
   if(r?.id){
    r.write=now()
    if(k==='copyExternalImageToTexture')r.source=sources.get(a[0].source)
   }
  })
  hook(GPUQueue,'submit',(_,[cmds])=>{
   const time=now()
   for(const c of cmds)for(const r of links.get(c)||[])r.last=time
  })
  window.largeResources=()=>({at:now(),peakTime,large})
 }
 function frame(){
  const time=now()
  if(last)worst=Math.max(worst,time-last)
  last=time;frames++;requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
 window.minuteStats=()=>{
  const s={frames,worstMs:+worst.toFixed(1),buffers,textures,bytes,peak,quality:window.kw?.options.quality,mode:window.kw?.mode}
  frames=worst=0;peak=bytes
  return s
 }
}
