// One workgroup covers a run of 64 vertices belonging to the same actor.
// The first lanes interpolate its joints once, including the transition
// from the last clip. The vertex and index streams feed both cameras.
export const skinKernel=/* wgsl */`
struct Vertex {
 point:array<f32,3>, normal:u32,
 uv:u32, part:u32, weight:u32,
 joints:u32, blink:u32, open:u32
}
struct Actor {
 source:vec4u, // first vertex, count, first index, count
 dest:vec4u, // first vertex, first index, kind, joint count
 model:mat4x4f, previous:mat4x4f,
 beat:vec4f, fade:vec4f, lastBeat:vec4f, lastFade:vec4f,
 grip:mat4x4f, dye:vec4f, who:vec4f,
 capAt:vec4f, room:vec4f, fit:vec4f,
 live:vec4f, was:vec4f, grin:vec4f, wardrobe:array<vec4f,15>
}
struct Pair { now:mat4x4f, last:mat4x4f }
@group(0) @binding(0) var<storage,read> points:array<Vertex>;
@group(0) @binding(1) var<storage,read> corners:array<u32>;
@group(0) @binding(2) var<storage,read> actors:array<Actor>;
@group(0) @binding(3) var<storage,read> bones:array<Pair>;
@group(0) @binding(4) var<storage,read> runs:array<u32>;
@group(0) @binding(5) var<storage,read_write> outPoints:array<u32>;
@group(0) @binding(6) var<storage,read_write> outCorners:array<u32>;
@group(0) @binding(7) var ledger:texture_2d<f32>;

fn readBone(j:u32,x:i32,y:i32)->mat4x4f{
 let p=vec2i(x+i32(j)*3,y);
 return transpose(mat4x4f(textureLoad(ledger,p,0),textureLoad(ledger,p+vec2i(1,0),0),
  textureLoad(ledger,p+vec2i(2,0),0),vec4f(0,0,0,1)));
}
fn sampleBone(j:u32,x:i32,row:f32,count:f32,t:f32)->mat4x4f{
 let n=i32(count);
 let a=(i32(floor(t))%n+n)%n;
 return readBone(j,x,i32(row)+a)*(1.-fract(t))+readBone(j,x,i32(row)+(a+1)%n)*fract(t);
}
fn pose(j:u32,b:vec4f,f:vec4f)->mat4x4f{
 let id=i32(b.x+.5);
 let x=(id%8)*75;
 let m=sampleBone(j,x,f32(id/8),b.y,b.z);
 if(f.w>.002){return m*(1.-f.w)+sampleBone(j,x,f.x,f.y,f.z)*f.w;}
 return m;
}
fn held(m:mat4x4f,kind:u32,grip:mat4x4f)->mat4x4f{
 if(kind==3u){
  return mat4x4f(vec4f(1,0,0,0),vec4f(0,1,0,0),vec4f(0,0,1,0),vec4f((m*vec4f(-.023,-.077,0,1)).xyz,1))*grip;
 }
 return m*grip;
}
fn cap(p:vec3f,at:vec4f,room:vec4f,low:f32)->vec3f{
 let c=cos(at.w);let s=sin(at.w);
 let v=p-at.xyz;
 var q=vec3f(v.x,c*v.y+s*v.z,c*v.z-s*v.y);
 if(q.y<=-.08){return p;}
 let r=length(q.xz/room.xy);
 let slope=select(-room.w*(.3+.7*clamp(q.z/.07,0.,1.)),room.w,room.w>0.);
 if(r>1.&&slope>0.){
  let under=-slope*length(q.xz)*(1.-1./r)-.005;
  q.y=mix(q.y,min(q.y,under),1.-smoothstep(.012,.03,q.y));
 }
 let inside=smoothstep(-low,.02-low*.75,q.y);
 let xz=q.xz*mix(1.,min(1.,1./max(.001,r)),inside);
 let radius=min(1.,length(xz/room.xy));
 q.y=mix(q.y,min(q.y,room.z*sqrt(max(0.,1.-.7*radius*radius))),inside);
 return vec3f(xz.x,c*q.y-s*xz.y,s*q.y+c*xz.y)+at.xyz;
}
fn falloff(p:vec3f)->f32{return exp(-dot(p,p));}
fn express(v:Vertex,part:vec4f,live:vec3f,grin:vec3f,eye:vec4f,look:vec3f)->vec3f{
 let blink=unpack4x8snorm(v.blink).xyz;
 var p=vec3f(v.point[0],v.point[1],v.point[2])+.05*(blink*live.x+unpack4x8snorm(v.open).xyz*live.y);
 if(part.x>254.5&&look.z>0.){
  let side=sign(p.x);
  let q=p-vec3f(side*eye.x,eye.yz);
  if(part.w==8.){
   // The front teeth clear the lip on open vowels only.
   p.y+=.0035*(1.-smoothstep(.08,.34,live.y));
  }else if(part.w==1.){
   // Turn the eyeball about its centre. A small convergence brings
   // both irises onto the person being addressed.
   let turn=look.xy*.67-vec2f(side*.014,.016)*look.z;
   p+=vec3f(-turn*(q.z-.006),dot(turn,q.xy));
  }else if(part.w==3.&&abs(q.z)<.035){
   let brow=falloff((q-vec3f(0,.019,.002))/vec3f(.021,.009,.024));
   p.y+=look.z*brow*(.005*live.y*(1.+side*.2)-.0015*live.x);
   p.y+=blink.y*.003*live.y*look.z;
  }
 }
 if(live.z>.001&&part.x>254.5){
  let m=vec3f(v.point[0],v.point[1],v.point[2])-grin;
  let a=falloff((vec3f(abs(m.x),m.yz)-vec3f(.026,0,.012))/vec3f(.013,.015,.032));
  let b=falloff((vec3f(abs(m.x),m.yz)-vec3f(.037,.029,.02))/vec3f(.018,.018,.034));
  p+=live.z*(vec3f(sign(m.x)*(.0052*a+.0015*b),.0074*a+.0034*b,.0035*a-.0026*b)+.008*blink);
 }
 return p;
}
fn flap(p:vec3f,g:f32,t:f32)->vec4f{
 let beat=smoothstep(-.25,.45,sin(t*(.42+.05*sin(g))+g*2.3));
 let phase=t*(12.5+1.6*sin(g*3.))+g;
 let reach=max(abs(p.x)-.077,0.);let hand=clamp(reach-.26,0.,.2);
 let outer=max(reach-.46,0.)+2.5*hand*hand;let inner=reach-outer;
 let arm=.08+.57*sin(phase)*beat;let fold=beat*max(0.,cos(phase));
 let tip=arm+mix(-.13+.04*sin(t*2.+g),.49*sin(phase-1.1)-.1,beat);
 let span=outer*(1.-.25*fold);
 let angle=mix(arm,tip,hand*5.)*sign(p.x)*smoothstep(0.,.08,reach);
 return vec4f(p+vec3f(sign(p.x)*(inner*cos(arm)+span*cos(tip)-reach),inner*sin(arm)+span*sin(tip)-.022*beat*sin(phase),outer*fold*.46),angle);
}
fn stepBird(p:vec3f,pose:vec4f,axis:vec4f,size:vec3f)->vec3f{
 let h=p.y/size.x;
 let side=sign(dot(p.xz-axis.zw,vec2f(-axis.y,axis.x)));
 let foot=(1.-smoothstep(.11,.36,h))*pose.y;
 let dip=pose.w*smoothstep(.55,.96,h);
 let shift=axis.xy*(pose.x*side*foot*.065+dip*size.z);
 return p+vec3f(shift.x,max(0.,pose.z*side)*.046*foot-dip*size.y,shift.y);
}
var<workgroup> joints:array<Pair,64>;
@compute @workgroup_size(64) fn main(@builtin(workgroup_id) id:vec3u,@builtin(local_invocation_index) lane:u32){
 let run=runs[id.x];
 let index=run>>16u;
 let a=actors[index];
 let kind=a.dest.z;
 if(lane<a.dest.w){
  if(kind==0u||kind==1u){
   let j=select(lane,lane+1u,kind==1u);
   joints[lane]=Pair(a.model*pose(j,a.beat,a.fade),a.previous*pose(j,a.lastBeat,a.lastFade));
  }else if(kind==2u||kind==3u){
   let j=u32(a.who.y);
   joints[0]=Pair(a.model*held(pose(j,a.beat,a.fade),kind,a.grip),a.previous*held(pose(j,a.lastBeat,a.lastFade),kind,a.grip));
  }else if(kind==4u||kind==5u){
   joints[lane]=bones[u32(a.who.y)+lane];
  }else{
   joints[0]=Pair(a.model,a.previous);
  }
 }
 workgroupBarrier();
 let i=(run&65535u)*64u+lane;
 if(i>=a.source.y){return;}
 for(var k=i;k<a.source.w;k+=a.source.y){
  let ids=corners[(a.source.z+k)>>1u];
  outCorners[a.dest.y+k]=a.dest.x+((ids>>((k&1u)*16u))&65535u);
 }
 let v=points[a.source.x+i];
 let part=round(unpack4x8unorm(v.part)*255.);
 var p=vec3f(v.point[0],v.point[1],v.point[2]);var old=p;
 var normal=unpack4x8snorm(v.normal).xyz;
 var pair=joints[0];
 if(kind==0u||kind==1u||kind==4u||kind==5u){
  let ids=(vec4u(v.joints)>>vec4u(0,8,16,24))&vec4u(255);
  let w=unpack4x8unorm(v.weight);
  pair=Pair(joints[ids.x].now*w.x,joints[ids.x].last*w.x);
  for(var k=1u;k<4u;k++){
   if(w[k]>0.){
    pair.now+=joints[ids[k]].now*w[k];
    pair.last+=joints[ids[k]].last*w[k];
   }
  }
 }
 if(kind==1u){
  if(a.fit.w>0.&&part.w>1.5){p=cap(p,a.capAt,a.room,a.fit.w);}
  p+=a.fit.xyz;old=p;
 }else if(kind==4u){
  p=express(v,part,a.live.xyz,a.grin.xyz,a.grip[0],a.beat.xyz);
  old=express(v,part,a.was.xyz,a.grin.xyz,a.grip[0],a.lastBeat.xyz);
  if(a.fit.w>0.&&part.x>254.5&&part.w>1.5&&(part.w<5.5||part.w==7.)){
   let room=select(a.room,a.room*vec4f(.93,.93,.92,1),part.w>3.5);
   p=cap(p,a.capAt,room,a.fit.w);old=cap(old,a.capAt,room,a.fit.w);
  }
 }else if(kind==5u){
  // Cats arch their backs before the joints bend.
  p.y+=bitcast<f32>(v.blink)*a.live.x;old.y+=bitcast<f32>(v.blink)*a.was.x;
 }else if(kind==6u){
  let g=fract(sin(a.who.x*12.9898)*43758.5)*6.283;
  let wing=flap(p,g,a.live.x);
  p=wing.xyz;old=flap(old,g,a.was.x).xyz;
  let c=cos(wing.w);let s=sin(wing.w);
  normal=vec3f(c*normal.x-s*normal.y,c*normal.y+s*normal.x,normal.z);
 }else if(kind==7u){
  p=stepBird(p,a.live,a.capAt,a.room.xyz);old=stepBird(old,a.was,a.capAt,a.room.xyz);
 }
 if((a.live.w!=0.||a.was.w!=0.)&&(kind==0u||kind==4u)&&part.x>1.5&&part.x<254.5&&p.y<.08){
  // Hems trail the leg, then swing through as the foot comes to rest.
  // The same displacement on the last pose belongs in the velocity pass.
  let hem=smoothstep(.08,.44,-p.y)*(1.-smoothstep(.58,.92,-p.y))*(1.-smoothstep(0.,170.,part.w));
  let swing=vec3f(.007,0.,sign(p.x)*.023)*hem;
  p+=swing*a.live.w;old+=swing*a.was.w;
 }
 var world=(pair.now*vec4f(p,1)).xyz;
 var last=(pair.last*vec4f(old,1)).xyz;
 // Only the free tips can lift. Use the previous breeze for motion.
 if(kind==4u&&part.x==255.&&part.w==7.&&a.fit.w==0.){
  let tip=unpack2x16unorm(v.uv).y;
  world+=vec3f(a.fade.x,0.,a.fade.y)*tip*tip;
  last+=vec3f(a.lastFade.x,0.,a.lastFade.y)*tip*tip;
 }
 let n=(pair.now*vec4f(normal,0)).xyz;
 let o=(a.dest.x+i)*11u;
 let delta=last-world;
 outPoints[o]=bitcast<u32>(world.x);
 outPoints[o+1u]=bitcast<u32>(world.y);
 outPoints[o+2u]=bitcast<u32>(world.z);
 outPoints[o+3u]=pack2x16float(delta.xy);
 outPoints[o+4u]=pack2x16float(vec2f(delta.z,f32(index)));
 outPoints[o+5u]=pack2x16float(vec2f(v.point[0],v.point[1]));
 outPoints[o+6u]=pack2x16float(vec2f(v.point[2],0));
 outPoints[o+7u]=pack4x8snorm(vec4f(normalize(n),0));
 outPoints[o+8u]=v.uv;
 outPoints[o+9u]=v.part;
 outPoints[o+10u]=pack4x8unorm(a.dye*unpack4x8unorm(v.blink));
}
`
