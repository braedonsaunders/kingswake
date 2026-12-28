import * as T from 'three'
import {craft,around,whereAt} from '../shared/traffic.js'
import {makeFerries} from './ferries.js'
import {model,silhouette,variants} from './craft.js'
import {oar,dispose} from './boatwright.js'
import {Mason} from './portsMason.js'
import {yard} from './shipwright.js'
import {burning} from './flames.js'
import {stock} from './props.js'
import {outfit} from './wardrobe.js'
import {women} from './throng.js'
import {carry} from './optics.js'
import {seeded} from '../shared/rules.js'

// Everybody else on the water. Close to, a boat is built plank by plank and has
// people in her who row her, mend nets and look up as you go by. Further off she
// is a few hundred triangles, and at night she is a lamp and what the lake makes of it.
const {sin,cos,PI,abs,min,max,hypot,exp,atan2,floor}=Math
const wrap=a=>atan2(sin(a),cos(a)),damp=T.MathUtils.damp,smooth=T.MathUtils.smoothstep
const dyes=[0xffffff,0xf4e6c6,0xb9654a,0xe0ab66,0x9fb6c0,0xe9dcc0,0x9c775c,0xffffff,0xd08c62].map(c=>new T.Color(c))
const cap=90,plainly=new Set(['pedlar','raft','racer'])
const heights={yawl:8.6,skiff:2.1,punt:2.4,canoe:2.2,barge:9.8,raft:8.2,racer:8.2,pedlar:5,packet:10.6,trader:15.4}

