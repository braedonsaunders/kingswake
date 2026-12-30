import * as T from 'three/webgpu'
import {seeded} from '../../shared/rules.js'

const {PI,sin,cos,exp,sqrt,tanh,min,max}=Math,g=9.81,tau=2*PI
export const bands=[{span:33.7,turn:.37,short:.66},{span:7.83,turn:-.51,short:.158},{span:1.891,turn:1.27,short:.036}]

// The fetch is the length of open water upwind. A rock on one bearing
// blocks only part of the fan. Use a shorter step inside a harbour.
export function windSea(chart,x,z,heading,speed){
 let fetch=0,weight=0
 for(let i=-8;i<=8;i++){
  const a=heading+i*.051,w=cos(i*.155)**2
  let r=4
  while(r<80000&&chart.fast(x-r*sin(a),z+r*cos(a))<0)r+=min(75,5+r*.035)
  fetch+=w*r;weight+=w
 }
 fetch/=weight
 const depth=max(.3,chart.sounding(x,z)||-chart.height(x,z))
 const height=min(1.85,depth*.36,.0016*speed*sqrt(fetch/g))
 return {direction:heading,speed,depth,fetch,height,period:tau/(22*(g*g/(max(.25,speed)*fetch))**(1/3))}
}

// Integrate JONSWAP in wave-vector cells. TMA takes energy out of the
// long waves in shallow water. Hull probes follow the long band,
// so the FFT starts at wavelengths just below 3.01 metres.
function spectrum(n,count,{speed,fetch,depth,direction:heading,period,height}){
 const rng=seeded(201905),data=new Float32Array(n*n*count*4)
 const wind=max(.25,speed),peak=tau/max(.45,period)
 let variance=0
 const alpha=.076*(wind*wind/(g*fetch))**.22
 for(let band=0;band<count;band++){
  const {span,turn,short}=bands[band],dk=tau/span
  const long=band?bands[band-1].short:3.01
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   const x=(i<n/2?i:i-n)*dk,z=(j<n/2?j:j-n)*dk,k=Math.hypot(x,z)
   if(k<tau/long||k>=tau/short)continue
   const along=(x*sin(heading-turn)-z*cos(heading-turn))/k
   if(along<=0)continue
   const spread=8/(3*PI)*along**4
   const h=tanh(k*depth),omega=sqrt(g*k*h),r=omega*sqrt(depth/g)
   const tma=r<1?.5*r*r:r<2?1-.5*(2-r)**2:1
   const sigma=omega<peak?.07:.09
   const bump=exp(-.5*((omega-peak)/(sigma*peak))**2)
   const density=alpha*g*g/omega**5*exp(-1.25*(peak/omega)**4)*3.3**bump*tma
   const slope=g*(h+k*depth*(1-h*h))/(2*omega)
   const power=density*slope*spread*dk*dk/k
   const amp=sqrt(-Math.log(max(1e-8,rng()))*power*.5)*min(1,speed/3)
   variance+=2*amp*amp
   const chop=(1.24+.58*min(1,speed/18))/(1+.012*k)
   data.set([amp,tau*rng(),omega,chop/k],4*((band*n+j)*n+i))
  }
 }
 const scale=min(1,height*.44/(4*sqrt(max(1e-12,variance))))
 for(let i=0;i<data.length;i+=4)data[i]*=scale
 return {data,height:4*scale*sqrt(variance)}
}

