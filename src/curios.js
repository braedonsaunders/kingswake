import * as T from 'three'
import {Mason,tau,brass,iron} from './portsMason.js'
import {boulder,log,rubble,rowboat,dock,cabin,bench,tent,campfire,sign,shingles,peeled,grey} from './backwoods.js'
import {hash,norm,mix,lathe} from './timbers.js'
import {bough} from './foliage.js'
import {plant} from './portsGreens.js'
import {makeFolk} from './folk.js'
import {makeBeast,known} from './beasts.js'
import {has} from './props.js'
import {chessBoard,lureTree} from '../shared/curios.js'
const {sin,cos,PI,abs,min,max,round,floor,hypot}=Math
const bone=0xd6d0c6,bark=0xefe6da,daisy=4,hosta=10,foxglove=9,marigold=2,box=14

// A trunk that has had a long life, along points, with stubs and limbs.
function trunk(b,pts,r0,r1,{tint=bark,sides=11,roots=5,ground}={}){
 b.tube('bark',tint,pts,t=>r0+(r1-r0)*t+(t<.12?r0*.55*(1-t/.12)**2:0),sides,p=>.72+.28*min(1,max(0,p[1])*.8))
 const [x,y,z]=pts[0]
 for(let i=0;i<roots;i++){const a=i*tau/roots+.4,L=r0*(3+1.6*hash(i,2)),q=[x+L*sin(a),0,z+L*cos(a)];q[1]=(ground?ground(q[0],q[2]):y)-.07;b.tube('bark',tint,[[x+r0*.5*sin(a),y+r0*.9,z+r0*.5*cos(a)],[x+L*.5*sin(a),mix([0,y,0],[0,q[1],0],.55)[1]+r0*.28,z+L*.5*cos(a)],q],t=>r0*(.42-.32*t),7,()=>.75)}
}
const limb=(b,pts,r,{tint=bark}={})=>b.tube('bark',tint,pts,t=>r*(1-.78*t),7,()=>.85)
// Needles in clumps along a limb, leaning the way the wind goes.
function needles(b,p,q,n,s,seed=1){
 const d=norm([q[0]-p[0],q[1]-p[1],q[2]-p[2]])
 for(let i=0;i<n;i++){
  const t=.3+.7*(i+.5)/n,from=mix(p,q,t),a=i*2.4+seed,side=[cos(a),.25*sin(a*1.7),sin(a)],up=.35+.4*hash(i,seed),dir=norm([d[0]*.8+side[0]*.9,up,d[2]*.8+side[2]*.9]),L=s*(.8+.5*hash(i,seed+3)),to=from.map((v,k)=>v+dir[k]*L)
  for(const k of [0,1]){
   const w=norm(k?[-dir[2],.2,dir[0]]:[dir[1]*.4,-hypot(dir[0],dir[2]),.3]).map(v=>v*L*.62);let last
   for(let j=0;j<=2;j++){const u=j/2,pair=[-1,1].map(e=>{const v=[0,1,2].map(m=>from[m]+(to[m]-from[m])*u+w[m]*.5*e);v[1]-=.12*L*u*u;return b.vertex('bough',0xffffff,v,norm([v[0]-from[0],.8+(v[1]-from[1]),v[2]-from[2]]),...bough(i%3?0:4,.5+.5*e,u),.66+.4*u)});if(last)b.link('bough',last[0],last[1],pair[1],last[0],pair[1],pair[0]);last=pair}
  }
 }
}
const tuft=(b,ground,n,r,kinds,seed=1,s=.42)=>{for(let i=0;i<n;i++){const a=i*2.4+seed,d=r*(.55+.6*hash(i,seed)),x=d*sin(a),z=d*cos(a);plant(b,kinds[i%kinds.length],x,ground(x,z)-.04,z,s*(.8+.5*hash(i,3)),s*.95,a)}}
const post=(b,x,y,z,h,r=.085)=>{log(b,[x,y-.5,z],[x,y+h,z],r,{top:r*.92,tint:grey[floor(hash(x,z)*4)]})}

