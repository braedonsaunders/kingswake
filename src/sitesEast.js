import * as T from 'three'
import {Mason,tau,brass,iron,gilt} from './portsMason.js'
import {boulder,log,shingles,dock,crib,rowboat,sign,campfire,bench,falls,boil,cataract,pool,mist,flow,peeled,grey,lanternLine} from './backwoods.js'
import {lathe,hash,mix,norm} from './timbers.js'
import {boards,ringwall,shell,plate,railing,arcs,spot,lancet} from './masonry.js'
import {makeFolk} from './folk.js'
import {has} from './props.js'
import {tower as K,steps,brook,basins,stones} from '../shared/sitesEast.js'
const {sin,cos,PI,abs,min,max,round,floor,sqrt}=Math
const white=0xe9e4d6,red=0x9c3527

// Painted boards round an eight-sided tower that narrows as it climbs.
function clad(b,y0,y1,r0,r1,{n=8,h=.2,colour=white,openings=[]}={}){
 const rows=round((y1-y0)/h),at=y=>r0+(r1-r0)*(y-y0)/(y1-y0)
 for(let i=0;i<n;i++){
  const a=(i-.5)*tau/n,c=(i+.5)*tau/n,mid=i*tau/n,N=[sin(mid),0,cos(mid)]
  for(let j=0;j<rows;j++){
   const y=y0+j*h,Y=y+h,p=at(y)+.045,q=at(Y)+.004,pts=[spot(a,p,y),spot(c,p,y),spot(c,q,Y),spot(a,q,Y)]
   const hole=openings.find(o=>o.side===i&&Y>o.y&&y<o.y+o.h),shade=.84+.14*hash(i,j)
   const strip=(u,v)=>{const [A,B,C,D]=pts,l=(P,Q,t)=>mix(P,Q,t);b.face('oak',colour,l(A,B,u),l(A,B,v),l(D,C,v),l(D,C,u),shade);b.face('oak',colour,[l(A,B,u)[0]-N[0]*.045,y,l(A,B,u)[2]-N[2]*.045],[l(A,B,v)[0]-N[0]*.045,y,l(A,B,v)[2]-N[2]*.045],l(A,B,v),l(A,B,u),.5)}
   if(!hole)strip(0,1);else{const w=hole.w/(2*p*Math.tan(PI/n))/2;strip(0,.5-w);strip(.5+w,1)}
  }
  const A=spot(a,at(y0)+.05,y0),B=spot(a,at(y1)+.05,y1);b.beam('oak',colour,A,B,.2,.12)
 }
 for(const o of openings){
  const mid=o.side*tau/n,m=b.at(0,0,0,mid),r=at(o.y+o.h/2)*cos(PI/n),W=o.w
  if(o.door)continue
  m.panel(o.lit?'lit':'pane',o.lit?0xffca88:0x7f9aa0,0,o.y,r-.02,W,o.h);for(const f of [-1,1])m.box('oak',red,f*(W/2+.05),o.y-.06,r+.05,.12,o.h+.14,.12);m.box('oak',red,0,o.y+o.h,r+.06,W+.34,.13,.16);m.box('oak',red,0,o.y-.12,r+.08,W+.34,.1,.2);m.box('oak',white,0,o.y,r+.02,.05,o.h,.05);m.box('oak',white,0,o.y+o.h*.5,r+.02,W,.05,.05)
 }
}
export function* gullrock(kit){
 const {b,root,ground,palette,lights,g}=kit
 // Two storeys of logs filled with stone, and stone heaped round that.
 for(const [w,d,y0,y1] of [[17,15,-3.4,3.12]]){
  const n=17
  for(let j=0;j<n;j++){const y=y0+(j+.5)*(y1-y0)/n;if(j%2)for(const f of [-1,-.33,.33,1])log(b,[f*w/2,y,-d/2-.3],[f*w/2,y,d/2+.3],.2,{tint:grey[j%4]});else for(const f of [-1,1])log(b,[-w/2-.3,y,f*d/2],[w/2+.3,y,f*d/2],.2,{tint:grey[(j+1)%4]})}
  b.box('rock',0x9c968b,0,y0,0,w-.5,y1-y0-.1,d-.5,.7)
  for(let i=0,k=round(w/.24);i<k;i++)b.box('oak',grey[(i*3)%4],-w/2+(i+.5)*w/k,3.14,0,w/k-.012,.06,d+.5,.75)
 }
 for(let i=0;i<44;i++){const a=i*tau/44+.1*hash(i,2),r=11+6.5*hash(i,5),x=r*sin(a),z=r*cos(a)*.95,w=1.6+2.6*hash(i,7);if(z>8&&abs(x)<4.5)continue;const y=ground(x,z);if(y<-4)continue;boulder(b,x,y+w*.12,z,w,w*.66,w*.9,{seed:i,a:i,moss:y>.5?.3:0,tint:0xa7a299})}
 yield
 // --- the tower
 lathe(b,'stone',0xb4ada0,0,3.1,0,[[4.9,0],[4.85,.34],[4.6,.42],[.001,.43]],8)
 clad(b,3.5,23.6,4.55,2.7,{openings:[{side:0,y:3.5,w:1.25,h:2.15,door:true},{side:2,y:4.7,w:.9,h:1.3,lit:true},{side:6,y:4.7,w:.9,h:1.3,lit:true},{side:0,y:9,w:.75,h:1.2,lit:true},{side:3,y:12.2,w:.75,h:1.2},{side:6,y:15.4,w:.7,h:1.1,lit:true},{side:1,y:18.4,w:.7,h:1.1}]})
 yield
 {const m=b.at(0,0,0),r=4.55*cos(PI/8);for(const f of [-1,1])m.box('oak',red,f*.74,3.5,r+.03,.2,2.3,.2);m.box('oak',red,0,5.72,r+.04,1.9,.2,.24);m.box('oak',red,0,5.92,r+.2,2.2,.06,.7);const d=m.at(-.62,3.5,r-.02,-1.9);for(let i=0;i<5;i++)d.box('oak',0x2f5661,.125+i*.25,.02,0,.24,2.16,.06);d.box('brass',brass,1.1,1.05,.06,.06,.14,.06);m.box('stone',0xb4ada0,0,3.1,r+.5,1.8,.34,1);m.lamp(.98,5.6,r+.35,.8)}
 // Inside, one room and everybody in it.
 shell(b,'lime',0xe5dcc8,3.78,3.55,7.3,.17,tau-.34,{face:-1,n:40,shade:.95});boards(b,[0xa9865c,0x9b7a52,0xb58f64],4.15,3.55);for(const f of [-1,1])b.at(0,0,0,f*.17).box('oak',white,f*.02,3.5,3.95,.09,2.3,.5);plate(b,'oak',0x8a6a47,0,3.9,7.3,0,tau,{face:-1,shade:.75})
 for(let i=-3;i<=3;i++)b.box('oak',0x6b4d33,i*1.05,7.08,0,.16,.22,2*sqrt(14.2-(i*1.05)**2))
 {
  const m=b.at(0,3.52,0);m.box('oak',0x7b5839,-2.75,0,-1.9,1,.5,2.1);m.box('canvas',0xd8cbb0,-2.75,.5,-1.9,.95,.16,2.05);m.box('canvas',0x7b2f25,-2.75,.6,-1.5,1,.1,1.3);m.box('canvas',0xefe6d0,-2.75,.65,-2.65,.6,.12,.36)
  lathe(m,'plain',0x2b2927,2.7,0,-1.4,[[.42,0],[.46,.1],[.46,.9],[.36,1.02],[.12,1.1],[.1,1.2]],20);m.tube('plain',0x2b2927,[[2.7,1.1,-1.4],[2.7,3,-1.4],[2.9,3.78,-1.6]],.09,10);m.effect('halo',2.7,.5,-.95,1.6);m.box('fire',0xff7a2a,2.7,.36,-.945,.26,.2,.02);m.put(has('kettle')?'kettle':'pot',2.62,1.14,-1.36,.5,1)
  m.put('roundtable',.4,0,-2.55,.3,1);m.put('chair',-.7,0,-2.4,1.2,1);m.put('chair',1.4,0,-2.0,-2.2,1);m.put('mug',.3,size(),-2.4,1);m.put('candle',.6,size(),-2.7,1);
  // The crew: on the shelves, on the sill and on the second chair.
  for(const [y,n] of [[1.25,7],[1.8,6],[2.35,6]]){m.at(0,0,0,PI*1.24).box('oak',0x7b5839,0,y-.05,-3.5,2.4,.045,.42)
   for(let i=0;i<n;i++){const u=-1+i*2/(n-1),q=m.at(0,0,0,PI*1.24),s=.16+.12*hash(i,y);boulder(q,u,y+s*.36,-3.5,s*1.15,s*.86,s,{seed:i*3+round(y*10),fine:2,planes:9,moss:0,a:i,tint:[0xb7aea0,0x9c8f80,0xc7b9a2,0x8f8c88,0xa88f7c][(i+round(y*4))%5],unit:1.4});q.box('canvas',0xf0e8d2,u,y-.0,-3.3,.15,.07,.008)}}
  boulder(m,1.42,.62,-2.0,.44,.3,.36,{seed:5,fine:2,moss:0,tint:0xb7aea0,unit:1.4});boulder(m,.5,.13,.9,.5,.24,.38,{seed:9,fine:2,moss:0,tint:0x9c9386,unit:1.4});m.box('canvas',0x7b2f25,.5,0,.9,.62,.018,.5)
  for(let k=0;k<15;k++){const a=.42+k*.16;m.at(0,0,0,a).box('oak',0x8a6a47,0,.1+k*.25,3.2,.52,.05,1.0)}
  m.lamp(-.8,3.3,.4,1);lights.push({x:-.8,y:6.4,z:.4,power:24},{x:2.2,y:4.4,z:-.6,power:12,colour:0xff8a3c},{x:.9,y:5.4,z:4.9,power:11})
 }
 yield
 // --- the head of it
 const G=K.gallery
 lathe(b,'oak',white,0,22.6,0,[[2.8,0],[2.95,.3],[3.5,1.1],[4.5,1.75],[4.62,1.8],[4.62,2.0],[4.5,2.0]],8);plate(b,'oak',0x9a8468,2.3,4.6,G);railing(b,arcs(0,tau,32).map(a=>spot(a,4.42,G)),{every:2,h:1.05,rail:'oak',cap:red,colour:0xe9e4d6})
 lathe(b,'oak',red,0,G,0,[[2.35,0],[2.35,1.05],[2.5,1.1],[2.5,1.2],[.001,1.2]],16)
 for(let i=0;i<16;i++){const a=i*tau/16;b.beam('plain',0x7e2a20,spot(a,2.3,G+1.2),spot(a,2.3,G+4.3),.06,.06)}for(const y of [2.3,3.3])b.tube('plain',0x7e2a20,arcs(0,tau,32).map(a=>spot(a,2.3,G+y)),.03,6)
 lathe(b,'plain',red,0,G+4.25,0,[[2.35,0],[2.75,.05],[2.75,.2],[2.4,.35],[1.9,1.2],[1.1,1.85],[.42,2.1],[.4,2.5],[.5,2.55],[.3,2.9],[.06,3.1],[.05,4.4],[.001,4.42]],24)
 b.beam('brass',gilt,[-.7,G+8.2,0],[.75,G+8.2,0],.035,.035);b.face('brass',gilt,[.55,G+8.02,0],[1.05,G+8.2,0],[.55,G+8.38,0]);b.face('brass',gilt,[.55,G+8.38,0],[1.05,G+8.2,0],[.55,G+8.02,0])
 const glass=new T.Mesh(new T.CylinderGeometry(2.27,2.27,3.1,16,1,true),new T.MeshStandardMaterial({name:'Lantern glass',color:0xbfd8d6,transparent:true,opacity:.16,roughness:.08,side:T.DoubleSide,depthWrite:false}));glass.position.y=G+2.75;glass.renderOrder=3;root.add(glass)
 // Cut rings that turn on a bath of quicksilver.
 const optic=new Mason();for(const f of [0,PI]){const m=optic.at(0,0,0,f);for(let k=0;k<7;k++){const r=.14+k*.14;m.tube('brass',k%2?0xe8dcc0:gilt,Array.from({length:29},(_,i)=>{const t=i*tau/28;return [r*cos(t),1.5+r*sin(t),1.0-.035*k*k*.3]}),.03,6)}}
 lathe(optic,'brass',brass,0,0,0,[[1,0],[1,.12],[.5,.3],[.42,.5]],20);const turn=optic.finish(palette);turn.position.y=G+1.2;turn.userData.moves=true;root.add(turn)
 const lamp=new T.Mesh(new T.SphereGeometry(.34,20,14),new T.MeshBasicMaterial({name:'Lamp',color:new T.Color(6,4.2,2.2)}));lamp.position.y=G+2.7;root.add(lamp)
 yield
 // --- the yard
 const Gd=(x,z)=>ground(x,z)
 dock(b,[0,10.8],[0,23.5],3,1.1,Gd,{cribs:6,seed:3});for(let i=0;i<10;i++)b.box('oak',grey[i%4],0,3.1-i*.21,7.2+i*.44,3,.06,.42);for(const f of [-1,1])b.beam('oak',0x6b6256,[f*1.4,3,7],[f*1.4,1,11.2],.12,.2)
 const boat=rowboat(kit,2.6,18,.04,{paint:red,trim:white,L:5});b.cord([[1.4,1.12,16],[2,.5,16.2],[2.5,.5,15.6]],.013,0xc9b992,5)
 {// oil store, and a boat that has retired into a garden
  const m=b.at(-6.4,3.2,-4.4);for(const [x,z,w,d] of [[0,1.6,3,.1],[0,-1.6,3,.1],[1.45,0,.1,3.2],[-1.45,0,.1,3.2]])for(let i=0,n=10;i<n;i++)m.box('oak',i%2?white:0xddd6c4,x,i*.22,z,w+.02*(i%2),.21,d);for(const f of [-1,1]){const a=[-1.8,2.1,f*2],c=[1.8,2.1,f*2],e=[-1.8,3.4,0],q=[1.8,3.4,0];f>0?m.face('oak',0x7a5e42,e,q,c,a,.7):m.face('oak',0x7a5e42,q,e,a,c,.7);shingles(m,a,c,e,q,{seed:4+f,colours:[red,0x8e3024,0xa84232]});m.face('oak',white,...(f>0?[[1.45,2.2,-1.6],[1.45,2.2,1.6],[1.45,3.3,0]]:[[-1.45,2.2,1.6],[-1.45,2.2,-1.6],[-1.45,3.3,0]]))}
  m.box('oak',0x2f5661,.2,0,1.66,.95,1.9,.05);m.put('barrel',2.2,0,1.2,1);m.put('barrel',2.3,0,.4,2,.9)
  const bed=rowboat(kit,6.4,-3.6,.06,{paint:0x2f6d5e,trim:white,L:4.4,oars:false,rest:true,y:3.5});for(let i=0;i<9;i++){const z=-5.1+i*.36;b.put(i%3?'cabbage':'pumpkin',6.4+(i%2-.5)*.42,3.68,z,i,.55+.3*hash(i,1))}
  b.cord(Array.from({length:9},(_,i)=>[-4.6+i*.62,5.3-.02*i*(8-i),-6.2]),.007,0xcabfa6,4);for(let k=0;k<3;k++){const x=-3.9+k*1.3,v=[[x,5.18,-6.2],[x+.7,5.16,-6.2],[x+.66,4.35,-6.1],[x+.04,4.4,-6.12]];b.face('canvas',[white,red,0x3f6a86][k],...v);b.face('canvas',[white,red,0x3f6a86][k],...v.reverse())}
  for(const x of [-4.7,.5])log(b,[x,3,-6.2],[x,5.4,-6.2],.05,{tint:grey[1]})
 }
 sign(kit,'GULL ROCK\nDO NOT FEED THEM',{x:2.5,y:4.6,z:7.2,w:1.7,h:.6,size:.36});log(b,[2.5,3,7.1],[2.5,4.3,7.1],.05)
 for(const x of [-1.6,1.6])b.lamp(x*0+x,2.7,23,.8,{glow:2.6}),log(b,[x,0,23.2],[x,2.75,23.2],.06,{tint:grey[1]});lights.push({x:0,y:2.4,z:22,power:9})
 for(let i=0;i<14;i++){const a=i*2.4;b.put('gull',...(i<5?spot(a,2.5,G+6.0-.35).map((v,k)=>k===1?G+4.5:v):[6.5*sin(a),3.2,5.6*cos(a)]),a,1)}
 const folk=makeFolk(kit,[{id:'keeper',x:.6,z:-1.3,y:K.floor,a:0,as:'elder',dye:0x2f4a5b}])
 return {
  update(o){flow(o.t);folk.update({t:o.t,g:o.g,camera:o.camera,night:o.night});turn.rotation.y=o.t*.33+PI/2;boat.bob(o.t);lamp.material.color.setRGB(1.2+6*o.night,.9+4*o.night,.6+2*o.night)},
  dispose(){folk.dispose();for(const m of [glass,lamp])m.material.dispose()}
 }
}
const size=()=>.78

