import {band,lathe,norm,tau,soul,canoe,paddlers,tree,house,barrel,crate,horse,WOOD,DARK,PALE,BARK,SOOT,STEEL,RED,CREAM,GREEN,ROOF,GLASS,SNOW,CLOTH,NAVY} from './echoKit.js'
import {places} from '../shared/gazetteer.js'
const {sin,cos,PI,abs,min,max,hypot,pow,floor,round,atan2}=Math
const soft=t=>t<=0?0:t>=1?1:t*t*(3-2*t),turn=(s,T)=>s%T/T
const H=(i,j=0)=>{const v=sin(i*127.1+j*311.7+4.2)*43758.5;return v-floor(v)}
const where=n=>places.find(p=>p.name===n)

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
// Two long canoes, twelve to a boat, that came to see what was here.
function brigade(kit,to,{L=9.6,B=1.45,n=3,load=5,lead}={}){
 kit.part(b=>{canoe(b,{L,B,load,rise:.62});if(lead)soul(b,0,.14,-L*.3,PI,{tone:0x5a3148,hat:1,pose:'point'})},{to})
 paddlers(kit,to,Array.from({length:n*2},(_,i)=>[(i%2?1:-1)*B*.3,-L*.26+(i>>1)*(L*.52/(n-1||1))]),{B})
}

