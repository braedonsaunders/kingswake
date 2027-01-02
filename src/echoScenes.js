import {lathe,tau,soul,canoe,paddlers,tree,house,stack,barrel,crate,horse,WOOD,DARK,PALE,SOOT,STEEL,RED,GLASS,SNOW,CLOTH} from './echoKit.js'
import {placeById} from '../shared/gazetteer.js'
const {sin,cos,PI,abs,min,max,hypot,pow,floor,round,atan,atan2}=Math
const soft=t=>t<=0?0:t>=1?1:t*t*(3-2*t),turn=(s,T)=>s%T/T
const H=(i,j=0)=>{const v=sin(i*127.1+j*311.7+4.2)*43758.5;return v-floor(v)}
const where=id=>placeById.get(id)

// A ring of fire laid over the water and whatever hills are in its way.
function ring(kit,x,z,r,w,o){
 const p=kit.local(x,z),pts=Array.from({length:181},(_,i)=>{const a=i/180*tau,X=p.x+r*sin(a),Z=p.z+r*cos(a);return [X,max(.35,kit.ground(X,Z)+kit.e.y+.5)-kit.e.y,Z]})
 kit.ribbon(pts,w,{hot:true,...o});kit.ribbon(pts,1,{hot:true,high:w*.5,speed:.6,...o});return p
}
// A fish as long as you like, nose at -Z.
function fish(kit,L,{kind='sturgeon',to,...at}={}){
 const st=kind==='sturgeon',R=L*(st?.075:.085),wide=st?[.12,.5,.86,1,.92,.68,.4,.18]:[.2,.62,.85,1,1,.9,.5,.24],tone=st?0x8a8f86:0x8f9a62
 return kit.part(b=>{
  b.tube('g',tone,wide.map((_,i)=>[0,st&&i<2?-.02*L*(1-i):0,(i/7-.5)*L*.92]),t=>R*wide[round(t*7)],12)
  if(st){for(let i=0;i<11;i++){const t=.2+i*.058,r=R*wide[min(7,round(t*7))];b.box('g',0xc9cdb8,0,r*.86,(t-.5)*L*.92,.022*L*.5,.018*L,.026*L);for(const f of [-1,1])b.box('g',0xc9cdb8,f*r*.97,-.01,(t-.5)*L*.92,.008*L,.014*L,.024*L)}for(const f of [-1,1])b.tube('g',0xb9b09a,[[f*.012*L,-R*.5,-.36*L],[f*.018*L,-R*1.0,-.375*L]],.004*L,4)}
  else for(let i=0;i<16;i++)for(const f of [-1,1])b.box('g',0x5d6b3a,f*R*wide[min(7,round((.18+i*.045)*7))]*.97,-R*.3,(-.32+i*.045)*L*.92,.006*L,R*.95,.012*L)
  const fin=(p,q,r)=>{b.face('g',tone,p,q,r);b.face('g',tone,p,r,q)}
  const z=.46*L;fin([0,R*.25,z-.03*L],[0,st?.12*L:.085*L,z+.1*L],[0,0,z+.03*L]);fin([0,-R*.2,z-.03*L],[0,0,z+.03*L],[0,st?-.05*L:-.085*L,z+(st?.045:.1)*L])
  fin([0,R*.6,.2*L],[0,R*1.9,.29*L],[0,R*.5,.32*L]);fin([0,-R*.5,.24*L],[0,-R*1.6,.32*L],[0,-R*.4,.34*L])
  for(const f of [-1,1]){fin([f*R*.8,-R*.4,-.24*L],[f*R*2.5,-R*.9,-.12*L],[f*R*.8,-R*.5,-.13*L]);fin([f*R*.5,-R*.6,.1*L],[f*R*1.5,-R,.17*L],[f*R*.5,-R*.6,.17*L])}
 },{to,swim:L,motes:.8,...at})
}
const route=(kit,o,f)=>kit.every(q=>{const [x,y,z,a]=f(q.s,q.t);o.position.set(x,y,z);o.rotation.y=a})
const bob=(t,i=0)=>.05*sin(t*1.3+i*2)+.03*sin(t*2.1+i)
export const scenes={
 'callander-crater'(kit){
  const c=where('callanderbay'),W=66,size=4900,R=1450*W/size;ring(kit,c.x,c.z,1450,34,{})
  // First what it was. The lake is not here yet, only the hole it will lie in.
  const jets=[[0,-6,30,9,1.9],[-19,2,17,5,1.4],[17,-14,20,6,1.5],[9,14,11,4,1.1]].map(([x,z,up,wide,size])=>kit.geyser(420,{x,z,y:-.5,up,wide,size}))
  const rim=[[R,5],[R*.55,3]].map(([r,w])=>{const p=Array.from({length:91},(_,i)=>{const a=i/90*tau;return [r*sin(a),.55,r*cos(a)]});return [kit.ribbon(p,w,{hot:true}),kit.ribbon(p,1,{hot:true,high:w*1.5,speed:.7})]}).flat()
  const glow=kit.fire([['halo',0,6,-6,60],['halo',-19,3,2,30],['halo',17,4,-14,34]]),reek=kit.fire([['smoke',0,16,-8,17,1.6],['smoke',-19,8,0,10,1.2],['smoke',17,9,-16,11,1.2]])
  // Then what is left of it, as a gull would see it: a round bay, and two islands that were cooked.
  const map=kit.empty(),land=kit.relief(c.x,c.z,size,W,{tall:5,to:map});map.rotation.x=.66;const core=kit.lamp(0,1.6,0,{hex:0xff6a26,size:11,to:land})
  for(const p of [where('darlingisland'),{x:39000,z:3530}]){const [x,y,z]=land.spot(p.x,p.z,1.2);kit.lamp(x,y,z,{hex:0xffb45a,size:5,to:land})}
  kit.every(({s,rest,t})=>{const u=rest?1:soft((s-15)/7),f=(1-u)*soft(s/3);for(const m of jets){m.material.uniforms.force.value=.35+.65*f;m.visible=f>.02}for(const m of rim)m.visible=u<.6;glow.power=f*(1+.2*sin(t*5));reek.power=f
   map.visible=u>0;map.position.y=-26+48*u;core.power=.5+.35*sin(t*1.3)});return {sound:'echo-fire',feel:.5}
 },
 'manitou-ring'(kit){
  const all=['greatmanitouisland','littlemanitouisland','newmanisland','rankinisland','calderisland'].map(where),c={x:25640,z:-2560},W=54,size=5200;ring(kit,c.x,c.z,1500,30,{})
  const jets=[...Array(9)].map((_,i)=>{const a=i/9*tau,r=15.6;return kit.geyser(170,{x:r*sin(a),z:r*cos(a),y:-.4,up:9+3*(i%3),wide:3,size:1.2})})
  const p=Array.from({length:91},(_,i)=>{const a=i/90*tau;return [15.6*sin(a),.55,15.6*cos(a)]}),rim=[kit.ribbon(p,4.5,{hot:true}),kit.ribbon(p,1,{hot:true,high:6,speed:.7})],glow=kit.fire([...Array(6)].map((_,i)=>['halo',15.6*sin(i/6*tau),2.5,15.6*cos(i/6*tau),24]))
  const map=kit.empty(),land=kit.relief(c.x,c.z,size,W,{tall:4.2,to:map});map.rotation.x=.46
  const arc=Array.from({length:91},(_,i)=>{const a=i/90*tau,X=c.x+1500*sin(a),Z=c.z+1500*cos(a),[x,y,z]=land.spot(X,Z,.35);return [x,y,z]}),line=kit.ribbon(arc,.8,{hot:true});land.add(line)
  for(const q of all){const [x,y,z]=land.spot(q.x,q.z,1.5);kit.lamp(x,y,z,{hex:0xffa24a,size:4,to:land})}
  kit.every(({s,rest,t})=>{const u=rest?1:soft((s-14)/7),f=(1-u)*soft(s/3);for(const m of jets){m.material.uniforms.force.value=.3+.7*f;m.visible=f>.02}for(const m of rim)m.visible=u<.6;glow.power=f*(1+.2*sin(t*4));map.visible=u>0;map.position.y=-20+33*u;line.material.uniforms.drawn.value=rest?1:soft((s-20)/6)})
  return {sound:'echo-fire',feel:.35}
 },
 'manitou-sea-fossils'(kit){
  // The floor of a warm sea, and the surface of it a long way over your head.
  kit.sheet('sea',90,90,{y:9,edge:30});kit.sheet('sea',60,60,{y:12,edge:20});kit.swarm(420,40,9,34,{fall:-.25,size:1.1,wild:.5})
  const nautiloid=(L,at)=>kit.part(b=>{const n=15;for(let i=0;i<n;i++){const t=i/n,u=(i+1)/n;b.tube('g',i%2?0xd9b98a:0xa8704a,[[0,0,-L*.35+L*t],[0,0,-L*.35+L*u]],k=>L*.075*(1-(t+k/n)*.96),14)}
   b.tube('g',0xc98b70,[[0,0,-L*.35],[0,-.02*L,-L*.44],[0,-.03*L,-L*.48]],k=>L*(.075-.02*k),12);for(const f of [-1,1])lathe(b,'lit',0xffe2a0,f*L*.06,-.012*L,-L*.42,[[0,0],[.016*L,.008*L],[.016*L,.02*L],[0,.028*L]],8)
   for(let i=0;i<9;i++){const a=i/9*tau;b.tube('g',0xd9a28a,[[.035*L*sin(a),-.03*L+.035*L*cos(a),-L*.47],[.07*L*sin(a+.3),-.05*L+.06*L*cos(a+.3),-L*.58],[.05*L*sin(a+.7),-.07*L+.05*L*cos(a+.7),-L*(.68+.03*sin(i*4))]],k=>.012*L*(1-.8*k),5)}},at)
  const big=nautiloid(4.6,{y:2.6}),mid=nautiloid(2.4,{y:3.4}),wee=nautiloid(1.3,{y:1.6})
  route(kit,big,(s,t)=>{const a=t*.13;return [7*sin(a),2.5+.5*sin(t*.5),-2+5*cos(a),-a+PI/2+PI]})
  route(kit,mid,(s,t)=>{const a=-t*.21+2;return [6*sin(a),4+.6*sin(t*.6),-3+4*cos(a),-a-PI/2+PI]})
  route(kit,wee,(s,t)=>{const a=t*.31+4;return [3.4*sin(a),1.7+.3*sin(t*.8),1+2.6*cos(a),-a+PI/2+PI]})
  // Trilobites, going about their business.
  for(let j=0;j<7;j++){const k=.34+.3*H(j,2),o=kit.part(b=>{for(let i=0;i<12;i++){const z=(i/11-.5)*k*1.7,w=k*(.62-.42*pow(i/11,1.7))*(i<3?1.12:1);b.tube('g',i%2?0xb98a5c:0x8d6242,[[-w,.02,z+.04*k],[-w*.45,.13*k,z],[0,.2*k,z-.02],[w*.45,.13*k,z],[w,.02,z+.04*k]],.075*k,6)}for(const f of [-1,1])lathe(b,'lit',0xffd08a,f*.3*k,.19*k,-.74*k,[[.05*k,0],[.04*k,.05*k],[0,.07*k]],7)},{motes:.5}),a0=H(j)*tau
   route(kit,o,(s,t)=>{const a=a0+t*.05*(j%2?1:-1),r=2+j*.95,x=r*sin(a),z=.5+r*cos(a)*.8;return [x,kit.ground(x,z)+.03,z,-a+(j%2?PI/2:-PI/2)+PI]})}
  // Sea lilies on their stalks.
  for(let j=0;j<16;j++){const a=j*2.4,r=3.4+j*.42,x=r*sin(a),z=-1.6+r*cos(a)*.8,h=1.1+1.5*H(j,5),o=kit.part(b=>{b.tube('g',0xc7a57a,[[0,0,0],[.08,h*.5,.04],[0,h,0]],.035,5);lathe(b,'g',0xd98f6a,0,h,0,[[.03,0],[.11,.09],[.13,.2]],8);for(let i=0;i<10;i++){const q=i/10*tau;b.tube('g',0xe0a37c,[[.1*sin(q),h+.18,.1*cos(q)],[.28*sin(q),h+.5,.28*cos(q)],[.2*sin(q),h+.86,.2*cos(q)]],k=>.028*(1-.6*k),4)}},{x,z,y:kit.ground(x,z),motes:.4});kit.every(({t})=>{o.rotation.x=.12*sin(t*.7+x);o.rotation.z=.12*cos(t*.6+z)})}
  return {sound:'echo-deep'}
 },
 'great-lakes-outlet'(kit){
  const flow=kit.sheet('flow',150,58,{y:2.2,z:-6,edge:3});flow.rotation.y=PI/2*0
  kit.part(b=>{// The last of the ice, standing back from what it let go.
   for(let i=0;i<26;i++)for(let j=0;j<3;j++){const x=-78+i*6.2,h=(17+7*sin(i*.7)+4*sin(i*2.3))*(1-j*.18),z=-44+j*5-3*sin(i*1.3);const p=[[x,-3,z],[x+6.4,-3,z+1.4*sin(i*3)],[x+6.4+sin(i)*1.2,h,z-4],[x+sin(i*2)*1.2,h+2.4*sin(i*5+j),z-4.6]];b.face('g',[0x9fcbe6,0xc3e2f2,0x7fb0d2][(i+j)%3],...p)}},{motes:.5})
  const ice=[0,1,2,3,4,5].map(i=>kit.part(b=>{const s=1.6+2.2*H(i);for(let k=0;k<3;k++)lathe(b.at(s*.4*sin(k*2),0,s*.4*cos(k*2),k),'g',SNOW,0,-s*.5,0,[[s*.6,0],[s*.8,s*.5],[s*.5,s*(.9+.3*k)],[0,s*(1+.3*k)]],5+k)},{motes:.6}))
  kit.every(({t})=>ice.forEach((o,i)=>{const u=((t*.045*(1+.2*i)+i*.17)%1);o.position.set(-70+u*140,2+.3*sin(t*2+i),-22+i*5.5);o.rotation.set(.12*sin(t*1.7+i),t*.2+i,.1*cos(t*1.3+i))}))
  kit.part(b=>{for(let i=0;i<34;i++){const x=-60+i*3.6,z=-24+34*H(i,3),s=.8+1.4*H(i,7);b.tube('g',SNOW,[[x-s*2,2.1,z],[x,2.4+s*.5,z+.4],[x+s*1.6,2.15,z]],t=>s*.34*sin(PI*(.1+.8*t)),6)}},{motes:1.6,see:.5})
  kit.swarm(520,120,5,50,{size:1.6,wild:2,y:2,z:-6});return {sound:'echo-torrent',feel:.3}
 },
 'sandy-island'(kit){
  const sea=[kit.sheet('sea',90,70,{edge:24}),kit.sheet('sea',90,70,{edge:24})],pines=[]
  for(let i=0;i<9;i++){const x=-13+i*3.3,z=-3-7*H(i,3);pines.push(kit.part(b=>tree(b,0,0,0,13+5*H(i,5),{colour:0x587a52,thin:.8}),{x,z,y:kit.ground(x,z)-.1,motes:.7}))}
  const old=[1.6,3.2,4.6].map((y,i)=>kit.ribbon(Array.from({length:30},(_,k)=>[-22+k*1.5,kit.ground(-22+k*1.5,-10+i*4)+.12,-10+i*4+1.2*sin(k*.5+i)]),.5))
  kit.every(({s,t})=>{const u=soft((s-2)/13);sea[0].position.y=6.5*(1-u)-1.1*u+.1*sin(t);sea[1].position.y=sea[0].position.y+.9;sea[0].visible=sea[1].visible=u<.995;pines.forEach((o,i)=>o.scale.setScalar(max(.001,soft((s-9-i*.5)/6))));for(const m of old)m.visible=u>.4})
  return {sound:'echo-deep'}
 },
 'beaver-dam-1761'(kit){
  const g=(x,z)=>kit.ground(x,z),W=11
  // Mud and stones with a winter's worth of sticks on top, and a gap where they pulled it out.
  const top=x=>1.75*(1-pow(abs(x)/W,2.4)*.7)
  kit.part(b=>{for(const f of [-1,1]){for(let i=0;i<9;i++){const x=f*(1.75+i*1.15),h=top(x);b.facets('g',i%2?0x5e4a34:0x6d573c,x,-.4,-.9,1.5,h+.3,.62,7)}}
   for(let i=0;i<340;i++){const x=(H(i)-.5)*2*W;if(abs(x)<1.35)continue;const v=(H(i,5)-.5)*3,y=.1+(top(x)+.12)*(1-abs(v)/1.75)+.12*H(i,2),a=(H(i,3)-.5)*1.7+(i%3?0:PI/2),L=.9+1.5*H(i,4),q=.35*(H(i,6)-.5);b.beam('g',[0xa98558,0x7d6340,0xc7a878,0x5d4a36][i%4],[x-L/2*cos(a),y-q,-.9+v-L/2*sin(a)],[x+L/2*cos(a),y+q,-.9+v+L/2*sin(a)],.05+.07*H(i,8))}},{y:g(0,0),motes:.8})
  kit.sheet('sea',30,22,{y:g(0,0)+1.35,z:-12.6,edge:2});const spill=kit.sheet('flow',3.2,16,{y:g(0,0)+.75,z:6,edge:.6});spill.rotation.x=.07
  const o=kit.empty();kit.part(b=>canoe(b,{L:7,B:1.25,load:4,rise:.55}),{to:o});paddlers(kit,o,[[.3,-2],[-.3,-.7],[.3,2.2]],{B:1.25})
  route(kit,o,(s,t)=>{const u=s>50?.72:soft((s-1)/22)*.9+.05*min(1,s/30),z=-11+u*19,y=g(0,0)+(z<-2?1.35:z<2?1.35-1.05*soft((z+2)/4):.3)+bob(t);o.rotation.x=z>-2&&z<2.4?-.24*sin((z+2)/4.4*PI):0;return [(z+.9)*.32+.15*sin(u*20),y,z,PI+.31]})
  kit.swarm(260,2.6,1.6,3.5,{fall:1.7,size:1.5,wild:1.1,y:g(0,0)+.3,z:1})
  kit.part(b=>{soul(b,-2.5,1.8,-.8,PI*.7,{pose:'haul',hat:2,tone:0xb8573d});soul(b,2.6,1.8,-.8,-PI*.7,{pose:'bend',hat:1,tone:0x5a3148});soul(b,4.1,0,2.4,-PI*.8,{pose:'wave',hat:2,tone:0x4f6f8a})},{y:g(0,0)});return {sound:'echo-torrent',quiet:.5}
 },
 'laronde-post'(kit){
  kit.part(b=>{house(b,0,0,0,9.6,5.6,2.6,{rise:2.4,log:true,wall:0xb08c5e,roof:0x7a6446,holes:[[-3,.9,1,.9],[3,.9,1,.9]],door:0,chimney:4.1});for(let j=0;j<5;j++)for(let i=0;i<8;i++){const x=5.7+j*.95,z=1.2+i*.75;b.tube('g',0x5d8a4c,[[x-.2,.02,z],[x,.32,z],[x+.2,.04,z+.1]],.14,5)}barrel(b,-5.6,0,2.6);barrel(b,-6.3,0,2.2);b.box('g',DARK,-6.2,0,1,1.6,.6,.9)},{y:max(.05,kit.ground(0,0))})
  kit.people([{as:'merchant',x:-1.4,z:3.9,y:max(0,kit.ground(-1.4,3.9)),a:.2},{as:'goodwife',x:6.6,z:3,y:max(0,kit.ground(6.6,3)),a:-.6,pose:'tend'}]);kit.fire([['smoke',4.1,max(.05,kit.ground(0,0))+6.3,-.2,.5,.1]]);kit.lamp(0,2.6,3.2,{size:1.5})
  const o=kit.empty();kit.part(b=>canoe(b,{L:7.4,B:1.3,load:5,rise:.55}),{to:o});const x=-9.5,z=8;o.position.set(x,max(.12,kit.ground(x,z)+.12),z);o.rotation.y=.5
 },
 'voyageur-hawthorns'(kit){
  const o=kit.empty();kit.part(b=>canoe(b,{L:7.8,B:1.3,rise:.55}),{to:o,y:2.28,a:0}).rotation.z=PI
  kit.part(b=>{for(const [x,z] of [[.0,-2.3],[0,-1.2],[0,1.4],[0,2.5]])soul(b,x,0,z,PI,{pose:'carry',hat:2,tone:[0xb8573d,0x6b7f94,0x58734f,0xbba070][round(z+2.3)%4]})},{to:o})
  route(kit,o,(s,t)=>{const x=20-turn(t,26)*40,z=-1+1.5*sin(x*.12);return [x,kit.ground(x,z)+.05*abs(sin(t*3.2)),z,PI/2]})
  const pack=kit.empty();kit.part(b=>{for(let i=0;i<4;i++){soul(b,0,0,i*2.2,PI,{lean:.5,hat:i%2?1:2,tone:i%2?0x6b7f94:0xb8573d});b.box('g',0x8d6b48,0,1.12,i*2.2+.32,.6,.5,.42);b.box('g',0x9c7a52,0,1.6,i*2.2+.2,.56,.36,.4)}},{to:pack})
  route(kit,pack,(s,t)=>{const x=26-turn(t+20,30)*48,z=2.4+sin(x*.1);return [x,kit.ground(x,z)+.05*abs(sin(t*3.4)),z,PI/2]})
  for(let i=0;i<8;i++){const x=-11+i*3.1,z=-4.5-2.5*H(i);kit.part(b=>{const twigs=[];for(let j=0;j<9;j++){const a=j*tau/9+.4*H(j,i),h=1.5+1.4*H(j,i+3),r=1+.5*H(j,i+5),e=[r*sin(a),h+.5,r*cos(a)];b.tube('g',0x6a5444,[[.06*sin(a),0,.06*cos(a)],[.4*sin(a),h*.6,.4*cos(a)],e],k=>.065*(1-.75*k),5);twigs.push([.4*sin(a),h*.6,.4*cos(a)],e,[.75*sin(a+.2),h*.85,.75*cos(a+.2)])}
   for(let j=0;j<120;j++){const [px,py,pz]=twigs[j%twigs.length],q=j*2.4,r=.16+.4*H(j,i),y=py+.55*(H(j,i+2)-.4),X=px+r*sin(q),Z=pz+r*cos(q),l=.17+.1*H(j,1);if(j%3===0)lathe(b,'lit',0xff2a16,X,y,Z,[[0,0],[.055,.03],[.055,.08],[0,.12]],6);else{const u=[l*sin(q*1.7),.05*sin(q*3),l*cos(q*1.7)],w=[l*.6*cos(q*1.7),.09,-l*.6*sin(q*1.7)],g=[0x4f8a48,0x3f7440,0x6fa050][j%3];b.face('g',g,[X-u[0],y-u[1],Z-u[2]],[X+w[0],y+w[1],Z+w[2]],[X+u[0],y+u[1],Z+u[2]],[X-w[0],y+w[1],Z-w[2]])}}},{x,z,y:kit.ground(x,z),motes:.6})}
  return {sound:'echo-paddles',quiet:.4}
 },
 'hbc-sturgeon-river'(kit){
  const y=max(.05,kit.ground(0,0))
  kit.part(b=>{house(b,-4,0,-3,11,6.4,3.1,{log:true,wall:0xb99566,roof:0x7a6446,holes:[[-3.6,1,1,1],[-1,1,1,1],[3.6,1,1,1]],door:1.4,chimney:-4});house(b,8,0,-5,6,5,2.7,{log:true,wall:0xb99566,roof:0x7a6446,holes:[[1.4,1,.9,.9]],door:-1})
   // The press: a season's fur in ninety-pound bales.
   b.beam('g',DARK,[3.4,0,1],[3.4,3,1],.24);b.beam('g',DARK,[4.9,0,1],[4.9,3,1],.24);b.beam('g',DARK,[2.7,2.2,1],[8.4,1.2,1],.2);b.box('g',0x8a6a4a,4.15,.1,1,1.2,.9,.9);for(let i=0;i<7;i++)crate(b,-8+(i%4)*.95,(i>>2)*.6,3,.9,.1*i);b.beam('g',WOOD,[-11,0,4],[-11,9,4],.14);b.face('g',RED,[-11,8.8,4],[-11,7.4,4],[-8.6,7.3,4.3],[-8.6,8.7,4.3])},{y})
  // A fence of whole logs, shoulder to shoulder, with a way in.
  const fence=[];for(let i=0;i<262;i++){const t=i/262*92,p=t<30?[-15+t,-10]:t<46?[15,-40+t]:t<62?[-15,-56+t]:[-77+t,6];if(p[1]<6||abs(p[0])>2.2)fence.push([p[0]+.05*sin(i*7),y-.2+.18*sin(i*3.7),p[1]+.05*sin(i*5),i,1])}
  kit.crowd(b=>{b.facets('g',0x8f7350,0,0,0,.19,3.1,.17,6);b.facets('g',0xc2a273,0,3.1,0,.17,.42,.01,6)},fence.length,i=>fence[i])
  kit.part(b=>{const p=(a,r)=>[-9.9+r*sin(a),5.4+r*1.15*cos(a),4.06];b.tube('g',DARK,Array.from({length:19},(_,i)=>p(i*tau/18,.82)),.06,6);for(let i=0;i<18;i++)b.face('g',i%2?0x6b4426:0x5c3a22,p(0,0),p((i+1)*tau/18,.6),p(i*tau/18,.6));for(let i=0;i<9;i++)b.beam('g',PALE,p(i*tau/9,.58),p(i*tau/9,.82),.018);b.beam('g',DARK,[-11,6.5,4],[-9.9,6.4,4],.09)},{y});kit.people([{as:'clerk',x:1.6,z:1.6,y,a:.3},{as:'docker',x:6.6,z:1.9,y,a:-1.2,pose:'tend'},{as:'elder',x:-5,z:4.4,y,a:.6}]);kit.lamp(-2.6,y+2.7,.5);kit.fire([['smoke',-8,y+7.4,-3.2,.6,.1]])
  // A canoe in, and the packs going up through the gate.
  kit.part(b=>canoe(b.at(7.6,y+.15,12.4,1.2),{L:7,B:1.4,load:4,rise:.55}),{motes:.4})
  const porters=[0,1,2].map(i=>kit.part(b=>{soul(b,0,0,0,0,{pose:'carry',hat:2,tone:[0xb8573d,0x6b7f94,0x58734f][i]});b.box('g',0x7c5c3a,0,1.55,.05,.62,.42,.5);b.box('g',0x5c3a22,0,1.97,.05,.5,.22,.42)},{motes:.4}))
  kit.every(({t})=>porters.forEach((o,i)=>{const u=turn(t+i*3.3,10),x=6.6*(1-u),z=11.4-6.2*u;o.position.set(x,kit.ground(x,z)+.06*abs(sin(t*7+i)),z);o.rotation.y=atan2(-6.6,-6.2)}))
 },
 'beatty-ice'(kit){
  const z0=11
  kit.sheet('ice',130,130,{y:.12,z:z0,cut:4.6,edge:26});kit.swarm(700,60,12,60,{fall:.9,size:1.2,wild:.7})
  // Black water, and the ice broken all round it.
  kit.part(b=>{lathe(b,'g',0x0a1622,0,.05,z0,[[5,0],[0,.005]],30);for(let i=0;i<30;i++){const a=i*tau/30+.2*H(i),r=4.3+.9*H(i,2);b.at(r*sin(a),.13,z0+r*cos(a),a).beam('g',SNOW,[-.6*H(i,3)-.25,0,0],[.6*H(i,4)+.25,.5*H(i,5),.2*(H(i,6)-.5)],.5+.5*H(i,7),.13)}},{motes:.5})
  for(const f of [-1,1]){const h=horse(kit,{x:f*1.05+.6,z:z0-.8,y:-.45,a:0,colour:f>0?0x6b4a34:0x8a6a48,speed:3});kit.every(({s,t})=>{const u=soft((s-18)/5);h.position.y=-.45+.55*u+.22*(1-u)*sin(t*4.4+f*2);h.position.z=z0-.8+4*u;h.rotation.x=-.5*(1-u)+.14*(1-u)*sin(t*3.1+f)})}
  kit.swarm(420,6.5,2.6,5,{fall:1.6,size:1.7,wild:1.4,y:.1,z:z0-.4})
  const sled=kit.empty(-3.6,.02,z0+1.6);sled.rotation.set(-.2,-.9,0,'YXZ');kit.part(b=>{for(const f of [-1,1])b.tube('g',DARK,[[f*.7,.08,2.1],[f*.7,.05,-1.4],[f*.7,.3,-2],[f*.7,.62,-2.1]],.07,6);b.box('g',WOOD,0,.42,.2,1.7,.12,3.6);crate(b,-.4,.54,1.2,.9);crate(b,.45,.54,.2,.8,.3);barrel(b,-.45,.54,-.4,.9);b.box('g',0x8a4a3c,.3,.54,1.3,.8,.5,.5);b.tube('g',CLOTH,[[-.5,1.3,.9],[.5,1.2,.9]],.22,7)},{to:sled})
  kit.part(b=>{soul(b,-2.2,.12,z0+4.2,2.5,{pose:'haul',hat:1,tone:0x7a4a2c,h:1.95});b.beam('g',PALE,[-1.9,1.25,z0+3.8],[-.3,1,z0],.07);soul(b,3.3,.12,z0+4.4,1.1,{pose:'cheer',skirt:true,tone:0x8a2f3a,h:1.85})},{motes:.5})
  const basket=kit.part(b=>{lathe(b,'g',0xb98f56,0,0,0,[[.24,0],[.36,.16],[.4,.3],[.37,.3],[.2,.08]],12);b.tube('g',0xf4ead0,[[-.22,.24,0],[.0,.36,0],[.24,.24,0]],.16,8);b.round('g',0xe8b890,.26,.3,0,.09,.14,.09,8)},{motes:1.4});basket.scale.setScalar(1.9);kit.lamp(0,.5,0,{to:basket,size:1.5})
  kit.every(({s,rest})=>{const u=rest?1:soft((s-6)/5);basket.position.set(3.7+4.6*u,.16+1.5*(1-u)+1.7*sin(u*PI),z0+4.2+1.6*u);basket.rotation.set(.3*sin(u*PI),u*4,0)});return {sound:'echo-ice',feel:.25}
 },
 'callander-raft'(kit){
  const o=kit.empty();kit.part(b=>{for(let i=0;i<13;i++)b.tube('g',i%2?0x9a7d58:0x836746,[[-2.9+i*.48,.08,-4.4+.3*H(i)],[-2.9+i*.48,.08,4.2+.4*H(i,2)]],.25,8);for(const z of [-3.2,0,3.2])b.beam('g',DARK,[-3.1,.36,z],[3.1,.36,z],.16)
   crate(b,-1.8,.42,-1.8,1.1);crate(b,-1.7,1.2,-1.8,.8,.3);crate(b,-.6,.42,-2,.9,.2);b.box('g',0x7a4a34,1.6,.42,-1.9,1.1,.62,.66);b.tube('g',0x7a4a34,[[1.05,1.04,-1.9],[2.15,1.04,-1.9]],.3,8);for(let i=0;i<4;i++)barrel(b,-2.2+i*.7,.42,2.9,.9)
   // The supper, over a hearth on a bed of sand.
   b.box('g',0xb9a67c,1.5,.38,.6,1.3,.1,1.1);for(let i=0;i<9;i++){const a=i*tau/9;b.facets('g',0x8d8578,1.5+.5*sin(a),.46,.6+.42*cos(a),.12,.16,.11,6)}for(const f of [-1,1]){b.beam('g',DARK,[1.5+f*.62,.44,.6],[1.5+f*.62,1.5,.6],.07)}b.beam('g',DARK,[.86,1.46,.6],[2.14,1.46,.6],.05);b.beam('g',SOOT,[1.5,1.44,.6],[1.5,1.16,.6],.02);lathe(b,'g',SOOT,1.5,.84,.6,[[0,0],[.18,.04],[.24,.16],[.2,.3],[.22,.34]],12);b.box('g',CLOTH,-1.4,.42,.9,1.5,.35,1);for(const f of [-1,1])b.beam('g',WOOD,[f*2.7,.4,f*3.4],[f*3.1,2.9,f*4.6],.06)},{to:o})
  kit.fire([['flame',1.5,.48,.6,.55,.6],['smoke',1.5,1.7,.6,.35,.2]],{to:o});kit.lamp(-2.6,1.8,-3.8,{to:o})
  const f=kit.people([{as:'settler',x:0,z:0,pose:'stand'},{as:'goodwife',x:0,z:0},{as:'maid',x:0,z:0}]);f.all.forEach((q,i)=>{o.add(q.group);q.group.position.set([-2.5,.6,-.4][i],.36,[2,1.4,-.6][i])})
  route(kit,o,(s,t)=>{const u=soft((s-1)/16);return [8*(1-u),bob(t)*.7,-38+u*41,PI+.12*(1-u)+.02*sin(t*.6)]});return {sound:'echo-paddles',quiet:.5}
 },
 'sturgeon-haul'(kit){
  const all=[...Array(quality(kit)?11:6)].map((_,i)=>[fish(kit,1.4+1.1*H(i)),H(i,2)*tau,9+12*H(i,3),(i%5?1:-1)*(.16+.12*H(i,4)),.05+.35*H(i,5)]);for(const [o,a0,r,w,y] of all)route(kit,o,(s,t)=>{const a=a0+t*w;return [r*sin(a),y+.2*sin(t*.5+a0),r*.8*cos(a)-9,-a-PI/2*(w>0?1:-1)*-1*-1+PI]})
  // Two boats with a net drawn up between them, and the crews leaning back on it.
  const boats=[-1,1].map(f=>{const o=kit.empty(f*6.8,0,9);kit.part(b=>{canoe(b,{L:9.5,B:2.1,rise:.7,D:.62,colour:f>0?0x7a5636:0x8a6a48});for(let i=0;i<3;i++){const z=-2.6+i*2.6;soul(b,f*.3,.32,z,-f*PI/2,{pose:'haul',hat:i%2+1,h:1.85,tone:[0xb8573d,0x6b7f94,0xd0b070][(i+(f+1)/2)%3]});b.beam('g',0xf0e4c0,[-f*.2,1.32,z],[-f*1.35,.8,z],.05)}},{to:o,motes:.4});return o})
  const net=kit.part(b=>{const at=(u,v)=>[-5.5+11*u,.86-.7*sin(PI*u)*cos(v*PI/2),3.3*v];for(let i=0;i<=16;i++)for(let j=0;j<8;j++){const u=i/16,v=j/4-1;b.beam('g',PALE,at(u,v),at(u,v+.25),.035);if(i<16)b.beam('g',PALE,at(u,v),at((i+1)/16,v),.035)}for(let i=0;i<=16;i++)for(const v of [-1,1])b.round('g',0xc98f56,...at(i/16,v),.14,.18,.14,7)},{z:9,motes:.2,see:.9})
  const catches=[...Array(8)].map((_,i)=>fish(kit,1.3+.9*H(i,6)));kit.swarm(360,9,1.8,5,{fall:1.3,size:1.4,wild:1.2,y:.2,z:9})
  kit.every(({t})=>{const pull=.5+.5*sin(t*1.7);net.position.y=.3*pull;boats.forEach((o,i)=>{o.rotation.z=(i?1:-1)*(.02+.05*pull);o.position.y=.04*sin(t*1.3+i*2)});catches.forEach((o,i)=>{o.position.set(-3.4+6.8*H(i,8),.3+.3*pull+.12*abs(sin(t*6+i*2)),9+3.6*(H(i,9)-.5));o.rotation.set(.3*sin(t*7+i),i*2.3+.4*sin(t*5+i),.9*sin(t*4.3+i*3))})})
  // Nets, as long as the shore.
  kit.part(b=>{for(const z of [-12,-17])for(let i=0;i<52;i++){const x=-26+i;b.beam('g',PALE,[x,.1,z+sin(i*.3)],[x+1,3.4,z+sin(i*.3+.3)],.025);b.beam('g',PALE,[x+1,.1,z+sin(i*.3+.3)],[x,3.4,z+sin(i*.3)],.025);if(i%4===0)lathe(b,'g',0xc98f56,x,3.3,z+sin(i*.3),[[0,0],[.14,.06],[.14,.18],[0,.24]],7)}},{motes:.5,see:.6});return {sound:'echo-deep'}
 },
 'umbrella-sturgeon'(kit){
  // As big as it has got in seventy years of telling.
  const o=fish(kit,11,{x:.6,z:-.5}),w=[0,1,2,3].map(i=>fish(kit,2.6+.5*i));kit.every(({t})=>{o.position.y=1.25+.5*sin(t*.8);o.rotation.set(.09*sin(t*.8+1),PI/2,.06*sin(t*1.9),'YXZ')})
  // Two in a boat, with a line in its jaw and a gaff ready, and hardly any bigger than its tail.
  const boat=kit.empty(-2.4,0,4.6,PI/2);kit.part(b=>canoe(b,{L:7,B:1.5,rise:.6,D:.52}),{to:boat});kit.every(({t})=>boat.position.y=.05*sin(t*1.6))
  kit.part(b=>{soul(b,-4,.3,4.6,2.8,{pose:'haul',hat:2,tone:0xb8573d});b.beam('g',0xf0e4c0,[-3.95,1.45,4.1],[-4.8,1.5,-.4],.045);soul(b,-.6,.3,4.6,PI,{pose:'point',hat:1,tone:0x6b7f94});b.beam('g',DARK,[-.4,1.25,4.2],[.4,2.1,1.2],.08);b.beam('g',STEEL,[.4,2.1,1.2],[.62,1.75,1],.07)},{motes:.3})
  w.forEach((m,i)=>route(kit,m,(s,t)=>{const a=t*.21+i*1.6+2;return [14*sin(a),1.6+.9*i+.4*sin(t+i),10*cos(a)-2,-a+PI/2+PI]}))
  kit.sheet('sea',60,50,{y:6.4,edge:18});kit.swarm(300,34,7,28,{fall:-.35,size:1.3,wild:.5});return {sound:'echo-deep'}
 },
 'drowned-shore'(kit){
  // Where the beach was: the lake drawn down by a metre and a half.
  const c=kit.chart,e=kit.e,lines=[-.15,-.75,-1.5];for(const [n,want] of lines.entries()){const p=[];for(let i=0;i<=60;i++){const x=-42+i*1.4;let best=null;for(let z=e.off;z>-46;z-=.8){const h=kit.ground(x,z)+e.y;if(h<want){best=z;break}}if(best!==null)p.push([x,.25+n*.03,best]);else if(p.length>8)break;else p.length=0}if(p.length>8)kit.ribbon(p,n===2?1.7:.6)}
  // The point as it was: a bar of sand out to a wooded knob, people crossing it, and the water coming over.
  const bar=kit.part(b=>{for(let i=0;i<40;i++)b.facets('g',i%2?0xcdb47c:0xbfa56e,.7*sin(i*.35),-.25,19-i*1.3,1.5+.7*H(i),.55,1.1,9,true,.85)},{motes:.3,see:.94})
  kit.part(b=>{b.facets('g',0x8a7a60,0,-.4,-35,7,1.6,5,11,true,.55);for(let i=0;i<7;i++)tree(b,-4.5+i*1.5,.9,-35+2*(H(i)-.5),5+3*H(i,2))},{motes:.4})
  const walkers=[0,1,2,3,4].map(i=>kit.part(b=>{soul(b,0,0,0,0,{pose:i%2?'carry':'stand',hat:i%2+1,skirt:i===2,h:i===3?1.2:1.78,tone:[0xb8573d,0x6b7f94,0x8a2f3a,0x58734f,0xd0b070][i]});if(!(i%2))b.box('g',0x8d6b48,0,1.1,-.3,.46,.46,.3)},{motes:.4}))
  const sheet=kit.sheet('sea',80,60,{y:.1,z:-8,edge:12})
  kit.every(({s,rest,t})=>{const deep=rest?1:soft((s-9)/11);sheet.position.y=-.05+.4*deep+.03*sin(t);bar.position.y=-.5*deep
   walkers.forEach((o,i)=>{const u=turn(t+i*3.4,20),z=19-u*27;o.position.set(.7*sin((19-z)/1.3*.35),.3-.65*deep+.05*abs(sin(t*6+i)),z);o.rotation.y=PI})})
  kit.fire([['flame',-4,.4,2,.7,1.1],['halo',-4,.9,2,4],['flame',5,.4,0,.7,1.1],['halo',5,.9,0,4]]);return {sound:'echo-wind'}
 },
 'deep-hole'(kit){
  // Haul the sounding line up out of the water. The knots show the whole
  // drop at the same scale as the island shores behind it.
  const line=kit.empty(0,0,36),o=kit.empty(0,0,36,PI/2)
  kit.part(b=>{
   b.beam('g',PALE,[0,0,0],[0,64,0],.09)
   for(let i=1;i<=32;i++){
    const y=i*2
    lathe(b,'g',i%4?DARK:RED,0,y,0,[[.09,0],[.21,.1],[.21,.34],[.09,.4]],9)
    if(i%4===0)b.face('g',RED,[0,y,0],[0,y+.38,0],[1.6,y+.55,.25],[1,y+.25,.08])
   }
   lathe(b,'g',SOOT,0,-1.4,0,[[.34,0],[.62,.15],[.44,1.03],[.11,1.44]],14)
  },{to:line})
  kit.part(b=>{
   canoe(b,{L:8,B:1.75,load:1})
   soul(b,0,.23,1.3,.64,{pose:'haul',hat:2})
   soul(b,0,.26,-1.8,PI,{pose:'sit',hat:1})
   barrel(b,0,.16,-.4,.9)
  },{to:o})
  o.position.x=-1.6;kit.lamp(0,1.5,-2.8,{to:o,size:2.4})
  for(let i=1;i<=3;i++)kit.letters(['ten','twenty','thirty'][i-1]+' fathoms',9,1.65,{to:line,x:6,y:i*18.3,z:.1,ink:'#ffe6b5'})

  kit.every(({s,rest,t})=>{const u=rest?turn(t,60):turn(s,32),d=u<.72?soft(u/.68):1-soft((u-.8)/.2);o.position.y=bob(t);line.position.y=-64*d});return {sound:'echo-deep',feel:.3,time:32}
 },
 'ice-bungalows'(kit){
  kit.sheet('ice',280,280,{y:.1,edge:50});kit.swarm(600,90,14,90,{fall:.5,size:1.1,wild:.6})
  const looks=[[0x8a6d4c,0x6f675b],[0x7d6748,SNOW],[0x9a8260,0x5f6a52],[0x6f5a42,0x7a6446]],spots=[];for(let i=0;i<72;i++){const s=i%6,r=floor(i/6),x=(s-2.5)*13+4*(H(i)-.5),z=26-r*12+4*(H(i,2)-.5);if(hypot(x,z-46)>12)spots.push([x,.1,z,(H(i,3)-.5)*.6,.9+.25*H(i,4)])}
  looks.forEach(([wall,roof],q)=>{const mine=spots.filter((_,i)=>i%4===q);kit.crowd(b=>{const w=2.4,h=2,d=3.2,X=w/2,Z=d/2
   for(const f of [-1,1])b.box('g',DARK,f*.9,0,0,.16,.14,3.8);b.box('g',wall,0,.14,0,w,h,d)
   for(const f of [-1,1]){for(let i=0;i<=6;i++)b.box('g',DARK,-X+i*w/6,.14,f*Z,.05,h,.05);for(let i=0;i<=8;i++)b.box('g',DARK,f*X,.14,-Z+i*d/8,.05,h,.05)
    b.face('g',roof,...(f>0?[[X+.22,h+.04,Z+.2],[X+.22,h+.04,-Z-.2],[0,h+.94,-Z-.2],[0,h+.94,Z+.2]]:[[-X-.22,h+.04,-Z-.2],[-X-.22,h+.04,Z+.2],[0,h+.94,Z+.2],[0,h+.94,-Z-.2]]));b.face('g',wall,...(f>0?[[-X,h+.14,Z],[X,h+.14,Z],[0,h+.92,Z]]:[[X,h+.14,-Z],[-X,h+.14,-Z],[0,h+.92,-Z]]),null)
    b.beam('g',DARK,[0,h+.94,f*(Z+.2)],[X+.22,h+.04,f*(Z+.2)],.09);b.beam('g',DARK,[0,h+.94,f*(Z+.2)],[-X-.22,h+.04,f*(Z+.2)],.09)
    b.at(0,0,0,f*PI/2).panel('lit',GLASS,0,1.12,X+.04,.5,.4)}
   b.beam('g',DARK,[0,h+.95,-Z-.2],[0,h+.95,Z+.2],.11);b.box('g',0x4e3826,-.5,.2,Z+.03,.75,1.7,.06);for(const yy of [.55,1.5])b.box('g',SOOT,-.55,yy,Z+.065,.62,.07,.012)
   b.panel('lit',GLASS,.55,1.08,Z+.04,.42,.4);for(const f of [-1,1])b.box('g',0x6b4a30,.55+f*.34,1.08,Z+.06,.2,.4,.04)
   stack(b,.62,h+.2,-.9,.34,.95)},mine.length,i=>mine[i])})
  const reek=spots.filter((_,i)=>i%5===0).slice(0,12).map(p=>['smoke',p[0]+.7,3.4,p[2]-.8,.35,.15]);kit.fire(reek);for(const p of spots.filter((_,i)=>i%6===2).slice(0,10))kit.lamp(p[0]-1.4,2.3,p[2]+1.8,{size:1.8})
  kit.part(b=>{for(let i=0;i<16;i++){const x=-30+60*H(i,5),z=-28+56*H(i,6);b.round('g',0x1d2b36,x+.6,.11,z,.2,.02,.2,10);soul(b,x,.12,z,PI/2,{pose:i%3?'sit':'stand',hat:2,tone:[0x3f5f8f,0xb0452f,0x4f6a45][i%3]});if(i%3)b.box('g',0xd9d2bd,x-.05,.12,z,.4,.36,.4)}
   for(let i=0;i<3;i++){
    const m=b.at(-22+i*21,.12,8-i*15,.4+i)
    for(const f of [-1,1]){
     m.tube('g',DARK,[[f*.67,.45,-2.6],[f*.67,.07,-2.2],[f*.67,.07,2.35]],.096,6)
     m.beam('g',PALE,[f*.67,.42,-2.6],[0,.22,-4.2],.032)
    }
    for(let j=0;j<9;j++)m.box('g',WOOD,0,.16,-1.98+j*.5,1.6,.14,.48)
    for(let j=0;j<3;j++)barrel(m,0,.3,-1.2+j*1.15,1.25)
    for(const f of [-1,1])m.tube('g',PALE,[[f*.77,.18,-2],[f*.17,1.41,-1.9],[f*.17,1.41,1.94],[f*.77,.18,2]],.034,5)
   }
  },{motes:.6});return {sound:'echo-ice',quiet:.7}
 },
 'shadflies'(kit){
  const y=max(.05,kit.ground(0,0));kit.swarm(2600,24,7,20,{size:1.5,wild:2.4,y:y+.3});for(const x of [-2.6,3.8])kit.swarm(1500,3,4,3,{size:1.4,wild:1.5,x,y:y+1.4})
  kit.part(b=>{for(const [x,f] of [[-3.4,1],[4.6,-1]]){b.beam('g',DARK,[x,0,0],[x,3.8,0],.2);b.beam('g',DARK,[x-f*.15,3.65,0],[x+f*.9,3.65,0],.12);b.beam('g',DARK,[x,2.95,0],[x+f*.55,3.62,0],.09);const q=x+f*.8;b.beam('g',SOOT,[q,3.62,0],[q,3.44,0],.025);lathe(b,'lit',0xffd08a,q,2.98,0,[[.12,0],[.16,.17],[.12,.36]],8);for(let i=0;i<4;i++){const a=i*PI/2+.4;b.beam('g',SOOT,[q+.15*sin(a),2.96,.15*cos(a)],[q+.15*sin(a),3.36,.15*cos(a)],.025)}lathe(b,'g',SOOT,q,2.92,0,[[.15,0],[.17,.06]],8);lathe(b,'g',SOOT,q,3.33,0,[[.2,0],[.07,.12],[0,.16]],8)}
   for(let i=0;i<9;i++)b.tube('g',0x9c9478,[[-2.4+i*.62,.02,1.7+.3*H(i)],[-2.2+i*.62,.22+.16*H(i,3),2],[-1.8+i*.62,.02,2.3]],.3,7);b.beam('g',WOOD,[1.1,1.45,1.0],[.5,.1,1.7],.04);b.box('g',PALE,.42,.02,1.76,.7,.16,.2);b.box('g',WOOD,-.6,.42,-2,2.3,.07,.5);b.box('g',WOOD,-.6,.75,-2.25,2.3,.3,.06);for(const f of [-1,1])b.box('g',DARK,-.6+f*.9,0,-2,.1,.45,.5)},{y})
  kit.people([{as:'docker',x:1.2,z:.7,y,a:-.5,pose:'tend'},{as:'goodwife',x:-1,z:-2,y:y-.05,a:0,pose:'sit'}]);return {sound:'echo-flies'}
 },
 'cache-bay-marsh'(kit){
  const birds=[...Array(5)].map((_,i)=>{const o=kit.empty();kit.part(b=>{b.tube('g',0xf2f0e6,[[0,0,.62],[0,.02,.1],[0,.04,-.42],[0,.2,-.66],[0,.12,-.86]],t=>[.05,.2,.19,.08,.09][round(t*4)],8);b.tube('g',0xe8a23c,[[0,.12,-.92],[0,.03,-1.42]],t=>.05*(1-.6*t),5)},{to:o,motes:.8});const w=[-1,1].map(f=>kit.part(b=>{const q=(x,z)=>[f*x,.02,z];b.face('g',0xf2f0e6,q(0,-.3),q(.9,-.36),q(.95,.12),q(0,.26));b.face('g',0x2c2b2a,q(.9,-.36),q(1.45,-.12),q(1.35,.16),q(.95,.12))},{to:o,x:f*.12,y:.08,motes:.6}));o.w=w;return o})
  birds.forEach((o,i)=>kit.every(({t})=>{const a=t*.16+i*.21,r=13-i*.4,x=r*sin(a),z=2+r*.6*cos(a);o.scale.setScalar(1.7);o.position.set(x,4.4+1.5*sin(a*2)+.6*(i%3),z);o.rotation.y=-a-PI/2;const f=.55*sin(t*4.4+i*.7)*(sin(t*.5+i*.4)>-.3?1:.2);o.w[0].rotation.z=-f-.08;o.w[1].rotation.z=f+.08}))
  // Pike leaping clear of the water, each from its own hole in the reeds.
  const pools=[[-7,2],[5,4],[10,9],[1,-2]]
  pools.forEach(([px,pz],i)=>{const o=fish(kit,1.9+.4*(i%2),{kind:'muskie'}),dx=i%2?1:-1,dz=.35;o.rotation.order='YXZ';kit.swarm(70,1.3,.9,1.3,{fall:.9,size:.8,wild:.4,x:px-dx*1.7,y:0,z:pz-dz*1.7});kit.every(({t,rest})=>{const u=rest?.3+.15*i:((t+i*.9)%3.6)/1.7,up=u<1?4*u*(1-u):0,k=min(1,u);o.position.set(px+dx*3.4*(k-.5),-.9+(u<1?.6+2*up:0),pz+dz*3.4*(k-.5));o.rotation.y=atan2(-dx,-dz);o.rotation.x=u<1?atan(2.4*(1-2*u)):0})})
  // Pelicans riding low, bitterns standing stiff in the reeds, an eagle over all of it.
  ;[[8,13],[9.8,11],[7,2.5],[-3.5,3]].forEach(([x,z],i)=>{const o=kit.part(b=>{b.tube('g',0xf2f0e6,[[0,.16,.75],[0,.24,.35],[0,.22,-.15],[0,.2,-.45]],t=>[.08,.34,.32,.16][round(t*3)],9);b.tube('g',0xf2f0e6,[[0,.3,-.4],[0,.68,-.28],[0,.9,-.48]],t=>.09-.02*t,7);b.tube('g',0xe8a23c,[[0,.9,-.55],[0,.62,-1.12]],t=>.085*(1-.7*t),6);for(const f of [-1,1])b.box('g',0x2c2b2a,f*.22,.4,.5,.08,.12,.55)},{motes:.4});kit.every(({t})=>{o.position.set(x+.9*sin(t*.14+i*2),.04*sin(t*1.7+i),z+.7*cos(t*.11+i));o.rotation.y=i*1.9+.4*sin(t*.2+i)})})
  for(const [x,z,turned] of [[4.6,13,-.7],[3.2,8.5,.9]])kit.part(b=>{for(const f of [-.12,.12])b.tube('g',0x9a8a4a,[[f,-.4,0],[f,.75,.08]],.028,4);b.tube('g',0xa88a5a,[[0,.7,.35],[0,.92,.05],[0,1.15,-.12]],t=>[.06,.22,.12][round(t*2)],8);b.tube('g',0xc2a66e,[[0,1.12,-.1],[0,1.5,-.16],[0,1.72,-.2]],.065,6);b.tube('g',0xe0b040,[[0,1.72,-.2],[0,2.12,-.36]],t=>.04*(1-.8*t),5)},{x,z,y:max(-.2,kit.ground(x,z)),a:turned,motes:.3})
  const eagle=kit.part(b=>{b.tube('g',0x4a3728,[[0,0,.7],[0,0,0],[0,.04,-.4]],t=>[.06,.2,.12][round(t*2)],8);b.tube('g',0xf6f4ec,[[0,.05,-.38],[0,.08,-.68]],.11,7);b.tube('g',0xf6f4ec,[[0,.02,.62],[0,0,1.05]],t=>.08+.14*t,6);b.tube('g',0xe8b23c,[[0,.07,-.68],[0,0,-.86]],t=>.05*(1-.7*t),5);for(const f of [-1,1]){b.face('g',0x4a3728,[0,.02,-.3],[f*1.9,.24,-.2],[f*1.8,.22,.22]);b.face('g',0x4a3728,[0,.02,-.3],[f*1.8,.22,.22],[0,.02,.3]);b.face('g',0x4a3728,[0,.02,.3],[f*1.8,.22,.22],[f*1.9,.24,-.2])}},{motes:.4})
  kit.every(({t})=>{const a=t*.12+1;eagle.position.set(9*sin(a),8.2+.4*sin(t*.4),-2+6*cos(a));eagle.rotation.y=a-PI/2;eagle.rotation.z=.2});
  kit.part(b=>{for(let i=0;i<90;i++){const x=-20+40*H(i),z=-14+26*H(i,2),h=1.5+1.1*H(i,3);if(hypot(x,z-10)<5)continue;b.tube('g',0x7c9a58,[[x,-.4,z],[x+.1,h*.6,z],[x+.25,h,z]],.02,4);if(i%2)b.tube('g',0x7a4f30,[[x+.2,h*.82,z],[x+.25,h,z]],.055,6)}},{motes:.5});return {sound:'echo-wings'}
 }
}
const quality=kit=>kit.quality!=='low'
export {fish,soft,turn,bob,H}