export function* duchesnay(kit){
 const {b,root,ground,lights}=kit
 const G=(x,z)=>ground(x,z)
 // --- three falls and what they run through
 falls(kit,[[0,16.95,-76,3],[0,16.95,-58,3.2],[0,16.95,-44,3.4],[0,16.9,-38.4,4.4]],{fine:6})
 const F=[]
 for(const [i,s] of steps.entries()){
  const w=[5.2,6.4,8.6][i],z=s.lip,under=i===2
  // The last one comes off a slab, clear of the rock behind it.
  F.push(falls(kit,under?[[0,s.y-.12,z-5,w*.7],[0,s.y-.1,z-1,w*.86],[0,s.y-.05,z+2.1,w],[0,s.y-.35,z+4.4,w],[0,s.y-2.3,z+5.5,w*1.02],[0,s.y-4.2,z+6.0,w*1.05],[0,1.55,z+6.3,w*1.08]]
   :[[0,s.y-.2,z-1.6,w*.8],[0,s.y-.22,z-.4,w],[0,s.y-.55,z+.5,w],[0,(s.y+s.to)/2+.6,z+1.4,w*1.04],[0,(s.y+s.to)/2-1.2,z+1.9,w*1.08],[0,s.to-.05,z+2.4,w*1.12]],{fine:6}))
  if(!under)pool(kit,i?.4:0,s.to-.12,s.pool,i?7.4:6.6,{edge:a=>(i?6:5.4)*(1+.12*sin(a*3+i)+.07*sin(a*5+2)),colour:0x15261b,shallow:0x5c5f38})
  if(!under)boil(kit,0,s.to-.06,z+3.1,w*1.35,3.6)
  yield
 }
 pool(kit,0,1.55,1.2,10,{edge:a=>9.6*(1+.1*sin(a*3+1)+.07*sin(a*5)),colour:0x12241b,shallow:0x575a35});boil(kit,0,1.63,-2.9,11.6,6.4);falls(kit,[[0,11.86,-30,3],[0,11.86,-26,4],[0,11.82,-24,5.6]]);falls(kit,[[0,7.06,-18,3],[0,7.06,-13,5],[0,7.05,-11,6]])
 const spray=mist(kit,[[-2,1.6,-3,3,2.6],[2,1.6,-3,3,2.6],[0,1.6,-2.4,3.4,3],[0,7.2,-20.6,2.2,1.8],[1.4,7.2,-20.6,2,1.6],[0,12,-35.4,2,1.6]],{power:.085})
 // --- the brook, to the lake
 {
  const path=[[0,8],...brook].map(([x,z],i,a)=>{const w=i<a.length-1?1:0;return [x,z]}),pts=[]
  for(let i=0;i<path.length;i++){const [x,z]=path[i],h=G(x,z)+.42;pts.push([x,i?Math.min(pts[i-1][1]-.02,Math.max(.05,h)):1.52,z,3.6+.8*hash(i,2)])}
  // Follow the bed between the bends as well.
  const fine=[];for(let i=0;i<pts.length-1;i++){const n=5;for(let k=0;k<n;k++){const t=k/n,q=mix(pts[i],pts[i+1],t),wob=i>0?1.6*sin((i-1+t)*4.1):0,x=q[0]+wob*(i>0?1:0);fine.push([x,q[1],q[2],q[3]])}}fine.push(pts.at(-1))
  let low=9;for(const p of fine){p[1]=Math.min(low,Math.max(.06,G(p[0],p[2])+.45));low=p[1]}
  // The lake comes up this far. It drowns the brook, and all that is left is foam.
  for(let i=0;i<9;i++)fine[i][3]*=.12+.88*sin(i/9*PI/2)
  {const end=fine.findIndex((p,i)=>i>8&&p[1]<=.07);if(end>0){fine.length=Math.min(fine.length,end+4);for(let i=0;i<4&&i<fine.length;i++)fine.at(-1-i)[3]*=1.9-.3*i}}
  falls(kit,fine,{fine:2,cross:6,bulge:.05})
  for(let i=0;i<fine.length;i++)for(const f of [-1,1]){if(hash(i,f+3)<.35)continue;const [x,,z]=fine[i],o=x+f*(2.2+1.4*hash(i,f)),w=.6+1.5*hash(i,f+7);if(G(o,z)>fine[i][1]+1)continue;boulder(b,o,G(o,z)+w*.1,z+hash(i,9)*2,w,w*.62,w*.9,{seed:i+f,a:i,moss:.6,tint:0x9a978c})}
  // Stepping stones where the path crosses.
  for(let i=0;i<5;i++)boulder(b,18.2+i*.5,1.2-.0,33.4+i*.95-2,.95,.5,.8,{seed:i+30,fine:2,moss:.2})
 }
 yield
 // --- rock: the lips, the sides and the overhang
 for(const [i,s] of steps.entries()){
  const w=[5.2,6.4,8.6][i]
  for(const f of [-1,1])for(let k=0;k<5;k++){const x=f*(w*.62+k*2.35),h=(s.y-s.to)*(1.02+.1*hash(k,i)),W=2.6+1.3*hash(k,i+3);if(i===2&&k>3)continue;boulder(b,x,s.to+h*(i===2?.42:.33)+k*.25,s.lip-(i===2?-1:1.15)-.7*hash(k,f+4),W*(i===2?1:1.35),h*(i===2?1.12:1.34),i===2?3.2:4.6,{seed:k+i*7+(f>0?3:0),a:k+f,moss:.65,tint:0x8f8b80,fine:4})
   // What has come off it over the years lies at its foot.
   if(i<2)for(let j=0;j<3;j++){const q=hash(k*3+j,i+f+4),r=.7+1.5*q*q;boulder(b,x+(j-1)*.95+.5*q,s.to+r*.16,s.lip+1.5+.7*hash(j,k+f)+(1.4-r)*.5,r*1.5,r,r*1.3,{seed:k*5+j+i*31+f,a:q*6,moss:.55,tint:0x8a867b,fine:3})}}
  for(let k=0;k<4;k++)boulder(b,(k-1.5)*w*.27+.4*hash(k,i),i===2?1.5:s.to-.05,s.lip+(i===2?6.2:2.6)+hash(k,8),1.2+hash(k,i),.9,1.1,{seed:k*3+i,moss:.1,tint:0x77746b})
 }
 for(let k=0;k<7;k++)boulder(b,-7.8+k*2.6,6.55+.12*sin(k*3),-8.4+.5*sin(k*5),4,1.15,6.4,{seed:k+2,a:.1*sin(k),moss:.75,tint:0x8b877c,fine:4,planes:12})
 // Where the slab goes back into the hill, so that nobody sees or falls through.
 for(let k=0;k<8;k++)boulder(b,-9.4+k*2.7,6.42+.1*sin(k*2.3),-12-.4*hash(k,5),4.2,1.3,4.4,{seed:k+90,a:.2*sin(k*3),moss:.7,tint:0x8b877c,fine:4,planes:12})
 for(const f of [-1,1])for(let k=0;k<4;k++)boulder(b,f*(8.4+k*.8),2.2+k*1.3,-6.6+.5*k-hash(k,f)*1.2,3.8,3,4.8,{seed:k+50+f,a:k*f,moss:.7,tint:0x8b877c,fine:4})
 for(let i=0;i<30;i++){const a=i*tau/30,r=10.6+2.4*hash(i,4),x=r*sin(a),z=1+r*cos(a),w=.8+1.9*hash(i,6);if(z<-5||z>9&&abs(x-3)<4)continue;boulder(b,x,G(x,z)+w*.12,z,w,w*.6,w*.9,{seed:i,a:i,moss:.6,tint:0x969186})}
 yield
 // --- the dry place behind
 for(let i=0;i<9;i++)b.box('rock',0x847f73,-6.4+i*1.6,2.12,-7.4+.1*sin(i*4),1.64,.24,4.2+.4*sin(i*3))
 const c=b.at(3.4,2.35,-8.9);c.put('chest',0,0,0,PI+0,1);for(const [x,y,z] of [[-6.2,.0,.1],[-5.5,0,-.35],[-1.2,0,-.5],[1.4,0,-.2],[-4.8,.0,.25]]){c.put('candle',x,y,z,x,1.2);c.effect('wick',x,y+.24,z,.035,.07);c.effect('halo',x,y+.24,z,1.6)}
 for(let i=0;i<26;i++){const m=b.at(-5.8+i*.36,3.1+1.6*hash(i,3),-9.62+.06*sin(i*2),0);for(let k=0;k<4;k++)m.box('plain',0xc9c0ac,-.13+k*.075,-.03*hash(k,i),0,.01+.03*hash(i,k),.07,.01)}
 lights.push({x:-4,y:3.2,z:-8,power:15,colour:0xffa04e},{x:3,y:3.2,z:-8,power:12,colour:0xffa04e})
 // --- the painter
 {
  const m=b.at(11.6,G(11.6,10.4),10.8,PI-.2);for(const f of [-1,1])log(m,[f*.42,0,.12],[f*.05,1.75,-.12],.02,{sides:6});log(m,[0,0,-.75],[0,1.7,-.12],.02,{sides:6});m.box('oak',0x8a6a47,0,.82,.03,.95,.035,.07)
  picture(kit,m,.86,.98);m.put('stool',1.2,0,-.6,1);m.put('jar',1.2,size(),-.6,1,.5)
  // Thirty-one canvases against the tree, and all of them turned to the wall.
  const X=12.35,Z=13.5,y=G(X,Z);log(b,[X,y-.3,Z],[X+.12,y+4.1,Z+.1],.27,{tint:0x6d5f50,m:'bark',sides:11,top:.21});log(b,[X+.12,y+4,Z+.1],[X-.1,y+8.6,Z+.35],.21,{tint:0x776a5a,m:'bark',sides:9,top:.05})
  for(let i=0;i<9;i++){const h=2.6+i*.62,t=i*2.4,L=.9-.07*i+.4*hash(i,2);log(b,[X+.1,y+h,Z+.1],[X+.1+L*sin(t),y+h+.18*L-.1*hash(i,3),Z+.1+L*cos(t)],.045,{tint:0x776a5a,m:'bark',sides:5,top:.012})}
  let n=0;for(const [dx,dz,a,k] of [[0,-.36,PI-.05,13],[-.38,.02,-PI/2+.06,12],[.05,.4,.1,6]]){const o=b.at(X+dx,0,Z+dz,a);for(let i=0;i<k;i++,n++)leaning(o,.05*(hash(n,1)-.5),G(X+dx,Z+dz)+.01,i*.047,.58+.24*hash(n,2),.7+.24*hash(n,3),.2+.012*i)}
  m.put('case',1.6,0,.5,.6)
 }
 bench(b,-12,G(-12,9),9,PI*.72,2.2)
 const folk=makeFolk(kit,[{id:'painter',x:10.9,z:10.0,y:G(10.9,10),a:PI+.25,as:'maid',dye:0x4d6b3a}])
 return {update(o){flow(o.t);spray.day(o.day);folk.update({t:o.t,g:o.g,camera:o.camera,night:o.night})},dispose(){folk.dispose()}}
}
// The front of the one on the easel, which is the only one she lets you see.
function picture(kit,m,w,h){
 m.box('oak',0xb08a5c,0,.86,.035,w,h,.03)
 const map=new T.TextureLoader().load('/art/juniper.webp');map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 const o=new T.Mesh(new T.PlaneGeometry(w-.03,h-.03),new T.MeshStandardMaterial({name:'Juniper',map,roughness:.55})),p=m.point(0,.86+h/2,.0545)
 o.position.set(...p);o.rotation.y=PI-.2;o.receiveShadow=true;o.release=()=>{map.dispose();o.material.dispose();o.geometry.dispose()};kit.root.add(o)
}
// A stretched canvas from behind: pale linen, four bars of a frame and a brace.
function leaning(m,x,y,z,w,h,tip){
 const C=cos(tip),S=sin(tip),q=(u,v,d)=>[x+u,y+v*C+d*S,z+v*-S+d*C+h*S*.0]
 const slab=(c,u0,u1,v0,v1,d0,d1,mat='oak')=>{const f=(...p)=>m.face(mat,c,...p.map(r=>q(...r)),1);f([u0,v0,d1],[u1,v0,d1],[u1,v1,d1],[u0,v1,d1]);f([u1,v0,d0],[u0,v0,d0],[u0,v1,d0],[u1,v1,d0]);f([u0,v1,d1],[u1,v1,d1],[u1,v1,d0],[u0,v1,d0]);f([u0,v0,d0],[u0,v0,d1],[u0,v1,d1],[u0,v1,d0]);f([u1,v0,d1],[u1,v0,d0],[u1,v1,d0],[u1,v1,d1])}
 slab(0xd9cbab,-w/2,w/2,0,h,-.012,.004,'canvas');const e=.042
 for(const [a,b,c,d] of [[-w/2,w/2,0,e],[-w/2,w/2,h-e,h],[-w/2,-w/2+e,e,h-e],[w/2-e,w/2,e,h-e],[-w/2+e,w/2-e,h*.48,h*.48+.034]])slab(0xb58e5f,a,b,c,d,.004,.024)
}