function farMaterial(){
 const m=new T.MeshStandardMaterial({name:'Distant boats',vertexColors:true,roughness:.86,side:T.DoubleSide})
 m.onBeforeCompile=s=>{
  s.vertexShader='attribute float cloth;attribute vec3 dye;\n'+s.vertexShader.replace('#include <color_vertex>','#include <color_vertex>\n vColor.rgb*=mix(vec3(1.),dye,cloth);')
  // Sun through the sails.
  s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n normal=normalize(mix(normal,vec3(0.,.35,.6),.18));').replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.rgb*=1.25;')
 }
 m.customProgramCacheKey=()=>'far boats';return m
}
// Her wake, laid on the lake but never swallowed by it.
function wakes(u){
 const g=new T.PlaneGeometry(1,1,1,1).rotateX(-PI/2).translate(0,0,.5),m=new T.ShaderMaterial({name:'Boat wakes',transparent:true,depthWrite:false,uniforms:{time:u.time,day:u.day,density:{value:0},haze:{value:new T.Color()}},
  vertexShader:`attribute vec4 way;varying vec2 q;varying vec4 k;varying float far;void main(){q=vec2(position.x*2.,position.z);k=way;vec4 e=modelViewMatrix*instanceMatrix*vec4(position,1.);far=-e.z;float L=length(e.xyz);e.xyz*=1.-min(1.8,.012*L)/max(1.,L);gl_Position=projectionMatrix*e;}`,
  fragmentShader:`uniform float time,day,density;varying vec2 q;varying vec4 k;varying float far;
   float h(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
   float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
   void main(){
    // k: half width of the sheet, its length, half her beam, how fast.
    vec2 p=vec2(q.x*k.x,q.y*k.y);float a=q.y,x=abs(p.x);
    float grain=n(p*vec2(1.6,.7)+vec2(k.z*7.,-time*.35))*.5+n(p*vec2(3.7,2.1)-time*.2)*.3+n(p*vec2(11.,7.3)+vec2(0.,time*.3))*.2;
    float arm=k.z*.95+p.y*.23,w=.16+.05*p.y;
    float v=exp(-pow((x-arm)/w,2.))*(1.-smoothstep(.1,1.,a))*smoothstep(0.,.03,a);
    float mid=(1.-smoothstep(k.z*.2,k.z*.85+p.y*.05,x))*pow(1.-a,1.7)*smoothstep(0.,.07,a);
    float foam=smoothstep(.4,.82,grain+.22*v)*v+mid*smoothstep(.5,.8,grain+.1)*.8;
    float alpha=clamp(foam*k.w,0.,.85)*exp(-pow(density*far,2.));
    if(alpha<.004)discard;
    gl_FragColor=vec4(mix(vec3(.05,.07,.1),vec3(.86,.93,.95),.12+.88*day),alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`})
 const mesh=new T.InstancedMesh(g,m,cap);mesh.geometry.setAttribute('way',new T.InstancedBufferAttribute(new Float32Array(cap*4),4).setUsage(T.DynamicDrawUsage));mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;mesh.renderOrder=-8;mesh.name='Boat wakes';return mesh
}
// A lamp a mile off is a point with a glow round it, and under it a broken
// yellow road across the water towards whoever is looking.
function lanterns(u){
 const g=new T.InstancedBufferGeometry(),q=new T.PlaneGeometry(1,1);g.index=q.index;g.attributes={...q.attributes};const site=new T.InstancedBufferAttribute(new Float32Array(cap*2*4),4).setUsage(T.DynamicDrawUsage),kind=new T.InstancedBufferAttribute(new Float32Array(cap*2),1);for(let i=0;i<cap*2;i++)kind.setX(i,i%2)
 g.setAttribute('site',site);g.setAttribute('kind',kind);g.instanceCount=0
 const m=new T.ShaderMaterial({name:'Boat lanterns',transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{time:u.time,power:{value:0},density:{value:0}},
  vertexShader:`attribute vec4 site;attribute float kind;varying vec2 q;varying vec2 k;varying float far,by;uniform float time;
   void main(){q=uv*2.-1.;k=vec2(kind,site.w);by=1.;vec3 p=site.xyz;float D=distance(p,cameraPosition);far=D;
    if(kind<.5){vec4 e=viewMatrix*vec4(p,1.);float s=(.34+D*.0062)*(.92+.1*sin(time*9.+site.w*40.));e.xy+=position.xy*s*2.;e.z+=.4;gl_Position=projectionMatrix*e;}
    else{vec2 to=cameraPosition.xz-p.xz;float L=length(to);to/=max(L,.01);float c=max(.5,cameraPosition.y),at=L*p.y/(p.y+c),len=min(L*.8,3.+p.y*3.+L*.22),w=.22+L*.0042;
     vec3 o=vec3(p.x,.09,p.z)+vec3(to.x,0.,to.y)*(at+position.y*len+len*.2)+vec3(-to.y,0.,to.x)*position.x*w*2.;
     // Somebody in the water has it at eye level, and it would fill the lake.
     by=smoothstep(.35,1.3,cameraPosition.y)*smoothstep(1.,7.,distance(o,cameraPosition));
     vec4 e=viewMatrix*vec4(o,1.);e.xyz*=1.-min(.5,1.8/max(1.,length(e.xyz)));gl_Position=projectionMatrix*e;}}`,
  fragmentShader:`uniform float time,power,density;varying vec2 q;varying vec2 k;varying float far,by;
   void main(){float a;if(k.x<.5){float r=dot(q,q);a=max(0.,.05/(r+.05)-.048)*1.25;}
    else{float b=sin(q.y*21.+time*2.1+k.y*30.)*.5+sin(q.y*47.-time*3.3)*.3+.35;a=exp(-q.x*q.x*3.5)*(1.-q.y*q.y)*clamp(b,0.,1.)*.42;}
    a*=by*power*exp(-pow(density*far*.62,2.));if(a<.003)discard;gl_FragColor=vec4(vec3(1.,.56,.2)*a*1.9,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`})
 const mesh=new T.Mesh(g,m);mesh.frustumCulled=false;mesh.renderOrder=6;mesh.name='Boat lanterns';return {mesh,site,material:m}
}
export function makeTraffic(scene,chart,g,throng,quality,u){
 const low=quality==='low',high=quality==='high',reach=low?1500:high?3000:2300,fine=low?90:high?190:140,folk=low?12:high?46:30,close=low?3:high?9:6
 const root=new T.Group();root.name='Traffic';scene.add(root)
 const cloths=new Map(),far=new Map(),stuff=farMaterial(),wake=wakes(u),lamps=lanterns(u),live=new Map();root.add(wake,lamps.mesh)
 const tinted=i=>{let m=cloths.get(i);if(!m){const c=model('yawl',0).root.children.find(o=>o.userData.canvas).material;m=c.clone();m.defines={...c.defines};m.onBeforeCompile=c.onBeforeCompile;m.customProgramCacheKey=c.customProgramCacheKey;m.color.multiply(dyes[i]);cloths.set(i,m)}return m}
 // The oars and paddles that are really in somebody's hands.
 const shaft=(L,o,flip)=>{const b=new Mason();oar(b,[0,0,0],[0,0,L],o);return b.batches.oak.geometry()}
 const blades={pair:[shaft(2.75,{r:.021,wide:.075}),2.75],paddle:[shaft(1.62,{r:.017,wide:.1}),1.62],sweep:[shaft(6.4,{r:.04,wide:.17}),6.4]},held={}
 for(const [k,[geo]] of Object.entries(blades)){const m=held[k]=new T.InstancedMesh(geo,yard().oak,48);m.count=0;m.frustumCulled=false;m.castShadow=!low;m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.name='Oars · '+k;root.add(m)}
 function crowdOf(k){
  let m=far.get(k);if(m)return m
  const geo=silhouette(k);m=new T.InstancedMesh(geo,stuff,64);geo.setAttribute('dye',new T.InstancedBufferAttribute(new Float32Array(192),3).setUsage(T.DynamicDrawUsage));m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.frustumCulled=false;m.count=0;m.name='Far · '+k;root.add(m);far.set(k,m);return m
 }
 const ferries=makeFerries(g,chart,throng);ferries.use(model)
 const list=[],hands=[new T.Vector3(),new T.Vector3()],P=new T.Vector3(),Q=new T.Vector3(),M=new T.Matrix4(),R=new T.Matrix4(),E=new T.Euler(),up=new T.Vector3(),sideways=new T.Vector3(),one=new T.Vector3(1,1,1),quat=new T.Quaternion()
 const frustum=new T.Frustum(),ball=new T.Sphere()
 let wait=0,cx=1e9,cz=1e9
 // Hers is whoever really went, and her deck is what was really carried aboard.
 const laden=o=>{const q=o.line.leg_==='back'?o.line.got:o.line.load;return 4+(q?({wood:1,food:2,stone:3,ore:4}[q.k]||0)*2+(q.n>18?1:0):0)}
 const of=o=>{let l=live.get(o.id);if(l&&l.o!==o&&o.line)l.o=o;if(!l)live.set(o.id,l={o,s:{},ox:0,oz:0,roll:0,shy:0,crew:null,rig:null,seen:0,wave:-99,dye:dyes[plainly.has(o.k)?0:o.line?2:(o.seed*7)%dyes.length],tint:(o.seed*7)%dyes.length,variant:o.line?laden(o):o.seed%variants[o.k],lift:o.seed%60*.1});return l}
 function strip(l){if(l.crew){for(const c of l.crew)c.who.leave();l.crew=null}if(l.rig){dispose(l.rig.goods);l.rig.fire?.geometry.dispose();l.rig.root.removeFromParent();l.rig=null}}
 function rig(l){
  const proto=model(l.o.k,l.variant),r=proto.root.clone(true);r.traverse(o=>{if(o.isMesh){if(o.userData.canvas)o.material=tinted(plainly.has(l.o.k)||l.o.line?0:l.tint);o.castShadow=!low&&o.castShadow}})
  const goods=stock(proto.goods);r.add(goods);let fire=null
  const at=[];if(proto.fire){const [x,y,z]=proto.fire;at.push(['flame',x,y,z,.9,1.1],['flame',x+.2,y,z+.1,.6,.8],['halo',x,y+.5,z,3.2])}if(proto.smoke)at.push(['smoke',...proto.smoke,proto.fire?.7:.3,proto.fire?.25:.05])
  if(at.length){fire=burning(at);r.add(fire)}
  const wick=proto.lamp?burning([['wick',proto.lamp[0],proto.lamp[1],proto.lamp[2],.03,.06],['halo',proto.lamp[0],proto.lamp[1]+.05,proto.lamp[2],1.7]]):null;if(wick)r.add(wick)
  const c=craft[l.o.k],tall=heights[l.o.k];carry(r,max(c.B*.72,tall*.3)+.3,tall,c.L*.62+.4,-.7)
  root.add(r);l.rig={root:r,goods,fire,wick,proto,main:r.getObjectByName('main'),fore:r.getObjectByName('fore'),stowed:r.getObjectByName('stowed')}
 }
 function man(l){
  if(l.o.k==='packet'){
   const sits=l.rig.proto.crew.length-2,r=seeded(l.o.seed*13+5);r();l.gen=ferries.past(l.o,l.time)
   l.crew=l.rig.proto.crew.map((c,i)=>{const s=i<2?{as:c.as,look:outfit(c.as,r),size:1}:ferries.sitter(l.o,i-2,sits,l.gen);return {...c,as:s.as,seat:i-2,who:throng.add({as:s.as,look:s.look,size:s.size,thing:c.prop||null}),phase:0,lag:0}})
   return
  }
  const r=seeded(l.o.seed*13+5);r();const own=l.o.line,q=own&&Object.values(g.hearths||{}).find(d=>d.lines?.[l.o.own])?.folk.find(q=>q.id===own.who)
  l.crew=l.rig.proto.crew.filter((c,i)=>!own||i===(l.s.leg==='home'?2:0)||l.s.leg!=='home'&&i===3).map((c,i)=>{
   if(own&&q&&i===0&&l.s.leg!=='home'){const rr=seeded(q.s||q.id);rr();return {...c,as:q.k,q,who:throng.add({as:q.k,look:outfit(q.k,rr),size:1}),phase:0,lag:0}}
   const lady=women.has(c.as),who=throng.add({as:c.as,look:outfit(c.as,r),size:lady?.95+r()*.04:.98+r()*.05,thing:c.prop||null});if(c.oars)who.offset=0;return {...c,who,phase:r()*7,lag:i*.04}})
 }
 // Every ship that would run somebody down, with the room she takes.
 const hulls=[],knots=[]
 // Ships that lie together, or trade shots, are one thing to a man in a rowing boat:
 // he goes round the lot of them, and he makes up his mind early.
 function knot(){
  knots.length=0;const left=hulls.splice(0)
  while(left.length){
   const pack=[left.pop()]
   for(let i=0;i<pack.length;i++)for(let j=left.length;j--;){const a=pack[i],b=left[j];if(hypot(a.x-b.x,a.z-b.z)<(a.length+b.length)*.5+34)pack.push(left.splice(j,1)[0])}
   if(pack.length<2){hulls.push(pack[0]);continue}
   let x=0,z=0,r=0;for(const q of pack){x+=q.x/pack.length;z+=q.z/pack.length}for(const q of pack)r=max(r,hypot(q.x-x,q.z-z)+q.length*.5)
   knots.push({x,z,r})
  }
 }
 function give(l,dt){
  const c=craft[l.o.k],s=l.s;let push=0,px=0,pz=0,touch=false
  for(const h of knots){
   const dx=s.x+l.ox-h.x,dz=s.z+l.oz-h.z,fx=sin(s.yaw),fz=-cos(s.yaw),a=dx*fx+dz*fz,b=-dx*fz+dz*fx,R=h.r+c.B+9
   if(a>R+c.L||a<-R-110||abs(b)>R)continue
   // Whichever side her own course would have taken her.
   const home=-(s.x-h.x)*fz+(s.z-h.z)*fx,side=l.side??=home<0?-1:1,need=R-b*side;if(need<=0)continue
   const go=min(need,dt*min(9,1.4+need*.32));px+=-fz*side*go;pz+=fx*side*go;push=max(push,go/dt)
  }
  for(const h of hulls){
   const dx=s.x+l.ox-h.x,dz=s.z+l.oz-h.z;if(abs(dx)>230||abs(dz)>230)continue
   const fx=sin(h.yaw),fz=-cos(h.yaw),a=dx*fx+dz*fz,b=-dx*fz+dz*fx,half=h.length/2+c.L*.5,clear=h.beam/2+c.L*.34+1.4,v=max(0,h.speed||0),room=clear+4+v*.55
   if(a<-half-4||a>half+16+v*9||abs(b)>room)continue
   const side=b<0?-1:1,need=room-abs(b),near=a<half+3
   // Right alongside there is no time to be polite about it.
   const go=near&&abs(b)<clear?min(clear-abs(b),dt*max(9,v*1.5)):min(need,dt*min(7,1.2+need*.7))
   px+=-fz*side*go;pz+=fx*side*go;push=max(push,go/dt);
   // One knock from whoever runs into her, and then she settles. Something that
   // only lies alongside does not rock anybody.
   if(near&&abs(b)<clear+1.2){touch=true;if(!l.touch&&v>1){l.bumped=true;l.roll=min(.16,l.roll+.03+v*.012)}}
  }
  l.touch=touch
  return push?[px,pz,push]:null
 }
 function draw(dt,camera,t,time,helm){
  const {x:ex,y:ey,z:ez}=camera.position,day=g.day??1,dark=max(1-smooth(day,.28,.62),(g.fog?.inside||0)*.7),fogged=scene.fog?.density||0
  // Up in the air everything can be seen, so there is more of it to draw.
  const R=reach*(ey>120?1.5:1)
  frustum.setFromProjectionMatrix(M.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  wait-=dt
  if(wait<0||list.more||hypot(ex-cx,ez-cz)>150){around(chart,time,ex,ez,R,list,hypot(ex-cx,ez-cz)>1500?24:2.5);wait=.7;cx=ex;cz=ez}
  hulls.length=0
  if(helm?.vessel&&!helm.yard)for(const s of helm.ships||[])if(s.id>-1000&&!s.boat)hulls.push(s)
  if(helm?.ashore&&g.p?.ship&&!g.p.ship.yard){const s=g.p.ship;hulls.push({x:s.x,z:s.z,yaw:s.yaw,speed:0,length:24,beam:7})}
  for(const q of g.steamers?.list||[])if(q.d<2600)hulls.push({x:q.at.x,z:q.at.z,yaw:q.at.yaw+(q.at.way<0?Math.PI:0),speed:abs(q.at.speed||0),length:47,beam:15})
  if(hulls.length>1)knot();else knots.length=0
  for(const m of far.values())m.count=0
  let nw=0,nl=0;const near=[],way=wake.geometry.attributes.way
  for(const o of list){
   const l=of(o);l.seen=t;whereAt(o,time,l.s);const s=l.s,c=craft[o.k]
   if(o.line){o.line.leg_=s.leg;const v=laden(o);if(v!==l.variant){l.variant=v;if(l.rig)strip(l)}}
   let d=hypot(s.x+l.ox-ex,s.z+l.oz-ez);if(d>R+80){if(l.rig)strip(l);continue}
   // Out of the way, and back on course when it has gone by.
   if(d<520&&(hulls.length||knots.length||l.ox||l.oz)){
    const go=s.pier||s.head&&s.at>8&&s.at<84?null:give(l,dt)
    if(go){const nx=l.ox+go[0],nz=l.oz+go[1];if(chart.height(s.x+nx,s.z+nz)<-c.deep*.55&&chart.water(s.x+nx,s.z+nz)){l.vx=(nx-l.ox)/dt;l.vz=(nz-l.oz)/dt;l.ox=nx;l.oz=nz}l.shy=5}
    else if((l.shy-=dt)<0){const k=1-exp(-dt/13);l.vx=-l.ox*k/dt;l.vz=-l.oz*k/dt;l.ox-=l.ox*k;l.oz-=l.oz*k;if(abs(l.ox)+abs(l.oz)<.05){l.ox=l.oz=0;l.side=undefined}}else l.vx=l.vz=0
   }else l.vx=l.vz=0
   const vx=sin(s.yaw)*(s.speed+.01)+(l.vx||0),vz=-cos(s.yaw)*(s.speed+.01)+(l.vz||0),v=hypot(vx,vz),turn=v>.35?wrap(atan2(vx,-vz)-s.yaw)*smooth(s.speed,.4,2):0
   l.veer=damp(l.veer||0,abs(turn)>2.2?0:turn*.75,1.6,dt);l.yaw=s.yaw+l.veer;l.x=s.x+l.ox;l.z=s.z+l.oz;l.v=damp(l.v??v,v,2,dt);l.d=hypot(l.x-ex,l.z-ez,(ey-2)*.8)
   if(l.d<fine+(l.rig?14:0))near.push(l);else{
    if(l.rig)strip(l)
    if(l.d<R){ball.center.set(l.x,3,l.z);ball.radius=c.L*.9;if(frustum.intersectsSphere(ball)){
     const m=crowdOf(o.k);if(m.count<64){E.set(0,-l.yaw,.03*sin(t*.9+l.lift)+(o.v>3?.05*s.way:0),'YXZ');M.makeRotationFromEuler(E);const k=1+.55*smooth(l.d,350,1700);M.scale(Q.set(k,k,k));M.setPosition(l.x,.04*sin(t*1.3+l.lift),l.z);m.setMatrixAt(m.count,M);m.geometry.attributes.dye.setXYZ(m.count++,l.dye.r,l.dye.g,l.dye.b)}}}
   }
   const w=smooth(l.v,.7,4.4);if(w>.04&&nw<cap&&l.d<R*.8){const len=c.L*1.1+l.v*8.5,wide=c.B*.5+len*.29+1;M.compose(P.set(l.x-sin(l.yaw)*c.L*.4,0,l.z+cos(l.yaw)*c.L*.4),quat.setFromAxisAngle(up.set(0,1,0),-l.yaw),Q.set(wide*2,1,len));wake.setMatrixAt(nw,M);way.setXYZW(nw++,wide,len,c.B*.5,w*(l.d<fine?.8:1))}
   if(dark>.01&&nl<cap&&(o.seed%5||s.stop||!o.sails)){const h=l.rig?.proto.lamp||[0,o.k==='trader'?4.2:o.k==='canoe'?1.1:1.9,c.L*.4],q=cos(l.yaw),e=sin(l.yaw);for(let i=0;i<2;i++)lamps.site.setXYZW(nl*2+i,l.x+q*h[0]-e*h[2],h[1]+.05,l.z+e*h[0]+q*h[2],(o.seed%97)/97);nl++}
  }
  wake.count=nw;wake.visible=nw>0;if(nw){wake.instanceMatrix.needsUpdate=true;way.needsUpdate=true}wake.material.uniforms.density.value=fogged
  lamps.mesh.geometry.instanceCount=nl*2;lamps.mesh.visible=nl>0;if(nl)lamps.site.needsUpdate=true;lamps.material.uniforms.power.value=dark;lamps.material.uniforms.density.value=fogged
  for(const m of far.values()){m.visible=m.count>0;if(m.count){m.instanceMatrix.needsUpdate=true;m.geometry.attributes.dye.needsUpdate=true}}
  close_(near,dt,camera,t,time,day);ferries.update(dt,camera,time,live,root)
  for(const [id,l] of live)if(l.seen<t-3||l.seen>t+1){strip(l);live.delete(id)}
  api.near=near
 }
 function close_(near,dt,camera,t,time,day){
  near.sort((a,b)=>a.d-b.d)
  // Two boats with the same idea keep off one another.
  for(let i=0;i<near.length;i++)for(let j=0;j<i;j++){const a=near[i],b=near[j];if(floor(a.o.id/8)===floor(b.o.id/8))continue;const dx=a.x-b.x,dz=a.z-b.z,D=hypot(dx,dz)||1,want=(craft[a.o.k].L+craft[b.o.k].L)*.46+1.5;if(D<want){const k=min(1,want-D)*dt*1.4/D;a.ox+=dx*k;a.oz+=dz*k;b.ox-=dx*k;b.oz-=dz*k;a.shy=b.shy=2}}
  let built=0,people=0;for(const m of Object.values(held))m.count=0
  near.forEach((l,i)=>{
   const {o,s}=l,c=craft[o.k];if(i>=close+(l.rig?1:0)){if(l.rig)strip(l);far_(l,t);return}
   if(!l.rig){if(built++){far_(l,t);return}rig(l)}
   const wave=g.seaWave,f=cos(l.yaw),e=sin(l.yaw),h=(X,Z)=>(wave?.(l.x+f*X-e*Z,l.z+e*X+f*Z,t)||0),a=h(0,-c.L*.36),b=h(0,c.L*.36),q=h(-c.B*.5,0),p=h(c.B*.5,0),heavy=c.L>12?.55:.85
   l.roll*=exp(-dt*.7);const sail=o.k==='yawl'||o.k==='racer'||o.k==='packet'||o.k==='trader'
   const pitch=atan2(a-b,c.L*.72)*heavy+.012*sin(t*1.1+l.lift),roll=atan2(p-q,c.B)*heavy*.6+.022*sin(t*1.27+l.lift)+(sail?-.075*s.way*(o.k==='racer'?1.9:1):0)+l.roll*sin(t*5.2),y=(a+b+p+q)/4*(c.L>12?.7:1)
   const r=l.rig.root;r.position.set(l.x,y,l.z);r.rotation.set(pitch,-l.yaw,roll,'YXZ');r.updateMatrixWorld(true)
   if(l.rig.wick)l.rig.wick.visible=day<.75
   // She lowers her sails coming in, and hoists them again on the way out.
   if(l.rig.main){
    const want=s.stop||s.head&&s.at>9&&s.at<74||s.way<.2?1:0;l.furl=l.furl===undefined?want:max(0,min(1,l.furl+(want?dt:-dt)/3.4));const k=l.furl*l.furl*(3-2*l.furl),{main,fore,stowed}=l.rig
    main.visible=fore.visible=k<.985;stowed.visible=k>.8;main.scale.y=1-k*.93;main.position.y=2.4*k*.93;fore.scale.y=1-k*.95;fore.position.y=1.62*k*.95
   }
   l.time=time;if(l.crew&&o.k==='packet'&&l.gen!==ferries.past(o,time)){for(const w of l.crew)w.who.leave();l.crew=null}
   if(l.crew&&o.line&&l.leg!==s.leg){for(const w of l.crew)w.who.leave();l.crew=null}
   if(people<folk&&l.d<fine*.96){if(!l.crew){man(l);l.leg=s.leg}people+=l.crew.length}else if(l.crew){for(const w of l.crew)w.who.leave();l.crew=null}
   if(!l.crew)return
   const me=g.walker||g.helm?.vessel,dist=me?hypot(l.x-me.x,l.z-me.z):1e9
   if(dist<62&&t-l.wave>46&&t>l.wave+4){l.wave=t;l.who=o.seed%l.crew.length;api.hail?.(l)}
   const going=s.way>.12
   l.crew.forEach((w,i)=>{
    if(w.seat>=0&&ferries.busy(o,time,w.seat,l.crew.length-2)){w.who.hide();return}
    P.set(w.x,w.y,w.z).applyMatrix4(r.matrixWorld)
    let clip=going?w.go:w.stop;if(t-l.wave<3.6&&i===l.who&&!w.oars)clip=/sit|dangle/.test(clip)?'ahoy':'wave'
    const y=P.y+(w.dy&&clip==='sit'?w.dy:0),yaw=-l.yaw+w.a,run=w.oars?t+l.lift-w.lag:t
    w.who.put(P.x,y,P.z,yaw,clip,run,clip===w.go||clip===w.stop?w.prop||null:null)
    if(w.oars&&going&&l.d<fine*.8)oars(l,w,r)
   })
  })
  for(const m of Object.values(held)){m.visible=m.count>0;if(m.count)m.instanceMatrix.needsUpdate=true}
 }
 // Still waiting for her turn to be built: she keeps her distant look.
 function far_(l,t){const m=crowdOf(l.o.k);if(m.count>=64)return;E.set(0,-l.yaw,.02*sin(t+l.lift),'YXZ');M.makeRotationFromEuler(E);M.setPosition(l.x,.04*sin(t*1.3+l.lift),l.z);m.setMatrixAt(m.count,M);m.geometry.attributes.dye.setXYZ(m.count++,l.dye.r,l.dye.g,l.dye.b);m.visible=true;m.instanceMatrix.needsUpdate=true;m.geometry.attributes.dye.needsUpdate=true}
 function lay(m,from,to,L){
  if(m.count>=48)return
  const z=Q.subVectors(to,from).normalize();sideways.crossVectors(up.set(0,1,0),z).normalize();up.crossVectors(z,sideways);M.makeBasis(sideways,up,z);M.setPosition(from);m.setMatrixAt(m.count++,M)
 }
 const A=new T.Vector3(),B=new T.Vector3()
 function oars(l,w,r){
  const who=w.who,c=cos(who.a),s=sin(who.a),there=(v,o)=>o.set(who.x+c*v.x+s*v.z,who.y+v.y,who.z-s*v.x+c*v.z)
  if(!throng.palm(who,1,hands[0])||!throng.palm(who,-1,hands[1]))return
  if(w.oars==='pair')for(const i of [0,1]){there(hands[i],A);const side=(w.a?-1:1)*(i?-1:1);B.set(side*w.pin[0],w.pin[1],w.pin[2]).applyMatrix4(r.matrixWorld);Q.subVectors(B,A).normalize();A.addScaledVector(Q,-.08);lay(held.pair,A,B,2.75)}
  else if(w.oars==='paddle'){const lowHand=w.side>0?0:1;there(hands[1-lowHand],A);there(hands[lowHand],B);lay(held.paddle,A,B,1.62)}
  else{there(hands[0],A);there(hands[1],B);A.add(B).multiplyScalar(.5);B.set(...w.pin).applyMatrix4(r.matrixWorld);lay(held.sweep,A,B,6.4)}
 }
 const api={update:draw,near:[],live,list,root,hail:null,ferries,
  // The moving boats close by, for whatever paints the wakes.
  wakes(x,z){return api.near.filter(l=>l.v>.3&&hypot(l.x-x,l.z-z)<200).slice(0,5).map(l=>({id:'t'+l.o.id,boat:true,x:l.x,z:l.z,yaw:l.yaw,speed:l.v*1.3,length:craft[l.o.k].L,beam:craft[l.o.k].B}))},
  find(kind,x,z,time){const all=around(chart,time,x,z,6000,[]);let best=null,d=1e9;for(const o of all)if(o.k===kind){const s=whereAt(o,time),r=hypot(s.x-x,s.z-z);if(r<d){d=r;best={o,s}}}return best}
 }
 return api
}