export const scenes={
 'callander-crater'(kit){
  const c=where('Callander Bay'),W=66,size=4900,R=1450*W/size;ring(kit,c.x,c.z,1450,34,{})
  // First what it was. The lake is not here yet, only the hole it will lie in.
  const jets=[[0,-6,30,9,1.9],[-19,2,17,5,1.4],[17,-14,20,6,1.5],[9,14,11,4,1.1]].map(([x,z,up,wide,size])=>kit.geyser(420,{x,z,y:-.5,up,wide,size}))
  const rim=[[R,5],[R*.55,3]].map(([r,w])=>{const p=Array.from({length:91},(_,i)=>{const a=i/90*tau;return [r*sin(a),.55,r*cos(a)]});return [kit.ribbon(p,w,{hot:true}),kit.ribbon(p,1,{hot:true,high:w*1.5,speed:.7})]}).flat()
  const glow=kit.fire([['halo',0,6,-6,60],['halo',-19,3,2,30],['halo',17,4,-14,34]]),reek=kit.fire([['smoke',0,16,-8,17,1.6],['smoke',-19,8,0,10,1.2],['smoke',17,9,-16,11,1.2]],{kind:'smoke'})
  // Then what is left of it, as a gull would see it: a round bay, and two islands that were cooked.
  const map=kit.empty(),land=kit.relief(c.x,c.z,size,W,{tall:5,to:map});map.rotation.x=.66;const core=kit.lamp(0,1.6,0,{hex:0xff6a26,size:11,to:land})
  for(const p of [where('Darling Island'),{x:39000,z:3530}]){const [x,y,z]=land.spot(p.x,p.z,1.2);kit.lamp(x,y,z,{hex:0xffb45a,size:5,to:land})}
  kit.every(({s,rest,t})=>{const u=rest?1:soft((s-15)/7),f=(1-u)*soft(s/3);for(const m of jets){m.material.uniforms.force.value=.35+.65*f;m.visible=f>.02}for(const m of rim)m.visible=u<.6;glow.power=f*(1+.2*sin(t*5));reek.power=f
   map.visible=u>0;map.position.y=-26+48*u;core.power=.5+.35*sin(t*1.3)});return {sound:'echo-fire',feel:.5}
 },
 'manitou-ring'(kit){
  const all=['Great Manitou Island','Little Manitou Island','Newman Island','Rankin Island','Calder Island'].map(where),c={x:25640,z:-2560},W=54,size=5200;ring(kit,c.x,c.z,1500,30,{})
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
 'other-way-across'(kit){
  // A path as deep as a hand, and two light canoes going over it like water.
  const at=u=>{const x=-26+52*u;return [x,kit.ground(x,3*sin(u*7)-1)+.12,3*sin(u*7)-1]};kit.ribbon(Array.from({length:40},(_,i)=>at(i/39)),1.5)
  for(const i of [0,1]){const o=kit.empty();kit.part(b=>canoe(b,{L:4.7,B:.9,rise:.4,load:i?0:3}),{to:o});kit.lamp(0,.8,-1.7,{to:o,size:1.1});route(kit,o,(s,t)=>{const u=turn(t+i*9,24),p=at(u),q=at(min(1,u+.02));return [p[0],p[1]+.35+bob(t,i),p[2],atan2(p[0]-q[0],p[2]-q[2])]})}
  for(let i=0;i<7;i++){const x=-22+i*7.4,z=-6-5*H(i);kit.part(b=>tree(b,0,0,0,11+5*H(i,2),{thin:.9}),{x,z,y:kit.ground(x,z),motes:.6})}
 },
 'champlain-1615'(kit){
  const all=[0,1].map(i=>{const o=kit.empty();brigade(kit,o,{lead:!i,n:4,L:9.6});kit.lamp(0,1.1,-4,{to:o,size:1.2});route(kit,o,(s,t)=>{const u=soft((s-1-i*3)/15);return [-7+i*9+6*(1-u),bob(t,i),-44+u*(54-i*7),PI+(i?-.5:.55)*u]});return o})
  // Fires all along the shore, more than anyone could count, to say come in.
  const fires=[];for(let i=0;i<15;i++){const x=-34+i*4.9,z=17+3*sin(i*1.7),y=kit.ground(x,z);if(y>.1&&abs(x)>5)fires.push(['flame',x,y+.1,z,.9,1.5],['halo',x,y+.7,z,5],['spark',x,y+.4,z,.6,3])}
  if(fires.length)kit.fire(fires);return {sound:'echo-paddles'}
 },
 'champlain-trade-north'(kit){
  for(let i=0;i<3;i++){const o=kit.empty();kit.part(b=>canoe(b,{L:6.4,B:1.15,rise:.5,load:6}),{to:o});paddlers(kit,o,[[.3,-1.9],[-.3,2.1]],{B:1.15,hat:0,colour:[0xb08a5c,0x9c7650],speed:2.1});route(kit,o,(s,t)=>{const u=turn(t+i*7,34);return [-34+68*u,bob(t,i),-4+i*4.6+sin(u*6+i),-PI/2]})}
  return {sound:'echo-paddles'}
 },
 'nipigon-years'(kit){
  // First nobody. Then one small light, and then the rest of them.
  for(let i=0;i<9;i++){const o=kit.empty();kit.part(b=>canoe(b,{L:6.4,B:1.2,rise:.5,load:4}),{to:o});if(i<6)paddlers(kit,o,[[.3,-1.8],[-.3,-.5],[.3,2.1]],{B:1.2,hat:0,colour:[0xb08a5c,0x9c7650,0x8a6f4c],speed:2});kit.lamp(0,1.2,-2.3,{to:o,size:i?1.8:3})
   route(kit,o,(s,t)=>{const u=soft((s-2-(i?4+i*.9:0))/13),f=i%2?1:-1,x=i?f*(5+i*2.3):-3.4;return [x*(1+.5*(1-u)),bob(t,i),-96+u*(106-i*3.6),PI-f*.16*(1-u)]})}
  return {sound:'echo-paddles'}
 },
 'beaver-dam-1761'(kit){
  const g=(x,z)=>kit.ground(x,z),W=11
  // Mud and stones with a winter's worth of sticks on top, and a gap where they pulled it out.
  const top=x=>1.75*(1-pow(abs(x)/W,2.4)*.7)
  kit.part(b=>{for(const f of [-1,1]){for(let i=0;i<9;i++){const x=f*(1.75+i*1.15),h=top(x);b.facets('g',i%2?0x5e4a34:0x6d573c,x,-.4,-.9,1.5,h+.3,.62,7)}}
   for(let i=0;i<340;i++){const x=(H(i)-.5)*2*W;if(abs(x)<1.35)continue;const v=(H(i,5)-.5)*3,y=.1+(top(x)+.12)*(1-abs(v)/1.75)+.12*H(i,2),a=(H(i,3)-.5)*1.7+(i%3?0:PI/2),L=.9+1.5*H(i,4),q=.35*(H(i,6)-.5);b.beam('g',[0xa98558,0x7d6340,0xc7a878,0x5d4a36][i%4],[x-L/2*cos(a),y-q,-.9+v-L/2*sin(a)],[x+L/2*cos(a),y+q,-.9+v+L/2*sin(a)],.05+.07*H(i,8))}},{y:g(0,0),motes:.8})
  kit.sheet('sea',30,22,{y:g(0,0)+1.35,z:-12.6,edge:2});const spill=kit.sheet('flow',3.2,16,{y:g(0,0)+.75,z:6,edge:.6});spill.rotation.x=.07
  const o=kit.empty();kit.part(b=>canoe(b,{L:7,B:1.25,load:4,rise:.55}),{to:o});paddlers(kit,o,[[.3,-2],[-.3,-.7],[.3,2.2]],{B:1.25})
  route(kit,o,(s,t)=>{const u=turn(s+4,13),z=-24+u*34,y=g(0,0)+(z<-2?1.35:z<2?1.35-1.05*soft((z+2)/4):.3)+bob(t);o.rotation.x=z>-2&&z<2.4?-.24*sin((z+2)/4.4*PI):0;return [.2*sin(u*20),y,z,PI]})
  kit.part(b=>{soul(b,-2.5,1.8,-.8,PI*.7,{pose:'haul',hat:2,tone:0xb8573d});soul(b,2.6,1.8,-.8,-PI*.7,{pose:'bend',hat:1,tone:0x5a3148});soul(b,4.1,0,2.4,-PI*.8,{pose:'wave',hat:2,tone:0x4f6f8a})},{y:g(0,0)});return {sound:'echo-torrent',quiet:.5}
 },
 'continental-boundary'(kit){
  // To the south end of the Lake Nipissing. Then somebody rubbed it out.
  const e=kit.e,A={x:e.x+30000,z:e.z+9500},B={x:e.x-30000,z:e.z-2400},a=kit.local(A.x,A.z),b=kit.local(B.x,B.z),pts=[]
  const run=(p,q,n)=>{for(let i=0;i<=n;i++){const k=i/n,x=p.x+(q.x-p.x)*k,z=p.z+(q.z-p.z)*k;pts.push([x,max(1.1,kit.ground(x,z)+2),z])}}
  run(a,{x:0,z:0},90);run({x:0,z:0},b,90)
  const flat=kit.ribbon(pts,5,{speed:2}),up=kit.ribbon(pts,1,{high:16,speed:.4}),post=[];const dir=(p,k)=>({x:p.x*k/30000,z:p.z*k/30000})
  for(let i=-7;i<=7;i++){const p=dir(i<0?a:b,abs(i)*26);post.push(kit.part(q=>{q.facets('g',CREAM,0,-.2,0,.85,.7,.7,4);q.facets('g',CREAM,0,.5,0,.5,3.4,.3,4);q.facets('g',CREAM,0,3.9,0,.3,.5,.01,4)},{x:p.x,z:p.z,motes:.8}))}
  kit.letters('1782',3,1.3,{x:0,y:5.6,z:0,ink:'#fff0cc',font:'600 {}px Cinzel,serif'})
  kit.every(({s,rest})=>{const go=soft(s/9),off=rest?1:soft((s-20)/8);for(const m of [flat,up]){m.material.uniforms.drawn.value=go;m.scale.y=1;m.material.uniforms.tint=kit.u.tint;m.visible=off<.98}kit.rub=off;post.forEach((o,i)=>o.position.y=-5.5*soft(off*3-i*.13))})
 },
 'laronde-post'(kit){
  kit.part(b=>{house(b,0,0,0,9.6,5.6,2.6,{log:true,wall:0xb08c5e,roof:0x7a6446,holes:[[-3,.9,1,.9],[3,.9,1,.9]],door:0,chimney:4.1});for(let j=0;j<5;j++)for(let i=0;i<8;i++){const x=5.7+j*.95,z=1.2+i*.75;b.tube('g',0x5d8a4c,[[x-.2,.02,z],[x,.32,z],[x+.2,.04,z+.1]],.14,5)}barrel(b,-5.6,0,2.6);barrel(b,-6.3,0,2.2);b.box('g',DARK,-6.2,0,1,1.6,.6,.9)},{y:max(.05,kit.ground(0,0))})
  kit.people([{as:'merchant',x:-1.4,z:3.9,y:max(0,kit.ground(-1.4,3.9)),a:.2},{as:'goodwife',x:6.6,z:3,y:max(0,kit.ground(6.6,3)),a:-.6,pose:'tend'}]);kit.fire([['smoke',4.1,max(.05,kit.ground(0,0))+6.3,-.2,.5,.1]],{kind:'smoke'});kit.lamp(0,2.6,3.2,{size:1.5})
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
  kit.letters('HBC',1.3,.8,{x:-9.2,y:y+8.1,z:4.36,ink:'#fff3dc'});kit.people([{as:'clerk',x:1.6,z:1.6,y,a:.3},{as:'docker',x:6.6,z:1.9,y,a:-1.2,pose:'tend'},{as:'elder',x:-5,z:4.4,y,a:.6}]);kit.lamp(-2.6,y+2.7,.5);kit.fire([['smoke',-8,y+6.8,-3.2,.6,.1]],{kind:'smoke'})
 },
 'beatty-ice'(kit){
  kit.sheet('ice',130,130,{y:.12,cut:2.7,edge:26});kit.swarm(700,60,12,60,{fall:.9,size:1.2,wild:.7})
  for(const f of [-1,1]){const h=horse(kit,{x:f*.62,z:-.5,y:-.95,a:0,colour:f>0?0x6b4a34:0x8a6a48,speed:2.6});kit.every(({s,t})=>{const u=soft((s-15)/5);h.position.y=-.95+1.05*u+.12*(1-u)*sin(t*4+f);h.position.z=-.5+3.4*u;h.rotation.x=-.35*(1-u)+.05*sin(t*3)})}
  const sled=kit.empty(0,.14,6.6);kit.part(b=>{for(const f of [-1,1])b.tube('g',DARK,[[f*.7,.08,2.1],[f*.7,.05,-1.4],[f*.7,.3,-2],[f*.7,.62,-2.1]],.05,6);b.box('g',WOOD,0,.42,.2,1.7,.1,3.6);crate(b,-.4,.52,1.2,.9);crate(b,.45,.52,.2,.8,.3);barrel(b,-.45,.52,-.4,.9);b.box('g',0x8a4a3c,.3,.52,1.3,.8,.5,.5);b.tube('g',CLOTH,[[-.5,1.3,.9],[.5,1.2,.9]],.22,7)},{to:sled})
  const man=kit.people([{as:'settler',x:-1.6,z:3.6,y:.12,a:PI,pose:'lean'},{as:'goodwife',x:2.4,z:3.2,y:.12,a:.7,pose:'cheer'}])
  const basket=kit.part(b=>{lathe(b,'g',0xb98f56,0,0,0,[[.24,0],[.36,.16],[.4,.3],[.37,.3],[.2,.08]],12);b.tube('g',CREAM,[[-.2,.24,0],[.0,.34,0],[.22,.24,0]],.14,7)},{motes:2});kit.lamp(0,.4,0,{to:basket,size:1.4})
  kit.every(({s})=>{const u=soft((s-3)/5);basket.position.set(2.6+7*u,.13+1.2*sin(min(1,u*1.6)*PI)*(u<.63?1:0),3.4+5*u);basket.rotation.y=u*5});return {sound:'echo-ice',feel:.25}
 },
 'nipissing-village'(kit){
  // The street plan first. Most of it never got any further.
  const y=(x,z)=>kit.ground(x,z)
  for(let i=-3;i<=3;i++){kit.ribbon(Array.from({length:26},(_,k)=>[i*20,y(i*20,-56+k*4.4)+.3,-56+k*4.4]),.8);kit.ribbon(Array.from({length:34},(_,k)=>[-66+k*4,y(-66+k*4,-50+(i+3)*17)+.3,-50+(i+3)*17]),.8)}
  const at=[[-10,-8,'Church'],[10,-8],[-10,9],[10,9],[-30,-8],[30,-8],[-30,9],[30,9],[-10,-26],[10,-26],[-30,-26],[30,-26]],all=at.map(([x,z,k],i)=>kit.part(b=>{if(k){house(b,0,0,0,6,9,3.4,{gable:'z',log:true,wall:0xb08c5e,holes:[[-1.9,1.2,.7,1.4],[1.9,1.2,.7,1.4]],door:0});b.box('g',CREAM,0,5.6,2.6,1.4,2.4,1.4);b.facets('g',ROOF,0,8,2.6,1.1,2.6,.02,4)}
   else house(b,0,0,0,8-(i%3),6,i%4===1?5:3,{rise:2,wall:[0xc9b48a,0xb7a384,0xd6c79f][i%3],holes:[[-2,1,.9,1],[2,1,.9,1],...(i%4===1?[[-2,3.4,.9,1],[2,3.4,.9,1]]:[])],door:0,chimney:2.4,log:i%3===2})},{x,z,y:y(x,z),motes:.6,see:i>3?.5:.86}))
  kit.every(({s})=>all.forEach((o,i)=>o.scale.y=i<4?1:max(.001,soft((s-4-i*.6)/3)*(1-soft((s-15-i*.35)/4)))));kit.lamp(-10,y(-10,-8)+3,-3);kit.lamp(10,y(10,9)+2.6,12.6)
 },
 'callander-raft'(kit){
  const o=kit.empty();kit.part(b=>{for(let i=0;i<13;i++)b.tube('g',i%2?0x9a7d58:0x836746,[[-2.9+i*.48,.08,-4.4+.3*H(i)],[-2.9+i*.48,.08,4.2+.4*H(i,2)]],.25,8);for(const z of [-3.2,0,3.2])b.beam('g',DARK,[-3.1,.36,z],[3.1,.36,z],.16)
   crate(b,-1.8,.42,-1.8,1.1);crate(b,-1.7,1.2,-1.8,.8,.3);crate(b,-.6,.42,-2,.9,.2);b.box('g',0x7a4a34,1.6,.42,-1.9,1.1,.62,.66);b.tube('g',0x7a4a34,[[1.05,1.04,-1.9],[2.15,1.04,-1.9]],.3,8);for(let i=0;i<4;i++)barrel(b,-2.2+i*.7,.42,2.9,.9)
   // The cookstove, going.
   b.box('g',SOOT,1.5,.62,.6,1.1,.72,.8);for(const f of [-1,1])for(const q of [-1,1])b.beam('g',SOOT,[1.5+f*.45,.42,.6+q*.3],[1.5+f*.45,.64,.6+q*.3],.07);b.tube('g',SOOT,[[1.85,1.3,.4],[1.85,3.1,.4]],.1,8);b.panel('lit',0xff8a34,1.5,.78,1.02,.5,.3);b.box('g',CLOTH,-1.4,.42,.9,1.5,.35,1);for(const f of [-1,1])b.beam('g',WOOD,[f*2.7,.4,f*3.4],[f*3.1,2.9,f*4.6],.06)},{to:o})
  kit.fire([['smoke',1.85,3.2,.4,.35,.2]],{to:o,kind:'smoke'});kit.lamp(-2.6,1.8,-3.8,{to:o})
  const f=kit.people([{as:'settler',x:0,z:0,pose:'stand'},{as:'goodwife',x:0,z:0},{as:'maid',x:0,z:0}]);f.all.forEach((q,i)=>{o.add(q.group);q.group.position.set([-2.5,.6,-.4][i],.36,[2,1.4,-.6][i])})
  route(kit,o,(s,t)=>{const u=soft((s-1)/16);return [8*(1-u),bob(t)*.7,-38+u*41,PI+.12*(1-u)+.02*sin(t*.6)]});return {sound:'echo-paddles',quiet:.5}
 },
 'burritt-sails'(kit,{ships}){
  // One sail, hardly any wind, and a glow a long way out.
  const o=kit.empty();ships.sailboat(kit,o);const l=kit.local(13700,-1800),d=hypot(l.x,l.z);kit.lamp(l.x/d*1500,10,l.z/d*1500,{hex:0xff7a2c,size:40})
  route(kit,o,(s,t)=>{const u=s<24?s*.9:21.6,a=atan2(-l.x,-l.z);return [l.x/d*u-3*(1-u/22),bob(t),l.z/d*u,a+.04*sin(t*.5)]})
  kit.part(b=>{for(let i=0;i<5;i++)soul(b,-3+i*1.4,0,0,PI,{pose:i===2?'wave':'stand',skirt:i%2===0,hat:i%2,tone:[CLOTH,0x8f3f38,0x5d7250][i%3]})},{z:kit.e.off-3.5,y:max(.1,kit.ground(0,kit.e.off-3.5)),x:-3});kit.lamp(-6.6,1.7,kit.e.off-3.4,{size:1.8});kit.lamp(3.4,1.7,kit.e.off-3.7,{size:1.6});return {sound:'echo-wind'}
 },
 'sturgeon-record-1903'(kit){
  const all=[...Array(quality(kit)?17:9)].map((_,i)=>[fish(kit,1.4+1.1*H(i)),H(i,2)*tau,4+13*H(i,3),(i%5?1:-1)*(.16+.12*H(i,4)),.9+3.4*H(i,5)]);for(const [o,a0,r,w,y] of all)route(kit,o,(s,t)=>{const a=a0+t*w;return [r*sin(a),y+.5*sin(t*.5+a0),r*.8*cos(a),-a-PI/2*(w>0?1:-1)*-1*-1+PI]})
  // Nets, as long as the shore.
  kit.part(b=>{for(const z of [-12,-17])for(let i=0;i<52;i++){const x=-26+i;b.beam('g',PALE,[x,.1,z+sin(i*.3)],[x+1,3.4,z+sin(i*.3+.3)],.025);b.beam('g',PALE,[x+1,.1,z+sin(i*.3+.3)],[x,3.4,z+sin(i*.3)],.025);if(i%4===0)lathe(b,'g',0xc98f56,x,3.3,z+sin(i*.3),[[0,0],[.14,.06],[.14,.18],[0,.24]],7)}},{motes:.5,see:.6});return {sound:'echo-deep'}
 },
 'umbrella-sturgeon'(kit){
  // As big as it has got in seventy years of telling.
  const o=fish(kit,11),w=[0,1,2,3].map(i=>fish(kit,2.6+.5*i));route(kit,o,(s,t)=>{const a=t*.15+.6;return [10*sin(a),3.1+.7*sin(t*.4),7*cos(a)-2,-a+PI/2+PI]});w.forEach((m,i)=>route(kit,m,(s,t)=>{const a=t*.21+i*1.6+2;return [14*sin(a),1.6+.9*i+.4*sin(t+i),10*cos(a)-2,-a+PI/2+PI]}))
  kit.sheet('sea',60,50,{y:6.4,edge:18});kit.swarm(300,34,7,28,{fall:-.35,size:1.3,wild:.5});kit.letters('196 lb',5,1.9,{y:8.4,z:-9,ink:'#eafff6',font:'600 {}px Cinzel,serif'});return {sound:'echo-deep'}
 },
 'mashkinonje'(kit){
  const L=[4.6,3.2,3.7],all=L.map(l=>fish(kit,l,{kind:'muskie'}));all.forEach((o,i)=>kit.every(({t})=>{const T=5.4+i*1.3,u=turn(t+i*2.1,T),v=min(1,u*2.1),on=u*2.1<1,x=(i-1)*8+(v-.5)*11*(i%2?1:-1);o.position.set(x,on?-1.8+6.4*sin(v*PI):-9,-1-i*2.6);o.rotation.set(0,(i%2?-1:1)*PI/2,0);o.rotateX((.5-v)*1.9);o.visible=on}))
  kit.part(b=>{for(let i=0;i<34;i++){b.box('g',i%2?0xa98a62:0x927451,-15+i*.9,.42,-11+2*sin(i*.2),.84,.07,1.3);if(i%5===0)for(const f of [-1,1])b.beam('g',DARK,[-15+i*.9,-.8,-11+2*sin(i*.2)+f*.5],[-15+i*.9,.5,-11+2*sin(i*.2)+f*.5],.12)}soul(b,-6,.48,-10.6,PI*.1,{hat:1,pose:'point',tone:0x4d7a5c});soul(b,-7.2,.48,-10.5,0,{hat:0,h:1.2,tone:0xb8573d})});return {sound:'echo-deep',quiet:.6}
 },
 'tom-thomson'(kit){
  const y=(x,z)=>max(.03,kit.ground(x,z)),o=kit.empty(-3.4,y(-3.4,-2)+.16,-2,.9);kit.part(b=>canoe(b,{L:5.2,B:.92,colour:0x7f8f86,rise:.36}),{to:o})
  kit.people([{as:'rover',x:.5,z:-.6,y:y(.5,-.6),a:.5,pose:'tend'}])
  // The box on a rock, and the lake as he had it a minute ago.
  kit.part(b=>{b.facets('g',0x8d8a84,0,-.2,0,.62,.62,.46,7);b.box('g',0xa67b48,0,.42,0,.62,.09,.46);b.at(0,.5,-.2,0).face('g',0xa67b48,[-.31,0,0],[.31,0,0],[.31,.44,-.16],[-.31,.44,-.16]);for(let i=0;i<9;i++)lathe(b,'g',[0xd96a2c,0x2f5f8f,0xe5c14a,0x3f7a4a,0xf0e6d0,0x8a3a5a][i%6],-.24+i*.06,.51,.08+.05*(i%2),[[.02,0],[.02,.05],[0,.05]],6)},{x:1.6,y:y(1.6,-.3),z:-.3,a:.4})
  kit.letters('',.86,.7,{x:1.52,y:y(1.6,-.3)+.86,z:-.5,a:.4,draw(c,W,H){const k=c.createLinearGradient(0,0,0,H);k.addColorStop(0,'#f3b04a');k.addColorStop(.42,'#e8763c');k.addColorStop(.46,'#36506e');k.addColorStop(1,'#20334f');c.fillStyle=k;c.fillRect(0,0,W,H);for(let i=0;i<70;i++){c.fillStyle=['#f7d27a','#c9532c','#f0954a','#7d8fae'][i%4];c.globalAlpha=.55;c.fillRect(H*H0(i)*1.4,H*.42*H0(i+9),18+40*H0(i+4),5+6*H0(i+2))}c.globalAlpha=1;c.strokeStyle='#1d2a22';c.lineWidth=7;for(const [x,l] of [[.24,.7],[.3,.5],[.71,.62]]){c.beginPath();c.moveTo(W*x,H);c.quadraticCurveTo(W*(x+.02),H*.5,W*(x-.03),H*(1-l));c.stroke();for(let j=0;j<6;j++){c.beginPath();c.moveTo(W*x,H*(.9-j*.1));c.lineTo(W*(x+.1-.012*j),H*(.86-j*.1));c.stroke()}}c.fillStyle='#d9c26a';for(let i=0;i<16;i++)c.fillRect(W*H0(i+3),H*(.5+.45*H0(i+7)),30,4)}})
  kit.fire([['flame',3.4,y(3.4,.4)+.1,.4,.5,.8],['halo',3.4,y(3.4,.4)+.5,.4,3],['smoke',3.4,y(3.4,.4)+.4,.4,.35,.3]]);return {sound:'echo-wind',quiet:.5}
 },
 'drowned-shore'(kit){
  // Where the beach was: the lake drawn down by a metre and a half.
  const c=kit.chart,e=kit.e,lines=[-.15,-.75,-1.5];for(const [n,want] of lines.entries()){const p=[];for(let i=0;i<=60;i++){const x=-42+i*1.4;let best=null;for(let z=e.off;z>-46;z-=.8){const h=kit.ground(x,z)+e.y;if(h<want){best=z;break}}if(best!==null)p.push([x,.25+n*.03,best]);else if(p.length>8)break;else p.length=0}if(p.length>8)kit.ribbon(p,n===2?1.7:.6)}
  const sheet=kit.sheet('sea',80,50,{y:.5,edge:12});kit.every(({s,t})=>{sheet.position.y=.55-.35*soft((s-3)/9)+.05*sin(t);sheet.position.z=-6-30*soft((s-3)/12)})
  kit.part(b=>{for(let i=0;i<5;i++){canoe(b.at(-9+i*4.6,.35,-3-2*H(i),.5+.6*H(i,3)),{L:5.4,B:1,rise:.45})}})
  kit.fire([['flame',-4,.4,2,.7,1.1],['halo',-4,.9,2,4],['flame',5,.4,0,.7,1.1],['halo',5,.9,0,4]]);return {sound:'echo-wind'}
 },
 'deep-hole'(kit){
  const o=kit.part(b=>{const W=22,S=64;b.box('g',0x9aa7ad,0,0,0,W,S,W);b.box('g',0x6b777d,0,S,0,W+.8,.9,W+.8);b.box('g',0x6b777d,3,S+.9,-2,6,3,5);b.beam('g',RED,[-5,S+.9,0],[-5,S+11,0],.3)
   for(let j=0;j<20;j++)for(let i=0;i<8;i++)for(const [a,q] of [[0,1],[PI/2,2],[-PI/2,3]]){const on=H(i*3+j*7,q)>.3;b.at(0,j*3.2+.7,0,a).panel(on?'lit':'g',on?[0xffcf8a,0xffe3b0,0xbfe0ff][(i+j)%3]:0x33424a,-W/2+1.7+i*2.66,0,W/2+.06,1.5,1.7)}},{motes:.22})
  kit.lamp(-5,75.4,0,{to:o,hex:0xff4a30,size:3});const line=kit.part(b=>{b.beam('g',PALE,[0,-1,0],[0,90,0],.07);for(let i=0;i<12;i++)lathe(b,'g',RED,0,i*6,0,[[0,0],[.18,.1],[.18,.3],[0,.4]],7)},{x:19,z:16})
  kit.every(({s,rest,t})=>{const u=rest?turn(t,60):turn(s,46),d=u<.72?soft(u/.68):1-soft((u-.8)/.2);o.position.y=-66*d+.1*sin(t*.6);line.position.y=-60*d});return {sound:'echo-deep',feel:.3}
 },
 'ice-bungalows'(kit){
  kit.sheet('ice',280,280,{y:.1,edge:50});kit.swarm(600,90,14,90,{fall:.5,size:1.1,wild:.6})
  const looks=[[0x3f7fa8,0xe9e2cc],[0xb0452f,0xe9e2cc],[0x4f8a55,0xf0d9a0],[0xe0b040,0x5a3b28]],spots=[];for(let i=0;i<72;i++){const s=i%6,r=floor(i/6),x=(s-2.5)*13+4*(H(i)-.5),z=26-r*12+4*(H(i,2)-.5);if(hypot(x,z-46)>12)spots.push([x,.1,z,(H(i,3)-.5)*.6,.9+.25*H(i,4)])}
  looks.forEach(([wall,trim],q)=>{const mine=spots.filter((_,i)=>i%4===q);kit.crowd(b=>{const w=2.4,h=2.1,d=3.2;for(const f of [-1,1])b.box('g',DARK,f*.9,0,0,.14,.14,3.6);b.box('g',wall,0,.14,0,w,h,d);b.face('g',trim,[-w/2-.12,h+.1,d/2+.15],[w/2+.12,h+.42,d/2+.15],[w/2+.12,h+.42,-d/2-.15],[-w/2-.12,h+.1,-d/2-.15]);b.box('g',trim,-.5,.2,d/2+.02,.75,1.75,.05);b.panel('lit',GLASS,.55,1.05,d/2+.03,.6,.6);b.at(0,0,0,PI/2).panel('lit',GLASS,0,1.05,w/2+.03,.9,.6);b.at(0,0,0,-PI/2).panel('lit',GLASS,0,1.05,w/2+.03,.9,.6);b.tube('g',SOOT,[[.8,h,-.9],[.8,h+1.2,-.9]],.08,7);lathe(b,'g',SOOT,.8,h+1.2,-.9,[[.13,0],[.1,.1],[0,.14]],7)},mine.length,i=>mine[i])})
  const reek=spots.filter((_,i)=>i%5===0).slice(0,12).map(p=>['smoke',p[0]+.7,3.4,p[2]-.8,.35,.15]);kit.fire(reek,{kind:'smoke'});for(const p of spots.filter((_,i)=>i%6===2).slice(0,10))kit.lamp(p[0]-1.4,2.3,p[2]+1.8,{size:1.8})
  kit.part(b=>{for(let i=0;i<16;i++){const x=-30+60*H(i,5),z=-28+56*H(i,6);b.round('g',0x1d2b36,x+.6,.11,z,.2,.02,.2,10);soul(b,x,.12,z,PI/2,{pose:i%3?'sit':'stand',hat:2,tone:[0x3f5f8f,0xb0452f,0x4f6a45][i%3]});if(i%3)b.box('g',0xd9d2bd,x-.05,.12,z,.4,.36,.4)}
   for(let i=0;i<3;i++){const m=b.at(-22+i*21,.12,8-i*15,.4+i);m.box('g',[0xa8402c,0x40607c,0xd9d2bd][i],0,.45,.2,1.9,.7,4.8);m.box('g',[0xa8402c,0x40607c,0xd9d2bd][i],0,1.15,-.5,1.75,.7,1.9);m.panel('lit',GLASS,0,1.2,.47,1.5,.5);for(const f of [-1,1])for(const q of [-1.4,1.6])m.at(f*.95,.42,q).tube('g',SOOT,[[-.12,0,0],[.12,0,0]],.42,12)}},{motes:.6});return {sound:'echo-ice',quiet:.7}
 },
 'shadflies'(kit){
  const y=max(.05,kit.ground(0,0));kit.swarm(2600,24,7,20,{size:1.5,wild:2.4,y:y+.3});kit.swarm(1500,3,4,3,{size:1.4,wild:1.5,x:-3.4,y:y+1.8});kit.swarm(1500,3,4,3,{size:1.4,wild:1.5,x:4.6,y:y+1.8})
  kit.part(b=>{for(const x of [-3.4,4.6]){b.tube('g',SOOT,[[x,0,0],[x,3.9,0]],.07,8);lathe(b,'lit',0xffe2a8,x,3.9,0,[[.1,0],[.26,.2],[.24,.5],[0,.6]],12);lathe(b,'g',SOOT,x,4.5,0,[[.3,0],[.12,.16],[0,.3]],10)}
   for(let i=0;i<9;i++)b.tube('g',0x9c9478,[[-2.4+i*.62,.02,1.7+.3*H(i)],[-2.2+i*.62,.22+.16*H(i,3),2],[-1.8+i*.62,.02,2.3]],.3,7);b.beam('g',WOOD,[1.1,1.45,1.0],[.5,.1,1.7],.04);b.box('g',PALE,.42,.02,1.76,.7,.16,.2);b.box('g',WOOD,-.6,.42,-2,2.3,.07,.5);b.box('g',WOOD,-.6,.75,-2.25,2.3,.3,.06);for(const f of [-1,1])b.box('g',SOOT,-.6+f*.9,0,-2,.08,.45,.5)},{y})
  kit.people([{as:'docker',x:1.2,z:.7,y,a:-.5,pose:'tend'},{as:'goodwife',x:-1,z:-2,y:y-.05,a:0,pose:'sit'}]);return {sound:'echo-flies'}
 },
 'cache-bay-marsh'(kit){
  const birds=[...Array(8)].map((_,i)=>{const o=kit.empty();kit.part(b=>{b.tube('g',0xf2f0e6,[[0,0,.62],[0,.02,.1],[0,.04,-.42],[0,.2,-.66],[0,.12,-.86]],t=>[.05,.2,.19,.08,.09][round(t*4)],8);b.tube('g',0xe8a23c,[[0,.12,-.92],[0,.03,-1.42]],t=>.05*(1-.6*t),5)},{to:o,motes:.8});const w=[-1,1].map(f=>kit.part(b=>{const q=(x,z)=>[f*x,.02,z];b.face('g',0xf2f0e6,q(0,-.3),q(.9,-.36),q(.95,.12),q(0,.26));b.face('g',0x2c2b2a,q(.9,-.36),q(1.45,-.12),q(1.35,.16),q(.95,.12))},{to:o,x:f*.12,y:.08,motes:.6}));o.w=w;return o})
  birds.forEach((o,i)=>kit.every(({t})=>{const a=t*.16+i*.21,r=13-i*.4,x=r*sin(a),z=2+r*.6*cos(a);o.scale.setScalar(1.7);o.position.set(x,4.4+1.5*sin(a*2)+.6*(i%3),z);o.rotation.y=-a-PI/2;const f=.55*sin(t*4.4+i*.7)*(sin(t*.5+i*.4)>-.3?1:.2);o.w[0].rotation.z=-f-.08;o.w[1].rotation.z=f+.08}))
  const pike=[0,1].map(i=>fish(kit,2.6+.6*i,{kind:'muskie'}));pike.forEach((o,i)=>route(kit,o,(s,t)=>{const a=-t*.2+i*3;return [8*sin(a),.55+.2*sin(t+i),2+5*cos(a),-a-PI/2+PI]}))
  kit.part(b=>{for(let i=0;i<90;i++){const x=-20+40*H(i),z=-14+26*H(i,2),h=1.5+1.1*H(i,3);if(hypot(x,z-10)<5)continue;b.tube('g',0x7c9a58,[[x,-.4,z],[x+.1,h*.6,z],[x+.25,h,z]],.02,4);if(i%2)b.tube('g',0x7a4f30,[[x+.2,h*.82,z],[x+.25,h,z]],.055,6)}},{motes:.5});return {sound:'echo-wings'}
 }
}
const H0=i=>{const v=sin(i*91.7+3.1)*4375.5;return v-floor(v)}
const quality=kit=>kit.quality!=='low'
export {fish,route,soft,turn,bob,H,brigade,where}
