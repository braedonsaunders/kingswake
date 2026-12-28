import * as T from 'three'
import {beast,another} from './beasts.js'
import {single,has} from './props.js'
import {Mason} from './portsMason.js'

// The two big birds. Each has a body that stands and a body that flies; the
// standing one bends at the neck and the flying one at the shoulder and wrist,
// all of it in the vertex shader.
const {sin,cos,PI,hypot,atan2,min,max,abs,floor,sqrt,exp}=Math,tau=2*PI
const mix=(a,b,t)=>a+(b-a)*t,soft=t=>t<=0?0:t>=1?1:t*t*(3-2*t),wrap=a=>atan2(sin(a),cos(a))
const hash=(a,b=0)=>{const v=sin(a*127.1+b*311.7)*43758.5453;return v-floor(v)}
const forms={
 heron:{stand:'heron',fly:'heronfly',neck:[.8,1.1],pivot:[.8,-.1],back:[.03,-.05,.98],hip:.55,waist:.5,wing:[.1,.52,.32],middle:.72,rate:12.6},
 eagle:{stand:'eagleperch',fly:'eaglefly',neck:[.64,.76],pivot:[.68,-.12],back:[9,8,0],hip:0,waist:.3,wing:[.13,.58,.17],middle:.42,rate:15}
}
const f=v=>v.toFixed(3)
function dressed(kind,key,head,body){
 const p=beast(kind),m=another(p),u={value:new T.Vector4()}
 m.name='Bird · '+key
 m.onBeforeCompile=s=>{
  s.uniforms.pose=u
  s.vertexShader='uniform vec4 pose;\n'+head+s.vertexShader.replace('#include <beginnormal_vertex>',body).replace('#include <begin_vertex>','vec3 transformed=bent;')
 }
 m.customProgramCacheKey=()=>'bird '+key
 return {p,m,u:u.value}
}
const parts=(kind,key,head,body)=>{const d=dressed(kind,key,head,body),o=new T.Mesh(d.p.levels[0],d.m);o.isGoods=true;o.receiveShadow=true;return {...d,o,near(d_){o.geometry=d.p.levels[d_<16?0:d_<60?1:2]}}}
// pose: how far the head is down, where it looks, and the swing of the legs.
const standing=w=>parts(w.stand,w.stand,`vec3 tip(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x,p.y*c+p.z*s,p.z*c-p.y*s);}vec3 swivel(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x*c-p.z*s,p.y,p.x*s+p.z*c);}\n`,`
  vec3 bent=position,objectNormal=normal;
  float neck=smoothstep(${f(w.neck[0])},${f(w.neck[1])},bent.y)*max(smoothstep(${f(w.back[0])},${f(w.back[1])},bent.z),step(${f(w.back[2])},bent.y)),crown=smoothstep(${f(mix(w.neck[0],w.neck[1],.5))},${f(w.neck[1]+.02)},bent.y)*neck;
  vec3 at=vec3(0.,${f(w.pivot[0])},${f(w.pivot[1])});
  bent=at+swivel(bent-at,pose.y*crown);objectNormal=swivel(objectNormal,pose.y*crown);
  bent=at+tip(bent-at,pose.x*neck);objectNormal=tip(objectNormal,pose.x*neck);
  ${w.hip?`float leg=smoothstep(${f(w.hip)},${f(w.hip-.12)},bent.y);bent.z+=leg*(${f(w.hip)}-bent.y)*pose.z*sign(bent.x);bent.y+=leg*max(0.,pose.w*sign(bent.x))*.16*smoothstep(${f(w.hip)},.0,bent.y);`:''}`)
// pose: shoulder, wrist, and how far the wings are drawn in.
const flying=w=>parts(w.fly,w.fly,'',`
  vec3 bent=position,objectNormal=normal;
  float side=sign(position.x),span=abs(position.x),lift=0.;
  if(span>${f(w.wing[0])}&&position.z<${f(w.wing[2])}){
   float arm=min(span,${f(w.wing[1])})-${f(w.wing[0])},hand=max(span-${f(w.wing[1])},0.),b=pose.x+pose.y;
   lift=hand>0.?b:pose.x;
   vec2 q=vec2(${f(w.wing[0])},position.y)+arm*vec2(cos(pose.x),sin(pose.x))*(1.-.3*pose.z)+hand*vec2(cos(b),sin(b))*(1.-.55*pose.z);
   bent=vec3(side*q.x,q.y,position.z+pose.z*(hand*.95-arm*.34));
   float c=cos(lift*side),s=sin(lift*side);objectNormal.xy=vec2(c*normal.x-s*normal.y,s*normal.x+c*normal.y);
  }`)
