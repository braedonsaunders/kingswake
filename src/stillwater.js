import * as T from 'three'
import {weatherGLSL} from './highseasSky.js'
import {echoGLSL} from './light.js'
import {cloudGLSL,cloudUniforms} from './cloudShade.js'
import {foamGLSL} from './foliage.js'
import {chuteGLSL,chuteUniforms} from './whitewater.js'

// Water that is not the lake: ponds and lakes among the hills, rivers on
// their way down, and brooks. The bed is the ground itself, stained darker
// the deeper it lies, so this surface only has to be a mirror with a skin of
// foam where it runs fast.
const vertex=/* glsl */`
 #include <common>
 #include <logdepthbuf_pars_vertex>
 attribute vec4 flow;
 varying vec3 relative;
 varying vec4 run;
 void main(){
  vec4 world=modelMatrix*vec4(position,1.);
  relative=world.xyz-cameraPosition;
  run=flow;
  gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*relative,1.);
  #include <logdepthbuf_vertex>
  // Far hills are drawn with fewer corners than the shore has. Water wins
  // against the bump in front of it, never against a hill.
  float w=gl_Position.w,near=w-min(46.,max(0.,w-50.)*.022);
  if(w>1.)gl_Position.z=(projectionMatrix[3][2]/near-projectionMatrix[2][2])*w;
 }`
const fragment=/* glsl */`
 #include <common>
 uniform float time,energy,brookReach;
 uniform vec2 wind,pattern,driftUV;
 uniform sampler2D ripples;
 ${weatherGLSL}${echoGLSL}${cloudGLSL}${foamGLSL}${chuteGLSL}
 #include <logdepthbuf_pars_fragment>
 varying vec3 relative;
 varying vec4 run;
 void main(){
  #include <logdepthbuf_fragment>
  vec2 p=relative.xz,uv=p+pattern;
  float range=length(relative),wide=run.w,brook=step(wide,14.);
  vec3 eye=-relative/max(range,.001);
  // A pond among trees hardly feels the wind. A big one does.
  float open=smoothstep(90.,900.,wide),rough=(.1+.42*open)*(.45+.55*energy)*(1.-brook*.6);
  vec2 cross_=vec2(-wind.y,wind.x),q=vec2(dot(p,cross_),dot(p,wind))+driftUV;
  vec2 a=texture2D(ripples,q/16.-vec2(.00390625,.07421875)*time).rg-.502,b=texture2D(ripples,q/8.+vec2(.02734375,-.08984375)*time).ba-.502;
  vec2 s=(a*.34+b*.2)*rough;
  vec4 patches=texture2D(turbulence,uv/64.);
  s*=.35+1.3*smoothstep(.35,.7,patches.r);
  vec2 slope=s.x*cross_+s.y*wind;
  float torn=whitewater(p),steep=max(run.z,torn*.1),quick=length(run.xy);
  if(quick>.01){
   // Carry the ripples downstream, fading between two copies of them.
   vec2 way=run.xy*(1.1+5.*steep);
   float t0=fract(time*.5),t1=fract(time*.5+.5),k=abs(1.-2.*t0);
   vec2 c=texture2D(ripples,(uv-way*t0)*.31).rg-.502,d=texture2D(ripples,(uv-way*t1)*.31+.37).rg-.502;
   slope+=mix(c,d,k)*(.13+1.1*steep)*(1.-smoothstep(40.,140.,range));
  }
  vec3 n=normalize(vec3(slope.x,1.,slope.y)),way=reflect(-eye,n);
  way.y=abs(way.y)+.004;
  float facing=saturate(dot(eye,n)),fresnel=.02+.98*pow(1.-facing,5.);
  vec3 mirror=vault(way);
  vec2 heaven=cloudPoint(way);
  float weather=weatherAt(heaven),mass=textureLod(turbulence,heaven+clouds,1.6).r-densityFloor(weather);
  mirror=mix(mirror,mix(cloudShade(),cloudLight(gold*.79),.7)*(.91-.63*weather),smoothstep(-.13,.24,mass)*.7*smoothstep(.04,.238,way.y));
  mirror*=1.-storm*.35;
  // The wood on the far bank, upside down.
  vec2 bearing=normalize(way.xz+vec2(1e-4));
  float spires=texture2D(turbulence,bearing*2.3+.1).r*.6+texture2D(turbulence,bearing*9.).g*.4;
  float height=(7.+13.*spires)/max(10.,wide*.42),lift=way.y/length(way.xz);
  float wood=1.-smoothstep(height*.82,height*1.06+.02,lift);
  mirror=mix(mirror,mix(vec3(.034,.058,.03),vec3(.1,.07,.022),smoothstep(.45,.62,spires))*(.2+.8*day),wood*.9);
  #ifdef ECHO_STEPS
   if(range<240.){
    vec4 seen=echoTrace(relative,way,fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453));
    mirror=mix(mirror,seen.rgb,seen.a*(1.-smoothstep(150.,240.,range)));
   }
  #endif
  float sun=cloudSun(cloudMap,p,length(p),cloudAt.z)*mix(1.,.35,brook)*(1.-.7*storm);
  // Tea-coloured with bark and peat, clearer and bluer where it is wide.
  // Looking straight down there is still a whole sky in every ripple.
  fresnel+=.055*smoothstep(40.,260.,-relative.y);
  vec3 body=mix(vec3(.027,.0185,.0078),vec3(.0052,.0205,.0245),smoothstep(160.,1500.,wide));
  body*=mix(vec3(.084,.183,.291),vec3(1.),day)*(.5+.6*sun);
  float far=max(smoothstep(34.,190.,range),smoothstep(30.,120.,-relative.y)*.92);
  float alpha=mix(clamp(fresnel*1.02+.16,0.,1.),1.,far);
  vec3 colour=(mirror*vec3(.93,.96,1.)*fresnel+body*max(0.,alpha-fresnel))/alpha;
  float gloss=saturate(dot(n,normalize(eye+lightDir))),blur=smoothstep(12.,160.,range);
  sun*=cloudBand.z;
  colour+=radiance*(pow(gloss,mix(1970.,253.,blur))*mix(4.,.5,blur)+pow(gloss,108.)*.1)*sun;
  if(steep>.004){
   // Two copies of the same foam slide downstream, each fading out before it
   // has gone far enough to smear. Dark water shows between the tongues.
   vec2 way=quick>.01?run.xy/quick:wind;
   float t0=fract(time*.5),t1=fract(time*.5+.5),k=abs(1.-2.*t0);
   vec4 lace=texture2D(turbulence,uv/9.),fine=texture2D(turbulence,uv/2.7-way*fract(time*.125)*4.);
   float froth=smoothstep(.012,.1,steep)*smoothstep(.27,.6,lace.r*.55+fine.g*.45)*(1.-.45*smoothstep(120.,500.,range));
   float foam=mix(suds(uv*1.5-way*t0*2.6,vec2(0.),froth*.92),suds(uv*1.5-way*t1*2.6+.41,vec2(0.),froth*.92),k);
   foam*=.35+.65*fine.r;
   colour=mix(colour,vec3(.36,.42,.41)*(.135+.865*day)+radiance*sun*.12,saturate(foam));
   alpha=max(alpha,saturate(foam)*.9);
  }
  // A brook is lost among its own alders long before the hills are.
  alpha*=1.-brook*smoothstep(brookReach*.45,brookReach,range);
  float fog=range*visibility;
  colour=mix(colour,air,1.-exp(-fog*fog));
  gl_FragColor=vec4(colour,alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`

