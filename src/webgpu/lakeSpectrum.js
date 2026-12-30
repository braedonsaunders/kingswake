import * as T from 'three/webgpu'
import {bands,modes,weather,rebuild} from './lakeModes.js'
export {bands}

// One invocation owns both ends of a butterfly. Loading the row in
// bit-reversed order lets every stage work in place. Two complex lanes
// carry height and both horizontal displacements through the same FFT.
function transform(n,column){
 const stages=Math.log2(n)
 return `
@group(0) @binding(0) var<storage,read> source:array<vec4f>;
@group(0) @binding(1) var<storage,read_write> dest:array<vec4f>;
@group(0) @binding(2) var<uniform> clock:array<vec4f,2>;
var<workgroup> row:array<vec4f,${n}>;
var<workgroup> turn:array<vec2f,${n/2}>;
const N=${n}u;
fn sampleAt(i:u32,line:u32,band:u32)->vec4f {
 let base=band*N*N;
 ${column?'return source[base+line*N+i];':`
 let a=source[base+line*N+i];
 let b=source[base+((N-line)%N)*N+(N-i)%N];
 let phi=vec2f(a.y,b.y)-vec2f(a.z,b.z)*clock[0].x;
 let amp=mix(vec2f(a.x,b.x),vec2f(a.w,b.w),clock[0].y);
 let re=amp*cos(phi);
 let im=amp*sin(phi);
 let h=vec2f(re.x+re.y,im.x-im.y);
 let cell=vec2f(vec2i((vec2u(i,line)+vec2u(N/2u))%vec2u(N))-vec2i(i32(N/2u)));
 let k=cell*(clock[1][band]/max(1.,length(cell)));
 return vec4f(h*(1.-k.x),vec2f(-h.y,h.x)*k.y);`}
}
@compute @workgroup_size(${n/2})
fn main(@builtin(local_invocation_index) id:u32,@builtin(workgroup_id) group:vec3u){
 let start=group.y*N*N+group.x;
 let j=id+N/2u;
 let angle=6.2831853*f32(id)/f32(N);
 turn[id]=vec2f(cos(angle),sin(angle));
 row[reverseBits(id)>>${32-stages}u]=sampleAt(id,group.x,group.y);
 row[reverseBits(j)>>${32-stages}u]=sampleAt(j,group.x,group.y);
 for(var stage=0u;stage<${stages}u;stage++){
  let stride=1u<<stage;
  workgroupBarrier();
  let step=id&(stride-1u);
  let a=2u*id-step;
  let b=a+stride;
  let root=turn[step<<(${stages-1}u-stage)];
  let u=row[a];
  let v=row[b];
  let w=v*root.x+v.yxwz*vec4f(-1,1,-1,1)*root.y;
  row[a]=u+w;
  row[b]=u-w;
 }
 workgroupBarrier();
 dest[start+id*N]=row[id];
 dest[start+j*N]=row[j];
}`
}

// The Jacobian approaches zero where a wave folds. Carry the foam
// downwind through the next frame, even after the ridge has passed.
function resolve(n,count){
 return `
const N=${n}u;
@group(0) @binding(0) var<storage,read> sea:array<vec4f>;
@group(0) @binding(1) var<storage,read_write> foamHistory:array<f32>;
@group(0) @binding(2) var field:texture_storage_2d_array<rgba16float,write>;
@group(0) @binding(3) var<uniform> step:array<vec4f,5>;
fn at(q:vec2i,band:u32)->u32{
 let p=vec2u(q)&vec2u(N-1u);
 return (band*N+p.y)*N+p.x;
}
@compute @workgroup_size(8,8)
fn main(@builtin(global_invocation_id) id:vec3u){
 let q=vec2i(id.xy);
 let b=id.z;
 let index=at(q,b);
 let p=sea[index].yxz;
 let u=step[b];
 let x=(sea[at(q+vec2i(1,0),b)]-sea[at(q-vec2i(1,0),b)]).yxz*u.x;
 let z=(sea[at(q+vec2i(0,1),b)]-sea[at(q-vec2i(0,1),b)]).yxz*u.x;
 let normal=cross(z+vec3f(0,0,1),x+vec3f(1,0,0));
 let slope=-normal.xz/max(.24,normal.y);
 let trail=vec2f(q)-u.yz;
 let a=vec2i(floor(trail));
 let f=fract(trail);
 let offset=u32(step[4][b])*${n*n*count}u;
 let lower=mix(foamHistory[offset+at(a,b)],foamHistory[offset+at(a+vec2i(1,0),b)],f.x);
 let upper=mix(foamHistory[offset+at(a+vec2i(0,1),b)],foamHistory[offset+at(a+vec2i(1,1),b)],f.x);
 let trailFoam=mix(lower,upper,f.y)*u.w;
 let broken=1.-smoothstep(.31,.77,normal.y);
 let foam=max(trailFoam,broken*broken);
 foamHistory[${n*n*count}u-offset+index]=foam;
 textureStore(field,q,i32(b)*2,vec4f(p,1.-normal.y));
 textureStore(field,q,i32(b)*2+1,vec4f(slope,foam,dot(slope,slope)));
}`
}

