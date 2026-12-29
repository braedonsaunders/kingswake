import * as T from 'three'

// What every boat but one's own leaves behind her. Each remembers where her
// stern has been, so the wash bends the way she came, spreads, and dies away;
// it is drawn from above into two maps of the lake about the eye, a fine one
// and one of the wide water beyond, and the lake itself is raised and whitened
// by them. A rowing boat leaves ripples, a paddle steamer two beaten roads.
//
// The maps hold: how much froth, the slope of the water either way, and how
// dark it lies under a hull.
const {sin,cos,min,max,hypot,sqrt,round,abs}=Math
const rows=38,hullRows=5,spans=[210,1900]
export function makeTrails(renderer,quality,u){
 const low=quality==='low',n=low?512:quality==='high'?1024:768,most=low?14:quality==='high'?44:32
 const film=new T.WebGLRenderTarget(n,n*2,{type:T.HalfFloatType,format:T.RGBAFormat,depthBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter,generateMipmaps:false})
 film.texture.name='Wakes'
 const count=most*rows*2,A=new T.BufferAttribute(new Float32Array(count*4),4),B=new T.BufferAttribute(new Float32Array(count*4),4),C=new T.BufferAttribute(new Float32Array(count*3),3),g=new T.BufferGeometry(),index=[]
 for(const q of [A,B,C])q.setUsage(T.DynamicDrawUsage)
 for(let s=0;s<most;s++)for(let i=0;i<rows-1;i++){const a=(s*rows+i)*2;index.push(a,a+2,a+1,a+1,a+2,a+3)}
 g.setAttribute('position',A);g.setAttribute('b',B);g.setAttribute('c',C);g.setIndex(index);g.setDrawRange(0,0)
 const m=new T.RawShaderMaterial({name:'Wakes from above',glslVersion:T.GLSL3,depthTest:false,depthWrite:false,transparent:true,side:T.DoubleSide,
  blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneFactor,
  uniforms:{frame:{value:new T.Vector3()},texel:{value:1},grain:{value:new T.Vector2()},time:u.time},
  // position: x, z, metres to one side, metres behind her bow. b: how old, how
  // hard she was driven, how fast, half her beam. c: her length, wheels, life.
  vertexShader:`precision highp float;in vec4 position,b;in vec3 c;uniform vec3 frame;out vec4 k,q;out vec3 w;out vec2 at;
   void main(){k=vec4(position.zw,b.x,b.y);q=vec4(b.zw,c.x,c.y);w=vec3(c.z,0.,0.);at=position.xy;gl_Position=vec4((position.xy-frame.xy)*frame.z*2.,0.,1.);}`,
  fragmentShader:`precision highp float;in vec4 k,q;in vec3 w;in vec2 at;out vec4 colour;uniform float texel,time;uniform vec2 grain;
   float hash(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
   float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
   float bell(float x){return exp(-x*x);}
   void main(){
    float x=abs(k.x),d=k.y,age=k.z,drive=k.w,v=max(q.x,.3),hb=q.y,L=q.z,wheels=q.w,life=w.x;
    float end=1.-smoothstep(.5,1.,age/life),reach=L*4.5+10.;
    // Her own shape, bow to stern.
    float side=hb*(d<L?pow(smoothstep(-.04,.52,d/L),.7)*(1.-.26*smoothstep(.62,1.,d/L)):.74);
    // The two arms open at the angle all wakes do, whatever makes them.
    float open=side*.92+.335*max(0.,d-.06*L),wave=clamp(.427*v*v,.45,26.),thick=.16+.2*wave+.05*open;
    float off=(x-open)/thick,arm=off>0.?bell(off):bell(off*.42),fade=(1.-smoothstep(.25,1.,d/reach))*smoothstep(-.02,.1,d/L);
    float turn=6.2832/wave;
    float ripple=noise((at+grain)*.48)*2.8;
    float feather=sin(turn*(x*.578-d*.816)+ripple),follow=sin(turn*.667*(d-.3*x*x/max(d,4.))-.6+ripple);
    float lift=min(1.5*pow(hb,.7)*pow(drive,1.25),.42/turn);
    float seen=smoothstep(2.2,4.6,wave/texel);
    float h=lift*fade*seen*(arm*feather+.42*follow*(1.-smoothstep(.45,1.,x/max(open,.1)))*smoothstep(L*.7,L*1.3,d));
    // What she stirs up lies in patches, and stays where it was stirred.
    vec2 p=at+grain;float lump=noise(p*.55)*.55+noise(p*1.7+3.1)*.45,fine=noise(p*4.3);
    float foamy=smoothstep(.1,.38,drive),since=max(0.,age-L/v);
    float wide=hb*.62+.32*sqrt(since)*(.5+.3*hb)+.05*since,behind=smoothstep(L*.9,L*1.03,d);
    float churn=behind*(1.-smoothstep(wide*.62,wide*1.12,x+.5*(lump-.5)*wide));
    churn*=(.6+.6*bell((x-wide*.72)/(wide*.34)))*exp(-since/(2.6+1.8*hb))*(.2+1.5*lump*lump+.45*fine*lump);
    float curl=arm*smoothstep(-.55,.95,feather)*exp(-max(0.,d-.1*L)/(L*.95))*smoothstep(-.02,.05,d/L)*(.2+1.1*fine*lump+.35*fine);
    float skirt=(1.-smoothstep(.0,.2+.13*hb,abs(x-side)))*smoothstep(.0,.08,d/L)*(1.-smoothstep(L*.96,L*1.05,d))*(.4+.6*fine);
    float froth=foamy*(churn*1.3+curl*1.2+skirt*.7);
    if(wheels>.5){
     float after=max(0.,d-L*.5),t=after/v,road=bell((x-hb*.86-.12*t)/(1.+.16*t))*smoothstep(0.,3.,after);
     froth+=drive*2.2*road*exp(-t/10.)*(.12+1.5*lump*lump+.5*fine*lump);h+=.09*drive*road*sin(after*1.35)*exp(-t/5.)*seen;
    }
    // Two waves that meet do not make a wall.
    // Feather the stern shadow. A hard end to the last strip used to
    // print a rectangle even under a stationary paddle boat.
    float shade=(1.-smoothstep(.78,1.,d/L))*(1.-smoothstep(side*.55,side+.95,x))*smoothstep(.0,.16,d/L);
    // A wake should only tilt a facet by a few degrees. In a turn the
    // strip folds over itself and screen derivatives can grow unbounded.
    vec2 slope=vec2(dFdx(h*end),dFdy(h*end))/texel;
    slope*=.29*(.42+.82*lump)/(1.+length(slope)*2.);
    colour=vec4(min(froth*end,1.4),slope,shade);
   }`})
 const mesh=new T.Mesh(g,m);mesh.frustumCulled=false
 const scene=new T.Scene();scene.add(mesh);scene.matrixWorldAutoUpdate=false
 const camera=new T.OrthographicCamera(-1,1,1,-1,0,1),centre=[new T.Vector2(),new T.Vector2()],windows=[new T.Vector3(0,0,1/spans[0]),new T.Vector3(0,0,1/spans[1])]
 Object.assign(u,{trailMap:{value:film.texture},trailNear:{value:windows[0]},trailFar:{value:windows[1]},trailCount:{value:0}})
 const tracks=new Map(),kept=new T.Color(),spot={};let now=0,wiped=true
 // Every boat says where she is, every frame she is drawn. past(age, out): where
 // she was, for those that go by the clock, so a wake is there from the first.
 function pass(id,x,z,yaw,speed,length,beam,{wheels=0,past}={}){
  const dx=sin(yaw),dz=-cos(yaw),v=abs(speed),sx=x-dx*length*.5,sz=z-dz*length*.5,life=11+beam*1.05
  let q=tracks.get(id)
  if(!q||now-q.seen>.6||hypot(sx-q.sx,sz-q.sz)>max(14,v*1.5)){
   q={list:[],s:0,sx,sz,v};tracks.set(id,q)
   if(past&&v>.4)for(let i=22;i>0;i--){
    const age=i*life/23;past(age,spot);const a=spot.x-sin(spot.yaw)*length*.5,b=spot.z+cos(spot.yaw)*length*.5,l=q.list.at(-1)
    if(l&&hypot(a-l.x,b-l.z)>40){q.list.length=0}
    q.s+=l&&q.list.length?hypot(a-l.x,b-l.z):0;q.list.push({x:a,z:b,nx:cos(spot.yaw),nz:sin(spot.yaw),t:now-age,s:q.s,v:abs(spot.speed||0)})
   }
   const l=q.list.at(-1);if(l)q.s+=hypot(sx-l.x,sz-l.z)
  }else q.s+=hypot(sx-q.sx,sz-q.sz)
  Object.assign(q,{x,z,sx,sz,yaw,dx,dz,v,length,beam,life,wheels,seen:now})
  const l=q.list.at(-1),gap=max(.5,life*max(v,q.v)/(rows-hullRows-3));q.v+=(v-q.v)*.05
  if(!l||q.s-l.s>=gap||v<.3&&now-l.t>1.5&&q.s-l.s>.05)q.list.push({x:sx,z:sz,nx:cos(yaw),nz:sin(yaw),t:now,s:q.s,v})
  while(q.list.length&&(q.list[0].t<now-life||q.list.length>rows-hullRows))q.list.shift()
 }
 const drive=(v,L)=>min(.95,v/sqrt(9.81*L))
 function row(o,x,z,nx,nz,W,d,age,v,q){
  const f=drive(v,q.length)
  for(let e=0;e<2;e++){const k=(e?1:-1)*W,i=o+e;A.setXYZW(i,x+nx*k,z+nz*k,k,d);B.setXYZW(i,age,f,v,q.beam*.5);C.setXYZ(i,q.length,q.wheels,q.life)}
 }
 const breadth=(d,v,q)=>{const wave=min(26,max(.45,.427*v*v)),open=q.beam*.46+.335*d,reach=q.length*4.5+10;return max(q.beam*1.1+1.5,(d<reach?open+2.2*(.16+.2*wave+.05*open):q.beam*1.4+3+(q.wheels?6:0)))}
 function update(t,eye){
  now=t;const list=[]
  for(const [id,q] of tracks){if(t-q.seen>.7||t<q.seen-1){tracks.delete(id);continue}q.d=hypot(q.x-eye.x,q.z-eye.z);if(q.d<spans[1]*.56)list.push(q)}
  list.sort((a,b)=>a.d-b.d);list.length=min(list.length,most)
  for(const [i,span] of spans.entries()){const s=span/n*(i?8:4),c=centre[i].set(round(eye.x/s)*s,round(eye.z/s)*s);windows[i].set((eye.x-c.x)/span+.5,(eye.z-c.y)/span+.5,1/span)}
  u.trailCount.value=list.length;if(!list.length){if(wiped)return;wiped=true}else wiped=false
  const ox=round(eye.x/64)*64,oz=round(eye.z/64)*64
  list.forEach((q,s)=>{
   let o=s*rows*2,k=0;const bx=q.x+q.dx*q.length*.5-ox,bz=q.z+q.dz*q.length*.5-oz,nx=cos(q.yaw),nz=sin(q.yaw)
   for(let i=0;i<hullRows;i++,k++){const d=q.length*(i/(hullRows-1)*1.0);row(o,bx-q.dx*d,bz-q.dz*d,nx,nz,breadth(d,q.v,q),d,d/max(q.v,.5),q.v,q);o+=2}
   for(let i=q.list.length-1;i>=0&&k<rows;i--){const l=q.list[i],d=q.length+q.s-l.s;if(q.s-l.s<.02)continue;row(o,l.x-ox,l.z-oz,l.nx,l.nz,breadth(d,l.v,q),d,t-l.t+q.length/max(l.v,.5),l.v,q);o+=2;k++}
   // The rest of her row lies folded up on the last of it.
   for(;k<rows;k++){for(const a of [A,B,C])for(let e=0;e<2;e++)for(let c=0;c<a.itemSize;c++)a.array[(o+e)*a.itemSize+c]=a.array[(o-2+e)*a.itemSize+c];o+=2}
  })
  for(const a of [A,B,C]){a.clearUpdateRanges();a.addUpdateRange(0,list.length*rows*2*a.itemSize);a.needsUpdate=true}
  g.setDrawRange(0,list.length*(rows-1)*6)
  const was=renderer.getRenderTarget(),alpha=renderer.getClearAlpha(),auto=renderer.autoClear;renderer.getClearColor(kept)
  renderer.autoClear=false;renderer.setClearColor(0,0);film.scissorTest=true
  for(let i=0;i<2;i++){
   film.viewport.set(0,i*n,n,n);film.scissor.set(0,i*n,n,n);renderer.setRenderTarget(film);renderer.clear(true,false,false)
   if(!list.length)continue
   m.uniforms.frame.value.set(centre[i].x-ox,centre[i].y-oz,1/spans[i]);m.uniforms.texel.value=spans[i]/n;m.uniforms.grain.value.set((ox%512+512)%512,(oz%512+512)%512)
   renderer.render(scene,camera)
  }
  renderer.setRenderTarget(was);renderer.setClearColor(kept,alpha);renderer.autoClear=auto
 }
 return {pass,update,clear(){tracks.clear()},tracks,film}
}
export const trailsGLSL=`
 uniform sampler2D trailMap;uniform vec3 trailNear,trailFar;uniform int trailCount;
 vec4 trailsAt(vec2 p){
  if(trailCount<1)return vec4(0.);
  vec2 a=p*trailNear.z+trailNear.xy,m=abs(a-.5);float far=smoothstep(.43,.49,max(m.x,m.y));vec4 c=vec4(0.);
  if(far<1.)c=textureLod(trailMap,vec2(a.x,clamp(a.y,.001,.999)*.5),0.)*(1.-far);
  if(far>0.){a=p*trailFar.z+trailFar.xy;m=abs(a-.5);c+=textureLod(trailMap,vec2(a.x,clamp(a.y,.001,.999)*.5+.5),0.)*far*(1.-smoothstep(.44,.49,max(m.x,m.y)));}
  return c;
 }
`