export function* wasi(kit){
 const {b,root,ground,lights}=kit,G=(x,z)=>ground(x,z)
 falls(kit,[[0,10.95,-46,3.6],[0,10.95,-30,3.8],[0,10.95,-14,4.4],[0,10.92,-6,6.4],[0,10.9,-4.2,8.4]],{fine:7})
 // Split on a shoulder of rock, so it comes down as two and meets again.
 cataract(kit,[-2.1,-6,4.6],[-3.4,9,7.4],{start:10.95});cataract(kit,[2.7,-6,3.2],[4.2,9,5.2],{start:10.95})
 boil(kit,-2.9,.12,5.6,8.4,7.6);boil(kit,3.7,.13,5.6,6.4,6.4)
 const spray=mist(kit,[[-4,.2,3.4,4,3.4],[-1.6,.2,3.6,4,3.6],[2.4,.2,3.6,3.6,3],[4.4,.2,3.4,3.4,2.6],[0,.2,5,4,2]],{power:.09})
 yield
 // The face: highest at the shoulders of the falls, broken into ledges, and
 // drawing back and down on both sides until it is only a steep wood.
 for(let k=0;k<17;k++){
  const x=-19+k*2.4,mid=k===8;if(k===7||k===9)continue
  const u=abs(x-.3)/20,h=mid?9.6:12.5-6.4*u**1.7+2.1*(hash(k,1)-.5)*(u>.25?1.5:.7),w=mid?2.2:3+2.6*hash(k,2),back=mid?-.9:5.6*u*u+1.7*(hash(k,4)-.5)
  boulder(b,x+(mid?.3:.9*(hash(k,6)-.5)),h*.42-1.2,1.3-back,w,h*1.12,mid?3.4:4.8+1.6*hash(k,5),{seed:k*3+1,a:k*.7+hash(k,7),moss:.5,tint:[0x928d82,0x86827a,0x9c9284][k%3],fine:4})
 }
 for(let k=0;k<22;k++){
  const f=k%2?1:-1,x=f*(6.6+k*.72+1.3*hash(k,11)),u=abs(x)/22,h=(2.4+4.6*hash(k,12))*(1.1-.5*u),w=2+2.8*hash(k,13),z=2.9-3.2*u*u-1.5*hash(k,14)
  boulder(b,x,h*.36-.8,z,w,h*1.1,w*(.8+.4*hash(k,15)),{seed:k+40,a:k*1.3,moss:.62,tint:[0x8d887d,0x7f7b73,0x979081][k%3],fine:4})
 }
 for(let k=0;k<13;k++){const f=k%2?1:-1,x=f*(5.4+1.45*k*.9),u=abs(x)/22,y=8.6-3.4*u+2*(hash(k,21)-.5);boulder(b,x,y,.2-4.5*u*u+1.3*hash(k,22),2.6+1.8*hash(k,23),1.5+hash(k,24),2.6,{seed:k+80,a:k,moss:.85,tint:0x8a867a,fine:3})}
 // Broken blocks along the rim and down both arms of the notch.
 for(let k=0;k<16;k++){const f=k%2?1:-1,x=f*(5.2+.62*k+.8*hash(k,31)),w=1.6+2.2*hash(k,32);boulder(b,x,11.1+.1*w-(k>11?.5:0),-4.4+1.2*hash(k,33),w,w*.7,w*.9,{seed:k+120,a:k*2.1,moss:.7,tint:0x8f8a80,fine:3})}
 for(let k=0;k<22;k++){const f=k%2?1:-1,z=-1+.62*k,x=f*(9.6+3.4*hash(k,34)),w=1.8+2.6*hash(k,35),y=max(-.6,G(x,z));if(abs(G(x+.8,z)-G(x-.8,z))>2.6)continue;boulder(b,x,y+w*.1,z,w,w*(.8+.5*hash(k,36)),w,{seed:k+140,a:k,moss:y>1?.6:.15,tint:[0x8d887d,0x7f7b73][k%2],fine:3})}
 for(let i=0;i<26;i++){const x=-15+30*hash(i,1),z=1+9*hash(i,2)**1.6,w=1+2.6*hash(i,3);if(abs(x)<4.5&&z<4||abs(x-4)<2.5&&z>11)continue;const y=max(-1.1,G(x,z));boulder(b,x,y+w*.12+(y<-1?.5:0),z,w,w*.7,w*.9,{seed:i,a:i,moss:.2,tint:0x8b877e})}
 for(let i=0;i<22;i++)for(const f of [-1,1]){if(hash(i,f)<.3)continue;const z=-6-i*1.8,x=f*(2.9+1.2*hash(i,f+5)),w=.6+1.4*hash(i,8);boulder(b,x,G(x,z)+w*.1,z,w,w*.62,w,{seed:i+f*3,a:i,moss:.6})}
 // A plank over it, for the undecided.
 for(let i=0;i<16;i++)b.box('oak',grey[i%4],-3.3+i*.44,11.84,-14,.42,.06,2.2);for(const f of [-1,1]){log(b,[-3.8,11.7,-14+f*.95],[3.8,11.7,-14+f*.95],.13,{tint:grey[1]});log(b,[-3.4,12.75,-14+f*1.05],[3.4,12.75,-14+f*1.05],.05,{tint:peeled[1]});for(const x of [-3.2,0,3.2])log(b,[x,11.7,-14+f*1.05],[x,12.85,-14+f*1.05],.055,{tint:peeled[2]})}
 yield
 // --- the warm side
 for(const [i,o] of basins.entries()){
  pool(kit,o.x,o.y,o.z,o.r,{edge:a=>o.r*(1+.08*sin(a*3+i)),colour:0x1f5a5c,shallow:0x8fc0aa,clear:.8,warm:1})
  const n=round(o.r*4.4);for(let k=0;k<n;k++){const a=k*tau/n+.1*hash(k,i),r=o.r+.35,w=.9+.7*hash(k,i+2);boulder(b,o.x+r*sin(a),o.y+.02+.06*hash(k,4),o.z+r*cos(a),w,.62,w*.8,{seed:k+i*9,a,moss:.35,tint:[0xc9b48f,0xbfae93,0xb3a78f][k%3],fine:2})}
  if(i<2){const p=basins[i+1],d=Math.hypot(p.x-o.x,p.z-o.z),u=[(p.x-o.x)/d,(p.z-o.z)/d];falls(kit,[[o.x+u[0]*(o.r-.6),o.y,o.z+u[1]*(o.r-.6),.8],[o.x+u[0]*(o.r+.4),o.y+.02,o.z+u[1]*(o.r+.4),.9],[o.x+u[0]*(o.r+.9),(o.y+p.y)/2,o.z+u[1]*(o.r+.9),.9],[p.x-u[0]*(p.r-.5),p.y,p.z-u[1]*(p.r-.5),1.1]],{fine:4,cross:4,bulge:.04})}
 }
 const steam=mist(kit,[...basins.flatMap((o,i)=>[[o.x-.8,o.y,o.z,o.r*.8,2.6],[o.x+1,o.y,o.z+.8,o.r*.7,3]])],{power:.16,tint:0xfff4e6})
 {
  // Pegs, towels, tea.
  const y=G(-13,-21);log(b,[-14.4,y-.3,-26],[-14.4,y+2.1,-26],.07);log(b,[-11.4,y-.3,-26],[-11.4,y+2.1,-26],.07);log(b,[-14.8,y+1.9,-26],[-11,y+1.9,-26],.06)
  for(let k=0;k<4;k++){const x=-14.1+k*.72,v=[[x,y+1.84,-25.93],[x+.56,y+1.84,-25.93],[x+.55,y+.75,-25.9],[x+.02,y+.8,-25.9]];b.face('canvas',[0xefe6d0,0x7b2f25,0xefe6d0,0x2f5d6b][k],...v);b.face('canvas',[0xefe6d0,0x7b2f25,0xefe6d0,0x2f5d6b][k],...v.reverse())}
  b.put('sword',-10.6,y+.9,-26,0,1);bench(b,-12.2,G(-12.2,-12),-11.6,.5,1.8);campfire(b,-11,G(-11,-22),-22,.8,{smoke:.2});b.put(has('kettle')?'kettle':'pot',-11,G(-11,-22)+.45,-22,1,1.2)
  sign(kit,'WARM\nNO SOUP',{x:-10.4,y:y+1.5,z:-16.4,a:-.3,w:1.1,h:.62,size:.42});log(b,[-10.4,y-.3,-16.45],[-10.4,y+1.2,-16.45],.05)
  const P=[[-11,-26],[-22,-25],[-28,-15],[-22,-4]].map(([x,z])=>{const q=G(x,z);log(b,[x,q-.6,z],[x,q+3.2,z],.08,{tint:peeled[3]});return [x,q+3.1,z]});for(let i=0;i<3;i++)lanternLine(b,P[i],P[i+1],6,{sag:.6,colours:[0xffb45e,0xffd58a,0xff8a4a],glow:1.5})
  lights.push({x:-11,y:12.4,z:-22,power:18,colour:0xff8f3c},{x:-18,y:13.6,z:-18,power:14},{x:-22,y:13.4,z:-10,power:12})
 }
 const folk=makeFolk(kit,[{id:'keeper',x:-12.6,z:-18.2,y:G(-12.6,-18.2),a:0,as:'crone',dye:0x2f5d6b},
  ...[[0,2.4,3.4],[0,4.6,3.2],[0,.6,3.3],[1,2.2,2.5],[1,5,2.4],[2,1.2,2]].map(([i,a,r],k)=>{const o=basins[i];return {id:'soak'+k,x:o.x+(r-.1)*sin(a),z:o.z+(r-.1)*cos(a),y:o.y-1.02,a:a+PI,as:['docker','goodwife','merchant','elder','sailor','cook'][k],pose:'sit'}})])
 return {update(o){flow(o.t);spray.day(o.day);steam.day(o.day);folk.update({t:o.t,g:o.g,camera:o.camera,night:o.night})},dispose(){folk.dispose()}}
}

