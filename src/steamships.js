import * as T from 'three'
import {ships,steamAt,lagOf,stopped,hull,line,wheelGone} from '../shared/steamers.js'
import {windAt,apparentWind} from '../shared/navy.js'
import {Y0,Y1,Y2,stacks,saloon,office,main,plank,aboard,toWorld,toShip} from '../shared/steamDeck.js'
import {steamship,assemble,nameplate,glows,BEAM,ensign,truck} from './steamship.js'
import {wheel} from '../shared/steamDeck.js'
import {carry} from './optics.js'
import {makeSteamFolk} from './steamFolk.js'
import {timeBoard} from './steamBoard.js'

// The nineteen steamers, wherever the clock has got them to. A few miles off
// there is a smear of smoke; then a white shape; then paddles, bunting, people.
const {sin,cos,PI,abs,min,max,hypot,exp,floor}=Math,smooth=T.MathUtils.smoothstep,puffs=132,steamers=5,wounds=70
// Smoke belongs to the air it was let go in. Every puff is where the funnel was
// when it came out, and has been with the wind since.
function reek(u){
 const g=new T.InstancedBufferGeometry(),q=new T.PlaneGeometry(1,1),n=puffs*steamers+wounds;g.index=q.index;g.attributes={...q.attributes}
 const site=new T.InstancedBufferAttribute(new Float32Array(n*4),4).setUsage(T.DynamicDrawUsage),habit=new T.InstancedBufferAttribute(new Float32Array(n*3),3).setUsage(T.DynamicDrawUsage)
 g.setAttribute('site',site);g.setAttribute('habit',habit);g.instanceCount=0
 const m=new T.ShaderMaterial({name:'Steamer smoke',transparent:true,depthWrite:false,uniforms:{day:u.day,density:{value:0}},
  vertexShader:`attribute vec4 site;attribute vec3 habit;varying vec2 q;varying vec3 k;varying float far;
   void main(){k=habit;float a=habit.y*6.283+habit.x*1.3;q=mat2(cos(a),sin(a),-sin(a),cos(a))*(uv*2.-1.);vec4 e=viewMatrix*vec4(site.xyz,1.);far=length(e.xyz);e.xy+=position.xy*site.w*2.;gl_Position=projectionMatrix*e;}`,
  fragmentShader:`uniform float day,density;varying vec2 q;varying vec3 k;varying float far;
   float h(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
   float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
   void main(){float r=dot(q,q);if(r>1.)discard;vec2 p=q*2.1+k.y*37.;float b=n(p)*.55+n(p*2.3+k.x)*.3+n(p*5.1)*.15;
    float a=(1.-smoothstep(.0,1.,r+.72*(b-.5)))*(1.-smoothstep(.56,1.,r))*k.z*smoothstep(2.,14.,far);
    float shade=max(.06,mix(.18,.57,k.x)+.24*(b-.5)+.07*q.y);
    // Let the blend stage apply opacity after tone mapping. Even the most
    // tenuous wisps used to add light to the night sky.
    vec3 c=shade*mix(vec3(.012,.018,.028),vec3(.67,.65,.62),day);
    a*=exp(-pow(density*far*.55,2.));if(a<.004)discard;gl_FragColor=vec4(c,a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`})
 const mesh=new T.Mesh(g,m);mesh.frustumCulled=false;mesh.renderOrder=7;mesh.name='Steamer smoke';return {mesh,site,habit,m}
}
// Two beaten roads behind the wheels and the long arms of her wash, bent the
// way she came.
const steps=34,wakes=3
function wash(u){
 const g=new T.BufferGeometry(),n=wakes*(steps+1)*2,p=new T.BufferAttribute(new Float32Array(n*3),3).setUsage(T.DynamicDrawUsage),w=new T.BufferAttribute(new Float32Array(n*4),4).setUsage(T.DynamicDrawUsage),idx=[]
 for(let s=0;s<wakes;s++)for(let i=0;i<steps;i++){const a=(s*(steps+1)+i)*2;idx.push(a,a+2,a+1,a+1,a+2,a+3)}
 g.setAttribute('position',p);g.setAttribute('way',w);g.setIndex(idx)
 const m=new T.ShaderMaterial({name:'Steamer wash',transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{time:u.time,day:u.day,density:{value:0}},
  vertexShader:`attribute vec4 way;varying vec4 k;varying float far;void main(){k=way;vec4 e=modelViewMatrix*vec4(position,1.);float L=length(e.xyz);far=L;e.xyz*=1.-min(2.2,.014*L)/max(1.,L);gl_Position=projectionMatrix*e;}`,
  fragmentShader:`uniform float time,day,density;varying vec4 k;varying float far;
   float h(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
   float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
   void main(){
    // k: across in metres, how old, how strong, the metre of lake it is on.
    float x=abs(k.x),a=k.y;vec2 p=vec2(k.x,k.w);
    float g=n(p*vec2(.9,.45))*.45+n(p*vec2(2.3,1.3)+time*.12)*.33+n(p*vec2(7.,4.6)-time*.2)*.22;
    float road=exp(-pow((x-6.2-a*3.)/(1.25+a*5.),2.))*pow(1.-a,1.25);
    float mid=exp(-pow(x/(4.+a*7.),2.))*pow(1.-a,2.2)*.55;
    float arm=exp(-pow((x-7.-a*46.)/(.7+a*2.6),2.))*(1.-smoothstep(.35,1.,a))*.8;
    float f=smoothstep(.5,.9,g+.36*road)*road*1.1+smoothstep(.45,.85,g+.2*mid)*mid+smoothstep(.45,.8,g+.2*arm)*arm;
    float alpha=clamp(f*k.z*smoothstep(0.,.035,a),0.,.86)*exp(-pow(density*far,2.));if(alpha<.004)discard;
    gl_FragColor=vec4(mix(vec3(.05,.07,.1),vec3(.88,.94,.95),.1+.9*day)*(.82+.24*g),alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`})
 const mesh=new T.Mesh(g,m);mesh.frustumCulled=false;mesh.renderOrder=-7;mesh.name='Steamer wash';g.setDrawRange(0,0);return {mesh,p,w,m}
}
// What goes up the pole when a passenger ship has had enough. It was to hand.
function tablecloth(){
 const o=new T.Group(),c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.fillStyle='#f3ecdc';x.fillRect(0,0,64,64)
 x.fillStyle='#b8343455';for(let i=0;i<64;i+=16){x.fillRect(i,0,8,64);x.fillRect(0,i,64,8)}
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(1.5,1);map.anisotropy=4
 const pole=new T.Mesh(new T.CylinderGeometry(.04,.065,5.4,7).translate(0,2.7,0),new T.MeshStandardMaterial({color:0x7a5634,roughness:.8})),g=new T.PlaneGeometry(3.3,2.1,16,8).translate(1.7,4.25,0)
 const cloth=new T.Mesh(g,new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.9}));cloth.castShadow=pole.castShadow=true;const rest=g.attributes.position.array.slice()
 o.add(pole,cloth);o.wave=t=>{const p=g.attributes.position;for(let i=0;i<p.count;i++){const X=rest[i*3],Y=rest[i*3+1],k=X/3.35;p.setXYZ(i,X*(1-.06*k),Y-.16*k*k+.05*k*sin(t*5+X*3),k*.24*sin(t*6.4-X*3.4+Y)+k*.1*sin(t*3.1+Y*2))}p.needsUpdate=true;g.computeVertexNormals()}
 return o
}
// Her colours: the ensign on its staff and a long pennant at the masthead. One
// piece of painted cloth to each house on the lake: a paddle wheel, on white.
const bolts=new Map()
function bolt(colour){
 let m=bolts.get(colour);if(m)return m
 const W=384,H=208,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),tint='#'+new T.Color(colour).getHexString(),gold='#d9a441',cream='#f1e8d4'
 x.fillStyle=tint;x.fillRect(0,0,W,H);x.fillStyle=cream;x.fillRect(0,H*.13,W,H*.075);x.fillRect(0,H*.795,W,H*.075)
 x.beginPath();x.arc(W*.36,H/2,H*.27,0,7);x.fill();x.strokeStyle=tint;x.lineWidth=7;x.beginPath();x.arc(W*.36,H/2,H*.205,0,7);x.stroke();x.lineWidth=5
 for(let i=0;i<10;i++){const a=i*PI/5;x.beginPath();x.moveTo(W*.36,H/2);x.lineTo(W*.36+H*.235*cos(a),H/2+H*.235*sin(a));x.stroke()}
 x.fillStyle=gold;x.beginPath();x.arc(W*.36,H/2,H*.055,0,7);x.fill()
 // The weave, the hem at the staff, and what a season of soot does to the fly.
 for(let i=0;i<W;i+=3){x.fillStyle='rgba(20,14,8,'+(.02+.05*((i*7919)%97)/97)+')';x.fillRect(i,0,1,H)}
 x.fillStyle='rgba(60,42,24,.4)';x.fillRect(0,0,7,H);const soot=x.createLinearGradient(W*.45,0,W,0);soot.addColorStop(0,'rgba(45,38,32,0)');soot.addColorStop(1,'rgba(45,38,32,.3)');x.fillStyle=soot;x.fillRect(0,0,W,H)
 // Cut to a swallow's tail.
 x.globalCompositeOperation='destination-out';x.beginPath();x.moveTo(W+2,-2);x.lineTo(W+2,H+2);x.lineTo(W*.77,H/2);x.closePath();x.fill()
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 bolts.set(colour,m=new T.MeshStandardMaterial({name:'Steamer · colours',map,alphaTest:.5,side:T.DoubleSide,roughness:.86}));return m
}
function colours(colour){
 const o=new T.Group(),list=[];o.name='Colours'
 for(const [at,L,H,n] of [[ensign,3.3,1.8,18],[truck,2.9,.62,14]]){
  const g=new T.PlaneGeometry(L,H,n,5).translate(L/2,-H/2,0),m=new T.Mesh(g,bolt(colour));m.name='Cloth';m.position.set(0,at.y,at.z);o.add(m);list.push({m,g,L,rest:g.attributes.position.array.slice()})
 }
 // Lying down the wind she feels, which is mostly her own.
 o.fly=(t,at)=>{
  const w=apparentWind(at,windAt(t)),k=min(1,w.speed/14),lee=max(-1.95,min(1.95,Math.atan2(sin(w.rel-PI),cos(w.rel-PI))))
  list.forEach(({m,g,L,rest},j)=>{
   m.rotation.y=-PI/2-lee;const p=g.attributes.position,a=t*(4.6+1.5*j)+j*2
   for(let i=0;i<p.count;i++){const X=rest[i*3],Y=rest[i*3+1],e=X/L,limp=(1-k)*.62+.06;p.setXYZ(i,X*(1-.3*limp*e),Y-L*limp*e*e*.75+.045*e*sin(a+X*2.4),max(0,e)**.7*(.2*sin(a*1.1-X*2.7+Y*.8)+.07*sin(a*1.9-X*5+Y*2)))}
   p.needsUpdate=true;g.computeVertexNormals()
  })
 }
 return o
}
export function makeSteamships(scene,chart,g,throng,quality,u){
 const low=quality==='low',root=new T.Group();root.name='Steamers';scene.add(root)
 const smoke=reek(u),foam=wash(u);root.add(smoke.mesh,foam.mesh)
 const list=ships.map(s=>({s,at:{},turn:0,d:1e9,far:null,near:null,rooms:null,shown:false})),past={},v=new T.Vector3()
 const folk=makeSteamFolk(g,throng,quality),times=timeBoard(root,chart,g)
 let kit=null,clock=null,told=false
 const names=new Map(),lead=l=>{let m=names.get(l.s.id);if(!m)names.set(l.s.id,m=nameplate(l.s.name,l.s.round.sash));return m}
 // A clock that never stutters: what the server says, taken gently.
 function now(dt){const t=g.w?.time||0;if(clock===null||abs(t-clock)>.6)clock=t;else clock+=dt+(t-clock-dt)*(1-exp(-dt*1.5));return clock}
 const state=s=>g.w?.province?.steam?.[s.id]
 // Where she is in the picture about to be drawn, for whoever stands on her.
 const pose=(id,dt)=>{if(!told){now(dt);told=true}const l=list.find(l=>l.s.id===id);return l?steamAt(chart,l.s,clock,state(l.s),l.at):null}
 function engine(l,near){
  const e=new T.Group(),w=assemble(near?kit.wheel:kit.wheelFar,l.s.round.sash,{shadow:near&&!low});w.position.set(0,wheel.y,wheel.z);const b=assemble(kit.beam,l.s.round.sash,{shadow:near&&!low});b.position.set(0,BEAM.y,BEAM.z);e.add(w,b);const rods=near?[-1,1].map(f=>{const r=assemble(kit.rod,0);e.add(r);return r}):[]
  return Object.assign(e,{wheel:w,beam:b,rods})
 }
 function build(l,k){
  const c=l.s.round.sash,o=new T.Group();o.name=l.s.name+' · '+k
  if(k==='far'){o.add(assemble(kit.far,c,{shadow:false}));o.engine=engine(l,false);o.add(o.engine)}
  else if(k==='near'){
   o.add(assemble(kit.near,c,{shadow:!low}));o.engine=engine(l,true);o.add(o.engine)
   o.planks=[-1,1].map(f=>{const p=assemble(kit.plank,c,{shadow:!low});p.position.set(f*(plank.x-.35),Y0+.03,plank.z);p.rotation.set(0,f*PI/2,0,'YXZ');p.rails=assemble(kit.rails,c,{shadow:!low});p.add(p.rails);o.add(p);return p});o.blinds=assemble(kit.blinds,c,{shadow:false});o.add(o.blinds)
   carry(o,8.2,Y2+9,24.5,-1)
  }else{o.add(assemble(kit.rooms,c));o.box=assemble(kit.box,c);o.box.position.set(aboard.box.x-.1,Y0,aboard.box.z);o.box.rotation.y=PI/2;o.lid=assemble(kit.lid,c);o.lid.position.set(-.4,.1,.38);o.box.add(o.lid,assemble(kit.loot,c));o.add(o.box)}
  const name=new T.Mesh(kit.letters,lead(l));if(k!=='rooms')o.add(name)
  if(k!=='rooms')o.add(o.colours=colours(c))
  root.add(o);return o
 }
 function drop(l,k){const o=l[k];if(!o)return;o.traverse(q=>{if(q.isBatchedMesh)q.dispose?.();if(q.name==='Fire'||q.name==='Cloth')q.geometry.dispose()});o.removeFromParent();l[k]=null}
 function draw(dt,camera){
  const time=told?clock:now(dt),{x:ex,y:ey,z:ez}=camera.position,reach=low?1700:ey>120?5200:3200
  told=false;kit??=steamship()
  foam.m.uniforms.density.value=smoke.m.uniforms.density.value=scene.fog?.density||0
  for(const l of list){steamAt(chart,l.s,time,state(l.s),l.at);l.d=hypot(l.at.x-ex,l.at.z-ez)}
  const order=list.slice().sort((a,b)=>a.d-b.d),ns_=min(steamers,list.filter(l=>l.d<(low?5000:12000)).length);let ns=0,nw=0,nh=0
  order.forEach((l,i)=>{
   const {at}=l,near=l.d<(l.near?215:190)&&i<2,far=!near&&l.d<reach
   l.turn+=dt*(at.speed||0)/3.35
   if(near&&!l.near)l.near=build(l,'near');if(far&&!l.far)l.far=build(l,'far')
   if(l.near&&!near&&(l.d>400||i>2))drop(l,'near');if(l.far&&l.d>reach+900)drop(l,'far')
   const inside=near&&l.d<62;if(inside&&!l.rooms)l.rooms=build(l,'rooms');if(l.rooms&&!inside)l.d>120?drop(l,'rooms'):l.rooms.visible=false
   if(l.near)l.near.visible=near;if(l.far)l.far.visible=far;if(l.rooms&&inside)l.rooms.visible=true
   for(const o of [l.near,l.far,l.rooms])if(o?.visible){o.position.set(at.x,0,at.z);o.rotation.y=-at.yaw}
   // Past a kilometre a flag is four dots, and four dots do not flap.
   const cloth=(near?l.near:far?l.far:null)?.colours;if(cloth&&(l.d<900||!cloth.set)){cloth.fly(time,at);cloth.set=true}
   const e=(near?l.near:far?l.far:null)?.engine
   if(e){
    const a=l.turn,k=Math.asin(-cos(a)*.95/BEAM.arm);e.wheel.rotation.x=a;e.beam.rotation.x=k
    // One that has been shot to pieces does not hang straight any more.
    const hurt=state(l.s),bad=hurt?.wheel>time;e.wheel.rotation.z=bad?.045*(hurt.side||1):0
    e.rods.forEach((r,j)=>{const f=j?1:-1;r.position.set(0,BEAM.y-f*BEAM.arm*sin(k),BEAM.z+f*BEAM.arm*cos(k));r.rotation.x=j?0:.16*sin(a)})
   }
   if(near){
    const out=at.port&&at.at>4&&at.left>9;l.gang=T.MathUtils.damp(l.gang??(out?1:0),out?1:0,2.2,dt)
    l.near.planks.forEach((p,j)=>{const k=j?l.gang:0;p.rotation.x=(1-k)*-1.42+k*.2;p.rails.visible=k>.6})
    // Beyond a stone's throw nobody has furnished the office.
    l.near.blinds.visible=!(l.rooms&&inside)
   }
   // Smoke.
   if(ns<steamers&&l.d<(low?5000:12000)){
    // Close overlapping puffs at the funnels. Once they have spread, keep
    // every other puff, alternating funnels down the length of the plume.
    const w=windAt(time),life=44,gap=.2,first=floor(time/gap);let j=0
    for(let n=first;j<puffs&&n>first-life/gap;n--){
     const t0=n*gap,age=time-t0,old=n%2===0;if(age>8&&!old)continue
     steamAt(chart,l.s,t0,state(l.s),past);const f=((n>>1)%2+2)%2,p=toWorld(past,stacks[f][0],stacks[f][1]),k=age/life,r=abs(sin(n*12.9898)*43758.5)%1,drift=w.speed*.33*age*(1-.25*k)
     const x=p.x+sin(w.yaw)*drift+(r-.5)*14*k,z=p.z-cos(w.yaw)*drift+sin(n*7.7)*7*k,y=Y2+7.6+(1-exp(-age*.2))*11+age*.12
     const o=(ns*puffs+j)*4;smoke.site.array[o]=x;smoke.site.array[o+1]=y;smoke.site.array[o+2]=z;smoke.site.array[o+3]=1.3+3.2*(1-exp(-age*.55))+age*.34
     const h=(ns*puffs+j)*3;smoke.habit.array[h]=k;smoke.habit.array[h+1]=r;smoke.habit.array[h+2]=(past.port?.22:.67)*(.6+.4*sin(n*.21)**2)*Math.pow(1-k,1.5)*min(1,age*4)*(old?1:1-smooth(age,4,8));j++
    }
    for(;j<puffs;j++)smoke.habit.array[(ns*puffs+j)*3+2]=0
    ns++
   }
   // What a broadside leaves: a column of it, out of the paddle box.
   const b=state(l.s);if(b?.hurt>0&&b.mend>time&&l.d<2600&&!nh){
    const k0=min(1,b.hurt/wheelGone)*(1-smooth(time,b.mend-90,b.mend)),w=windAt(time),life=17;nh=1
    for(let j=0;j<wounds;j++){
     const p=(j+.5)/wounds,turn_=time/life+p,age=(turn_-floor(turn_))*life,n=floor(turn_)*7+j,r=abs(sin(n*12.9898)*43758.5)%1,q=abs(sin(n*78.233)*12543.1)%1,k=age/life,drift=w.speed*.3*age*(.2+.8*k)
     const at0=toWorld(at,(b.side||1)*(5.7+r*1.3),(q-.5)*4.6),o=(puffs*ns_+j)*4,h=(puffs*ns_+j)*3
     smoke.site.array[o]=at0.x+sin(w.yaw)*drift+(r-.5)*3*k;smoke.site.array[o+1]=Y0+1.9+age*1.05+(q-.5)*1.5;smoke.site.array[o+2]=at0.z-cos(w.yaw)*drift+(q-.5)*3*k;smoke.site.array[o+3]=1+age*.4
     smoke.habit.array[h]=.02+.42*k;smoke.habit.array[h+1]=r;smoke.habit.array[h+2]=k0*Math.pow(1-k,1.15)*min(1,age*2.6)
    }
   }
   if(b?.white>time&&(near||far)){l.cloth??=root.add(tablecloth()).children.at(-1);const p=toWorld(at,-2.7,-10);l.cloth.visible=true;l.cloth.position.set(p.x,Y2,p.z);l.cloth.rotation.y=PI/2-windAt(time).yaw;if(near)l.cloth.wave(time)}
   else if(l.cloth)l.cloth.visible=false
   if(nw<wakes&&l.d<1700&&(abs(at.speed)>.4||l.wet>.02)){
    l.wet=T.MathUtils.damp(l.wet??0,min(1,abs(at.speed)/7),.6,dt);const life=26
    for(let j=0;j<=steps;j++){
     const a=(j/steps)**1.4,t0=time-a*life;steamAt(chart,l.s,t0,state(l.s),past);const W=9+a*48,o=(nw*(steps+1)+j)*2
     const back=j?0:3
     for(const f of [0,1]){const q=toWorld(past,(f?1:-1)*W,back+(past.way>0?1:-1)*0),i=(o+f);foam.p.array[i*3]=q.x;foam.p.array[i*3+1]=.06;foam.p.array[i*3+2]=q.z;foam.w.array[i*4]=(f?1:-1)*W;foam.w.array[i*4+1]=a;foam.w.array[i*4+2]=min(1,abs(past.speed)/6)*(j===steps?0:1);foam.w.array[i*4+3]=(past.gone||0)*(past.way||1)}
    }
    nw++
   }
  })
  // Her lamps go where she goes, so they are not in anybody's map of the town.
  const by=order[0];if(by.near?.visible&&by.d<70&&g.lamps){
   const e=toShip(by.at,ex,ez),in_=abs(e.x)<saloon.x&&e.z>saloon.z0&&e.z<saloon.z1&&ey>Y1&&ey<Y2?'saloon':abs(e.x)<main.x&&e.z>office.z0&&e.z<office.z1&&ey<Y1?'office':abs(e.x)<1.7&&e.z>-9.8&&e.z<-6.8&&ey>Y2?'house':'',fl=1+.03*sin(time*11)
   const from=(room,n)=>glows.filter(q=>q[4]===room).map(q=>[hypot(q[0]-e.x,(q[1]-ey)*1.4,q[2]-e.z),q]).sort((a,b)=>a[0]-b[0]).slice(0,n)
   // From outside, the nearest lamp behind the windows counts as well.
   const best=in_?from(in_,4):[...from('',3),...from(ey<Y1?'office':'saloon',1)]
   for(const [d,q] of best){const p=toWorld(by.at,q[0],q[2]);g.lamps.move(p.x,q[1],p.z,q[3]*fl,in_?.55:0)}
  }
  folk.update(dt,list,time,camera);times.update(ex,ez,time)
  smoke.mesh.geometry.instanceCount=ns*puffs+(nh?wounds:0);smoke.site.needsUpdate=smoke.habit.needsUpdate=true
  foam.mesh.geometry.setDrawRange(0,nw*steps*6);foam.p.needsUpdate=foam.w.needsUpdate=true
 }
 const rooms=eye=>{
  const out=[];for(const l of list)if(l.rooms?.visible){const a=-l.at.yaw,add=(x,z,w,d,y0,y1)=>{const p=toWorld(l.at,x,z);out.push({x:p.x,z:p.z,a,w,d,y0,y1})};add(0,(saloon.z0+saloon.z1)/2,saloon.x,(saloon.z1-saloon.z0)/2,Y1-.1,Y2-.1);add(0,(office.z0+office.z1)/2,main.x,(office.z1-office.z0)/2,Y0-.1,Y1-.1)}
  return out
 }
 return {update:draw,rooms,list,folk,times,pose,now:()=>clock,get nearest(){return list.reduce((a,b)=>a.d<b.d?a:b)}}
}