function mesh(geometry,material,x,z){
 const m=new T.Mesh(geometry,material)
 m.position.set(x,0,z);m.updateMatrix();m.matrixAutoUpdate=false
 m.renderOrder=-9
 return m
}
function pack(points,flow,index){
 if(!index.length)return null
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setAttribute('flow',new T.Float32BufferAttribute(flow,4))
 g.setIndex(index);g.computeBoundingSphere()
 return g
}

export function stillWater(scene,chart,uniforms,quality='balanced'){
 const country=(chart.source||chart).country
 if(!country)return Object.assign(()=>{},{stats:()=>({})})
 const material=new T.ShaderMaterial({name:'Ponds and brooks',uniforms:{...uniforms,...cloudUniforms,...chuteUniforms,brookReach:{value:quality==='low'?480:quality==='high'?1050:760}},
  defines:quality==='low'?{}:{ECHO_STEPS:quality==='high'?18:12},vertexShader:vertex,fragmentShader:fragment,
  transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true})
 const root=new T.Group();root.name='Inland waters';root.matrixAutoUpdate=false;root.matrixWorldAutoUpdate=false;scene.add(root);root.updateMatrixWorld(true)
 const span=3072,reach=quality==='low'?5200:quality==='high'?11000:8000,near=quality==='low'?520:quality==='high'?1100:800
 const tiles=new Map(),big=[]
 const tile=(x,z)=>{
  const i=Math.floor(x/span),j=Math.floor(z/span),k=i+4096*j
  let t=tiles.get(k)
  if(!t)tiles.set(k,t={x:(i+.5)*span,z:(j+.5)*span,ponds:[],brooks:[],mesh:null,runs:null})
  return t
 }
 for(const w of country.waters){
  if(w.gone)continue
  const cx=(w.box[0]+w.box[2])/2,cz=(w.box[1]+w.box[3])/2,r=Math.hypot(w.box[2]-w.box[0],w.box[3]-w.box[1])/2
  if(r>1100)big.push({x:cx,z:cz,r,ponds:[w],brooks:[],mesh:null})
  else tile(cx,cz).ponds.push(w)
 }
 for(const s of country.streams){
  const p=s.points
  let from=0
  for(let i=1;i<s.levels.length;i++){
   const t=tile(p[2*i-2],p[2*i-1])
   if(i===s.levels.length-1||tile(p[2*i],p[2*i+1])!==t){t.brooks.push([s,from,i]);from=i}
  }
 }
 const all=[...tiles.values(),...big]
 function* ponds(t){
  const points=[],flow=[],index=[]
  for(const w of t.ponds){
   const base=points.length/3,flat=w.rings.map(p=>{const a=[];for(let i=0;i<p.length;i+=2)a.push(new T.Vector2(p[i]-t.x,p[i+1]-t.z));return a})
   const wide=Math.sqrt(w.area)
   w.rings.forEach((p,r)=>{
    const L=w.levels?.[r],n=p.length/2
    for(let i=0;i<n;i++){
     let dx=0,dz=0,steep=0
     if(L){
      const a=(i+n-2)%n,b=(i+2)%n,l=Math.hypot(p[2*b]-p[2*a],p[2*b+1]-p[2*a+1])||1,fall=(L[a]-L[b])/l
      steep=Math.min(1,Math.abs(fall));dx=(p[2*b]-p[2*a])/l*Math.sign(fall||1);dz=(p[2*b+1]-p[2*a+1])/l*Math.sign(fall||1)
     }
     points.push(p[2*i]-t.x,L?L[i]:w.level,p[2*i+1]-t.z);flow.push(dx,dz,steep,wide)
    }
   })
   for(const f of T.ShapeUtils.triangulateShape(flat[0],flat.slice(1)))index.push(base+f[0],base+f[1],base+f[2])
   yield
  }
  return pack(points,flow,index)
 }
 function* brooks(t){
  const points=[],flow=[],index=[]
  let n=0
  for(const [s,a,b] of t.brooks){
   const p=s.points
   for(let i=a;i<=b;i++){
    const u=Math.max(a,i-1),v=Math.min(b,i+1),l=Math.hypot(p[2*v]-p[2*u],p[2*v+1]-p[2*u+1])||1,dx=(p[2*v]-p[2*u])/l,dz=(p[2*v+1]-p[2*u+1])/l
    const steep=Math.min(1,Math.max(0,s.levels[u]-s.levels[v])/l),k=points.length/3,w=s.half*1.04+.12
    for(const e of [-1,1]){points.push(p[2*i]-t.x-dz*e*w,s.levels[i],p[2*i+1]-t.z+dx*e*w);flow.push(dx,dz,steep,2+s.half*2)}
    if(i>a)index.push(k-2,k,k-1,k-1,k,k+1)
   }
   if(++n%12===0)yield
  }
  return pack(points,flow,index)
 }
 const work=[]
 let px=Infinity,pz=Infinity,first=true
 function drop(t,key){const m=t[key];if(m){root.remove(m);m.geometry.dispose()}t[key]=null}
 function update(camera){
  const {x,z}=camera.position
  if(Math.abs(x-px)+Math.abs(z-pz)>60){
   px=x;pz=z
   for(const t of all){
    const d=Math.hypot(t.x-x,t.z-z)-(t.r||span*.71)
    if(d<reach){if(!t.mesh&&!t.busy&&t.ponds.length){t.busy=true;work.push({t,key:'mesh',d,run:ponds(t)})}}
    else if(d>reach*1.15)drop(t,'mesh')
    if(d<near){if(!t.runs&&!t.on&&t.brooks.length){t.on=true;work.push({t,key:'runs',d:d-400,run:brooks(t)})}}
    else if(d>near*1.6)drop(t,'runs')
   }
   work.sort((a,b)=>b.d-a.d)
  }
  const until=performance.now()+(first?60:.7)
  first=false
  while(work.length&&performance.now()<until){
   const job=work[work.length-1],step=job.run.next()
   if(!step.done)continue
   work.pop()
   job.t[job.key==='mesh'?'busy':'on']=false
   if(!step.value||job.t[job.key])continue
   const m=mesh(step.value,material,job.t.x,job.t.z)
   job.t[job.key]=m;root.add(m);m.updateMatrixWorld(true);m.matrixAutoUpdate=false;m.matrixWorldAutoUpdate=false
  }
 }
 update.stats=()=>({waiting:work.length,drawn:root.children.length})
 update.material=material
 return update
}