export function* sisters(kit){
 const {b,root,ground,lights}=kit,G=(x,z)=>ground(x,z)
 // One stone each, on end, with whatever fell off her lying round her feet.
 const crack=new Mason()
 for(const [i,q] of stones.entries()){
  const o={seed:[4,9,15][i],a:[.4,1.7,2.9][i],moss:.12,tint:[0x9b978d,0xa7a092,0xb2a894][i],fine:5,planes:[17,15,16][i],unit:5}
  boulder(b,q.x,q.h*.44-.4,q.z,q.r*2.1,q.h*1.18,q.r*1.7,o);boulder(crack,q.x,q.h*.44-.4,q.z,q.r*2.115,q.h*1.184,q.r*1.715,{...o,m:'plain'})
  for(let k=0;k<6;k++){const a=k*1.1+i,r=q.r*(1.15+.35*hash(k,i));boulder(b,q.x+r*sin(a),.9+.3*hash(k,2),q.z+r*cos(a),1.5+1.6*hash(k,i+4),1.3+hash(k,5),1.6,{seed:k+i*6,a,moss:.4,tint:o.tint,fine:3})}
 }
 yield
 for(let i=0;i<46;i++){const a=i*tau/46+.2*hash(i,2),r=12+8*hash(i,3),x=r*sin(a),z=-3+r*cos(a),w=1.4+2.6*hash(i,5);if(z>7&&abs(x)<4)continue;const y=G(x,z);if(y<-3)continue;boulder(b,x,y+w*.12,z,w,w*.62,w*.9,{seed:i,a:i,moss:y>.4?.4:0})}
 lathe(b,'rock',0xb0a99b,0,.4,0,[[4.7,0],[4.55,.7],[4.4,.92],[.001,.95]],22);boulder(b,0,1.7,2.0,1.7,.9,1.1,{seed:3,moss:.2,a:.2})
 dock(b,[0,7],[0,21],2.6,.95,G,{cribs:6,seed:6})
 log(b,[1.6,-1,20.6],[1.6,3,20.6],.08,{tint:grey[1]});b.lamp(1.6,2.95,20.3,.8);lights.push({x:1.4,y:2.6,z:20,power:9})
 // Seams that take the light while they sing.
 const seam=new T.ShaderMaterial({name:'Singing seam',transparent:true,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,uniforms:{power:{value:0},t:{value:0}},
  vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform float power,t;varying vec3 p;
   float h(vec3 q){return fract(sin(dot(q,vec3(127.1,311.7,74.7)))*43758.5453);}
   float n(vec3 q){vec3 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
   void main(){vec3 q=p*vec3(.7,.34,.7);float a=abs(n(q)+.5*n(q*2.3)-.75),b=abs(n(q*1.7+9.)-.5);float line=smoothstep(.028,.0,a)+.5*smoothstep(.02,.0,b);float glow=smoothstep(.2,.0,a)*.12;
    float run=.55+.45*sin(p.y*.9-t*1.6+p.x);float f=(line*(.4+run)+glow)*power*smoothstep(.6,2.4,p.y);if(f<.004)discard;gl_FragColor=vec4(vec3(.42,.82,1.)*f*1.8,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   }`})
 const seams=new T.Mesh(crack.batches.plain.geometry(),seam);seams.name='Singing seams';seams.renderOrder=3;root.add(seams)
 let on=0
 return {update(o){on=T.MathUtils.damp(on,o.open('chord')?1:0,1.2,o.dt);seam.uniforms.t.value=o.t;seam.uniforms.power.value=(.05+on*(1+.2*sin(o.t*1.3)))*(.3+.9*o.night)},dispose(){seam.dispose()}}
}