export function makeBird(kind,{scale=1}={}){
 const w=forms[kind],group=new T.Group(),up=standing(w),air=flying(w)
 group.name=kind;up.o.castShadow=true;air.o.visible=false;group.add(up.o,air.o);group.scale.setScalar(scale)
 const pose={nod:0,turn:0,stride:0,beat:0,power:0,glide:.08,tuck:0,air:false}
 return {group,up:up.o,air:air.o,pose,form:w,
  draw(dt,d){
   const a=pose.air
   up.o.visible=!a&&up.p.ready;air.o.visible=a&&air.p.ready
   if(!a){up.near(d);up.u.set(pose.nod,pose.turn,.42*sin(pose.stride)*(pose.go||0),cos(pose.stride)*(pose.go||0));return}
   air.near(d*.8);pose.beat+=dt*w.rate*(.75+.25*pose.power)
   const s=sin(pose.beat),k=pose.power,late=sin(pose.beat-1.05),rise=max(0,cos(pose.beat))
   air.u.set(mix(pose.glide,.5*s+.12,k),mix(-.1-pose.glide*.4,.62*late-.12,k),max(pose.tuck,rise*.42*k),0)
   air.o.position.y=-.07*s*k
  },
  dispose(){up.m.dispose();air.m.dispose()}
 }
}

