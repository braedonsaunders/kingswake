import * as T from 'three'
import {Mason,tau,brass,iron,gilt} from './portsMason.js'
import {boulder,dock,rowboat,cataract,falls,pool,mist,flow,lanternLine,log,grey} from './backwoods.js'
import {lathe,hash,mix,norm,add} from './timbers.js'
import {shell,plate,railing,arcs,spot,lancet,ringwall,curve} from './masonry.js'
import {plant,planter,creeper} from './portsGreens.js'
import {makeFolk} from './folk.js'
import {has} from './props.js'
import {market} from './portsMarket.js'
import {houses,upper,turrets,hall,fountain,levels,trees,stalls,gardens,basins} from '../shared/siteHaven.js'
const {sin,cos,PI,abs,min,max,round,floor,sqrt}=Math
const daisy=4,petunia=5,trailing=7,rose=8,foxglove=9,hosta=10,snapdragon=3,cherry=13
const white=0xfff6ea,cream=0xefe4cf,rib=0xd9cdb8,blue=0x86acd0,deep=0x628cb8,star=0xffd98a,leaf=0x7d5a34

function steep(b,w,d,rise,y,col=blue,over=.35){
 const X=w/2+over,Z=d/2+over
 for(const f of [-1,1]){const a=[f*X,y-.25,Z],c=[f*X,y-.25,-Z],e=[0,y+rise,-Z],g=[0,y+rise,Z];f>0?b.face('slate',col,a,c,e,g,.86):b.face('slate',col,c,a,g,e,.86);f>0?b.face('oak',0x8a6a4a,c,a,g,e,.8):b.face('oak',0x8a6a4a,a,c,e,g,.8)
  for(const z of [-Z,Z])b.beam('marble',white,[f*X,y-.32,z],[0,y+rise+.04,z],.2,.3)}
 b.box('marble',white,0,y+rise-.05,0,.24,.22,2*Z+.1)
}
export function turret(b,x,y,z,r,h,{roof=blue,lit=true,seed=1,rise=r*3.1,ring=true}={}){
 const m=b.at(x,y,z)
 lathe(m,'marble',rib,0,-.6,0,[[r+.5,0],[r+.45,1],[r+.2,1.3],[r,1.45]],24)
 shell(m,'marble',white,r,.8,h,0,tau,{top:r*.93,n:24,shade:1.12,low:1})
 for(let k=1;k*5<h-2;k++)lathe(m,'marble',rib,0,k*5,0,[[r*(1-.07*k*5/h),0],[r+.1,.05],[r+.1,.22],[r*(1-.07*k*5/h),.28]],24)
 for(let k=0;k<h/2.7-1.2;k++){const a=k*1.15+seed,q=m.at(0,0,0,a);lancet(q.at(0,0,r*(1-.07*(k*2.7)/h)+.03),{y:1.9+k*2.7,w:.52,h:1.6,glass:lit&&hash(k,seed)<.75?'lit':'pane',tint:hash(k,seed)<.75?0xffcf8f:0x54748a,mullion:false,depth:.16})}
 const R=r*.93
 lathe(m,'marble',white,0,h-.9,0,[[R,0],[R+.2,.35],[R+.62,.85],[R+.66,1.0],[R+.66,1.25],[R+.5,1.3]],24)
 for(let i=0;i<8;i++){const q=m.at(0,0,0,i*tau/8);q.box('marble',white,0,h+.35,R+.42,.3,1.5,.24);q.panel('lit',0xffd79a,0,h+.35,R-.3,.95,1.5)}
 shell(m,'marble',white,R-.32,h+.3,h+2,0,tau,{n:16,shade:.8});lathe(m,'marble',white,0,h+1.85,0,[[R+.45,0],[R+.72,.08],[R+.72,.26]],24)
 lathe(m,'slate',roof,0,h+2.1,0,[[R+.78,0],[R*.72,rise*.34],[R*.34,rise*.68],[.08,rise],[.001,rise]],20)
 lathe(m,'brass',gilt,0,h+2+rise,0,[[.12,-.2],[.2,.1],[.08,.3],[.14,.5],[.05,.7],[.03,1.5],[.001,1.52]],10)
 return m
}
// A tall narrow house with a gable to the street.
function house(b,h,G){
 const m=b.at(h.x,h.y,h.z,h.a),{w,d,seed}=h,H=h.h,W=w/2,D=d/2,rng=i=>hash(i,seed),n=max(2,floor(H/3.4)),fl=H/n,cols=w>9?3:2,roof=[blue,deep,0x8fb2bd,0x7396c4][seed%4],rise=w*.86,plaster=seed%3===0
 m.box('marble',rib,0,-1.2,0,w+.36,2.1,d+.36);m.box(plaster?'lime':'marble',plaster?0xf1e8d6:white,0,.8,0,w,H-.8,d,1)
 for(let k=1;k<n;k++)m.box('marble',rib,0,k*fl-.1,0,w+.22,.2,d+.22)
 for(const f of [-1,1])m.box('marble',white,f*(W-.02),.8,D-.02,.44,H-.6,.44)
 steep(m,w,d,rise,H,roof);for(const f of [1,-1]){const q=m.at(0,0,0,f>0?0:PI);q.face(plaster?'lime':'marble',plaster?0xf1e8d6:white,[-W,H-.02,D],[W,H-.02,D],[0,H+rise-.1,D])}
 lancet(m.at(0,0,D+.03),{y:H+.35,w:.85,h:2.1,glass:'lit',tint:0xffcf8f});m.at(0,H+rise,D+.2).round('brass',gilt,0,0,0,.06,1.3,.0,8)
 for(let k=0;k<n;k++)for(let i=0;i<cols;i++){
  const x=(i-(cols-1)/2)*w/(cols+.35),door=k===0&&i===(seed%cols)
  if(door){
   // Round-headed, with a step and a lamp.
   m.box('marble',rib,x,-.0,D+.55,2.1,.16,1.1);const q=m.at(x,.1,D);for(let j=0;j<4;j++)q.box('oak',[0x2f5661,0x6b3f2c,0x3d5a3f,0x5a3a5e][seed%4],-.51+j*.34,0,.02,.325,2.1+.42*sin((j+.5)/4*PI),.07);for(let j=0;j<9;j++){const a=j/9*PI,c=(j+1)/9*PI;q.beam('marble',white,[.86*cos(a),2.05+.72*sin(a),.08],[.86*cos(c),2.05+.72*sin(c),.08],.26,.3)}for(const f of [-1,1])q.box('marble',white,f*.86,0,.08,.26,2.08,.3);q.box('brass',gilt,.42,1.05,.08,.05,.16,.05);q.lamp(1.28,2.5,.32,.75,{glow:2.4})
  }else{lancet(m.at(x,0,D+.03),{y:k*fl+.8,w:1.3,h:fl*.68,glass:rng(k*3+i)<.66?'lit':'pane',tint:rng(k*3+i)<.66?0xffcb88:0x57788c});if(rng(k+i*7)<.5)flowerbox(m,x,k*fl+.86,D+.24,1.25,k*3+i+seed)}
  if(k&&i===(seed+k)%cols&&rng(k)<.5){m.box('marble',rib,x,k*fl+.5,D+.5,2.1,.16,1.0);railing(m,[[x-1,k*fl+.66,D+.05],[x-1,k*fl+.66,D+.94],[x,k*fl+.66,D+.94],[x+1,k*fl+.66,D+.94],[x+1,k*fl+.66,D+.05]],{h:.85})}
 }
 for(const f of [-1,1]){const q=m.at(f*W,0,0,f*PI/2);for(let k=1;k<n;k++)lancet(q.at(0,0,.03),{y:k*fl+.8,w:1.1,h:fl*.64,glass:rng(k+9)<.5?'lit':'pane',tint:rng(k+9)<.5?0xffcb88:0x57788c})}
 if(seed%2){m.box('marble',rib,-W*.5,H+rise*.3,-D*.3,.9,rise*.9,.9);m.effect('smoke',-W*.5,H+rise*1.25,-D*.3,.35,.2)}
}
function flowerbox(m,x,y,z,w,seed){m.box('oak',0x6b4d33,x,y-.24,z,w,.24,.3);for(let i=0;i<4;i++)plant(m,[daisy,trailing,rose,petunia][(i+seed)%4],x-w*.36+i*w*.24,y-.04,z,.42,.36,i+seed)}
// A palace front cut into the cliff: tall windows between buttresses, balconies
// with flowers over the rail, and a crown of little arches.
function carved(b,a,w,h,seed){
 const m=b.at(61*sin(a),3,61*cos(a),a+PI),n=max(2,round(w/3.7)),bay=w/n,fl=(h-3)/4,rail=(q,x,y,L)=>railing(q,[[x-L/2,y,.1],[x-L/2,y,1.25],[x,y,1.25],[x+L/2,y,1.25],[x+L/2,y,.1]],{h:.9})
 m.box('marble',white,0,-1,-3,w,h+1,6)
 for(let i=0;i<=n;i++){const x=-w/2+i*bay;m.box('marble',cream,x,-1,.2,.62,h+1.4,.9);m.box('marble',white,x,h+.4,.2,.8,.24,1.1);lathe(m,'marble',white,x,h+.6,.2,[[.34,0],[.3,.3],[.12,1.6],[.18,1.75],[.1,1.95],[.001,2.5]],8)}
 for(let k=0;k<4;k++){const y=k*fl;m.box('marble',cream,0,y+fl-.16,.12,w,.34,.5)
  for(let i=0;i<n;i++){const x=-w/2+(i+.5)*bay,lit=hash(i+k*5,seed)<.72;lancet(m.at(x,0,.05),{y:y+.7,w:bay*.5,h:fl*.76,glass:lit?'lit':'pane',tint:lit?0xffcf8f:0x5f8fb0,m:'marble',stone:0xe9d9b6})
   if(k&&hash(i*3+k,seed+2)<.6){m.box('marble',white,x,y+.32,.75,bay*.84,.24,1.3);for(const f of [-1,1])m.beam('marble',cream,[x+f*bay*.28,y-.5,.1],[x+f*bay*.28,y+.3,1.1],.22,.3);rail(m,x,y+.56,bay*.76);for(let j=0;j<7;j++)m.spray(trailing,[x+(j-3)*bay*.115,y+.86,1.3],[x+(j-3)*bay*.12,y-.1-.5*hash(j,k+i),1.42],[.5,0,0],[0,.4,.92],{shade:1});for(let j=0;j<5;j++)plant(m,[petunia,daisy,1,0][(j+k)%4],x+(j-2)*bay*.15,y+.66,1.1,.42,.5,j,{cross:false})}}}
 const c=n*3;for(let i=0;i<c;i++){const x=-w/2+(i+.5)*w/c,r=w/c/2-.12;m.box('marble',white,x-w/c/2,h-.1,.3,.2,1.1,.4);for(let j=0;j<5;j++){const p=j/5*PI,q=(j+1)/5*PI;m.beam('marble',white,[x+r*cos(p),h+.55+r*sin(p),.3],[x+r*cos(q),h+.55+r*sin(q),.3],.36,.14)}}
 m.box('marble',white,0,h+1.05,.15,w+.3,.3,1);if(seed%2)pennant(m,(seed%n-.5*(n-1))*bay,h-fl-.4,.55,1.25,6.4,seed%4===1?0x3f6f9c:0x9c7a34)
}
// A long narrow banner with a star on it, seen from both sides.
function pennant(m,x,y,z,w,h,colour=0x3f6f9c){
 const W=w/2,q=[[-W,0,z],[W,0,z],[W,-h,z],[0,-h-w*.7,z],[-W,-h,z]].map(([a,b,c])=>[x+a,y+b,c])
 for(const f of [1,-1]){f>0?(m.face('canvas',colour,q[4],q[2],q[1],q[0]),m.face('canvas',colour,q[4],q[3],q[2])):(m.face('canvas',colour,q[0],q[1],q[2],q[4]),m.face('canvas',colour,q[2],q[3],q[4]))
  for(let i=0;i<8;i++){const a=i*tau/8+PI/2,R=(i%2?.2:.4)*w,c=[x,y-h*.4,z+f*.03],p=[x+R*cos(a),c[1]+R*sin(a),c[2]],l=[x+.09*w*cos(a+.5),c[1]+.09*w*sin(a+.5),c[2]],r=[x+.09*w*cos(a-.5),c[1]+.09*w*sin(a-.5),c[2]];f>0?m.face('brass',star,c,r,p,l):m.face('brass',star,c,l,p,r)}}
 m.beam('brass',brass,[x-W-.12,y+.02,z],[x+W+.12,y+.02,z],.07,.07)
}
export function* haven(kit){
 const {b,root,ground,part,palette,lights,chart,site}=kit,G=(x,z)=>ground(x,z),[l0,l1,l2]=levels,owned=[]
 // --- the way in
 dock(b,[10,119],[10,135],3.4,.9,G,{cribs:6,seed:4});rowboat(kit,12.9,130,.05,{paint:0x2b3338,trim:0x8b9aa0})
 for(let i=0;i<54;i++){const f=i%2?1:-1,z=64+i*1.25,x=(z<89?-5:z<97?3:10)+f*((z>89&&z<97?11:3.7)+1.3*hash(i,2)),w=2+3.4*hash(i,4);boulder(b,x,G(x-f*2.4,z)*.0+2.6+w*.1,z,w,w*(.8+.6*hash(i,6)),w,{seed:i,a:i,moss:.35,tint:0x8d8984,fine:3})}
 for(let i=0;i<20;i++){const a=.1+i*.31,r=94+7*hash(i,3),x=r*sin(a),z=r*cos(a);if(abs(x-10)<9&&z>0)continue;const y=G(x,z),w=5+5*hash(i,1);boulder(b,x,y+w*.2,z,w,w*1.1,w*.8,{seed:i,a:i,moss:.4,tint:0x86827d,fine:4})}
 yield
 // --- the gate, which from outside is a cliff
 for(const [x,y,z,w,h,d,k] of [[-10.1,5,63,4.4,11,3.6,3],[-9.9,13,63,4.6,12,3.6,4],[.2,5.4,63,4.4,12,3.6,8],[0,13,63,4.8,11,3.6,9],[-5,12.8,62.7,8.4,2.6,2.6,12],[-5,14.6,63.4,11,5.6,4.6,11],[-3.4,19,64,9.5,6.4,5.6,17],[-7.6,23.4,63.6,9,6,5,23],[-3.6,27.4,64.4,10,6.6,6,29]])boulder(b,x,y,z,w,h,d,{seed:k,a:k,moss:.4,tint:0x8d8984,fine:6})
 for(const f of [-1,1])b.box('rock',0x8d8984,-5+f*5.2,2,61.9,3.7,28,1.2);b.box('rock',0x8d8984,-5,12.1,61.9,7,18,1.2)
 const leaves=[-1,1].map(f=>{const o=part(m=>{
   // Rough stone on the outer face, bronze and silver within.
   for(const [x,y,w,h,k] of [[-1.7,2.6,3.7,6,5],[-1.6,7,3.6,5.6,9]])boulder(m,f*x,y,.62,w,h,1.9,{seed:k+f,a:f*.04,moss:.3,tint:0x8d8984,fine:6})
   m.box('rock',0x8d8984,-f*1.65,0,.1,3.3,9.2,.9);const q=m.at(-f*1.65,0,-.37,PI);q.box('brass',0x6f8b86,0,0,0,3.2,9.1,.12)
   for(let j=0;j<4;j++)for(let i=0;i<2;i++){q.box('brass',0x4f6b68,(i-.5)*1.5,.4+j*2.2,.08,1.25,1.9,.05);for(let k=0;k<8;k++){const a=k*tau/8,R=k%2?.28:.52;q.beam('brass',star,[(i-.5)*1.5,1.35+j*2.2,.13],[(i-.5)*1.5+R*cos(a),1.35+j*2.2+R*sin(a),.12],.09,.03)}}
  },-5+f*3.3,3,61);o.userData.moves=true;return {o,f}})
 b.box('marble',white,-5,12.2,60.2,9.6,2.2,2);for(const f of [-1,1])b.box('marble',white,-5+f*4,3,60.2,1.4,9.4,2);for(let i=0;i<9;i++)b.box('marble',rib,-9.2+i*1.05,14.4,60.2,.55,.8,2.1)
 for(const t of turrets.slice(-2))turret(b,t.x,t.y,t.z,t.r,t.h,{seed:t.x,roof:deep});yield
 // --- ground: pale paving in rings, a black star at the gate, gardens
 // White flags, with a blue star let into them under the tree.
 plate(b,'marble',0xe6e0d2,0,61.5,3.03);const inlay=0x54799b,pale=0xb9cbd6
 for(const [r0,r1,c] of [[9.4,10,inlay],[29.6,30.4,inlay],[38.4,38.8,pale],[45,45.8,inlay]])plate(b.at(r0<31?fountain.x:0,0,r0<31?fountain.z*(r0<11?1:.35):0),'marble',c,r0,r1,3.06)
 for(let i=0;i<16;i++){const m=b.at(fountain.x,3.065,fountain.z,i*tau/16),R=i%2?15.5:22;for(const f of [-1,1]){const p=[0,0,R],q=[f*1.5,0,10.2],o=[0,0,10.2];f>0?m.face('marble',i%2?pale:inlay,o,p,q):m.face('marble',i%2?0xcfd8da:0x7d9cb6,o,q,p)}}
 b.box('marble',0xd3ccbd,-5,2.9,78,7,.13,37);b.box('marble',0xe6e0d2,0,8.93,-19.2,119,.1,14.2);b.box('marble',0xe6e0d2,0,14.93,-41,66,.1,6)
 for(const g of gardens)garden(b,g.x,3,g.z,g.a,g.i)
 for(const t of basins){const m=b.at(t.x,3,t.z);for(const f of [-1,1]){m.box('marble',white,f*(t.w/2-.25),0,0,.5,.5,t.d);m.box('marble',white,0,0,f*(t.d/2-.25),t.w-1,.5,.5)}m.box('marble',inlay,0,.02,0,t.w-1,.06,t.d-1);const W=t.w/2-.4,D=t.d/2-.4;pool(kit,t.x,3.36,t.z,4,{edge:a=>min(W/max(.001,abs(sin(a))),D/max(.001,abs(cos(a)))),colour:0x20535c,shallow:0x3a7f86,clear:.7});for(const z of [-5,0,5]){m.round('marble',white,0,0,z,.34,.62,.2,12);lathe(m,'fire',0xffdf9f,0,.62,z,[[.03,0],[.1,.06],[.12,.16],[.05,.28],[.001,.3]],8);m.effect('halo',0,.8,z,1.3)}}
 for(const [i,t] of trees.entries())planter(b.at(t.x,t.y,t.z),i*7+3,{port:{kind:i%2?'abbey':'grove'}})
 yield
 for(const t of stalls){const m=b.at(t.x,3.03,t.z,t.a),p={trader:t.i,a:t.i%2?1:-1,seed:t.i*31+5},l={port:{id:'haven'},dye:0x4f7fa8,trim:[0x4f7fa8,0xc79a3f,0x7a4a6a][t.i%3],tile:0xc79a3f};market(m,p,l,1);market(m,p,l,2)}
 yield
 // --- the white tree and its water
 {
  const m=b.at(fountain.x,3,fountain.z);lathe(m,'marble',white,0,-1.2,0,[[7.5,0],[7.5,1.65],[7.62,1.72],[7.62,1.9],[7.0,1.9],[6.95,1.5],[6.9,0]],48);pool(kit,fountain.x,4.45-.02,fountain.z,6.95,{colour:0x1d4a4c,shallow:0x7fae9f,clear:.82})
  for(let i=0;i<8;i++){const a=i*tau/8,q=m.at(...spot(a,7.3,1.9).map((v,k)=>v));q.lamp(0,.95,0,.8,{glow:2.6});q.round('marble',white,0,0,0,.16,.5,.1,10)}
  lathe(m,'marble',rib,0,-.6,0,[[2.4,0],[2.3,1.9],[1.9,2.1],[.001,2.2]],24)
  const tree=part(m=>{
  // Trunk and boughs, all one pale smooth wood.
  const bark=0xf1ebdf,limb=(p,q,r0,r1)=>m.tube('lime',bark,curve([p,add(mix(p,q,.5),[.3*sin(q[0]*3),.35,.3*cos(q[2]*3)]),q],5),t=>r0+(r1-r0)*t,8)
  m.tube('lime',bark,curve([[0,1.4,0],[.12,2.8,.08],[-.1,4.2,-.05],[.05,5.4,.05]],6),t=>.62-.3*t+.35*max(0,.18-t)*3,12);for(let i=0;i<6;i++){const a=i*tau/6;m.tube('lime',bark,[[.3*sin(a),1.9,.3*cos(a)],[1.0*sin(a),1.65,1.0*cos(a)],[1.7*sin(a+.3),1.45,1.7*cos(a+.3)]],t=>.2*(1-t)+.03,7)}
  const tips=[];for(let i=0;i<15;i++){const a=i*2.4,r=1.4+2.6*hash(i,2),y=9.6-.75*r+1.5*hash(i,3),p=[.05+.2*sin(a),4.2+i*.16,.2*cos(a)],q=[r*sin(a),y,r*cos(a)];limb(p,q,.2,.06);for(let k=0;k<3;k++){const c=a+(k-1)*.7,t=[q[0]+1.3*sin(c),q[1]+.7+.5*hash(i,k),q[2]+1.3*cos(c)];limb(q,t,.06,.018);tips.push(t)}tips.push(q)}
  for(const [i,t] of tips.entries())for(let k=0;k<15;k++){const u=norm([hash(i,k)-.5,hash(k,i+3)-.3,hash(i+k,5)-.5]),c=add(t,u,.95*hash(k,i+7)**.6),s=.62+.3*hash(k,i),o=norm([c[0],(c[1]-7)*1.2+1.2,c[2]]);m.spray(cherry,add(c,u,-s*.5),add(c,u,s*.5),norm([u[2],.25*(hash(i,k+2)-.5),-u[0]]).map(v=>v*s*1.1),o,{color:[0xffffff,0xfff3cf,0xffffff,0xffe9a8][(i+k)%4],shade:1.35})}
  for(let i=0;i<9;i++){const t=tips[(i*4)%tips.length];m.cord([t,[t[0],t[1]-.7,t[2]]],.004,0xd8d0b8,4);lathe(m,'fire',0xffdf9f,t[0],t[1]-.95,t[2],[[.03,0],[.1,.06],[.12,.14],[.06,.24]],8);m.effect('halo',t[0],t[1]-.85,t[2],1.5)}
  },fountain.x,3,fountain.z),bloom=palette.green.clone();bloom.onBeforeCompile=palette.green.onBeforeCompile;bloom.defines={...palette.green.defines};bloom.emissiveMap=bloom.map;bloom.emissive=new T.Color(.42,.36,.24)
  tree.traverse(o=>{if(o.material===palette.green)o.material=bloom});owned.push(bloom)
  lights.push({x:0,y:8.4,z:fountain.z+2.6,power:34,colour:0xffdfa6})
 }
 yield
 // --- houses and towers round the bowl
 for(const [i,h] of [...houses,...upper].entries()){house(b,h,G);if(i%2)yield}
 for(const [i,t] of turrets.slice(0,-2).entries()){turret(b,t.x,t.y,t.z,t.r,t.h,{seed:i,roof:i%3?blue:deep});if(i%3===2)yield}
 for(const [i,[a,w,h]] of [[-.38,13,25],[.3,12,24],[.6,11,27],[-.7,11,27],[-1,10,29],[.98,10,29],[-1.36,11,27],[1.3,11,28],[-1.62,10,28],[1.66,11,29],[1.9,10,28],[-1.92,10,29]].entries()){carved(b,a,w,h,i);if(i%2)yield}
 // Bridges between the tall ones.
 for(const [p,q,y] of [[0,1,16.5],[5,6,16.5],[1,2,14.8],[6,7,14.8]].map(([i,j,y])=>[turrets[i],turrets[j],y])){
  const L=Math.hypot(q.x-p.x,q.z-p.z),a=Math.atan2(q.x-p.x,q.z-p.z),m=b.at(p.x,0,p.z,a),z0=p.r-.2,z1=L-q.r+.2,n=12
  for(let i=0;i<n;i++){const s=z0+(z1-z0)*i/n,e=z0+(z1-z0)*(i+1)/n,h=t=>y+1.1*sin(PI*(t-z0)/(z1-z0));m.beam('marble',white,[0,h(s),s],[0,h(e),e],1.5,.36);for(const f of [-1,1])m.beam('marble',rib,[f*.72,h(s)+.6,s],[f*.72,h(e)+.6,e],.12,.8)}
  m.lamp(0,y+2.9,(z0+z1)/2,.9,{glow:3})
 }
 yield
 // --- terraces and stairs
 for(const [y0,y1,z,W,sw] of [[l0,l1,-12,118,9.4],[l1,l2,-38,64,8.6]]){
  for(const f of [-1,1]){const L=(W-sw)/2,x=f*(sw/2+L/2);b.box('marble',cream,x,y0-.6,z+.12-.7,L,y1-y0+.6,1.6);b.box('marble',white,x,y1-.02,z+.1,L,.3,1);for(let i=0;i<L/2.2;i++){const u=x-L/2+1.1+i*2.2;b.box('marble',white,u,y1+.28,z+.2,.26,.74,.26)}b.box('marble',white,x,y1+1.0,z+.2,L,.2,.44)
   for(let i=0;i<floor(L/4.4);i++){const u=x-L/2+2.2+i*4.4,m=b.at(u,y0,z+.94);m.panel('plain',0x4d4a45,0,.0,-.0,2.6,2.6,.6);m.arch(0,2.6,0,1.3,.3,.36,white);for(const e of [-1,1])m.box('marble',white,e*1.46,0,0,.34,2.6,.4);if(i%2===0){m.put('statue',0,0,-.02,0,1)}else{m.lamp(0,2.9,.2,.7,{glow:2.6})}}}
 }
 for(const [z0,z1,y0,y1,w] of [[.4,-12,l0,l1,9],[-27.1,-38.1,l1,l2+.3,8]]){
  const n=round((y1-y0)/.2);for(let i=0;i<n;i++){const z=z0+(z1-z0)*(i+.5)/n;b.box('marble',i%2?cream:white,0,y0-.6,z,w,(i+1)*(y1-y0)/n+.6,(z0-z1)/n+.02)}
  for(const f of [-1,1]){for(let k=0;k<5;k++){const t=k/4,z=z0+(z1-z0)*t,y=y0+(y1-y0)*t;b.box('marble',white,f*(w/2+.2),y-.8,z,.6,2.1,.6);b.lamp(f*(w/2+.2),y+2.0,z,.75,{glow:2.2})}b.beam('marble',white,[f*(w/2+.2),y0+.95,z0],[f*(w/2+.2),y1+.95,z1],.4,.22)}
 }
 lights.push({x:0,y:7.5,z:-2,power:20},{x:0,y:12,z:-20,power:20},{x:0,y:17,z:-36,power:20})
 yield
 // --- the hall
 {
  const m=b.at(hall.x,0,hall.z),y=hall.y,W=hall.w/2,D=hall.d/2,H=11.5
  m.box('marble',rib,0,y-1.3,0,hall.w+1.4,1.28,hall.d+1.4)
  for(const f of [-1,1]){m.box('marble',white,f*W,y,0,.9,H,hall.d,1);const q=m.at(f*(W+.45),0,0,f*PI/2);for(let i=0;i<5;i++){lancet(q.at(-8+i*4,0,.05),{y:y+3,w:1.5,h:6,glass:'lit',tint:0xffd79a});q.box('marble',rib,-10+i*4,y-1,.5,.8,H+.6,1.2);q.at(-10+i*4,y+H-.4,.6).round('marble',white,0,0,0,.3,2.6,0,8)}const e=m.at(f*(W-.46),0,0,-f*PI/2);for(let i=0;i<5;i++)lancet(e.at(-8+i*4,0,.05),{y:y+3,w:1.5,h:6,glass:'pane',tint:0x86a9c4,depth:.12})}
  for(const z of [-D,D]){const open=z>0;for(const f of [-1,1])m.box('marble',white,f*(W/2+(open?.95:0)),y,z,W-(open?1.9:0),H,.9,1);if(open)m.box('marble',white,0,y+5.2,z,3.9,H-5.2,.9);for(const e of [-1,1]){const q=m.at(0,0,z+e*.46,e>0?0:PI);q.face('marble',white,[-W-.4,y+H-.02,0],[W+.4,y+H-.02,0],[0,y+H+9.2,0])}}
  {// doorway and rose
   const q=m.at(0,0,D+.46);for(let r=0;r<3;r++)for(let i=0;i<14;i++){const a=i/14*PI,c=(i+1)/14*PI,R=1.95+r*.42,o=.3-.14*r;q.beam('marble',r%2?rib:white,[R*cos(a),y+3.6+R*.95*sin(a),o],[R*cos(c),y+3.6+R*.95*sin(c),o],.42,.34)}for(const f of [-1,1])for(let r=0;r<3;r++)q.round('marble',r%2?rib:white,f*(1.95+r*.42),y,.3-.14*r,.2,3.65,.2,10)
   for(const e of [0,PI]){const v=m.at(0,0,D,e);const c=v.at(0,y+H+1.4,.5);for(let i=0;i<12;i++){const a=i*tau/12;c.face('lit',[0xffd38f,0x9fc4ff,0xff9f7f,0xbfe6c0][i%4],[0,0,.02],[2.2*cos(a),2.2*sin(a),.02],[2.2*cos(a+tau/12),2.2*sin(a+tau/12),.02]);c.beam('marble',white,[.3*cos(a),.3*sin(a),.08],[2.25*cos(a),2.25*sin(a),.08],.12,.14)}c.tube('marble',white,Array.from({length:33},(_,i)=>[2.3*cos(i*tau/32),2.3*sin(i*tau/32),.1]),.2,8);c.tube('marble',white,Array.from({length:21},(_,i)=>[.75*cos(i*tau/20),.75*sin(i*tau/20),.1]),.09,7)}}
  steep(m,hall.w+1,hall.d+1,9.4,y+H,deep,.4)
  plate(b,'plain',0,0,.001,y)
  // Inside: a floor of the lake itself.
  m.box('marble',0xe2dccd,0,y-.02,0,hall.w-.9,.03,hall.d-.9);for(const f of [-1,1])for(const z of [7,1.5,-4]){m.at(f*5.4,y,z).round('marble',rib,0,0,0,.72,.5,.6,12);lathe(m,'marble',white,f*5.4,y+.5,z,[[.52,0],[.48,.3],[.46,7],[.62,7.4],[.8,7.9]],16);m.lamp(f*4.6,y+3.8,z,1,{glow:3});for(const e of [-1,1])m.tube('marble',white,curve([[f*5.4,y+8.3,z],[f*(5.4-e*2.0),y+10.6,z],[f*(5.4-e*3.4),y+12.2,z]],5),.2,7)}
  for(let i=0;i<4;i++)m.box('marble',white,0,y+i*.2,-6.9-i*.45,7-i*.6,.2,3.2);{const q=m.at(0,y+.8,-8.4);q.box('marble',cream,0,0,0,1.8,.7,1.2);q.box('marble',white,0,.7,-.5,1.9,3.2,.3);for(const f of [-1,1])q.box('marble',white,f*.95,.0,0,.28,1.3,1.3);q.box('canvas',deep,0,.7,.02,1.4,.1,1);for(let i=0;i<8;i++){const a=i*tau/8,R=i%2?.32:.62;q.beam('brass',star,[0,3.1,-.32],[R*cos(a),3.1+R*sin(a),-.32],.1,.03)}}
  for(const f of [-1,1])for(const z of [7,1.5,-4])pennant(m.at(f*4.86,y+7.2,z,-f*PI/2),0,0,.05,1,3.6)
  // Behind the chair, a window with the whole sky in it. It is never dark.
  const rose=part(m=>{const c=m.at(0,0,0),R=[0,.9,1.7,2.6,3.5],tints=[[0xffe7a8,0xffd27a],[0x9fd0ff,0x5f9fe0],[0xffb37a,0xf08a5a],[0x4f86d0,0x3a63b0]]
   for(let k=0;k<4;k++)for(let i=0;i<24;i++){const a=i*tau/24,e=(i+1)*tau/24,P=(r,t)=>[r*cos(t),r*sin(t),0];c.face('lit',tints[k][(i+k)%2],P(R[k],a),P(R[k+1],a),P(R[k+1],e),P(R[k],e))}
   for(const r of R.slice(1))c.tube('marble',white,Array.from({length:49},(_,i)=>[r*cos(i*tau/48),r*sin(i*tau/48),.06]),r>3?.24:.07,7)
   for(let i=0;i<12;i++){const a=i*tau/12;c.beam('marble',white,[.9*cos(a),.9*sin(a),.06],[3.5*cos(a),3.5*sin(a),.06],.1,.14)}
  },hall.x,y+8.6,hall.z-D+.48),shine=palette.lit.clone();shine.onBeforeCompile=palette.lit.onBeforeCompile;shine.emissive.setRGB(1.5,1.4,1.25);rose.traverse(o=>{if(o.material===palette.lit)o.material=shine});owned.push(shine)
  for(const z of [4,-1.4])m.put('chandelier',0,y+6.4,z,0,1.5);for(const f of [-1,1])for(const z of [5.2,3.6,-1,-2.6])m.put('bench',f*3.4,y,z,f*PI/2+PI,1.05)
  lights.push({x:-3.6,y:y+4.4,z:hall.z+5,power:36,colour:0xffd9a0},{x:3.6,y:y+4.4,z:hall.z-2,power:36,colour:0xffd9a0},{x:0,y:y+4,z:hall.z-7,power:22,colour:0xffd9a0})
  // The one thing that shows above the cliff.
  turret(b,0,y+H+2,-54,3.1,24.6,{roof:0xf0c060,rise:12.5,seed:3})
  mosaic(kit,m)
 }
 yield
 // --- water down the inside of the cliff, and what grows by it
 for(const f of [-1])cataract(kit,[f*69,-4,3.4],[f*52,-2,4.4],{start:34,end:3.1});pool(kit,-52.6,3.32,-1.6,5.2,{edge:a=>5*(1+.12*sin(a*3)),colour:0x1d4a44,shallow:0x6f9f86})
 for(const f of [-1,1]){cataract(kit,[f*28,-69,2],[f*27,-57,3],{start:33.4,end:15.05});pool(kit,f*27,15.34,-57.4,3.4,{colour:0x1d4a4c,shallow:0x7fae9f});lathe(b.at(f*27,15,-57.4),'marble',white,0,-.6,0,[[3.9,0],[3.9,1],[3.6,1.05],[3.4,1],[3.4,.6]],36)}
 const spray=mist(kit,[[-27,15.4,-58,2,2],[27,15.4,-58,2,2],[-55,3.4,-2,3,3],[-52.6,3.4,-1.6,3,2.4]],{power:.12})
 for(let i=0;i<12;i++){const a=i*tau/12;if(a>1&&a<1.9)continue;boulder(b,-52.6+5.3*sin(a),3.2,-1.6+5.3*cos(a),1.5+hash(i,1),1,1.2,{seed:i,a:i,moss:.6})}
 // Lights over the square.
 const P=[-1,1].flatMap(f=>[.7,1.1,1.5].map(a=>{const x=f*40*sin(a),z=40*cos(a);log(b,[x,2.6,z],[x,7.4,z],.09,{tint:grey[1]});return [x,7.3,z]}))
 for(let i=0;i<P.length;i++)lanternLine(b,P[i],[fountain.x+2*sin(i*1.05),10.6,fountain.z+2*cos(i*1.05)],7,{sag:1.8,colours:[0xffd79a,0xfff0c8,0xbfe0ff],glow:1.5})
 for(const p of P.filter((_,i)=>i%2))lights.push({x:p[0]*.8,y:6.4,z:p[2],power:18,colour:0xffd9a0})
 for(const [x,z,a] of [[-14,30,.6],[14,34,-.6],[-29,8,1.3],[29,8,-1.3]]){b.at(x,3,z,a).put('bench',0,0,0,PI,1.1)}
 for(const [i,x] of [-34,34].entries()){const m=b.at(x*1.24,3,22,i?-1.2:1.2);m.put('barrel',-1.6,0,0,1);m.put('basket',-.6,0,.2,2);m.put('apples',.4,0,.1,1,.9);m.put('sack',1.4,0,0,2)}
 const folk=makeFolk(kit,[
  {id:'steward',x:0,z:-56.6,y:hall.y+.2,a:0,as:'abbess',dye:0x31485c,pose:'tend',turns:true},{id:'archive',x:22.6,z:-23.4,y:9,a:.0,as:'clerk',dye:0x5a3a5e},{id:'gardener',x:-10.3,z:22,y:3,a:PI/2,as:'crone',dye:0x4d6b3a,holds:[[-1,'broom',0,-.5,-.05,0,0,0,1]]},
  {id:'warden',x:-1.9,z:58.2,y:3,a:0,as:'guard'},{id:'w2',x:-8.1,z:58.2,y:3,a:0,as:'guard'},{id:'w3',x:3.4,z:-39.6,y:15.3,a:0,as:'guard'},{id:'w4',x:-3.4,z:-39.6,y:15.3,a:0,as:'guard'},
  {id:'c1',x:14.4,z:33.2,y:2.95,a:PI-.6,as:'goodwife',dye:0x2f5d6b,pose:'sit'},{id:'c2',x:13.6,z:33.8,y:2.95,a:PI-.6,as:'elder',pose:'sit'},{id:'c3',x:-27.4,z:12.6,y:3,a:1.4,as:'lord',dye:0x31485c},{id:'c4',x:-25.9,z:12.9,y:3,a:-1.6,as:'maid',dye:0xa57a2f},
  {id:'c5',x:33,z:23.6,y:3,a:-1.2,as:'cook'},{id:'c6',x:-32.6,z:23.4,y:3,a:1.4,as:'merchant',dye:0x7a3f2c},{id:'c7',x:4,z:9.4,y:3,a:PI+.3,as:'clerk',dye:0x2f5d6b},{id:'c8',x:20,z:-14.4,y:9,a:0,as:'maid',pose:'lean'},{id:'c9',x:-6.4,z:30.6,y:3,a:2.6,as:'rover',dye:0x4d6b3a,pose:'lute',holds:has('lute')?[[1,'lute',.05,-.12,-.06,PI*.5,.2,1.2,1]]:[],when:(g,n)=>n>.3}
 ])
 let gap=0
 return {
  update(o){
   flow(o.t);spray.day(o.day);folk.update({t:o.t,g:o.g,camera:o.camera,night:o.night})
   gap=T.MathUtils.damp(gap,o.open('gate')?1:0,.7,o.dt);for(const {o:d,f} of leaves)d.rotation.y=-f*1.5*gap*-1
  },
  dispose(){folk.dispose();owned.forEach(m=>m.dispose())}
 }
}
function garden(b,x,y,z,a,seed){
 const m=b.at(x,y,z,a);m.box('marble',white,0,-.3,0,8.4,.72,4.4);m.box('canvas',0x4a3622,0,.4,0,7.8,.06,3.8)
 for(let i=0;i<70;i++){const u=-3.6+7.2*hash(i,seed),v=-1.6+3.2*hash(i,seed+3);plant(m,[rose,foxglove,daisy,petunia,1,2,snapdragon,0,hosta][floor(hash(i,seed+5)*9)],u,.44,v,.55+.5*hash(i,2),.5,i)}
 m.at(0,.4,0).round('marble',white,0,0,0,.5,.6,.36,12);m.put('statue',0,1,0,PI*(seed%2),.9)
}
// The whole lake let into the floor, in blue and pale stone, with gold where
// the great things are.
function mosaic(kit,m){
 if(typeof document==='undefined')return
 const {chart,root,site,g}=kit,W=880,H=320,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),im=x.createImageData(W,H)
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){const h=chart.fast(-44000+88000*(i+.5)/W,-16000+32000*(j+.5)/H),k=4*(j*W+i),tile=.86+.22*hash(floor(i/3)*7+floor(j/3)*131,3),q=h<0?[38-8*min(1,-h/8),82-18*min(1,-h/8),106-14*min(1,-h/8)]:[206,196,172];im.data.set([q[0]*tile,q[1]*tile,q[2]*tile,255],k)}
 x.putImageData(im,0,0);x.strokeStyle='#caa04e';x.lineWidth=4;x.strokeRect(3,3,W-6,H-6)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 const o=new T.Mesh(new T.PlaneGeometry(9,9*H/W*1.6),new T.MeshStandardMaterial({name:'Mosaic',map,roughness:.35}));o.rotation.x=-PI/2;o.position.set(hall.x,hall.y+.02,hall.z+2);o.receiveShadow=true;root.add(o)
 o.release=()=>{map.dispose();o.material.dispose();o.geometry.dispose()}
}
