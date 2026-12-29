// Profiling is deliberately separate from the uninstrumented timings.
// WebGL2 permits only one elapsed timer at once. Rotate between whole-world
// samples and passes including the shadow map and the visible lake.
export async function measure(frame){
 const data=await frame.evaluate(async()=>{
  const r=KWR,gl=r.getContext(),ext=gl.getExtension('EXT_disjoint_timer_query_webgl2')
  const lake=kw.scenery.getObjectByName('Lake Nipissing')
  const sums={},times={},queries=[],cpu={},ops={},restore=[]
  if(ext)gl.getParameter(ext.GPU_DISJOINT_EXT)
  // ANGLE on Metal can bill the same command buffer to every query
  // in it. Submit on each side of the measured span and measure one
  // group each frame. A null pass is the control for timer overhead.
  const groups=['world','scene','water','contact','combine','TAA','bloom','final','empty','shadow rays','shadows']
  let tick=0,running=false,skip=false
  const wrap=(obj,key,fn)=>{
   const old=obj[key]
   obj[key]=function(...args){return fn.call(this,old,args)}
   restore.push(()=>{obj[key]=old})
  }
  const plus=(o,k,v)=>o[k]=(o[k]||0)+v
  for(const op of ['readPixels','texImage2D','texSubImage2D','bufferData','bufferSubData','compileShader','linkProgram']){
   wrap(gl,op,function(old,args){
    const start=performance.now()
    const value=old.apply(this,args)
    const o=ops[op]??={n:0,total:0,max:0},dt=performance.now()-start
    o.n++;o.total+=dt;o.max=Math.max(dt,o.max)
    return value
   })
  }
  function start(k){
   if(!ext||running||skip||k!==groups[tick%groups.length])return false
   gl.flush()
   const q=gl.createQuery()
   gl.beginQuery(ext.TIME_ELAPSED_EXT,q);running=true
   queries.push([k,q,tick])
   return true
  }
  function end(){gl.endQuery(ext.TIME_ELAPSED_EXT);gl.flush();running=false;skip=true}
  wrap(kw,'safe',function(old,args){
   if(args[0]!=='world')return old.apply(this,args)
   if(start('empty'))end()
   return time('world',this,old,args,true)
  })
  function time(k,o,fn,args,timer){
   const begun=timer&&start(k),t=performance.now()
   try{return fn.apply(o,args)}finally{
    plus(cpu,k,performance.now()-t)
    if(begun)end()
   }
  }
  const names=[['final','image,bloom,meter,soft'],['shadow rays','vec3 disk,eyeAt'],['exposure','source,meter'],['bloom upsample','source,bloom'],['bloom','uniform float hdr'],['TAA','image,history,walked'],['combine','image,shade,air'],['depth','vec4(viewZ(texture2D(zbuffer'],['contact','vec3 at(vec2 uv,float hand)'],['filter','uniform sampler2D source;']]
  wrap(r,'render',function(old,args){
   const o=args[0],key=o===kw.scenery?'scene':o.isScene?'hands and props':names.find(([,s])=>o.material?.fragmentShader?.includes(s))?.[0]||'other'
   return time(key,this,old,args,true)
  })
  wrap(r.shadowMap,'render',function(old,args){
   if(!this.needsUpdate)return old.apply(this,args)
   return time('shadows',this,old,args,true)
  })
  let measuring=false
  wrap(lake,'onBeforeRender',function(old,args){measuring=start('water');return old.apply(this,args)})
  wrap(lake,'onAfterRender',function(old,args){if(measuring)end();measuring=false;return old.apply(this,args)})
  const step=()=>new Promise(requestAnimationFrame)
  const n=80
  for(;tick<n;tick++){skip=false;await step()}
  restore.reverse().forEach(f=>f())
  let lost=false
  if(ext){
   for(let i=0;i<100&&queries.length&&!gl.getQueryParameter(queries.at(-1)[1],gl.QUERY_RESULT_AVAILABLE);i++)await step()
   lost=gl.getParameter(ext.GPU_DISJOINT_EXT)
   for(const [k,q,i] of queries){
    if(!lost&&gl.getQueryParameter(q,gl.QUERY_RESULT_AVAILABLE)){
     plus(sums,k,gl.getQueryParameter(q,gl.QUERY_RESULT)*1e-6)
     ;(times[k]??=new Set()).add(i)
    }
    gl.deleteQuery(q)
   }
  }
  for(const k in ops){
   const o=ops[k]
   ops[k]=[o.n, +o.total.toFixed(2), +o.max.toFixed(2)]
  }
  for(const k in cpu)cpu[k]=+(cpu[k]/n).toFixed(2)
  for(const k in sums)sums[k]=+(sums[k]/times[k].size).toFixed(2)
  return {timer:!!ext,disjoint:lost,gpuMs:sums,cpuMs:cpu,ops,counts:Object.fromEntries(Object.entries(times).map(([k,v])=>[k,v.size]))}
 })
 console.log(JSON.stringify(data))
}