// --- the heron
export function makeHeron(h,{chart,g,splash}){
 const bird=makeBird('heron',{scale:1.02+.1*((h.seed*37)%1)}),{group,pose}=bird,S={mode:'stand',t:0,v:0,vy:0,yaw:0,far:0,x:0,y:0,z:0,strike:-9,fish:-9,swayed:0}
 let catch_=null
 if(has('perch')){catch_=single('perch');catch_.scale.setScalar(.34);catch_.visible=false;group.add(catch_)}
 // Which way is out over the lake, and away from whoever that is.
 function away(x,z,foe){
  const a=foe?atan2(x-foe.x,foe.z-z):h.seed*tau
  let best=a,score=-9
  for(const t of [0,.4,-.4,.8,-.8,1.2,-1.2,1.6,-1.6]){let n=-abs(t)*.55;for(const r of [18,40,75,120])n+=chart.height(x+r*sin(a+t),z-r*cos(a+t))<-.2?1:-.6;if(n>score){score=n;best=a+t}}
  return best
 }
 const clear=(x,z)=>{const y=chart.height(x,z);return y<.3?0:y+5}
 return {bird,group,dispose(){bird.dispose()},
  // home: where the round of the shallows has it now.
  tend(home,foe,gap,shy,clock,dt,q,ground){
   const s=S;s.t+=dt
   if(s.mode==='stand'){
    s.x=home.x;s.z=home.z;s.yaw=s.swayed?s.yaw+wrap(home.yaw-s.yaw)*min(1,dt*2):home.yaw;s.swayed=1;s.y=max(-.36,ground(home.x,home.z))
    pose.air=false;pose.go=(pose.go||0)+((home.speed>0?1:0)-(pose.go||0))*min(1,dt*3);pose.stride+=dt*2.6*pose.go
    // Every so often something swims past that ought not to have.
    const n=floor(clock/13+h.seed*50),when=(hash(n,h.seed)*7+2),u=(clock/13+h.seed*50-n)*13-when,catching=hash(n,3+h.seed)<.62&&!pose.go&&home.rest>.5
    let nod=.09*sin(clock*.31+h.seed*8)+.1*pose.go*sin(pose.stride*2)
    if(catching&&u>-1.6&&u<2.6){
     if(u<0)nod=mix(nod,.5,soft((u+1.6)/1.3)) // leans out, slowly
     else if(u<.16)nod=mix(.5,1.62,soft(u/.16));else if(u<.42)nod=1.62;else nod=mix(1.62,-.25,soft((u-.42)/.5))*(1-soft((u-1.3)/1.2))
     if(u>.1&&s.strike!==n){s.strike=n;s.won=hash(n,9)<.7;const r=.62;splash?.(s.x+r*sin(s.yaw),s.z-r*cos(s.yaw),.7);if(hypot(s.x-q.x,s.z-q.z)<60)g.sound?.near('plop',{x:s.x,y:.2,z:s.z},q)}
    }
    const held=catching&&s.strike===n&&s.won&&u>.42&&u<1.75
    if(catch_){catch_.visible=held;if(held){const a=pose.nod,y=1.13-.8,z=-.4+.1;catch_.position.set(0,.8+y*cos(a)+z*sin(a),-.1+z*cos(a)-y*sin(a));catch_.rotation.set(0,PI/2+.2*sin(clock*19),.4*sin(clock*23))}}
    pose.nod+=(nod-pose.nod)*min(1,dt*(u>=0&&u<.42?40:6))
    const b=foe?wrap(atan2(foe.x-s.x,s.z-foe.z)-s.yaw):0,look=gap<shy*2.2?max(-1.5,min(1.5,b)):.55*sin(clock*.17+h.seed*5)*soft(sin(clock*.09+h.seed)*2)
    pose.turn+=(look-pose.turn)*min(1,dt*2.4)
    group.rotation.set(-.52*max(0,pose.nod-.5)/1.12,-s.yaw,0,'YXZ')
    if(gap<shy){
     s.mode='off';s.t=0;s.v=1.5;s.vy=2.6;s.to=away(s.x,s.z,foe);s.y+=.72;s.bend=(hash(clock,2)-.5)*.12
     if(catch_)catch_.visible=false
     const at={x:s.x,y:1,z:s.z};g.sound?.near('heron',at,q);g.sound?.near('wings',at,q);splash?.(s.x,s.z,1.1)
    }
   }else if(s.mode==='off'){
    pose.air=true
    s.v+=(8.6-s.v)*min(1,dt*.8);s.to+=s.bend*dt;const turn=wrap(s.to-s.yaw);s.yaw+=max(-1.6*dt,min(1.6*dt,turn*dt*1.8));s.bank=mix(s.bank||0,max(-.7,min(.7,turn*.8)),min(1,dt*2))
    s.x+=sin(s.yaw)*s.v*dt;s.z-=cos(s.yaw)*s.v*dt
    const want=max(clear(s.x,s.z),clear(s.x+sin(s.yaw)*22,s.z-cos(s.yaw)*22))+3.4+3*h.seed
    s.vy+=(max(-1.5,min(3.2,(want-s.y)*.9))-s.vy)*min(1,dt*1.6);s.y+=s.vy*dt
    pose.power=mix(pose.power,s.t<5||s.vy>.5?1:.35+.65*soft(sin(s.t*.9)*2),min(1,dt*3));pose.glide=.12
    group.rotation.set(max(0,.5-s.t*.35)+s.vy*.06,-s.yaw,-s.bank,'YXZ')
    if(s.t>9&&hypot(s.x-q.x,s.z-q.z)>210||s.t>34){s.mode='gone';s.t=0;s.far=0}
   }else if(s.mode==='gone'){
    s.x=home.x;s.z=home.z;s.y=-50;pose.air=true
    s.far=gap>shy*2.6?s.far+dt:0
    // Back to the same stone, once it is quiet.
    if(s.far>30){s.mode='back';s.t=0;const a=away(home.x,home.z,foe);s.a=a;s.long=15}
   }
   if(s.mode==='back'){
    pose.air=true
    const u=min(1,s.t/s.long),far=(1-u)*(1-u)*.55+(1-u)*.45,r=130*far,b=s.a+.5*(1-u),x=home.x+r*sin(b),z=home.z-r*cos(b),y=mix(ground(home.x,home.z)+.72,13,soft(far*1.4))
    const dx=x-(s.px??x),dz=z-(s.pz??z);if(hypot(dx,dz)>.001)s.yaw=s.yaw+wrap(atan2(dx,-dz)-s.yaw)*min(1,dt*4)
    s.px=x;s.pz=z;s.x=x;s.z=z;s.y=max(y,u<.8?clear(x,z)*.8:0)
    pose.power=u>.86?1:.4*soft(sin(s.t)*2);pose.glide=.16
    group.rotation.set(u>.84?.75*soft((u-.84)/.12):-.05,-s.yaw,0,'YXZ')
    if(u>=1){s.mode='stand';s.px=s.pz=undefined;s.swayed=1;splash?.(s.x,s.z,.8)}
    if(gap<shy&&u>.5){s.mode='off';s.t=0;s.v=5;s.vy=1.5;s.to=away(s.x,s.z,foe);s.bend=.05;s.px=undefined}
   }
   const d=hypot(s.x-q.x,s.z-q.z);group.position.set(s.x,s.y,s.z);group.visible=s.mode!=='gone'&&d<460;bird.draw(dt,d)
   return {x:s.x,y:s.y,z:s.z,d,hidden:s.mode==='gone'}
  }
 }
}

