import * as T from 'three/webgpu'
import {Fn,If,vec2,float,texture,max,uniform,renderGroup} from 'three/tsl'

// Six faces in one row per light. All dirty rows share a render pass and
// the same nearby vertex buffer. Leave a little room around the wick so
// its own brass housing doesn't put the street in darkness.
const near=.18
const shade=`
@group(0) @binding(0) var<uniform> sources:array<vec4f,6>;
@vertex fn face(@location(0) position:vec3f,@builtin(instance_index) id:u32)->@builtin(position) vec4f{
 let p=position-sources[id/6u].xyz;
 let axis=id%6u/2u;
 let q=select(select(p.xyz,p.xzy,axis==1u),p.zyx,axis==0u);
 let w=select(q.z,-q.z,id%2u==1u);
 return vec4f(q.x,-q.y,w-${near},w);
}
@vertex fn clear(@builtin(vertex_index) i:u32)->@builtin(position) vec4f{
 return vec4f(select(-1.,3.,i==1u),select(-1.,3.,i==2u),1.,1.);
}`

function setup(device,depth,capacity){
 const module=device.createShaderModule({code:shade,label:'Lantern depth'})
 const pipeline=(entryPoint,depthCompare,buffers=[])=>device.createRenderPipelineAsync({
  layout:'auto',vertex:{module,entryPoint,buffers},depthStencil:{format:depth.format,depthWriteEnabled:true,depthCompare}
 })
 const sources=device.createBuffer({size:96,usage:GPUBufferUsage.UNIFORM|GPUBufferUsage.COPY_DST})
 const positions=device.createBuffer({size:capacity,usage:GPUBufferUsage.VERTEX|GPUBufferUsage.COPY_DST})
 const state={device,view:depth.createView(),sources,positions}
 Promise.all([pipeline('clear','always'),pipeline('face','less',[{arrayStride:12,attributes:[{shaderLocation:0,format:'float32x3',offset:0}]}])]).then(([clear,faces])=>{
  state.clear=clear;state.faces=faces
  state.group=device.createBindGroup({layout:faces.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:sources}}]})
 })
 return state
}

export function lampShadows(quality,blockers){
 const rows=quality==='high'?6:4,size=rows===6?128:80
 const depth=new T.DepthTexture(size*6,size*rows,T.UnsignedIntType)
 depth.compareFunction=T.LessEqualCompare
 depth.magFilter=depth.minFilter=T.LinearFilter
 const locations=new Float32Array(24),cache=Array.from({length:rows},()=>new T.Vector3(Infinity,0,0))
 const torch=uniform(new T.Vector4()).setGroup(renderGroup)
 let state,uploaded=-1,active=0
 function update(renderer,eye,clusters,hand,enabled){
  const {table,lights}=clusters,n=enabled?Math.min(rows-(hand?1:0),lights.length):0
  torch.value.w=active=0
  if(!state){
   renderer.initTexture(depth)
   state=setup(renderer.backend.device,renderer.backend.get(depth).texture,blockers.vertices.byteLength)
  }
  if(!state.group||!n&&!hand)return
  blockers.update(eye)
  const {device,positions,sources,view,clear,faces,group}=state
  if(uploaded!==blockers.revision){
   uploaded=blockers.revision
   for(const p of cache)p.x=Infinity
   if(blockers.count)device.queue.writeBuffer(positions,0,blockers.vertices,0,3*blockers.count)
  }
  const dirty=[]
  function put(i,p){
   const prev=cache[i]
   if(prev.distanceToSquared(p)>.0004){
    prev.copy(p).toArray(locations,i*4)
    dirty.push(i)
   }
   active++
  }
  if(hand){
   put(0,hand.position)
   torch.value.set(hand.position.x,hand.position.y,hand.position.z,1)
  }
  for(let i=0;i<=n&&i<lights.length;i++){
   const row=i===n?-1:i+(hand?1:0)
   if(row>=0)put(row,lights[i])
   if(table.array[i*8+5]!==row){
    table.array[i*8+5]=row
    table.needsUpdate=true
   }
  }
  if(!dirty.length)return
  device.queue.writeBuffer(sources,0,locations)
  const encoder=device.createCommandEncoder()
  const pass=encoder.beginRenderPass({label:'Nearby lamps',colorAttachments:[],depthStencilAttachment:{
   view,depthLoadOp:'load',depthStoreOp:'store'
  }})
  pass.setPipeline(clear)
  for(const i of dirty){
   pass.setViewport(0,i*size,6*size,size,0,1)
   pass.draw(3)
  }
  if(blockers.count){
   pass.setPipeline(faces)
   pass.setVertexBuffer(0,positions)
   pass.setBindGroup(0,group)
   for(const i of dirty)for(let j=0;j<6;j++){
    pass.setViewport(j*size,i*size,size,size,0,1)
    pass.setScissorRect(j*size,i*size,size,size)
    pass.draw(blockers.count,1,0,i*6+j)
   }
  }
  pass.end()
  device.queue.submit([encoder.finish()])
 }
 const visibility=Fn(([d,index])=>{
  const lit=float(1).toVar()
  If(index.greaterThanEqual(0),()=>{
   const p=d.abs(),w=max(p.x,max(p.y,p.z)).max(.001)
   const x=p.x.greaterThanEqual(max(p.y,p.z)),y=p.y.greaterThanEqual(p.z)
   const q=x.select(d.zyx,y.select(d.xzy,d)).toVar()
   const face=x.select(0,y.select(2,4)).add(q.z.lessThan(0).select(1,0))
   const uv=q.xy.div(w).mul(.5).add(.5).clamp(.5/size,1-.5/size)
   const tile=uv.add(vec2(face,index)).div(vec2(6,rows))
   const z=float(near).div(w.mul(1-1/size).sub(.025).max(.001)).oneMinus()
   lit.assign(texture(depth,tile).compare(z))
  })
  return lit
 })
 function carried(at,normal){
  const lit=float(1).toVar()
  If(torch.w.greaterThan(0),()=>{
   lit.assign(visibility(at.add(normal.mul(.035)).sub(torch.xyz),float(0)).mul(.84).add(.16))
  })
  return lit
 }
 function dispose(){
  depth.dispose();state?.positions.destroy();state?.sources.destroy()
 }
 return {update,visibility,carried,dispose,get active(){return active}}
}