// One invocation owns both ends of a butterfly. Loading the row in
// bit-reversed order lets every stage work in place. Two complex lanes
// carry height and both horizontal displacements through the same FFT.
function transform(n,column){
 const stages=Math.log2(n)
 return `
@group(0) @binding(0) var<storage,read> source:array<vec4f>;
@group(0) @binding(1) var<storage,read_write> dest:array<vec4f>;
@group(0) @binding(2) var<uniform> clock:vec4f;
var<workgroup> row:array<vec4f,${n}>;
const N=${n}u;
fn sampleAt(i:u32,line:u32,band:u32)->vec4f {
 let base=band*N*N;
 ${column?'return source[base+line*N+i];':`
 let a=source[base+line*N+i];
 let b=source[base+((N-line)%N)*N+(N-i)%N];
 let phi=vec2f(a.y,b.y)-vec2f(a.z,b.z)*clock.x;
 let re=vec2f(a.x,b.x)*cos(phi);
 let im=vec2f(a.x,b.x)*sin(phi);
 let h=vec2f(re.x+re.y,im.x-im.y);
 let k=vec2f(vec2i((vec2u(i,line)+vec2u(N/2u))%vec2u(N))-vec2i(i32(N/2u)))*clock[1u+band]*(a.w+b.w);
 return vec4f(h*(1.-k.x),vec2f(-h.y,h.x)*k.y);`}
}
@compute @workgroup_size(${n/2})
fn main(@builtin(local_invocation_index) id:u32,@builtin(workgroup_id) group:vec3u){
 let start=group.y*N*N+group.x;
 let j=id+N/2u;
 row[reverseBits(id)>>${32-stages}u]=sampleAt(id,group.x,group.y);
 row[reverseBits(j)>>${32-stages}u]=sampleAt(j,group.x,group.y);
 for(var stride=1u;stride<N;stride*=2u){
  workgroupBarrier();
  let step=id%stride;
  let a=2u*id-step;
  let b=a+stride;
  let angle=3.14159265*f32(step)/f32(stride);
  let u=row[a];
  let v=row[b];
  let w=v*cos(angle)+v.yxwz*vec4f(-1,1,-1,1)*sin(angle);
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
function resolve(n){
 return `
const N=${n}u;
@group(0) @binding(0) var<storage,read> sea:array<vec4f>;
@group(0) @binding(1) var<storage,read> old:array<f32>;
@group(0) @binding(2) var<storage,read_write> wake:array<f32>;
@group(0) @binding(3) var field:texture_storage_2d_array<rgba16float,write>;
@group(0) @binding(4) var<uniform> step:array<vec4f,3>;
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
 let lower=mix(old[at(a,b)],old[at(a+vec2i(1,0),b)],f.x);
 let upper=mix(old[at(a+vec2i(0,1),b)],old[at(a+vec2i(1,1),b)],f.x);
 let trailFoam=mix(lower,upper,f.y)*u.w;
 let broken=1.-smoothstep(.31,.77,normal.y);
 let foam=max(trailFoam,broken*broken);
 wake[index]=foam;
 textureStore(field,q,i32(b)*2,vec4f(p,1.-normal.y));
 textureStore(field,q,i32(b)*2+1,vec4f(slope,foam,dot(slope,slope)));
}`
}

export async function ripples({renderer,device},sea,quality){
 const count={low:1,balanced:2,high:3}[quality],n=quality==='high'?256:128
 const texture=new T.StorageArrayTexture(n,n,count*2)
 texture.name='Nipissing ripples'
 texture.generateMipmaps=true;texture.type=T.HalfFloatType
 texture.wrapS=texture.wrapT=T.RepeatWrapping
 texture.magFilter=T.LinearFilter;texture.minFilter=T.LinearMipmapLinearFilter
 renderer.initTexture(texture)
 const target=renderer.backend.get(texture).texture
 const view=target.createView({dimension:'2d-array',mipLevelCount:1})
 const buffer=(size,usage=GPUBufferUsage.STORAGE)=>device.createBuffer({size,usage:usage|GPUBufferUsage.COPY_DST})
 const size=count*n*n*16,initial=buffer(size),rows=buffer(size),surface=buffer(size)
 const foam=[buffer(size/4),buffer(size/4)],time=buffer(16,GPUBufferUsage.UNIFORM),step=buffer(48,GPUBufferUsage.UNIFORM)
 const short=spectrum(n,count,sea)
 device.queue.writeBuffer(initial,0,short.data)
 const build=async(label,code,resources)=>{
  const module=device.createShaderModule({label,code})
  const pipe=await device.createComputePipelineAsync({label,layout:'auto',compute:{module}})
  const groups=resources.map(items=>device.createBindGroup({layout:pipe.getBindGroupLayout(0),entries:items.map((v,binding)=>({binding,resource:v===view?v:{buffer:v}}))}))
  return (pass,index=0)=>{
   pass.setPipeline(pipe);pass.setBindGroup(0,groups[index])
   if(label==='Break')pass.dispatchWorkgroups(n/8,n/8,count)
   else pass.dispatchWorkgroups(n,count)
  }
 }
 const [across,along,finish,filter]=await Promise.all([
  build('Ripples east',transform(n,false),[[initial,rows,time]]),
  build('Ripples south',transform(n,true),[[rows,surface]]),
  build('Break',resolve(n),foam.map((a,i)=>[surface,a,foam[1-i],view,step])),
  filters(device,target,n,count)
 ])
 const clock=new Float32Array([0,...bands.map(b=>tau/b.span)]),flow=new Float32Array(12)
 let odd=0
 function update(t,dt,timestamps){
  clock[0]=t
  for(const [i,{span,turn}] of bands.entries()){
   const a=sea.direction-turn,drift=sea.speed*dt*.031*n/span
   flow.set([.5*n/span,drift*sin(a),-drift*cos(a),exp(-dt*(.45+i*.51))],4*i)
  }
  device.queue.writeBuffer(time,0,clock);device.queue.writeBuffer(step,0,flow)
  const encoder=device.createCommandEncoder(),pass=encoder.beginComputePass({timestampWrites:timestamps})
  across(pass);along(pass);finish(pass,odd);odd=1-odd
  filter(pass)
  pass.end();device.queue.submit([encoder.finish()])
 }
 return {texture,count,update,shortHeight:short.height}
}

// Average both the slope and its second moment. Their difference is
// energy lost to filtering, which broadens the reflection at a distance.
async function filters(device,target,n,count){
 const code=`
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
 const module=device.createShaderModule({code}),pipe=await device.createComputePipelineAsync({layout:'auto',compute:{module}})
 const level=i=>target.createView({dimension:'2d-array',baseMipLevel:i,mipLevelCount:1})
 const groups=Array.from({length:Math.log2(n)},(_,i)=>device.createBindGroup({layout:pipe.getBindGroupLayout(0),
  entries:[{binding:0,resource:level(i)},{binding:1,resource:level(i+1)}]}))
 return pass=>{
  pass.setPipeline(pipe)
  groups.forEach((group,i)=>{
   const side=Math.max(1,n>>(i+4))
   pass.setBindGroup(0,group);pass.dispatchWorkgroups(side,side,count)
  })
 }
}
