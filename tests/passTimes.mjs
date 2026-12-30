// The graph already timestamps the passes. Sample it apart from the
// uninstrumented run so counting calls cannot change the pacing figures.
export async function measure(frame){
 const data=await frame.evaluate(async()=>{
  const r=KWR,{device}=r.backend,ops={},restore=[],gpuMs={},cpuMs={},counts={}
  const plus=(o,k,v)=>o[k]=(o[k]||0)+v
  function count(target,keys){
   for(const key of keys){
    const old=target[key]
    target[key]=function(...args){
     const start=performance.now()
     try{return old.apply(this,args)}finally{
      const o=ops[key]??={n:0,total:0,max:0},dt=performance.now()-start
      o.n++;o.total+=dt;o.max=Math.max(dt,o.max)
     }
    }
    restore.push(()=>{target[key]=old})
   }
  }
  const n=80
  try{
   count(device.queue,['writeBuffer','writeTexture','copyExternalImageToTexture','submit'])
   count(device,['createBindGroup','createShaderModule','createRenderPipeline','createRenderPipelineAsync','createComputePipeline','createComputePipelineAsync'])
   r.drainFrameTimes()
   for(let i=0;i<n;i++){
    await new Promise(requestAnimationFrame)
    for(const [name,{gpu,cpu}] of Object.entries(r.graph.times())){
     if(cpu!=null)plus(cpuMs,name,cpu)
     if(gpu!=null){plus(gpuMs,name,gpu);plus(counts,name,1)}
    }
    for(const t of r.drainFrameTimes()){plus(gpuMs,'total',t);plus(counts,'total',1)}
   }
  }finally{restore.reverse().forEach(f=>f())}
  for(const k in ops){
   const o=ops[k]
   ops[k]=[o.n,+o.total.toFixed(2),+o.max.toFixed(2)]
  }
  for(const k in cpuMs)cpuMs[k]=+(cpuMs[k]/n).toFixed(2)
  for(const k in gpuMs)gpuMs[k]=+(gpuMs[k]/counts[k]).toFixed(2)
  return {timer:device.features.has('timestamp-query'),gpuMs,cpuMs,ops,counts}
 })
 console.log(JSON.stringify(data))
}