// The wave transform depends on picture quality, but neither the wind
// nor the player's position. Give the driver the work during sign-in.
const programs=new WeakMap()
export function warmRipples(device,quality){
 let cache=programs.get(device)
 if(!cache)programs.set(device,cache=new Map())
 if(!cache.has(quality)){
  const count=bands.length,n=quality==='high'?256:128
  const compile=(label,code)=>{
   const module=device.createShaderModule({label,code})
   return device.createComputePipelineAsync({label,layout:'auto',compute:{module}})
  }
  const ready=Promise.all([
   compile('Ripples east',transform(n,false)),compile('Ripples south',transform(n,true)),
   compile('Break',resolve(n,count)),compile('Ripple mips',smooth)
  ]).then(([east,south,breakers,mips])=>({count,n,east,south,breakers,mips}))
  cache.set(quality,ready)
  ready.catch(()=>cache.delete(quality))
 }
 return cache.get(quality)
}

export async function ripples({renderer,device},sea,quality){
 const {count,n,east,south,breakers,mips}=await warmRipples(device,quality)
 const texture=new T.StorageArrayTexture(n,n,count*2+2)
 texture.name='Nipissing ripples'
 texture.generateMipmaps=true;texture.type=T.HalfFloatType
 texture.wrapS=texture.wrapT=T.RepeatWrapping
 texture.magFilter=T.LinearFilter;texture.minFilter=T.LinearMipmapLinearFilter
 renderer.initTexture(texture)
 const target=renderer.backend.get(texture).texture
 const view=target.createView({dimension:'2d-array',mipLevelCount:1})
 const buffer=(size,usage=GPUBufferUsage.STORAGE)=>device.createBuffer({size,usage:usage|GPUBufferUsage.COPY_DST})
 const size=count*n*n*16,initial=buffer(size),rows=buffer(size),surface=buffer(size)
 const foam=buffer(size/2),time=buffer(32,GPUBufferUsage.UNIFORM),step=buffer(80,GPUBufferUsage.UNIFORM)
 const layers=modes(),data=new Float32Array(n*n*4*count)
 const build=(pipe,resources)=>{
  const group=device.createBindGroup({layout:pipe.getBindGroupLayout(0),entries:resources.map((v,binding)=>({binding,resource:v===view?v:{buffer:v}}))})
  return (pass,layers)=>{
   pass.setPipeline(pipe);pass.setBindGroup(0,group)
   if(pipe===breakers)pass.dispatchWorkgroups(n/8,n/8,layers)
   else pass.dispatchWorkgroups(n,layers)
  }
 }
 const across=build(east,[initial,rows,time]),along=build(south,[rows,surface])
 const finish=build(breakers,[surface,foam,view,step]),filter=filters(target,n,device,mips)
 const clock=new Float32Array([0,0,0,0,...bands.map(b=>b.chop)]),flow=new Float32Array(20)
 let epoch,previous
 function update(t,dt,timestamps,wind=weather(t)){
  if(wind.start!==epoch){
   rebuild(layers,wind,data,n)
   epoch=wind.start
   device.queue.writeBuffer(initial,0,data)
  }
  clock[0]=t-epoch;clock[1]=wind.f
  const elapsed=previous==null?0:t-previous
  previous=t
  const jump=elapsed<0||elapsed>.5
  // A skipped short band holds the reflections still for a frame,
  // then jumps two frames. All bands share this exact foam step.
  const delta=Math.max(0,elapsed)
  for(let i=0;i<count;i++){
   const span=bands[i].span
   const drift=wind.speed*delta*.031*n/span
   flow.set([.5*n/span,drift*Math.sin(wind.yaw),-drift*Math.cos(wind.yaw),jump?0:Math.exp(-delta*(.47+i*.32))],4*i)
  }
  device.queue.writeBuffer(time,0,clock);device.queue.writeBuffer(step,0,flow)
  const encoder=device.createCommandEncoder()
  // The old displacement under today's world point supplies motion to
  // the temporal resolve, even when the grid stepped over a cell.
  for(let i=0;i<2;i++)encoder.copyTextureToTexture({texture:target,origin:[0,0,2*i]},{texture:target,origin:[0,0,2*count+i]},[n,n,1])
  const pass=encoder.beginComputePass({timestampWrites:timestamps})
  across(pass,count);along(pass,count);finish(pass,count);filter(pass,count)
  for(let i=0;i<count;i++)flow[16+i]=1-flow[16+i]
  pass.end();device.queue.submit([encoder.finish()])
 }
 return {texture,count,update,layers,shortHeight:Math.hypot(bands[2].height,bands[3].height)}
}

// Average both the slope and its second moment. Their difference is
// energy lost to filtering, which broadens the reflection at a distance.
const smooth=`
@group(0) @binding(0) var src:texture_2d_array<f32>;
@group(0) @binding(1) var dst:texture_storage_2d_array<rgba16float,write>;
@compute @workgroup_size(8,8)
fn main(@builtin(global_invocation_id) id:vec3u){
 let p=vec2i(id.xy)*2;
 let layer=i32(id.z)*2+1;
 let a=textureLoad(src,p,layer,0)+textureLoad(src,p+vec2i(1,0),layer,0);
 let b=textureLoad(src,p+vec2i(0,1),layer,0)+textureLoad(src,p+vec2i(1,1),layer,0);
 textureStore(dst,vec2i(id.xy),layer,(a+b)*.25);
}`
function filters(target,n,device,pipe){
 const level=i=>target.createView({dimension:'2d-array',baseMipLevel:i,mipLevelCount:1})
 const groups=Array.from({length:Math.log2(n)},(_,i)=>device.createBindGroup({layout:pipe.getBindGroupLayout(0),
  entries:[{binding:0,resource:level(i)},{binding:1,resource:level(i+1)}]}))
 return (pass,layers)=>{
  pass.setPipeline(pipe)
  groups.forEach((group,i)=>{
   const side=Math.max(1,n>>(i+4))
   pass.setBindGroup(0,group);pass.dispatchWorkgroups(side,side,layers)
  })
 }
}