const make={
 // One tree leans out over the lake, and somebody noticed.
 *swing(kit){
  const {b,site,ground,root}=kit,d=site.shore,P=[0,8,4.2],L=7,dead=site.index%2
  trunk(b,[[-2.3,ground(-2.3,-.6)-.2,-.6],[-2.15,2.4,-.3],[-1.7,4.9,.5],[-1.05,7.1,1.7],[-.5,8.6,3.0],[.05,9.7,4.6]],.42,.12,{ground,tint:dead?bone:bark})
  const arm=[[-.95,7.3,1.9],[-.4,7.85,3.1],[0,8.12,4.3],[.25,8.2,5.6]];limb(b,arm,.17,{tint:dead?bone:bark})
  for(const [i,q] of [[[-1.9,3.6,.1],[-3.4,4.6,.6],[-4.3,4.9,1.1]],[[-1.4,6.1,1.1],[-2.9,7.4,1.5],[-3.7,7.7,2.2]],[[-.8,7.9,2.4],[-1.7,9.4,3.4],[-2.0,10.1,4.4]],[[-.2,9.2,4.0],[1.2,10.3,4.9],[1.9,10.6,5.8]],[[-1.2,6.6,1.4],[.4,7.2,.7],[1.5,7.4,.6]],[[.0,9.6,4.5],[.1,10.7,5.6],[.2,11.2,6.8]]].entries()){limb(b,q,.09,{tint:dead?bone:bark});if(!dead||i>3)needles(b,q[0],q[2],i>3?11:14,1.05,i+site.index)}
  if(!dead)needles(b,arm[1],arm[3],9,.8,3)
  // Steps, for the brave.
  for(let i=0;i<5;i++){const y=.7+i*.62,t=y/9.7,x=-2.28+.5*t*t*4,z=-.52+t*1.2;b.at(x,y,z,.4).box('oak',grey[i%4],0,0,.36,.52,.07,.1)}
  yield
  // The grass has gone where everybody lands their feet. A bench of a stone to wait on.
  boulder(b,2.1,ground(2.1,.2)+.12,.2,1.15,.66,.85,{seed:site.index,a:.7});rubble(b,ground,[[3,1.4,.5],[-3.4,1.2,.7],[1.6,2.6,.36]])
  tuft(b,ground,9,3.2,[hosta,daisy],site.index)
  if(site.id==='swing4')sign(kit,'NOT AFTER\nLUNCH',{x:-1.66,y:1.75,z:-.02,a:.35,w:.72,h:.5,size:.52,double:false})
  // The rope hangs from its own point so that it can move.
  const rope=new T.Group();rope.position.set(...P);root.add(rope)
  const m=new Mason();m.cord(Array.from({length:12},(_,i)=>[0,-i/11*(L+.35),0]),.03,0xd6c295,7);for(const y of [-L+.55,-L-.12])lathe(m,'hemp',0xc9b280,0,y-.06,0,[[.02,0],[.06,.02],[.065,.07],[.05,.11],[.02,.13]],10)
  m.round('oak',0x8a6a48,0,0,0,.001,.001,.001,6);log(m,[-.27,-L+.02,0],[.27,-L+.02,0],.024,{tint:peeled[0],sides:8});for(let i=0;i<4;i++)m.cord([[-.05,.05+i*.03,-.16],[.05,.12+i*.03,.16]],.022,0xd6c295,5)
  rope.add(m.finish(kit.palette));let a=0,v=0
  return {update({t,dt,g}){
   const f=g.odd?.fling
   if(f&&f.site===site&&f.theta!==undefined&&!f.loose){a=f.theta;v=f.speed}
   else{v+=(-a*2.0-v*.24)*dt;a+=v*dt}
   rope.rotation.x=-(a+.022*sin(t*.9+site.index));rope.rotation.z=.012*sin(t*1.3)
  }}
 },
 // One plank wide, with a moon in the door.
 *privy(kit){
  const {b,site,ground,root}=kit,i=+site.id.at(-1),y=min(ground(-.7,-.7),ground(.7,.7),ground(.7,-.7),ground(-.7,.7)),dye=[0x8a5a3a,0x7f8a78,0x9c3b2c][i-1],w=1.5,d=1.55,h=2.15
  for(const [x,z] of [[-.6,-.6],[.6,-.6],[-.6,.6],[.6,.6]])boulder(b,x,y-.02,z,.55,.4,.5,{seed:x*3+z*7+20,fine:1,moss:.4})
  const m=b.at(0,.12,0,i===1?.03:i===2?-.05:0)
  for(const [f,ww] of [[-1,d],[1,d]])for(let k=0;k<7;k++)m.box('oak',i===3?dye:grey[(k+i)%4],f*w/2,0,-d/2+(k+.5)*d/7,.05,h+.0*k,d/7-.012)
  for(let k=0;k<7;k++){const x=-w/2+(k+.5)*w/7;m.box('oak',i===3?dye:grey[(k*3+i)%4],x,0,-d/2,w/7-.012,h+.62,.05)}
  // The front, round its door.
  for(const f of [-1,1])m.box('oak',i===3?0xf0e6d2:grey[1],f*(w/2-.13),0,d/2,.27,h+.5,.055)
  m.box('oak',i===3?0xf0e6d2:grey[2],0,1.98,d/2,w-.5,.7,.055);m.box('oak',0x4b3a2a,0,0,d/2-.02,w-.5,.06,.12)
  m.box('oak',0x15100c,0,.05,d/2-.09,w-.52,1.95,.02)
  const door=new Mason();for(let k=0;k<5;k++)door.box('oak',i===3?0x2f5a50:[0x9a8268,0x8a745c,0xa68c70][(k+i)%3],.09+k*.19,0,0,.182,1.9,.045);for(const q of [.35,1.45])door.box('oak',i===3?0x274b43:0x6e5944,.47,q,.04,.9,.11,.03);door.beam('oak',i===3?0x274b43:0x6e5944,[.08,.42,.05],[.86,1.45,.05],.09,.03)
  // The moon.
  const moon=[];for(let k=0;k<=12;k++){const a=-PI/2+k/12*PI;moon.push([.13*cos(a),.13*sin(a)])}for(let k=0;k<12;k++){const p=moon[k],q=moon[k+1],s=v=>[v[0]*.42+.0,v[1]];const A=s(p),B=s(q);door.face('plain',0x0d0a08,[.47+A[0],1.66+A[1],.028],[.47+p[0],1.66+p[1],.028],[.47+q[0],1.66+q[1],.028],[.47+B[0],1.66+B[1],.028],1)}
  for(const q of [.35,1.45])door.box('plain',iron,.1,q+.03,.06,.2,.045,.012);door.round('plain',iron,.84,.98,.05,.03,.02,.03,8)
  const panel=door.finish(kit.palette);panel.position.set(-.5,.19,d/2+.01);root.add(panel)
  // A pitched roof of cedar.
  for(const f of [-1,1]){const a=[f*(w/2+.22),h+.02,d/2+.3],c=[f*(w/2+.22),h+.02,-d/2-.25],e=[0,h+.86,d/2+.3],g=[0,h+.86,-d/2-.25];shingles(m,...(f>0?[c,a,g,e]:[a,c,e,g]),{seed:i+f,rows:5});f>0?m.face('oak',0x6d5842,e,g,c,a,.6):m.face('oak',0x6d5842,g,e,a,c,.6)}
  for(let k=0;k<4;k++)for(const f of [-1,1])m.box('oak',grey[k],f*(.15+k*.0),h+.0+k*.18,d/2-.0,1.3-k*.36,.17,.05)
  yield
  tuft(b,ground,12,2,[foxglove,hosta,daisy],i,.6)
  let shut=0,heave=0
  if(i===1){for(const x of [-.17,.12]){b.round('plain',0x3d2a1c,x,.12,d/2+.22,.07,.22,.075,10);boulder(b,x,.17,d/2+.32,.15,.13,.32,{seed:3,fine:2,moss:0,m:'plain',tint:0x3d2a1c})}b.put('bucket',-1.1,ground(-1.1,.7),.7,1)}
  if(i===2){b.put('chair',.3,ground(.3,1.2),1.18,PI);for(const [x,y0,a] of [[0,1.25,.12],[0,.6,-.1]])b.beam('oak',0xb08a5c,[-.62,y0+a*2,d/2+.09],[.62,y0-a*2,d/2+.09],.13,.04)}
  if(i===3){for(const f of [-1,1])for(let k=0;k<3;k++){b.panel('canvas',0xc25a4a,f*(w/2-.13),1.3,d/2+.04,.2,.4)}b.put('planterbox',1.15,ground(1.15,.6),.6,PI/2,.8);plant(b,marigold,1.15,ground(1.15,.6)+.3,.6,.4,.5,1);b.lamp(-.62,1.95,d/2+.18,.62);kit.lights.push({x:-.6,y:1.8,z:d/2+.4,power:5,on:g=>(g.day??1)<.5});sign(kit,'PLEASE KNOCK',{x:0,y:2.42,z:d/2+.07,w:.9,h:.22,size:.55,double:false,px:128})}
  return {event(m){if(m.site===site.id)shut=.5},update({t,dt}){
   shut=max(0,shut-dt);const s=shut*sin(shut*60)*.05
   if(i===2){heave=.5+.5*sin(t*1.05);panel.scale.set(1,1,1);panel.rotation.x=-.035*heave;panel.position.z=d/2+.02+.05*heave}
   panel.rotation.y=-.04-abs(s)-(i===3?.55:0)
  }}
 },
 // It has been fishing longer than anybody.
 *lures(kit){
  const {b,site,ground,root}=kit,s=site.index
  const spine=[[-.9,ground(-.9,0)-.2,0],[-.85,1.3,.35],[-.5,2.7,1.2],[0,3.7,2.5],[.6,4.3,4],[.9,4.5,5.4]]
  trunk(b,spine,.33,.05,{ground,tint:bone,sides:10})
  const arms=[[[-.7,2,.7],[-1.7,2.9,1.4],[-2.3,3.1,2.4]],[[-.3,3.1,1.7],[.9,4,1.9],[1.7,4.1,2.5]],[[.1,3.8,2.7],[-.8,4.6,3.6],[-1.1,4.6,4.6]],[[.4,4.15,3.5],[1.4,4.3,4.4],[1.9,4.0,5.3]],[[.75,4.4,4.7],[.4,5.1,5.6],[.3,5.2,6.3]]]
  for(const a of arms)limb(b,a,.075,{tint:bone})
  rubble(b,ground,[[.9,.6,.6],[-2,-.4,.9],[1.9,-.5,.45]]);tuft(b,ground,8,2.2,[hosta],s)
  yield
  // Every one on its own length of line, turning.
  const hung=[],paint=[[0xb3261e,0xf2efe6],[0xd99a1e,0x2b2b2b],[0xe9e6da,0x2f6fa0],[0x3f7a3a,0xe3d27a],[0xc9ccd0,0xc9ccd0],[0xd8a24a,0xd8a24a]]
  for(let i=0;i<19;i++){
   const arm=i%6<5?arms[i%6]:spine.slice(3),t=.35+.6*hash(i,s),k=t*(arm.length-1),q=floor(min(k,arm.length-1.01)),p=mix(arm[q],arm[q+1],k-q),drop=p[1]-ground(p[0],p[2]),L=max(.3,(drop-1.5-1.5*hash(i,7))/1.7),m=new Mason(),[c,e]=paint[i%paint.length],kind=i%4
   m.cord([[0,0,0],[0,-L,0]],.0035,0xe9efe9,3)
   if(kind===0){lathe(m,'plain',c,0,-L-.14,0,[[.002,0],[.03,.03],[.036,.07],[.02,.12],[.004,.14]],9);lathe(m,'plain',e,0,-L-.075,0,[[.0365,0],[.0365,.02]],9)}
   else if(kind===1)for(const f of [1,-1])m.face('brass',i%3?0xe8c070:0xe6e8ea,[f*-.028,-L-.13,.004*f],[f*.028,-L-.13,.004*f],[f*.02,-L,.006*f],[f*-.02,-L,.006*f])
   else if(kind===2){lathe(m,'plain',c,0,-L-.09,0,[[.002,0],[.045,.03],[.045,.05]],11);lathe(m,'plain',e,0,-L-.04,0,[[.045,0],[.03,.03],[.004,.045]],11)}
   else{lathe(m,'plain',c,0,-L-.2,0,[[.001,0],[.012,.012],[.021,.045],[.025,.09],[.022,.14],[.012,.18],[.001,.195]],10);lathe(m,'plain',e,0,-L-.075,0,[[.0252,-.03],[.0244,.01]],10);for(const f of [-1,1])lathe(m,'plain',0xf4e9c0,f*.0185,-L-.038,.008,[[.001,-.006],[.006,0],[.001,.006]],7);m.face('brass',0xe8c070,[0,-L-.02,.01],[.018,-L+.004,.03],[-.018,-L+.004,.03],[0,-L-.02,.01])}
   for(const f of [-1,1])m.tube('plain',0x6f7478,[[0,-L-.13,0],[0,-L-.22,0],[f*.012,-L-.24,0],[f*.026,-L-.232,0],[f*.029,-L-.212,0]],.0018,4)
   const o=m.finish(kit.palette);o.position.set(...p);o.scale.setScalar(1.5);o.traverse(q=>q.castShadow=false);root.add(o);hung.push(o)
  }
  const spark=new T.Mesh(new T.PlaneGeometry(.5,.5),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{k:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*(modelViewMatrix*vec4(0,0,0,1)+vec4(position.xy,0,0));}',fragmentShader:'uniform float k;varying vec2 u;void main(){float d=length(u),r=max(0.,1.-d),s=pow(r,6.)+.5*r*r*(exp(-60.*u.x*u.x)+exp(-60.*u.y*u.y));gl_FragColor=vec4(vec3(1.,.93,.75)*s*k*2.6,s*k);}'}));spark.raycast=()=>{};root.add(spark)
  let shake=0
  return {event(m){if(m.lure!==undefined)shake=1},update({t,dt,d,read,state,day}){
   shake=max(0,shake-dt*.6);const left=state.state[site.id+'.lure']??lureTree.max,grown=floor(max(0,(kit.g.w.time-(state.state[site.id+'.lure.t']??kit.g.w.time)))/lureTree.every),n=10+min(lureTree.max,left+grown)
   if(d<70)for(const [i,o] of hung.entries()){o.visible=i<n;o.rotation.set(.12*sin(t*1.3+i)+shake*.5*sin(t*9+i),t*(.4+.3*hash(i,2))+i,.1*sin(t*1.1+i*2)+shake*.4*cos(t*8+i))}
   const i=floor(t/1.7)%hung.length,k=(t/1.7)%1;spark.position.copy(hung[i].position);spark.position.y=Math.max(ground(spark.position.x,spark.position.z)+1.6,spark.position.y-1.4);spark.material.uniforms.k.value=sin(k*PI)**6*(.25+.75*day);spark.scale.setScalar(1+d*.012)
  }}
 },
 // Hot inside. The lake is the other half of it.
 *sauna(kit){
  const {b,site,ground,root,lights}=kit,dd=site.shore,two=site.id==='sauna2'
  cabin(b.at(0,.14,0),{w:3.2,d:3.3,h:2.05,r:.13,rise:1.05,holes:[{side:'f',at:0,w:1.05,y0:0,y1:1.86,kind:'door',ajar:-1.9,dye:two?0x2f5a50:0x8a3a2a},{side:'l',at:.2,w:.5,y0:1.1,y1:1.5,kind:'window'}],chimney:{x:-1.0,z:-1.95,wide:.72},seed:site.index})
  yield
  const m=b.at(0,.14,0)
  // Two levels of bench, and a stove with the stones on it.
  for(const [x,y,w] of [[.98,.42,.62],[1.2,.86,.5]])for(let k=0;k<4;k++)m.box('oak',peeled[k],x-w/2+(k+.5)*w/4,y,-.1,w/4-.015,.05,2.7)
  for(const z of [-1.3,1.05])for(const y of [0,.42])m.box('oak',peeled[3],1.05,y,z,.6,.42,.07)
  for(let j=0;j<3;j++)for(let i=0;i<4;i++)boulder(m,-1.18+i*.16+(j%2)*.05,.12+j*.22,-.98+.3*((i*7+j)%3-1),.36,.28,.4,{seed:i+j*4,fine:2,moss:0,tint:0x8f867a})
  m.box('plain',0x2a2624,-.95,.1,-.62,.42,.34,.05);m.box('fire',0xff8a3c,-.95,.14,-.592,.3,.2,.004)
  for(let i=0;i<13;i++)boulder(m,-.95+.27*sin(i*2.4)*Math.sqrt(i/13),.82+.05*(i%3),-.95+.27*cos(i*2.4)*Math.sqrt(i/13),.2,.17,.19,{seed:i+30,fine:1,moss:0,tint:0x6f6a64})
  m.effect('halo',-.95,.5,-.4,2.2);lights.push({x:-.75,y:.7,z:-.2,power:8,colour:0xff8a48},{x:.2,y:1.8,z:2.2,power:4,on:g=>(g.day??1)<.5})
  m.put('bucket',-.35,0,-.95,1);m.put('ladle' in {}?'ladle':'dish',-.35,.3,-.95,1,.6)
  // Boards to stand on, birch switches, towels, and a path worn to the lake.
  for(let k=0;k<8;k++)b.box('oak',grey[k%4],-1.55+k*.44,.03,2.3,.42,.07,1.5)
  for(const f of [-1,1])log(b,[f*1.5,-.5,2.95],[f*1.5,2.1,2.95],.06,{tint:peeled[1]});log(b,[-1.7,2.08,2.95],[1.7,2.08,2.95],.055,{tint:peeled[2]})
  for(const [i,x] of [-1.1,-.55,1.05].entries())for(const f of [1,-1])b.face('canvas',[0xd8d0bd,0x8a3b30,0x43677a][i],...(f>0?[[x-.22,1.15,3.02],[x+.22,1.2,3.02],[x+.22,2.12,2.97],[x-.22,2.12,2.97]]:[[x+.22,1.2,3.02],[x-.22,1.15,3.02],[x-.22,2.12,2.97],[x+.22,2.12,2.97]]),1)
  if(two)sign(kit,'NO TALKING ABOUT FISH',{x:0,y:2.42,z:1.88,w:1.9,h:.28,size:.52,double:false,px:128})
  for(let i=0;i<4;i++)b.box('oak',grey[i%4],-.42+i*.28,.62-site.y,dd+2.5,.26,.06,5);for(const z of [dd+.4,dd+2.6,dd+4.8])for(const f of [-1,1])log(b,[f*.5,ground(f*.5,z)-.4,z],[f*.5,.72-site.y,z],.07,{tint:grey[1]})
  for(let i=0;i<14;i++)for(let j=0;j<1;j++)log(b,[2.05,.12+.17*(i%5)+.0,-1.2+.18*floor(i/5)],[2.75,.12+.17*(i%5),-1.2+.18*floor(i/5)],.08,{tint:0x8f7a66})
  b.put('stump',2.9,ground(2.9,1.2),1.2,1);b.put('axe',2.9,ground(2.9,1.2)+.42,1.2,.5,1,null,0,-.7);tuft(b,ground,10,3.6,[hosta,daisy],site.index)
  yield
  let puff=0
  const steam=new T.Group();root.add(steam);const mat=new T.SpriteMaterial({map:kit.puff??=soft(),color:0xf4f1ea,transparent:true,opacity:0,depthWrite:false});const list=[];for(let i=0;i<9;i++){const s=new T.Sprite(mat.clone());s.visible=false;steam.add(s);list.push(s)}
  return {event(m){if(m.sweat)puff=1},update({t,dt,d}){
   puff=max(0,puff-dt*.13)
   for(const [i,s] of list.entries()){const k=(t*.22+i/9)%1;s.visible=d<40&&puff>.01;s.material.opacity=puff*.55*sin(k*PI);s.position.set(-.95+1.7*k*sin(i*2.4),1.05+1.2*k,-.9+1.6*k*cos(i*2.4));s.scale.setScalar(.5+1.9*k)}
  },dispose(){for(const s of list)s.material.dispose()}}
 },
 *bench(kit){
  const {b,site,ground}=kit,i=+site.id.at(-1),y=ground(0,0)
  if(i%2){bench(b,0,y,0,0,1.9)}
  else{
   for(const f of [-1,1]){b.box('oak',grey[1],f*.72,y-.3,.05,.09,.72,.4);b.beam('oak',grey[2],[f*.72,y+.3,-.12],[f*.72,y+.98,-.3],.09,.07);b.box('oak',grey[0],f*.72,y+.62,.06,.08,.06,.46)}
   for(let k=0;k<3;k++)b.box('oak',grey[k],0,y+.42,.16-k*.15,1.8,.05,.138);for(let k=0;k<3;k++)b.beam('oak',grey[(k+2)%4],[-.9,y+.58+k*.15,-.19-k*.04],[.9,y+.58+k*.15,-.19-k*.04],.125,.035)
  }
  if(i===4)b.box('rock',0xa9a294,.72,y-.08,.05,.3,.1,.5)
  if(i===5)for(let k=0;k<1;k++)b.put('mug',.66,y+.47,.1,1);if(i===3)b.lamp(-1.35,y+1.65,-.1,.7),post(b,-1.35,y,-.22,1.75,.05),kit.lights.push({x:-1.3,y:y+1.4,z:.1,power:6,on:g=>(g.day??1)<.5})
  rubble(b,ground,[[1.7,-.4,.8],[-1.8,.5,.6],[2.3,.7,.35],[-1.2,-1.1,.5]]);tuft(b,ground,16,2.3,[daisy,hosta,foxglove,daisy],i,.4)
  return {}
 },
 // Low, dense, and heavier with fruit than it looks from the path.
 *berries(kit){
  const {b,site,ground,root}=kit,s=site.index
  // Branching close to the ground, small-leaved, and turning red at the tips.
  for(let i=0;i<64;i++){
   const a=i*2.39996,r=.95+3.9*Math.sqrt((i+.5)/64)+.7*(hash(i,s+5)-.5),x=r*sin(a)+.5*(hash(i,8)-.5),z=r*cos(a)-.4;if(hypot(x,z-.6)<1.05)continue
   const y=ground(x,z),h=.4+.26*hash(i,s),w=.62+.3*hash(i,s+1),tone=[0xffffff,0xf2e6c8,0xffd2a8,0xe8f0d8][i%4]
   for(let k=0;k<14;k++){
    const q=k*2.4+i,out=w*.55*Math.sqrt((k+.3)/14),from=[x+.25*out*sin(q),y-.03,z+.25*out*cos(q)],to=[x+out*1.15*sin(q),y+h*(1.1-.4*(k/14))*(.8+.4*hash(k,i+2)),z+out*1.15*cos(q)],L=h*.72,turn=q+1.4*(hash(i,k)-.5)
    b.spray(box,from,to,[cos(turn)*L,.0,-sin(turn)*L],p=>norm([(p[0]-x)*1.1,.5+(p[1]-y),(p[2]-z)*1.1]),{steps:1,shade:.74+.34*hash(k,i),color:tone,flip:k%2?1:-1})
   }
   for(let k=0;k<8;k++){const q=k*2.4+i*1.7,d=w*.62*(.3+.7*hash(k,i+4)),X=x+d*sin(q),Z=z+d*cos(q),Y=y+h*(.5+.5*hash(k,i+9));for(let j=0;j<4;j++){const c=[0x3d4f8e,0x5f70b4,0x2c3a6c,0x4a5a9c][(k+j)%4],u=j*1.7+k,R=.02+.004*(j%2);lathe(b,'plain',c,X+.026*sin(u),Y+.013*j,Z+.026*cos(u),[[.003,0],[R*.8,R*.4],[R,R],[R*.7,R*1.7],[R*.35,R*1.85]],7)}}
   if(i%9===8)yield
  }
  rubble(b,ground,[[-3.8,1.6,1.4],[3.6,-2,1.1],[2.9,2.2,.6]]);b.put('handbasket',1.15,ground(1.15,1.5),1.5,.6,.9)
  // Somebody else likes them too.
  let bear=null,at=0
  return {event(m){
    if(m.berries===11&&known('bear')&&!bear){bear=makeBeast('bear',{seed:3,scale:1.4});bear.group.position.set(-1.1,ground(-1.1,-3.9),-3.9);bear.group.rotation.y=PI;root.add(bear.group);at=0}
   },update({t,dt,d}){
    if(!bear)return
    at+=dt;const go=at>6.2;bear.group.position.y=ground(bear.group.position.x,bear.group.position.z)-1.6*max(0,1-at*1.4)
    if(go){const q=bear.group;q.rotation.y+=(0-q.rotation.y)*min(1,dt*2.5);q.position.z-=dt*3.2*min(1,(at-6.2));q.position.x-=dt*.5}
    bear.update(t,dt,go?3.4:0,{rear:go?0:1},d)
    if(at>12){bear.group.removeFromParent();bear.dispose();bear=null}
   },dispose(){bear?.dispose()}}
 },
 *post(kit){
  const {b,site,ground,root}=kit,i=+site.id.at(-1),y=ground(0,0)
  if(i===1){
   post(b,0,y,0,1.12,.07)
   const m=b.at(0,y+1.08,0);m.box('oak',0x3f5f6b,0,0,0,.36,.05,.5);for(const f of [-1,1])m.box('oak',0x3f5f6b,f*.17,.05,0,.03,.2,.5);m.box('oak',0x35525d,0,.05,-.24,.34,.2,.03)
   for(let k=0;k<8;k++){const a=PI*k/8,c=PI*(k+1)/8;m.face('oak',0x4a6c79,[.19*cos(a),.24+.17*sin(a),.26],[.19*cos(a),.24+.17*sin(a),-.26],[.19*cos(c),.24+.17*sin(c),-.26],[.19*cos(c),.24+.17*sin(c),.26],.9);m.face('oak',0x35525d,[0,.24,.25],[.18*cos(a),.24+.16*sin(a),.25],[.18*cos(c),.24+.16*sin(c),.25],null,.8)}
   m.box('oak',0x2f4a54,0,.06,.262,.31,.3,.02);m.round('brass',brass,0,.2,.28,.018,.02,.018,8)
   const flag=new Mason();flag.box('plain',0xb3261e,0,0,0,.018,.26,.03);flag.box('plain',0xb3261e,0,.18,.06,.016,.1,.13);const f=flag.finish(kit.palette);f.position.set(.205,y+1.2,.06);root.add(f)
   rubble(b,ground,[[.35,.2,.4],[-.3,-.2,.5]]);tuft(b,ground,10,1.7,[daisy,hosta],2,.45)
   return {update({t}){f.rotation.x=.03*sin(t*2)}}
  }
  if(i===2){
   for(const x of [-.9,.9])post(b,x,y,-.1,2.02,.075);const glass=[0x7ba68a,0x8a6a34,0x5d8fa8,0xb9c9b4,0x3f6b4a]
   for(const [j,h] of [.55,1.05,1.5].entries()){b.box('oak',grey[j],0,y+h,0,1.95,.045,.36);for(let k=0;k<5-(j===2?2:0);k++){const x=-.72+k*.36+.08*hash(k,j),c=glass[(k+j*2)%5],r=.045+.015*hash(k,j+4),H=.17+.09*hash(j,k);if(j===1&&k===3){boulder(b,x,y+h+.09,0,.12,.13,.27,{seed:3,fine:2,moss:0,m:'plain',tint:0x5a3b28});b.round('plain',0x5a3b28,x,y+h+.1,-.07,.055,.17,.06,9);continue}lathe(b,'pane',c,x,y+h+.045,.02*(k%3-1),[[r*.9,0],[r,.02],[r,H*.6],[r*.35,H*.8],[r*.32,H],[r*.42,H+.012]],12);b.round('oak',0xa9825a,x,y+h+.045+H,.02*(k%3-1),r*.3,.03,r*.34,7)}}
   for(const f of [-1,1]){const a=[-1.15,y+1.94,f*.5],c=[1.15,y+1.94,f*.5],e=[-1.15,y+2.36,0],g=[1.15,y+2.36,0];shingles(b,...(f>0?[a,c,e,g]:[c,a,g,e]),{rows:4,seed:f+4})}
   sign(kit,'LOST, AND NOT YET FOUND',{x:0,y:y+1.86,z:.3,w:1.5,h:.2,size:.6,double:false,px:128});rubble(b,ground,[[1.4,.3,.6],[-1.5,.1,.45]]);tuft(b,ground,8,1.9,[hosta],5)
   return {}
  }
  boulder(b,0,y+.35,-.25,1.5,1.35,1.2,{seed:9,moss:.5});b.box('oak',0x7a3a2c,0,y+.95,.06,.5,.4,.34);b.box('oak',0x5e2c22,0,y+1.35,.06,.56,.05,.4);b.box('plain',0x120d0a,0,y+1.22,.235,.3,.03,.005)
  for(const [x,h] of [[-.22,.98],[.22,.98],[-.22,1.3],[.22,1.3]])b.round('plain',iron,x,y+h,.225,.028,.02,.028,7);sign(kit,'COMPLAINTS',{x:0,y:y+1.08,z:.245,w:.42,h:.13,size:.6,double:false,px:96});b.put('ink' in {}?'ink':'books',.62,y+.74,.1,.6,.7);rubble(b,ground,[[1.1,.5,.5],[-1,.4,.6]]);tuft(b,ground,9,1.9,[hosta,daisy],7)
  return {}
 },
 *tent(kit){
  const {b,site,ground,root}=kit,i=+site.id.at(-1),y=ground(0,-.6)
  tent(b.at(0,y,-.6),{w:2.1,d:2.7,h:1.65,dye:i===1?0xcdbf9e:0x9fb0a0,open:.72})
  const m=b.at(0,y,-.6);m.box('canvas',0x7a2f2a,0,.02,.0,1.1,.12,2.2)
  for(const f of [-1,1]){boulder(m,f*.17+.05,.2,1.66,.17,.34,.17,{seed:4+f,fine:2,moss:0,m:'plain',tint:0x3b2a1e});m.box('plain',0x1d1512,f*.17+.05,.02,1.75,.13,.34,.035);m.round('plain',0x4a3626,f*.17+.05,.1,1.4,.075,.0,.075,8);log(m,[f*.17+.05,.16,1.62],[f*.16+.04,.17,1.0],.08,{tint:0x4a3626,end:null,m:'plain'})}
  if(i===1)sign(kit,'DO NOT\nWAKE',{x:.62,y:y+1.0,z:.86,a:.15,w:.4,h:.32,size:.5,double:false,px:128,wood:['#d8c9a4','#c6b488'],ink:'#2a1a0e'})
  campfire(b,1.9,ground(1.9,1.6),1.6,.8,{lit:false});b.put('pot',1.9,ground(1.9,1.6)+.12,1.55,1,.8);b.put('mug',1.3,ground(1.3,1.9),1.9,2);bench(b,2.9,ground(2.9,2.4),2.4,-2.2,1.3)
  b.put('trout',-1.6,ground(-1.6,.8)+.03,.8,.4,1.1);log(b,[-1.75,ground(-1.75,1.2)-.2,1.2],[-2.2,1.9+y,1.5],.025,{tint:peeled[1],sides:6});b.put('basket',-1.9,ground(-1.9,.1),.1,1)
  if(i===2)b.put('dog',.9,ground(.9,.75),.75,.9)
  rubble(b,ground,[[-2.6,-1.4,.9],[2.4,-1.8,.7]]);tuft(b,ground,9,3.2,[hosta,daisy],i)
  // The canvas goes in and out.
  return {}
 },
 *hitrock(kit){
  const {b,site,ground,root}=kit,i=+site.id.at(-1),y=ground(0,.2)
  boulder(b,0,y+.4,.2,2.1,1.7,1.6,{seed:6+i,moss:.2});rubble(b,ground,[[1.6,.9,.9],[-1.7,.6,1.1],[.6,1.9,.6],[-.9,2.1,.5]])
  for(const x of [-.72,.72])post(b,x,y+.6,.35,1.9,.07)
  const names=i===1?['LADY OF THE LAKE','PRUDENCE','PRUDENCE (AGAIN)','NEVER FEAR','THE UNSINKABLE','HERON','GOOD ENOUGH','THE PILOT BOAT']:['SECOND THOUGHTS','THE NEW HERON','HOLD MY LANTERN','BRIDE OF ELMWATCH','NOT PRUDENCE','PRUDENCE','THE ROCK SIGN BOAT']
  sign(kit,'THE ROCK\n'+names.join('\n'),{x:0,y:y+1.72,z:.44,w:1.5,h:1.35,size:.62,double:true,px:640,font:'600 {}px Cinzel, Georgia, serif',wood:['#e4dac4','#cfc3a6'],ink:'#5a1f18',draw:(g,W,H)=>{g.strokeStyle='#5a1f18';g.lineWidth=5;g.strokeRect(14,14,W-28,H-28)}})
  // What it kept.
  b.beam('oak',0x7b2f28,[-1.9,ground(-1.9,1.4)+.1,1.4],[-1.1,y+1.1,.6],.5,.06);b.tube('plain',0x4a3a30,[[1.2,y+.1,1.3],[1.5,y+.7,1.1],[1.9,y+.9,.8]],.04,6);b.put('anchor',1.75,ground(1.75,.2)+.1,.2,.7,.7,null,.9);for(let k=0;k<5;k++)b.beam('oak',[0x2f5661,0x8f3a2b,0xc9b48a][k%3],[-2.2+k*.9,ground(-2.2+k*.9,2.4)+.04,2.3+.3*sin(k*3)],[-1.5+k*.9,ground(-1.5+k*.9,2.5)+.06,2.8+.3*sin(k*5)],.17,.03)
  if(i===2)sign(kit,'↓ ROCK ↓',{x:0,y:y+2.7,z:.44,w:1.1,h:.3,size:.6,px:128,wood:['#c9a13a','#b08a28'],ink:'#1d1208'})
  return {}
 },
 // The lake came up. The lake went down.
 *treeboat(kit){
  const {b,site,ground,root}=kit,i=+site.id.at(-1),y=ground(0,0)
  trunk(b,[[0,y-.2,0],[.08,1.6,.05],[-.05,3.4,.0],[.05,5.2,-.1],[.2,7.6,-.1],[.15,9.6,0]],.46,.09,{ground,sides:12})
  const L=[[[0,3.3,0],[1.5,4.0,.6],[2.9,4.35,.8]],[[0,3.5,0],[-1.3,4.1,.5],[-2.6,4.5,.7]],[[0,5.4,0],[1.5,6.6,-.6],[2.6,7.1,-1]],[[.1,5.9,0],[-1.4,7.0,-.8],[-2.4,7.5,-1.1]],[[.15,6.9,0],[.9,8.2,1.2],[1.4,8.7,2]],[[.2,7.7,0],[-.7,9.2,.9],[-1.1,9.8,1.5]],[[.2,8.4,0],[.9,9.9,-.8],[1.2,10.6,-1.3]]]
  for(const [k,q] of L.entries()){limb(b,q,.15-.012*k);if(k>1)needles(b,q[0],q[2],15,1.15,k+i)}needles(b,[.15,8.8,0],[.15,10.8,0],12,1,3)
  yield
  const boat=rowboat(kit,.1,.62,PI/2-.12,{paint:i===1?0x9c3428:0x2f6d8a,trim:0xefe3c8,y:4.02,rest:true,oars:i===1});boat.rotation.set(.1,PI/2-.12,.16,'YXZ')
  // A line still made fast, and a ladder that was somebody’s second thought.
  b.cord(Array.from({length:12},(_,k)=>{const t=k/11;return [2.1+.7*t,4.45-(4.2-ground(2.8,1.6))*t-.5*sin(t*PI)*.4,.75+.9*t]}),.014,0xcdb98a,5)
  for(const f of [-1,1])log(b,[-1.3+f*.19,ground(-1.3,1.5)-.1,1.6],[-1.05+f*.19,4.1,.95],.032,{tint:peeled[1],sides:6});for(let k=0;k<11;k++){const t=(k+.6)/11.5;log(b,[-1.52+.25*t,mix([0,ground(-1.3,1.5),0],[0,4.1,0],t)[1],1.6-.65*t],[-1.08+.25*t,mix([0,ground(-1.3,1.5),0],[0,4.1,0],t)[1],1.6-.65*t],.02,{tint:peeled[2],sides:5})}
  sign(kit,i===1?'ONLY A FOOT OR SO':'FOR SALE',{x:i===1?.1:0,y:i===1?4.3:1.65,z:i===1?1.46:.5,a:i===1?-.12:0,w:i===1?1.35:.7,h:i===1?.17:.34,size:.62,double:false,px:128,wood:i===1?['#efe3c8','#e0d2b2']:['#d8c9a4','#c6b488'],ink:'#5a1f18'})
  // The mark, and the year.
  b.box('plain',0xe9e0cc,0,3.15,.4,.5,.05,.04);rubble(b,ground,[[1.6,-.8,.9],[-1.7,-.6,.7]]);tuft(b,ground,12,2.4,[hosta,foxglove],i,.55)
  return {}
 },
 *boots(kit){
  const {b,ground}=kit,n=13
  const boot=(m,c,s)=>{lathe(m,'plain',c,0,0,0,[[.055,0],[.062,.04],[.06,.16],[.07,.3],[.074,.31],[.066,.312]],12);boulder(m,0,-.05,.07,.12*s,.12,.29,{seed:5,fine:2,moss:0,m:'plain',tint:c});m.box('plain',0x1c1613,0,-.115,.06,.1,.022,.27)}
  for(let i=0;i<n;i++){
   const x=-7.2+i*1.2,y=ground(x,0);post(b,x,y,0,1.0,.07)
   if(i<n-1){const y1=ground(x+1.2,0);for(const h of [.38,.78])log(b,[x,y+h,.0],[x+1.2,y1+h,0],.04,{tint:grey[(i+1)%4],sides:7})}
   // Upside down, so that the rain stays out.
   const o=new Mason(b.batches,b.fx,...b.point(x,y+1.32,0),b.a+hash(i,3)*5,b.goods);const flip=new Mason();boot(flip,[0x4a3020,0x2c2421,0x6b4a2c,0x7a5a3a,0x3a3f3a,0x5c2f22][i%6],.9+.2*hash(i,4))
   const g=flip.finish(kit.palette);g.rotation.set(PI+.08*sin(i*3),hash(i,3)*6,.1*sin(i*5),'YXZ');g.position.set(x,y+1.3,0);kit.root.add(g)
   if(i%4===3)yield
  }
  tuft(b,ground,14,4,[daisy,hosta,foxglove],3,.45);sign(kit,'THE LAKE TAKES ONE',{x:-7.2,y:ground(-7.2,0)+.72,z:.12,w:1,h:.2,size:.58,double:false,px:128})
  return {}
 },
 *bell(kit){
  const {b,site,ground,root}=kit,i=+site.id.at(-1),y=ground(0,0)
  for(const f of [-1,1]){log(b,[f*1.05,y-.5,0],[f*1.0,y+2.75,0],.11,{tint:grey[1]});log(b,[f*1.0,y+1.95,0],[f*.45,y+2.55,0],.06,{tint:grey[2]});boulder(b,f*1.1,y,.1,.7,.45,.6,{seed:i+f,fine:2})}
  log(b,[-1.4,y+2.66,0],[1.4,y+2.66,0],.1,{tint:grey[0]});for(const f of [-1,1]){const a=[-1.55,y+2.82,f*.5],c=[1.55,y+2.82,f*.5],e=[-1.55,y+3.2,0],g=[1.55,y+3.2,0];shingles(b,...(f>0?[a,c,e,g]:[c,a,g,e]),{rows:3,seed:i+f})}
  const swing=new T.Group();swing.position.set(0,y+2.55,0);root.add(swing)
  const m=new Mason();if(has('bell'))m.put('bell',0,-.72,0,0,1.25);else lathe(m,'brass',0xc99a4a,0,-.72,0,[[.36,0],[.33,.08],[.24,.25],[.2,.45],[.1,.55],[.02,.57]],20)
  m.cord([[0,-.6,0],[.02,-1.0,.03],[0,-1.45,.05]],.015,0xd6c295,6);m.round('hemp',0xb3322a,0,-1.5,.05,.03,.1,.035,8);swing.add(m.finish(kit.palette))
  sign(kit,['DO NOT RING','PLEASE DO NOT','ONLY IF\nYOU MEAN IT'][i-1],{x:.0,y:y+1.12,z:.12,w:.95,h:i===3?.42:.28,size:.55,double:false});b.cord([[-1,y+1.35,.05],[-.45,y+1.27,.12]],.01,0xcdbd97,4);b.cord([[1,y+1.35,.05],[.45,y+1.27,.12]],.01,0xcdbd97,4)
  rubble(b,ground,[[1.9,.4,.6],[-2,.2,.8]]);tuft(b,ground,9,2.1,[hosta,daisy],i)
  let v=0,a=0
  return {event(q){if(q.ring)v+=3.4},update({dt}){v+=(-a*14-v*.55)*dt;a+=v*dt;swing.rotation.x=a}}
 },
 // The other player comes when nobody is here.
 *chess(kit){
  const {b,site,ground,root,g}=kit,y=ground(0,0)
  b.round('bark',0xe8dccb,0,y-.3,0,.42,1.0,.37,16);b.round('oak',0xc8a878,0,y+.7,0,.375,.02,.375,24)
  b.box('oak',0x4a3322,0,y+.72,0,.6,.03,.6);for(let i=0;i<64;i++){const u=i%8,v=i>>3;b.box('oak',(u+v)%2?0x5c3d28:0xe2cda2,(u-3.5)*.066,y+.75,(v-3.5)*.066,.066,.006,.066,1)}
  for(const z of [-.95,.95]){b.round('bark',0xe8dccb,0,y-.2,z,.24,.62,.22,13);b.round('oak',0xc8a878,0,y+.42,z,.222,.015,.222,18)}
  rubble(b,ground,[[1.8,-.9,1],[-1.7,.9,.7]]);tuft(b,ground,12,2.2,[daisy,hosta,foxglove],2)
  const shapes={p:[[.017,0],[.017,.008],[.009,.014],[.0065,.03],[.011,.034],[.0105,.045],[.001,.052]],r:[[.02,0],[.02,.01],[.012,.017],[.011,.045],[.016,.05],[.016,.062],[.001,.062]],n:[[.02,0],[.02,.01],[.011,.018],[.012,.034],[.018,.045],[.014,.062],[.004,.07]],b:[[.02,0],[.02,.01],[.01,.018],[.0075,.05],[.012,.055],[.011,.068],[.001,.08]],q:[[.022,0],[.022,.011],[.011,.02],[.008,.062],[.015,.072],[.016,.082],[.004,.086],[.003,.092]],k:[[.022,0],[.022,.011],[.012,.02],[.009,.066],[.015,.074],[.013,.088],[.003,.09],[.003,.108]]}
  const men=new T.Group();men.position.y=y+.756;root.add(men);let shown=-1
  const lay=n=>{
   shown=n;for(const o of [...men.children]){o.traverse(q=>q.geometry?.dispose());o.removeFromParent()}
   const m=new Mason(),s=chessBoard(n)
   for(let i=0;i<64;i++){const c=s[i];if(c==='.')continue;const white=c===c.toUpperCase(),k=c.toLowerCase(),x=(i%8-3.5)*.066,z=((i>>3)-3.5)*.066,tint=white?0xf0dfb8:0x2a1c16;lathe(m,'oak',tint,x,0,z,shapes[k].map(([r,h])=>[r*1.12,h*1.35]),12)
    if(k==='n')m.box('oak',tint,x,.06,z+(white?-.012:.012),.014,.024,.03);if(k==='k'){m.box('oak',tint,x,.135,z,.018,.005,.005)}}
   men.add(m.finish(kit.palette))
  }
  const gifts=[['apple',.12],['pear',.11],null,['mug',0],null,['loaf',0]],gift=new T.Group();root.add(gift);let given=-2
  return {update({d,read,state}){
   const n=state.state[site.id+'.board']||0;if(d<60&&n!==shown)lay(n)
   const k=n&&n%2===0?n/2-1:-1;if(k!==given){given=k;gift.clear();const e=gifts[k];if(e&&has(e[0])){const m=new Mason();m.put(e[0],0,y+.435,-.95,1);const o=m.finish(kit.palette);gift.add(o)}}
  },dispose(){}}
 },
 *sign(kit){
  const {b,site,ground}=kit,y=ground(0,0)
  log(b,[0,y-.6,0],[.03,y+3.15,0],.085,{tint:grey[1]});b.round('oak',grey[2],.03,y+3.14,0,.11,.05,.05,10)
  for(const [i,[a,c,way]] of site.boards.entries()){
   const w=max(1.15,a.length*.105),h=.34,Y=y+2.85-i*.42,m=new T.Group()
   sign(kit,a+'\n'+c,{x:.03+(w/2+.07)*sin(way+PI/2),y:Y,z:(w/2+.07)*cos(way+PI/2),a:way,w,h,size:.46,px:192,wood:[['#7a5636','#5a3e26'],['#4d6b5c','#38513f'],['#7a3a2c','#5a271c'],['#46606e','#304550']][i%4]})
   const p=b.at(.03,Y,0,way);p.face('oak',[0x5e4630,0x3f5a4a,0x5f2c22,0x3a505c][i%4],[w+.07,-h/2,.027],[w+.29,0,.0],[w+.07,h/2,.027],null,1);p.face('oak',[0x5e4630,0x3f5a4a,0x5f2c22,0x3a505c][i%4],[w+.07,h/2,-.027],[w+.29,0,.0],[w+.07,-h/2,-.027],null,1)
  }
  rubble(b,ground,[[.45,.2,.55],[-.4,.3,.45],[.1,-.5,.5]]);tuft(b,ground,11,1.7,[daisy,foxglove,hosta],site.index);b.put('crow',.03,y+3.18,0,1.1,1)
  return {}
 },
 // Stand on it. That is all there is to it.
 *birl(kit){
  const {b,site,ground,root,g}=kit,f0=site.floors[0],q=site.log,top=f0.y
  dock(b,[f0.x,f0.z-f0.d/2],[f0.x,f0.z+f0.d/2],1.5,top,ground,{posts:2.4,seed:site.index});b.box('oak',grey[1],f0.x,top-.2,f0.z-f0.d/2-.5,1.5,.08,1.1)
  for(const x of [f0.x-.62,f0.x+.62])log(b,[x,ground(x,f0.z+f0.d/2)-.3,f0.z+f0.d/2],[x,top+1.05,f0.z+f0.d/2],.09,{tint:grey[0]})
  sign(kit,'STAND ON THE LOG',{x:-2.45,y:top+1.62,z:site.shore-.5,a:.0,w:1.25,h:.26,size:.55,px:128})
  for(const f of [-1,1])post(b,-2.45+f*.5,top-.6,site.shore-.55,2.4,.05)
  b.box('slate',0x55626a,-2.45,top+.72,site.shore-.5,.86,.68,.03);for(const [x,y,w,h] of [[0,.68,.94,.06],[0,1.4,.94,.06],[-.45,.7,.05,.74],[.45,.7,.05,.74]])b.box('oak',peeled[3],-2.45+x,top+y,site.shore-.5,w,h,.05)
  tuft(b,ground,9,2.2,[hosta,daisy],site.index);rubble(b,ground,[[1.6,.5,.7],[-3,.2,.8]])
  const m=new Mason();log(m,[-q.L/2,0,0],[q.L/2,0,0],.33,{tint:0xb99a76,sides:18,m:'bark'});for(let i=0;i<5;i++)log(m,[-1.7+i*.8,.3*cos(i*2),.3*sin(i*2)],[-1.68+i*.8,.4*cos(i*2),.4*sin(i*2)],.05,{tint:0xc8a878,sides:7})
  const roll=new T.Group();roll.add(m.finish(kit.palette));roll.position.set(q.x,-site.y-.05,q.z);roll.rotation.y=PI/2;root.add(roll);roll.rotation.order='YXZ'
  const rope=new Mason();rope.cord(Array.from({length:9},(_,i)=>{const t=i/8;return [f0.x+.62+(q.x-f0.x-.62)*t,top+.4+(-site.y-.05-top-.4)*t-.35*sin(t*PI),q.z+1.9]}),.016,0xcdb98a,5);root.add(rope.finish(kit.palette))
  let spin=0,v=0
  return {update({t,dt}){
   const run=g.odd?.birl,mine=run&&run.site===site,other=!mine&&g.players?.some(p=>p.id!==g.p.id&&p.birl?.site===site.id)
   if(mine){spin=run.spin}else{v+=((other?3*sin(t*1.7)+2*sin(t*2.9):.12*sin(t*.5))-v)*min(1,dt*2);spin+=v*dt}
   roll.rotation.x=spin;roll.position.y=-site.y-.03+.03*sin(t*1.4)-(mine||other?.07:0)
  }}
 }
}
let puffMap
function soft(){
 if(puffMap)return puffMap
 const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');for(let i=0;i<26;i++){const a=i*2.4,r=26*Math.sqrt(i/26),k=g.createRadialGradient(64+r*cos(a),64+r*sin(a),0,64+r*cos(a),64+r*sin(a),34);k.addColorStop(0,'rgba(255,255,255,.11)');k.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=k;g.fillRect(0,0,128,128)}
 return puffMap=new T.CanvasTexture(c)
}
export function* curio(kit){return yield* make[kit.site.what](kit)}
