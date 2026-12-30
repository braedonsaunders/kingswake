// Depth increases away from the camera. Every texel must cover the furthest
// sample in its footprint, including the odd row or column at a mip edge.
export function reduceDepth(first){
 return /* wgsl */`
 @group(0) @binding(0) var src: ${first?'texture_depth_2d':'texture_2d<u32>'};
 @group(0) @binding(1) var dst: texture_storage_2d<r32uint,write>;
 @compute @workgroup_size(8,8) fn main(@builtin(global_invocation_id) id:vec3u){
  let size=textureDimensions(dst);
  if(any(id.xy>=size)){return;}
  // Start at a four-pixel square. This skips one large mip per
  // pyramid and can only make a tiny occluder less likely to hide us.
  let side=${first?4:2}u;
  let end=select(side*id.xy+side,textureDimensions(src),id.xy+1u==size);
  var z=0u;
  for(var y=side*id.y;y<end.y;y++){
   for(var x=side*id.x;x<end.x;x++){
    z=max(z,${first?'bitcast<u32>(textureLoad(src,vec2u(x,y),0))':'textureLoad(src,vec2u(x,y),0).x'});
   }
  }
  textureStore(dst,id.xy,vec4u(z));
 }`
}

export const culling=/* wgsl */`
struct View {
 clip:mat4x4f,
 // Projection scale, vertical pixels, perspective (1) or orthographic (0).
 lens:vec4f,
 depth:vec4f,
}
struct Camera {
 now:View, before:View,
 planes:array<vec4f,6>,
 count:u32, commands:u32, history:u32, shadow:u32,
 late:u32, split:u32, collect:u32,
}
struct Model { sphere:vec4f, pixels:vec4f, start:vec4f, end:vec4f, sun:vec4f }
struct Span { sphere:vec4f, n:u32, first:u32, base:u32, list:u32 }
struct Draw { n:u32, count:atomic<u32>, first:u32, base:u32, instance:u32 }
struct Stats { seen:atomic<u32>, draws:atomic<u32>, triangles:atomic<u32>, recovered:atomic<u32> }
@group(0) @binding(0) var<uniform> view:Camera;
@group(0) @binding(1) var<storage,read> pose:array<mat4x4f>;
@group(0) @binding(2) var<storage,read> objects:array<vec2u>;
@group(0) @binding(3) var<storage,read> models:array<Model>;
@group(0) @binding(4) var<storage,read> spans:array<Span>;
@group(0) @binding(5) var<storage,read_write> draws:array<Draw>;
@group(0) @binding(6) var<storage,read_write> visible:array<u32>;
@group(0) @binding(7) var<storage,read_write> pending:array<u32>;
@group(0) @binding(8) var<storage,read_write> stats:Stats;
@group(0) @binding(9) var previous:texture_2d<u32>;
@group(0) @binding(10) var current:texture_2d<u32>;

@compute @workgroup_size(64) fn reset(@builtin(global_invocation_id) id:vec3u){
 let i=id.x;
 if(i>=view.commands){return;}
 draws[i].n=spans[i].n;
 atomicStore(&draws[i].count,0u);
 draws[i].first=spans[i].first;
 draws[i].base=spans[i].base;
 draws[i].instance=0u;
}

fn inView(s:vec4f)->bool{
 for(var j=0u;j<6u;j++){
  if(dot(view.planes[j],vec4f(s.xyz,1.)) < -s.w){return false;}
 }
 return true;
}

// Project a box around the sphere. If it crosses the near plane or an edge
// of the old picture we cannot prove it hidden, so draw it in the first pass.
fn hidden(s:vec4f,v:View,pyramid:texture_2d<u32>)->bool{
 let c=v.clip*vec4f(s.xyz,1.);
 let w=c.w-s.w*v.lens.w;
 let z=c.z-s.w*v.depth.x;
 if(w<=0. || z<=0.){return false;}
 let centre=c.xy/c.w;
 let reach=(v.lens.xy+abs(centre)*v.lens.w)*s.w/w;
 let uv=centre*vec2f(.5,-.5)+.5;
 let lo=uv-reach*.5;
 let hi=uv+reach*.5;
 if(any(lo<vec2f(0.)) || any(hi>vec2f(1.))){return false;}
 let pixels=v.depth.yz;
 let extent=reach*pixels;
 let level=min(textureNumLevels(pyramid)-1u,u32(ceil(log2(max(4.,max(extent.x,extent.y)))))-2u);
 let scale=pixels/f32(4u<<level);
 let last=textureDimensions(pyramid,level)-1u;
 let a=min(vec2u(lo*scale),last);
 let b=min(vec2u(hi*scale),last);
 if(any(b-a>vec2u(1))){return false;}
 let top=max(textureLoad(pyramid,a,level).x,textureLoad(pyramid,b,level).x);
 let other=max(textureLoad(pyramid,vec2u(a.x,b.y),level).x,textureLoad(pyramid,vec2u(b.x,a.y),level).x);
 return z/w > bitcast<f32>(max(top,other))+.000001;
}

fn world(m:mat4x4f,scale:f32,s:vec4f)->vec4f{
 return vec4f((m*vec4f(s.xyz,1.)).xyz,s.w*scale);
}

@compute @workgroup_size(64) fn main(@builtin(global_invocation_id) id:vec3u){
 let i=id.x;
 if(i>=view.count){return;}
 let late=view.late!=0u;
 if(late && (pending[i]&1u)==0u){return;}
 let obj=objects[i];
 if(obj.y==0u || (view.shadow!=0u && (obj.y&2u)==0u)){return;}
 if(view.split!=0u && ((obj.y&16u)!=0u)!=(view.split==2u)){return;}
 let model=models[obj.x];
 let m=pose[i];
 let scale=max(length(m[0].xyz),max(length(m[1].xyz),length(m[2].xyz)));
 let s=world(m,scale,model.sphere);
 if(!inView(s)){return;}
 let clip=view.now.clip*vec4f(s.xyz,1.);
 let pixels=s.w*view.now.lens.y*view.now.lens.z*.5/max(.0001,clip.w);
 var waiting=0u;
 var seen=false;
 var fade=127u;
 for(var l=0u;l<4u;l++){
  let end=u32(model.end[l]);
  if(end==0u){break;}
  // Two adjacent levels use opposite sides of the same screen door.
  let threshold=select(model.pixels[l],model.sun[l],view.shadow!=0u);
  let mixIn=smoothstep(.94*threshold,1.06*threshold+.00001,pixels);
  if(mixIn==0.){continue;}
  if(mixIn<1.){fade=u32(round(127.*mixIn));}
  for(var d=u32(model.start[l]);d<end;d++){
   let part=spans[d];
   if(part.n==0u){continue;}
   let b=world(m,scale,part.sphere);
   if(!inView(b)){continue;}
   let rejected=view.history!=0u && hidden(b,view.before,previous);
   if(!late && rejected){waiting=1u;continue;}
   if(late && (!rejected || hidden(b,view.now,current))){continue;}
   let slot=atomicAdd(&draws[d].count,1u);
   visible[part.list+slot]=i|(fade<<24u);
   // Only the lab reads these counters. In play, every tree and
   // piece of grass would otherwise contend for the same two words.
   if(view.collect!=0u){
    if(slot==0u){atomicAdd(&stats.draws,1u);}
    atomicAdd(&stats.triangles,part.n/3u);
    seen=true;
   }
  }
  if(mixIn>=1.){break;}
  fade+=128u;
 }
 if(seen && (!late || (pending[i]&2u)==0u)){
  atomicAdd(&stats.seen,1u);
  if(late){atomicAdd(&stats.recovered,1u);}
 }
 if(!late && view.history!=0u){pending[i]=waiting|select(0u,2u,seen);}
}

// One workgroup per indirect draw. Count the runs before overwriting
// the list, keeping the original instance and its level fade together.
// Bound local storage to 8 KiB of rows. In very large crowds each run
// of 1024 is sorted independently. Bins double in depth from 16 metres.
var<workgroup> lanes:array<atomic<u32>,8>;
var<workgroup> rows:array<vec2u,1024>;
var<workgroup> size:u32;
@compute @workgroup_size(64) fn nearFirst(@builtin(workgroup_id) group:vec3u,@builtin(local_invocation_index) lane:u32){
 let d=group.x;
 if(lane==0u){size=atomicLoad(&draws[d].count);}
 let n=workgroupUniformLoad(&size);
 if(n<4u){return;}
 let part=spans[d];
 for(var start=0u;start<n;start+=1024u){
  if(lane<8u){atomicStore(&lanes[lane],0u);}
  workgroupBarrier();
  let run=min(n-start,1024u);
  for(var j=lane;j<run;j+=64u){
   let entry=visible[part.list+start+j];
   let p=pose[entry&0xffffffu]*vec4f(part.sphere.xyz,1.);
   let z=(view.now.clip*vec4f(p.xyz,1.)).w;
   let bin=clamp(i32(firstLeadingBit(u32(max(z,1.))))-3,0,7);
   let rank=atomicAdd(&lanes[bin],1u);
   rows[j]=vec2u(entry,(u32(bin)<<16u)|rank);
  }
  storageBarrier();
  workgroupBarrier();
  var offset=0u;
  if(lane<8u){
   for(var b=0u;b<lane;b++){offset+=atomicLoad(&lanes[b]);}
  }
  workgroupBarrier();
  if(lane<8u){atomicStore(&lanes[lane],offset);}
  workgroupBarrier();
  for(var j=lane;j<run;j+=64u){
   let item=rows[j];
   let index=atomicLoad(&lanes[item.y>>16u])+(item.y&65535u);
   visible[part.list+start+index]=item.x;
  }
  workgroupBarrier();
 }
}`
