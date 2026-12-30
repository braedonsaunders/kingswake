import * as T from 'three/webgpu'
import {uniform,renderGroup,If,vec3,ivec3,mix,storage,smoothstep} from 'three/tsl'
import {roomAt} from './lightRooms.js'
import {lightData} from './lightField.js'

// The volume wraps in world metres. Moving its boundary only exposes
// probes in the faded margin. One vertical slice gathers a bounce per frame.
function program(width){
 return `
const grid=vec3i(${width},${width/2},${width});
const size=grid*2;
const scale=24./f32(grid.x);
struct Frame {
 clip:mat4x4f,
 corner:vec4f,
 sun:vec4f,
 sky:vec4f,
 controls:vec4f,
 lamps:array<vec4f,20>,
}
@group(0) @binding(0) var<uniform> frame:Frame;
@group(0) @binding(1) var<storage,read_write> voxels:array<atomic<u32>>;
@group(0) @binding(2) var<storage,read> vertices:array<f32>;
@group(0) @binding(3) var<storage,read> colours:array<u32>;
@group(0) @binding(4) var<storage,read> terrain:array<f32>;
@group(0) @binding(5) var sunlight:texture_depth_2d;
@group(0) @binding(6) var<storage,read_write> probes:array<vec4f>;

fn index(p:vec3i)->u32{return u32(p.x+size.x*(p.y+p.z*size.y));}
fn vertex(i:u32)->vec3f{
 return (vec3f(vertices[i],vertices[i+1],vertices[i+2])-frame.corner.xyz)*(2./scale);
}
@compute @workgroup_size(64)
fn walls(@builtin(global_invocation_id) id:vec3u){
 let i=id.x;
 if(i>=u32(frame.corner.w)){return;}
 let a=vertex(i*9u);
 let b=vertex(i*9u+3u);
 let c=vertex(i*9u+6u);
 if(any(min(a,min(b,c))>=vec3f(size))||any(max(a,max(b,c))<vec3f(0.))){return;}
 let u=b-a;
 let v=c-a;
 let normal=cross(u,v);
 if(dot(normal,normal)<.08){return;}
 let tint=colours[i];
 let n=min(64u,u32(ceil(max(length(u),length(v))*1.25)));
 for(var j=0u;j<=n;j++){
  for(var k=0u;k<=n-j;k++){
   let q=vec3i(floor(a+(u*f32(j)+v*f32(k))/f32(n)));
   if(all(q>=vec3i(0))&&all(q<size)){atomicMax(&voxels[index(q)],tint);}
  }
 }
}

fn ground(p:vec3i)->f32{
 let xz=(vec2i(round(frame.corner.xz/scale))+p.xz/2)%grid.x;
 let cell=(xz+grid.x)%grid.x;
 return terrain[cell.x+grid.x*cell.y];
}
fn hit(p:vec3i)->u32{
 if(any(p<vec3i(0))||any(p>=size)){return 0u;}
 let wall=atomicLoad(&voxels[index(p)]);
 if(wall!=0u){return wall;}
 if(frame.corner.y+(f32(p.y)+.5)*(.5*scale)<ground(p)){return 0x586f89u;}
 return 0u;
}

fn sampleLight(p:vec3f,N:vec3f,upper:bool)->vec3f{
 var E=vec3f(0.);
 if(!upper){
  let shadow=frame.clip*vec4f(p+N*.18,1.);
  let texel=vec2i(vec2f(shadow.x,1.-shadow.y)*vec2f(textureDimensions(sunlight)));
  let direct=textureLoad(sunlight,texel,0)>=shadow.z-.0004;
  E=frame.sky.rgb*max(dot(N,frame.sun.xyz),0.)*select(0.,1.,direct);
 }
 for(var j=0u;j<u32(frame.controls.y);j++){
  let room=(u32(frame.controls.z)&(1u<<j))!=0u;
  if(upper && !room){continue;}
  let l=frame.lamps[j];
  let d=l.xyz-p;
  let r=dot(d,d);
  if(r>196.){continue;}
  let mouth=l.w<0.;
  let lamp=mix(vec3f(.73,.37,.15),vec3f(.87,.625,.4),select(0.,frame.controls.w,room));
  let tint=select(lamp,vec3f(.66,.81,1.),mouth);
  let fall=max(dot(N,d)*inverseSqrt(r+.09),.14)/(r+1.8);
  E+=tint*min(5.,abs(l.w)*fall);
 }
 return E*select(1.,frame.controls.w,upper);
}

const ways=array<vec3i,14>(
 vec3i(0,-1,0),vec3i(0,1,0),vec3i(1,0,0),vec3i(-1,0,0),vec3i(0,0,1),vec3i(0,0,-1),
 vec3i(1,-1,0),vec3i(-1,-1,0),vec3i(0,-1,1),vec3i(0,-1,-1),
 vec3i(1,1,0),vec3i(-1,1,0),vec3i(0,1,1),vec3i(0,1,-1)
);
@compute @workgroup_size(8,4)
fn gather(@builtin(global_invocation_id) id:vec3u){
 let q=vec3i(vec2i(id.xy),i32(frame.controls.x));
 if(any(q>=grid)){return;}
 let centre=q*2+1;
 var total=vec3f(0.);
 // From the foot of the wall the brightest limewash is above eye
 // level. Only the lamps in a room need these upward rays.
 let rays=select(10,14,frame.controls.z>0.);
 for(var i=0;i<rays;i++){
  let step=ways[i];
  for(var r=1;r<=12;r++){
   let p=centre+step*r;
   if(any(p<vec3i(0))||any(p>=size)){break;}
   let surface=hit(p);
   if(surface==0u){continue;}
   let at=frame.corner.xyz+vec3f(p)*(.5*scale);
   let colour=unpack4x8unorm(surface).rgb;
   let reflectance=colour*colour;
   let N=-normalize(vec3f(step));
   let E=sampleLight(at+N*(.35*scale),N,i>=10);
   total+=reflectance*E/(1.+.018*f32(r*r));
   break;
  }
 }
 let coord=vec3i(round(frame.corner.xyz/scale))+q;
 let wrapped=(coord%grid+grid)%grid;
 probes[wrapped.x+grid.x*(wrapped.y+grid.y*wrapped.z)]=vec4f(min(total*.23,vec3f(.72,.52,.39)),1.);
}`
}