// --- the eagle, her dead pine and her heap of sticks
const pines=[]
function pine(k,palette){
 if(pines[k])return pines[k].clone()
 const b=new Mason(),R=i=>hash(i,k*17+3),H=13.6+k*1.5,tones=[0xb9b2a4,0xaaa294,0xc4bdb0]
 const sway=t=>[.5*t*t*cos(k*2)+.13*sin(t*9+k),0,.5*t*t*sin(k*2)+.13*cos(t*8+k)],at=y=>{const t=y/H,[x,,z]=sway(t);return [x,y,z]}
 const girth=t=>.44*(1-t*.7)+.24*exp(-t*22)
 b.tube('oak',tones[k],Array.from({length:19},(_,i)=>at(-.6+i/18*(H+.6))),t=>girth(max(0,t-.04)),11,p=>.78+.2*hash(floor(p[1]*3),k))
 for(let i=0;i<6;i++){const a=i*tau/6+R(i);b.tube('oak',tones[k],[[.2*sin(a),.75,.2*cos(a)],[.62*sin(a),.18,.62*cos(a)],[1.25*sin(a+.2),-.28,1.25*cos(a+.2)]],t=>.17*(1-t*.7),7)}
 // Limbs, most of them broken off short, silver with weather.
 for(let i=0;i<15;i++){
  const y=mix(3.6,H-1.5,(i+.6*R(i+40))/15),a=i*2.4+R(i)*.9,L=(R(i+9)<.45?.5+R(i+5):1.7+2.1*R(i+5))*(1.12-.45*y/H),lift=-.18+.6*R(i+20),p=at(y),r=.1*(1.2-.5*y/H),line=[]
  for(let j=0;j<6;j++){const t=j/5,q=a+.35*sin(t*3+i)*t;line.push([p[0]+L*t*sin(q),p[1]+L*(lift*t-.22*sin(t*PI)+.18*t*t),p[2]+L*t*cos(q)])}
  b.tube('oak',tones[(i+k)%3],line,t=>r*(1-.72*t)+.008,6)
  if(L>1.6)for(let n=0;n<3;n++){const q=line[2+n],s=a+(n%2?1:-1)*(.7+.5*R(i*3+n)),l=L*(.42-.08*n);b.tube('oak',tones[(i+n)%3],[q,[q[0]+l*.5*sin(s),q[1]+.12*l,q[2]+l*.5*cos(s)],[q[0]+l*sin(s+.2),q[1]+(.3-.4*R(n+i))*l,q[2]+l*cos(s+.2)]],t=>r*.38*(1-.8*t)+.004,5)}
 }
 // The fork that holds the nest up.
 const top=at(H)
 for(let i=0;i<4;i++){const a=i*tau/4+k;b.tube('oak',tones[k],[at(H-1.5),[top[0]+.62*sin(a),H-.75,top[2]+.62*cos(a)],[top[0]+1.04*sin(a),H+.12,top[2]+1.04*cos(a)],[top[0]+1.15*sin(a+.1),H+.75+.7*R(i+60),top[2]+1.15*cos(a+.1)]],t=>.12*(1-.72*t),7)}
 // Every spring she adds a few more.
 const straw=[0x8d7f6a,0x75664f,0xa3957d,0x5f5341]
 for(let i=0;i<190;i++){
  const u=i/190,a=i*2.399+R(i),y=H-.62+.98*u,r=(.5+.6*sqrt(u))*(.86+.22*R(i+100)),l=.36+.5*R(i+200),tilt=(R(i+300)-.5)*.5,turn=a+PI/2+(R(i+400)-.5)*1.1,x=top[0]+r*sin(a),z=top[2]+r*cos(a),dx=l*sin(turn),dz=l*cos(turn)
  b.tube('oak',straw[i%4],[[x-dx,y-l*tilt,z-dz],[x+.05*cos(i),y+.03,z],[x+dx,y+l*tilt,z+dz]],t=>.019*(1-.5*t),4)
 }
 for(let i=0;i<40;i++){const a=i*2.4,r=.62*sqrt(R(i+500)),x=top[0]+r*sin(a),z=top[2]+r*cos(a),q=R(i+510)*tau;b.tube('canvas',0xb9a267,[[x-.24*sin(q),H+.1+.06*R(i),z-.24*cos(q)],[x+.24*sin(q),H+.12,z+.24*cos(q)]],.012,3)}
 const o=b.finish(palette);o.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true;m.geometry.userData.shared=true}});o.userData.H=H;o.userData.top=top;o.name='Eagle pine'
 pines[k]=o;return o.clone()
}
const round=210,leave=78
// Her day, as a string of places she is at so many seconds in. The world clock
// drives it, so everybody on the bay watches the same bird take the same fish.
export function outing(chart,h){
 const {x,z}=h,k=floor(h.seed*3)%3,H=13.6+k*1.5,y=chart.height(x,z)+H
 let lake=null
 for(const deep of [-1.3,-.7])for(let r=46;r<=300&&!lake;r+=14)for(let i=0;i<16&&!lake;i++){const a=(i+h.seed)*tau/16,X=x+r*sin(a),Z=z-r*cos(a);if(chart.height(X,Z)<deep&&chart.height(X+16*sin(a),Z-16*cos(a))<deep)lake={x:X,z:Z,a,r}}
 if(!lake)return null
 const {a,r}=lake,D=[sin(a),-cos(a)],N=[-D[1],D[0]],P=(f,s,Y)=>[x+D[0]*f+N[0]*s,Y,z+D[1]*f+N[1]*s],perch=P(.95,.15,y+.42),keys=[{t:leave,p:perch,power:1,tuck:0}]
 // Each leg takes as long as the wings need for it.
 const add=(p,v,power=0,tuck=0)=>{const l=keys.at(-1);keys.push({t:l.t+hypot(p[0]-l.p[0],p[1]-l.p[1],p[2]-l.p[2])/v,p,power,tuck});return keys.at(-1).t}
 add(P(5,.4,y-.5),3.4,1);add(P(16,1,y-1.2),7,1);add(P(38,-8,y+3),10,1)
 for(let f=72;f<r-26;f+=40)add(P(f,-16,y+6),12,f%80<40?.8:0)
 const C=r+4,w=30,back=max(48,C)
 for(let i=0;i<=15;i++){const b=-PI/2-PI/2+i/15*2.25*tau;add(P(back+w*cos(b),w*sin(b),y+8+14*i/15),12.6,i%6===3?.5:0)}
 add(P(back-14,24,y+22),12,.1,.1);add(P(back-9,9,(y+22)*.62),17,0,1);add(P(r-4,-1,3.4),25,0,.8)
 const dive=add(P(r+3,-6,.42),19,.35,.1)
 add(P(r+14,-16,1.6),12,1);add(P(r+10,-34,4),9.5,1)
 for(let f=r-22;f>34;f-=40)add(P(f,-34,mix(5,y+2,1-f/max(60,r))),10.5,1)
 add(P(26,-20,y+1),10.5,1);add(P(13,-7,y+1.4),8,.7);add(P(5,-1.4,y+1),5.5,1)
 const home=add(perch,2.8,1)
 return {keys,perch,lake,dive,home,call:dive-16,top:y,k}
}
export function onWing(o,t){
 const K=o.keys;if(t<=K[0].t||t>=K.at(-1).t)return null
 let i=1;while(K[i].t<t)i++
 const a=K[i-1],b=K[i],z=K[i-2]||a,y=K[i+1]||b,h=b.t-a.t,u=(t-a.t)/h,u2=u*u,u3=u2*u
 const slope=(p,q)=>[0,1,2].map(j=>(q.p[j]-p.p[j])/(q.t-p.t||1)),m0=slope(z,b),m1=slope(a,y)
 return {p:[0,1,2].map(j=>(2*u3-3*u2+1)*a.p[j]+(u3-2*u2+u)*h*m0[j]+(-2*u3+3*u2)*b.p[j]+(u3-u2)*h*m1[j]),
  v:[0,1,2].map(j=>((6*u2-6*u)*a.p[j]+(3*u2-4*u+1)*h*m0[j]+(6*u-6*u2)*b.p[j]+(3*u2-2*u)*h*m1[j])/h),power:mix(a.power,b.power,u),tuck:mix(a.tuck,b.tuck,u)}
}
export const outingTime=(h,clock)=>((clock+h.seed*round)%round+round)%round
export function makeEagle(h,{chart,g,palette,splash}){
 const o=outing(chart,h),bird=makeBird('eagle',{scale:1.06}),{group,pose}=bird,root=new T.Group(),tree=pine(floor(h.seed*3)%3,palette)
 tree.position.set(h.x,chart.height(h.x,h.z),h.z);root.add(tree,group)
 const fish=has('trout')?single('trout'):null
 if(fish){fish.scale.setScalar(.62);fish.visible=false;root.add(fish)}
 let was=-1,yaw=h.seed*tau,bank=0,vyaw=0
 return {group:root,bird,dispose(){bird.dispose()},
  tend(home,foe,gap,shy,clock,dt,q){
   const t=outingTime(h,clock),on=o&&onWing(o,t),heard=(name,p)=>{if(name!=='eagle'||(g.day??1)>.3)g.sound?.near(name,p,q)};let at
   const passed=x=>was>=0&&was<x&&t>=x&&t-was<2
   if(on){
    const [x,y,z]=on.p,[vx,vy,vz]=on.v,flat=hypot(vx,vz),to=atan2(vx,-vz),turn=wrap(to-yaw);yaw+=turn*min(1,dt*7);vyaw=mix(vyaw,turn*7,min(1,dt*3));bank+=(max(-.95,min(.95,vyaw*flat/14))-bank)*min(1,dt*3)
    pose.air=true;pose.power=on.power;pose.tuck=on.tuck;pose.glide=.1
    const land=soft((t-(o.home-2))/1.6),climb=max(-1.15,min(.5,atan2(vy,flat)));group.position.set(x,y+.42,z);group.rotation.set(mix(climb*.85,.8,land),-yaw,-bank,'YXZ')
    if(passed(o.dive)){splash?.(x,z,2.4);heard('plunge',{x,y:0,z});heard('splash',{x,y:0,z})}
    if(passed(o.call)||passed(o.call-14)||passed(o.dive+6))heard('eagle',{x,y,z})
    if(passed(leave+.1)||passed(o.home-1))heard('wings',{x,y,z})
    if(fish){fish.visible=t>o.dive;if(fish.visible){fish.position.set(x+.1*sin(yaw),y+.02,z-.1*cos(yaw));fish.rotation.set(.12*sin(clock*17)*exp(-(t-o.dive)*.2),-yaw+PI/2,.2*sin(clock*13)*exp(-(t-o.dive)*.2),'YXZ')}}
    at={x,y,z}
   }else{
    // At home: looks about, eats what she caught, looks at you, is not impressed.
    const p=o?o.perch:[h.x,chart.height(h.x,h.z)+14.4,h.z],since=o?t>=o.home?t-o.home:t+round-o.home:999,eating=since>5&&since<62
    pose.air=false;yaw=o?o.lake.a+.35:yaw;group.position.set(...p);group.rotation.set(0,-yaw,0,'YXZ')
    const b=foe?wrap(atan2(foe.x-p[0],p[2]-foe.z)-yaw):0,stare=foe&&gap<46&&sin(clock*.21+h.seed)>-.2
    const look=stare?max(-1.9,min(1.9,b)):1.35*sin(floor(clock*.45+h.seed*9)*2.4),down=eating&&sin(clock*.6)>-.3?1.15+.4*max(0,sin(clock*5)):stare?.42:0
    pose.turn+=((eating&&down?0:look)-pose.turn)*min(1,dt*7);pose.nod+=(down-pose.nod)*min(1,dt*7)
    if(fish){fish.visible=since<62;if(fish.visible){const f=sin(yaw),c=-cos(yaw);fish.position.set(p[0]+.4*f,p[1]+.06,p[2]+.4*c);fish.rotation.set(0,-yaw+.5,PI/2*.9,'YXZ')}}
    if(passed(31)||foe&&gap<26&&passed(60))heard('eagle',{x:p[0],y:p[1]+1,z:p[2]})
    at={x:p[0],y:p[1]+.5,z:p[2]}
   }
   was=t
   const d=hypot(at.x-q.x,at.y-q.y,at.z-q.z);bird.draw(dt,d);group.visible=d<700
   return {...at,d}
  }
 }
}