export function probeGrid(g,faces,quality){
 const width=quality==='high'?24:16,height=width/2,step=24/width
 // The ground already needs all sixteen sampled textures. Interpolate
 // a small read-only buffer instead, and skip the lookup beyond the field.
 const volume=new T.StorageBufferAttribute(width*height*width,4)
 const extent=vec3(24,12,24),map=storage(volume,'vec4',volume.count).toReadOnly()
 const centre=new T.Vector3(),anchor=uniform(centre).setGroup(renderGroup)
 const frame=new Float32Array(32+20*4),land=new Float32Array(width*width)
 const sampled=new Float32Array(frame.length)
 let state,deferred=false,old=-1,slice=0,remaining=0,surveyed=0,version,cave
 function setup(renderer,depth){
  renderer.backend.createStorageAttribute(volume)
  const {backend}=renderer,{device}=backend
  const buffer=(size,usage)=>device.createBuffer({size,usage:usage|GPUBufferUsage.COPY_DST})
  const params=buffer(frame.byteLength,GPUBufferUsage.UNIFORM)
  const terrain=buffer(land.byteLength,GPUBufferUsage.STORAGE)
  const voxels=buffer(4*width*width*height*8,GPUBufferUsage.STORAGE)
  const gpu=faces.upload(device)
  const target=backend.get(volume).buffer
  const module=device.createShaderModule({label:'Reflected light',code:program(width)})
  const out={device,terrain,params,voxels,target}
  async function build(entryPoint,items){
   const pipeline=await device.createComputePipelineAsync({layout:'auto',compute:{module,entryPoint}})
   const entries=items.flatMap((item,binding)=>item?[{binding,resource:item.createView?item.createView({mipLevelCount:1}):{buffer:item}}]:[])
   const group=device.createBindGroup({layout:pipeline.getBindGroupLayout(0),entries})
   return (pass,x,y=1)=>{
    pass.setPipeline(pipeline);pass.setBindGroup(0,group);pass.dispatchWorkgroups(x,y)
   }
  }
  Promise.all([build('walls',[params,voxels,gpu.positions,gpu.colours]),
   build('gather',[params,voxels,null,null,terrain,backend.get(depth).texture,target])]).then(([walls,gather])=>{
   out.walls=walls;out.gather=gather
  })
  return out
 }
 function sources(scene,lights,enabled){
  let n=0,rooms=0
  const night=lightData[26]
  function put(p,w,indoor=false){
   if(!w||n===20||centre.distanceToSquared(p)>24**2)return
   if(indoor)rooms|=1<<n
   frame.set([p.x,p.y,p.z,w],32+4*n++)
  }
  for(const o of scene.children){
   if(o.isPointLight&&o.visible)put(o.position,o.intensity*.68)
   if(o.userData.caveKeep&&o.visible){
    const mouths=o.children[0]?.material?.uniforms?.mouths?.array
    if(mouths)for(const m of mouths)if(m.w>0)put({x:o.position.x+m.x,y:o.position.y+m.y+1,z:o.position.z+m.z},-90*lightData[3])
   }
  }
  if(enabled)for(const l of lights){
   if(n===20)break
   // Match the strength of the clustered light falling on these
   // same surfaces. Keep the room flags in one exact 20-bit integer.
   const inside=night>.01&&roomAt(l,lightData)
   put(l,l.I*Math.max(.48,night)*(inside?1+1.7*night:1),inside)
  }
  frame[30]=rooms;frame[31]=night
  return n
 }
 function update(renderer,eye,sun,lights,enabled,lampsChanged=false){
  if(!state)state=setup(renderer,sun.maps.near.depthTexture)
  if(!state.gather)return
  const {device,params,voxels,terrain,walls,gather,target}=state
  const jump=old<0||centre.distanceToSquared(eye)>64
  // Leave the lamp atlas this frame when its casters change. A moving
  // lantern must not starve the probes, and a new room needs light now.
  deferred=lampsChanged&&!deferred&&!jump
  if(deferred)return
  const moved=jump||centre.distanceToSquared(eye)>step*step*4
  if(moved){
   centre.copy(eye).divideScalar(step).round().multiplyScalar(step)
   if(jump){
    device.queue.writeBuffer(target,0,volume.array)
    slice=0
   }
  }
  frame.set(sun.matrix.value.elements)
  frame.set([centre.x-12,centre.y-6,centre.z-12,faces.count/3],16)
  frame.set(lightData.subarray(0,8),20)
  // Only daylight admitted by a mouth reaches a buried wall.
  if(g.walker?.cave)frame.fill(0,24,27)
  const n=sources(g.scene,lights,enabled),rebuild=moved||old!==faces.revision
  if(moved||version!==g.shore.version||cave!==g.walker?.cave){
   surveyed=0
   version=g.shore.version;cave=g.walker?.cave
  }
  // Stop after a complete sweep in steady light. Compare against the last
  // sweep's starting values so even a slowly moving sun eventually wakes it.
  let changed=rebuild||!surveyed||sampled[29]!==n||sampled[30]!==frame[30]
  for(let i=20;!changed&&i<27;i++)changed=Math.abs(frame[i]-sampled[i])>(i<23?.003:.012)
  for(let i=32;!changed&&i<32+n*4;i++)changed=Math.abs(frame[i]-sampled[i])>(i%4===3?.25:.03)
  frame[28]=slice;frame[29]=n
  if(changed){
   sampled.set(frame)
   remaining=width
  }
  if(!remaining)return
  remaining--
  device.queue.writeBuffer(params,0,frame)
  const wrap=n=>(Math.round(n/step)%width+width)%width,z=(wrap(frame[18])+slice)%width
  if(!(surveyed&1<<slice)){
   const start=wrap(frame[16])
   for(let x=0;x<width;x++){
    land[z*width+(start+x)%width]=cave?-1e5:g.shore.height(frame[16]+(x+.5)*step,frame[18]+(slice+.5)*step)
   }
   device.queue.writeBuffer(terrain,z*width*4,land,z*width,width)
   surveyed|=1<<slice
  }
  const encoder=device.createCommandEncoder()
  if(rebuild){
   old=faces.revision
   faces.upload(device)
   encoder.clearBuffer(voxels)
  }
  const pass=encoder.beginComputePass({label:'Bounced light'})
  if(rebuild&&faces.count)walls(pass,Math.ceil(faces.count/192))
  gather(pass,width/8,height/4)
  pass.end()
  device.queue.submit([encoder.finish()])
  slice=(slice+1)%width
 }
 function sample(at,N){
  const p=at.add(N.mul(step*.56)),q=p.sub(anchor).div(extent).abs()
  const edge=q.x.max(q.y).max(q.z)
  const colour=vec3(0).toVar()
  If(edge.lessThan(.47),()=>{
   const grid=vec3(width,height,width),cell=p.div(extent).fract().mul(grid).add(grid).sub(.5).toVar()
   const f=cell.fract().toVar(),lo=ivec3(cell.mod(grid)).toVar(),hi=ivec3(cell.add(1).mod(grid)).toVar()
   function line(y,z){
    const base=z.mul(height).add(y).mul(width)
    return mix(map.element(base.add(lo.x)).rgb,map.element(base.add(hi.x)).rgb,f.x)
   }
   const layer=z=>mix(line(lo.y,z),line(hi.y,z),f.y)
   colour.assign(mix(layer(lo.z),layer(hi.z),f.z).mul(smoothstep(.29,.47,edge).oneMinus()))
  })
  return colour
 }
 function dispose(){
  volume.dispose();state?.params.destroy();state?.terrain.destroy();state?.voxels.destroy()
 }
 return {sample,update,dispose}
}
