import * as T from 'three'
import {Mason,tau,brass,iron,gilt} from './portsMason.js'
import {boulder,log,shingles,cabin,crib,dock,rowboat,sign,lanternLine,campfire,bench,peeled,grey} from './backwoods.js'
import {lathe,hash,mix} from './timbers.js'
import {makeFolk} from './folk.js'
import {makeBeast} from './beasts.js'
import {has,single} from './props.js'
import {openBoat} from './boatwright.js'
import {yard} from './shipwright.js'
import {lodge,cabins,boathouse as B,shed,den,fry,dockTop} from '../shared/siteCamp.js'
const {sin,cos,PI,abs,min,max,round,floor}=Math

// A loon laid into the board in pale wood, as somebody spent a winter doing.
export function loon(g,W,H,x=.5,k=1){
 g.save();g.translate(W*x,H*.52);g.scale(k*H/200,k*H/200)
 const p=(c,f)=>{g.beginPath();f();g.fillStyle=c;g.fill()}
 p('#e9d7ae',()=>{g.moveTo(-96,28);g.bezierCurveTo(-70,2,-30,-10,10,-6);g.bezierCurveTo(30,-4,38,-18,36,-38);g.bezierCurveTo(34,-62,52,-72,70,-66);g.bezierCurveTo(80,-63,86,-56,88,-50);g.lineTo(124,-44);g.lineTo(88,-38);g.bezierCurveTo(80,-28,72,-20,72,-2);g.bezierCurveTo(74,22,50,40,10,42);g.lineTo(-60,42);g.bezierCurveTo(-78,42,-90,38,-96,28)})
 p('#241812',()=>{g.moveTo(-92,26);g.bezierCurveTo(-66,4,-30,-6,8,-2);g.bezierCurveTo(26,2,30,14,20,24);g.bezierCurveTo(-10,34,-60,34,-92,26)})
 p('#241812',()=>{g.moveTo(39,-34);g.bezierCurveTo(36,-60,54,-70,70,-63);g.bezierCurveTo(80,-60,84,-54,86,-49);g.lineTo(118,-44);g.lineTo(86,-40);g.bezierCurveTo(78,-30,70,-24,69,-12);g.bezierCurveTo(58,-8,46,-12,42,-18)})
 p('#e9d7ae',()=>{g.moveTo(44,-16);g.lineTo(70,-13);g.lineTo(70,-6);g.lineTo(46,-9)})
 g.fillStyle='#e9d7ae';for(let j=0;j<4;j++)for(let i=0;i<9-j;i++)g.fillRect(-70+i*10+j*4,4+j*6,4,3)
 p('#b3301c',()=>g.arc(66,-52,4,0,tau));g.restore()
}
function chair(b,x,y,z,a,c=0x7d4a32){
 // The low slatted sort nobody can get out of.
 const m=b.at(x,y,z,a);m.seat(0,.36,-.02,0,0,'chair')
 for(let i=0;i<5;i++)m.at((i-2)*.115,.34,-.2,0).face('oak',c,[-.05,0,0],[.05,0,0],[.05,.82-.05*abs(i-2),-.3],[-.05,.82-.05*abs(i-2),-.3]),m.at((i-2)*.115,.34,-.22,0).face('oak',c,[.05,0,0],[-.05,0,0],[-.05,.82-.05*abs(i-2),-.3],[.05,.82-.05*abs(i-2),-.3],.7)
 for(let i=0;i<5;i++)m.box('oak',c,0,.28+.022*i,-.16+i*.12,.58,.025,.105)
 for(const f of [-1,1]){m.box('oak',c,f*.36,.55,.02,.13,.03,.74);m.box('oak',c,f*.33,0,.32,.05,.55,.09);m.beam('oak',c,[f*.3,.4,.4],[f*.3,.02,-.55],.04,.11)}
}

export function* camp(kit){
 const {b,root,ground,part,palette,rng,lights,site,quality}=kit
 // --- the lodge
 {
  const m=b.at(lodge.x,lodge.y,lodge.z)
  cabin(m,{w:lodge.w,d:lodge.d,h:3,r:.17,rise:3.1,porch:0,seed:3,chimney:{x:6.4,z:0,wide:1.5},holes:[
   {side:'f',at:-1.4,w:1.5,y0:0,y1:2.25,kind:'door',ajar:-1.9,dye:0x35564a},
   {side:'f',at:-5,w:1.5,y0:.9,y1:2.05,kind:'window'},{side:'f',at:2,w:1.5,y0:.9,y1:2.05,kind:'window'},{side:'f',at:4.8,w:1.2,y0:.9,y1:2.05,kind:'window'},
   {side:'b',at:-4,w:1.4,y0:.9,y1:2,kind:'window'},{side:'b',at:0,w:1.4,y0:.9,y1:2,kind:'window'},{side:'l',at:0,w:1.6,y0:.9,y1:2,kind:'window'}]})
  yield
  // A deep porch with its own roof on whole tree trunks, roots down.
  const Z=lodge.d/2
  for(let i=0,n=62;i<n;i++)m.box('oak',grey[i%4],-7+(i+.5)*14/n,-.05,Z+1.5,14/n-.012,.055,3)
  for(let i=0;i<2;i++)m.box('oak',grey[i],-1.4,-.18-i*.16,Z+3.2+i*.32,2.6,.06,.34)
  for(const f of [-1,-.33,.33,1]){log(m,[f*6.9,-1,Z+2.9],[f*6.9,2.45,Z+2.9],.16,{top:.13,tint:peeled[1]});for(const e of [-1,1])if(abs(f+e*.3)<1.1)log(m,[f*6.9,1.75,Z+2.9],[f*6.9+e*.75,2.42,Z+2.9],.07,{tint:peeled[2]})}
  log(m,[-7.5,2.55,Z+2.9],[7.5,2.55,Z+2.9],.15,{tint:peeled[0]})
  const a=[-7.6,2.55,Z+3.45],c=[7.6,2.55,Z+3.45],e=[-7.6,3.5,Z-.1],g=[7.6,3.5,Z-.1];m.face('oak',0x7a5e42,e,g,c,a,.7);shingles(m,a,c,e,g,{seed:9})
  for(const x of [-6.9,-2.3,2.3,6.9])if(x!==-2.3)for(const h of [.42,.86]){}
  for(const [p,q] of [[-6.9,-3],[.2,6.9]]){for(const h of [.45,.9])log(m,[p,h,Z+2.9],[q,h,Z+2.9],.05,{tint:peeled[2]});for(let x=p+.5;x<q;x+=.62)log(m,[x,.05,Z+2.9],[x,.9,Z+2.9],.025,{tint:peeled[3],sides:6})}
  chair(m,3.4,0,Z+1.6,.25);chair(m,5.2,0,Z+1.6,-.2,0x3f6a5e);chair(m,-5.2,0,Z+1.5,.1,0x8a7a3a)
  m.put('barrel',6.4,0,Z+.7,1);if(has('snowshoes'))m.put('snowshoes',0,1.6,Z+.2);m.lamp(-2.6,2.3,Z+.75,.9);m.lamp(2.9,2.3,Z+2.6,.9);m.lamp(-6.4,2.3,Z+2.6,.8)
  lights.push({x:-2.6,y:2.4,z:lodge.z+Z+1,power:10},{x:4,y:2.3,z:lodge.z+Z+2,power:8})
 }
 sign(kit,'THE CAMP',{x:-1.4,y:lodge.y+3.0,z:lodge.z+lodge.d/2+3.75,w:3,h:.72,size:.62,draw:(g,W,H)=>{g.strokeStyle='#caa468';g.lineWidth=5;g.strokeRect(10,10,W-20,H-20)}})
 yield
 // Inside.
 {
  const m=b.at(lodge.x,lodge.y,lodge.z)
  // Hearth of field stone with a fire in it.
  for(let i=0;i<20;i++){const r=floor(i/4),q=i%4;if(r<3&&(q===1||q===2))continue;boulder(m,5.95,.2+r*.42,-1.2+q*.8,.95,.52,.86,{seed:i,fine:2,planes:9,moss:0,tint:[0xb8ae9d,0xa59b8c,0xc4b9a5][i%3],unit:2.4})}
  m.box('rock',0xa39a8b,5.75,-.02,0,1.8,.12,3.1);m.box('plain',0x15110f,6.4,.1,0,.4,1.3,1.5);for(const f of [-1,1])m.box('rock',0x8d8477,6.1,0,f*1.2,.8,3.6,.85);m.box('rock',0x8d8477,6.1,1.5,0,.75,2.1,1.7);log(m,[5.35,1.62,-1.7],[5.35,1.62,1.7],.14,{tint:0x8a6540})
  for(let i=0;i<3;i++)log(m,[6.0+.12*i,.2+.05*i,-.5],[6.05-.1*i,.24+.06*i,.5],.075,{tint:0x47352a,end:0x2a1c14});m.fire(6.02,.28,0,.8,.75,{halo:5});lights.push({x:4.7,y:1.3,z:lodge.z,power:34,colour:0xff8f3c})
  if(has('kettle'))m.put('kettle',5.5,.1,1.1)
  // Long tables, set.
  for(const z of [1.8,-1.4]){
   for(const f of [-1,1]){log(m,[1.2+f*1.35,0,z-.3],[1.2+f*1.35,.72,z+.25],.05,{tint:peeled[2]});log(m,[1.2+f*1.35,0,z+.3],[1.2+f*1.35,.72,z-.25],.05,{tint:peeled[2]})}
   for(let i=0;i<4;i++)m.box('oak',peeled[i],1.2,.72,z-.36+i*.24,3.4,.055,.235)
   for(const f of [-1,1])bench(m,1.2,0,z+f*.78,0,3,{r:.13})
   for(let i=0;i<4;i++){const x=-.1+i*.86,f=i%2?1:-1;m.put('plates',x,.775,z+f*.22,i,.55);m.put(i%3?'tankard':'mug',x+.28,.775,z+f*.12,i*2,1);if(i%2)m.put('loaf',x+.4,.775,z-.05,i,1)}
   m.put('candle',1.2,.775,z,0,1);m.effect('wick',1.2,.98,z,.03,.06);m.effect('halo',1.2,.98,z,1.4)
  }
  // The bar, and what stands behind it.
  m.box('oak',0x7b5839,-4.2,0,-2.6,4.5,1.02,.6);for(let i=0;i<11;i++)m.box('oak',peeled[i%4],-6.3+i*.42,.04,-2.29,.4,.94,.03);m.box('oak',0x9b7248,-4.2,1.02,-2.56,4.7,.07,.78)
  for(let i=0;i<3;i++)m.box('oak',0x6b482e,-4.2,1.2+i*.5,-4.1,4.4,.04,.32)
  for(let i=0;i<26;i++)m.put(['bottle','jug','tankard','jar','pewter','pitcher'][floor(hash(i,4)*6)],-6.2+(i%9)*.5,1.24+floor(i/9)*.5,-4.1+.05*hash(i,2),i,.9)
  for(let i=0;i<3;i++){m.at(-6.4+i*.95,.55,-4.0).at(0,0,0,0);m.put('keg',-5.8+i*1.5,0,-3.95,PI/2,.9)}
  m.put('tankard',-3.2,1.09,-2.5,1);m.put('tankard',-5.1,1.09,-2.45,2);m.put('bottle',-4.4,1.09,-2.7,2)
  // Fish painted on shingles, and one real one.
  for(let i=0;i<15;i++){const y=1.0+floor(i/5)*.5,z=.2+(i%5)*.74;shingleFish(m.at(-6.82,y,z,PI/2),i)}
  for(const x of [-3.5,1,4.4])m.lamp(x,2.85,.2,.9,{glow:3.4})
  lights.push({x:-3.5,y:2.5,z:lodge.z+.2,power:26},{x:1.2,y:2.4,z:lodge.z+.2,power:26},{x:-4.5,y:2.2,z:lodge.z-3,power:16})
  for(const x of [-4,0,4])log(m,[x,3.02,-4.5],[x,3.02,4.5],.13,{tint:peeled[1]})
  if(has('pelt'))m.put('pelt',3.2,.02,.2,1.2)
  const rug=m.at(3.4,.012,.1,.3);for(let i=0;i<7;i++)rug.box('canvas',[0x7b2f25,0xc8a868,0x2f4a55][i%3],0,0,-.9+i*.3,2.6,.012,.3)
 }
 yield
 // --- cabins, each with a name on its door
 for(const [i,c] of cabins.entries()){
  const m=b.at(c.x,c.y,c.z,c.a)
  cabin(m,{w:c.w,d:c.d,h:2.4,r:.14,rise:1.9,porch:1.7,seed:11+i,lit:i!==2,chimney:i%2?{x:-c.w/2+.1,z:-.4,wide:.9}:null,holes:[{side:'f',at:-.9,w:.95,y0:0,y1:2,kind:'door',ajar:0,dye:c.dye},{side:'f',at:1.3,w:1.1,y0:.85,y1:1.8,kind:'window',dye:c.dye},{side:'l',at:0,w:1,y0:.85,y1:1.8,kind:'window',dye:c.dye},{side:'r',at:.3,w:1,y0:.85,y1:1.8,kind:'window',dye:c.dye}]})
  chair(m,1.4,0,c.d/2+.8,.1,c.dye);m.lamp(-1.75,2.15,c.d/2+.35,.7,{glow:2.4});m.put(['bucket','crate','netheap','basket'][i],-2.3,0,c.d/2+1.1,i)
  // Yesterday's washing.
  if(i===1||i===2){m.cord(Array.from({length:9},(_,k)=>[c.w/2+.1+k*.5,1.95-.03*k*(8-k)*.35,c.d/2+1.6]),.007,0xcabfa6,4);for(let k=0;k<3;k++){const x=c.w/2+.8+k*1.05,q=[[0,0,0],[.6,0,.03],[.56,-.72,.08],[.05,-.7,.03]];const v=q.map(p=>[x+p[0],1.74+p[1]-.03*k,c.d/2+1.6+p[2]]);m.face('canvas',[0xb7452f,0xd8cbb0,0x3f6a86][k],...v);m.face('canvas',[0xb7452f,0xd8cbb0,0x3f6a86][k],...v.reverse())}log(m,[c.w/2+4.1,-.3,c.d/2+1.6],[c.w/2+4.1,2,c.d/2+1.6],.05,{tint:grey[1]})}
  const o=[ 'WALLEYE','LOON','BLACK FLY','NO VACANCY'][i];const at=[c.x+cos(c.a)*-.9+sin(c.a)*(c.d/2+.26),c.z-sin(c.a)*-.9+cos(c.a)*(c.d/2+.26)];sign(kit,o,{x:at[0],y:c.y+2.28,z:at[1],a:c.a,w:1.05,h:.26,size:.6,double:false,px:96})
  yield
 }
 // --- the dock
 const G=(x,z)=>ground(x,z)
 dock(b,[-2,-5],[-2,38],2.8,dockTop,G,{cribs:7.5,seed:2});dock(b,[-10.5,39.5],[6.5,39.5],3.4,dockTop,G,{cribs:6,seed:5})
 for(let i=0;i<6;i++)b.box('oak',grey[i%4],-2,-.06-i*.12,-7.4+i*.5,2.8,.06,.48)
 yield
 // The gate to it, with the loon over everybody's head.
 for(const f of [-1,1]){log(b,[-2+f*1.75,-1,-6.4],[-2+f*1.75,3.35,-6.4],.17,{top:.14,tint:peeled[1]});b.lamp(-2+f*1.2,3.0,-6.3,.8)}
 log(b,[-4.5,3.42,-6.4],[.5,3.42,-6.4],.15,{tint:peeled[0]});lights.push({x:-2,y:2.8,z:-6,power:9})
 for(const a of [0,PI])sign(kit,'',{x:-2,y:2.72,z:-6.4+(a?-.02:.02),a,w:2.5,h:1,double:false,wood:['#7d4f30','#5d3a22'],draw:(g,W,H)=>{loon(g,W,H,.5,.92);g.strokeStyle='#e0c08a';g.lineWidth=6;g.strokeRect(12,12,W-24,H-24)}})
 // Boats on the dock: some float.
 const fleet=[rowboat(kit,.95,9,0,{paint:0x2f6d5e,y:-1.65}),rowboat(kit,-4.9,14,PI,{paint:0x8a3a2a,y:-1.65}),rowboat(kit,.95,20,.05,{paint:0x27536f,y:-1.65}),rowboat(kit,-4.95,25,PI+.04,{paint:0xb58a34,y:-1.65}),rowboat(kit,.95,31,0,{paint:0x59643a,y:-1.65})]
 for(const o of fleet){const f=o.position.x>-2?1:-1;b.cord([[-2+f*1.3,dockTop+.02,o.position.z-1.4],[-2+f*1.75,dockTop-.45,o.position.z-1.7],[o.position.x-f*.1,-1.1,o.position.z-2.1*(f>0?1:-1)]],.013,0xc9b992,5)}
 // Launched without the plug.
 const sunk=rowboat(kit,5.8,13.5,.5,{paint:0xd8d2c0,trim:0xb3422c,rest:true,y:ground(5.8,13.5)+.28,oars:false});sunk.rotation.z=.32
 b.cord([[-.6,dockTop+.02,12],[2.4,-1.5,12.6],[5,ground(5.8,13.5)+.7,11.6]],.013,0xc9b992,5)
 rowboat(kit,9.5,-3.6,.9,{paint:0x7a4630,rest:true,y:ground(9.5,-3.6)+.75,oars:false}).rotation.z=PI-.06
 for(const f of [-1,1])log(b,[9.5+f*1.2-.7,ground(9,-3.6)+.12,-3.6-f*.9-.6],[9.5+f*1.2+.7,ground(9,-3.6)+.12,-3.6-f*.9+.6],.13)
 // Gear along the head of the dock.
 b.put('netheap',-9.4,dockTop,39.8,1,.9);b.put('trap',-8.3,dockTop,40.4,.4);b.put('trap',-8.2,dockTop+.7,40.35,.9,.95);b.put('fishbasket',4.6,dockTop,40.2,2);b.put('bucket',3.4,dockTop,38.7,1);b.put('coil',5.6,dockTop,38.6,1,.9);b.put('crate',-7,dockTop,40.5,.2)
 for(const x of [-10.2,6.2]){log(b,[x,dockTop-1.6,41],[x,dockTop+2.6,41],.09,{tint:grey[2]});b.lamp(x,dockTop+2.6,40.7,.9);lights.push({x,y:dockTop+2.3,z:40.4,power:9})}
 chair(b,1.8,dockTop,39.8,0,0x8a3a2a);chair(b,3,dockTop,39.7,-.15,0xe6dcc6);bench(b,-6.4,dockTop,38.4,PI,1.5)
 yield
 // --- the boathouse, standing on its boxes of stone
 {
  const m=b.at(B.x,0,B.z),W=B.w/2,D=B.d/2,h=B.top,y=B.y
  for(const f of [-1,1])for(const z of [-D+1.6,-1,D-1.6]){const g=min(ground(B.x+f*3.7,B.z+z),y-1);crib(m,f*3.7,z,2.1,2.3,g-.2,y-.3,{seed:round(z)+9})}
  const side=(B.w-B.slip)/2
  for(const f of [-1,1])for(let i=0,n=round(B.d/.2);i<n;i++)m.box('oak',grey[(i*3+(f>0?1:0))%4],f*(B.slip+side)/2,y-.05,-D+(i+.5)*B.d/n,side,.055,B.d/n-.012,.7)
  for(let i=0;i<20;i++)m.box('oak',grey[i%4],0,y-.05,-D+(i+.5)*.2,B.slip,.055,.188,.7)
  for(let i=0;i<13;i++)m.box('oak',grey[i%4],0,y-.05+(.02-y)*(i+.5)/13,-D-.2-i*.41,3.5,.06,.39);for(const f of [-1,1])m.beam('oak',0x6b6256,[f*1.5,y-.2,-D],[f*1.5,-.12,-D-5.3],.12,.16)
  for(const f of [-1,1])m.beam('oak',0x6b6256,[f*(B.slip/2+.06),y-.15,-D+4],[f*(B.slip/2+.06),y-.15,D],.14,.2)
  // Frame, boards and roof.
  for(const f of [-1,1])for(const z of [-D,-D/3,D/3,D])log(m,[f*W,y-1.6,z],[f*W,y+h,z],.13,{tint:grey[1]})
  for(const f of [-1,1])log(m,[f*W,y+h,-D-.5],[f*W,y+h,D+.7],.14,{tint:grey[2]})
  const wall=(p,q,y0,y1,skip)=>{const L=Math.hypot(q[0]-p[0],q[1]-p[1]),n=round(L/.26),a=Math.atan2(-(q[1]-p[1]),q[0]-p[0]),k=m.at(p[0],0,p[1],a);for(let i=0;i<n;i++){const u=(i+.5)*L/n;const top=typeof y1==='function'?y1(u/L):y1;if(skip?.(u))for(const [a0,a1] of skip(u))a1-a0>.05&&k.box('oak',boards[floor(hash(i,p[0]*3+p[1])*4)],u,a0,0,L/n-.014,a1-a0,.045,.8);else k.box('oak',boards[floor(hash(i,p[0]*3+p[1])*4)],u,y0,0,L/n-.014,top-y0,.045,.8)}}
  const boards=[0x7f4334,0x74392d,0x8a4b39,0x6b352b]
  for(const f of [-1,1])wall([f*W,-D],[f*W,D],y-.7,y+h,u=>[5,10].some(c=>abs(u-c)<.62)?[[y-.7,y+1.1],[y+2.4,y+h]]:null)
  for(const f of [-1,1])for(const z of [-D+5,-D+10]){const w=m.at(f*W,0,z,f*PI/2);for(const e of [0,PI])w.at(0,0,0,e).panel('pane',0x7d979d,0,y+1.1,.02,1.24,1.3);for(const x of [-.62,0,.62])w.box('oak',0xe6dcc6,x,y+1.1,0,.06,1.3,.09);for(const v of [0,.65,1.3])w.box('oak',0xe6dcc6,0,y+1.07+v,0,1.36,.06,.1)}
  const rise=3.2,gable=u=>y+h+rise*(1-abs(u*2-1))
  wall([-W,-D],[W,-D],y,gable,u=>abs(u-W)<1.7?[[y+2.6,gable(u/B.w)]]:null)
  wall([-W,D],[W,D],y+3.0,gable);m.box('oak',0xe6dcc6,0,y+2.93,D+.03,B.w+.1,.14,.09);for(const f of [-1,1]){m.box('oak',0xe6dcc6,f*1.72,y,-D-.03,.12,2.66,.1);m.beam('oak',0xe6dcc6,[f*(W+.6),y+h-.36,D+.72],[0,y+h+rise+.12,D+.72],.05,.24);m.beam('oak',0xe6dcc6,[f*(W+.6),y+h-.36,-D-.62],[0,y+h+rise+.12,-D-.62],.05,.24)}
  m.box('oak',0xe6dcc6,0,y+2.6,-D-.03,3.56,.12,.1)
  for(const f of [-1,1]){const a=[f*(W+.62),y+h-.34,-D-.6],c=[f*(W+.62),y+h-.34,D+.7],e=[0,y+h+rise+.06,-D-.6],g=[0,y+h+rise+.06,D+.7];f<0?m.face('oak',0x7a5e42,e,g,c,a,.7):m.face('oak',0x7a5e42,g,e,a,c,.7);shingles(m,a,c,e,g,{seed:20+f})}
  m.box('oak',0x6e5f50,0,y+h+rise+.07,.05,.34,.06,B.d+1.4)
  for(const z of [-D/3,D/3]){log(m,[-W,y+h,z],[W,y+h,z],.12,{tint:grey[0]});for(const f of [-1,1])log(m,[f*W*.5,y+h,z],[0,y+h+rise*.9,z],.08,{tint:grey[0]})}
  yield
  // The boat of eighty years, on her stocks, planked as far as last week.
  const q=new Mason();openBoat(q,{L:6.4,B:1.9,D:.36,F:.6,rise:.42,stern:.55,strakes:8,paint:0xa87446,trim:0,floor:.12,ribs:.32,head:.3,bench:[[-.3,.36,.24],[.25,.36,.24]]})
  const old=q.finish(yard());old.position.set(B.x-3.55,y+.72,B.z+2.1);root.add(old)
  for(const z of [-1.6,1.6]){m.box('oak',peeled[1],-3.55,y,2.1+z,1.5,.16,.2);for(const f of [-1,1])m.beam('oak',peeled[2],[-3.55+f*.66,y+.1,2.1+z],[-3.55+f*.72,y+.86,2.1+z],.09,.09)}
  for(let i=0;i<5;i++)m.box('oak',peeled[i%4],3.6+.05*i,y+.06*i,-2+i*.06,.16,.05,3.6)
  // Bench of tools along the shore wall.
  m.box('oak',0x8a6a47,-3.3,y+.82,-D+.6,3,.09,.8);for(const x of [-4.6,-2])m.box('oak',0x6b4d33,x,y,-D+.6,.12,.82,.7)
  m.put('vice',-4.4,y+.91,-D+.6,.3);m.put('plane',-3.4,y+.91,-D+.62,.5);m.put('saw',-2.7,y+.93,-D+.5,1.4,1,null,PI/2);m.put('hammer',-3.9,y+.93,-D+.8,1,1,null,PI/2);m.put('can',-2.1,y+.91,-D+.6,2);m.put('jar',-2.35,y+.91,-D+.45,1)
  for(let i=0;i<6;i++)log(m,[2.0+i*.42,y+.05,-D+.3],[2.1+i*.42,y+2.5,-D+.14],.026,{tint:peeled[i%4],sides:7})
  for(const [x,z] of [[W-.16,-2.4],[W-.16,1.2]])for(let i=0;i<3;i++)m.at(x,y+1.5+i*.0,z+i*.55,PI/2).cord(Array.from({length:22},(_,k)=>[.23*sin(k*.6),-.5+.35*cos(k*.6),.02*k*.12]),.014,0xc9b992,5)
  m.put('barrel',W-.7,y,D-1,1);m.put('coil',W-.8,y,3.2,1);m.put('ladder',W-.6,y,-D+3.4,PI/2);m.put('bucket',2.9,y,D-2,1);m.put('broom',-1.9,y,-D+.35,1)
  m.lamp(-3.4,y+3.5,1.4,1);m.lamp(3.4,y+3.5,-1,1);lights.push({x:B.x-3,y:y+3,z:B.z+1,power:13},{x:B.x+3,y:y+3,z:B.z-1,power:11},{x:B.x,y:y+2,z:B.z+6,power:9})
  const slipped=rowboat(kit,B.x-.6,B.z+2.6,.03,{L:5.4,B:1.6,paint:0xe6dcc6,trim:0x9b3b28,y:-1.65});fleet.push(slipped)
  sign(kit,'BOATS MENDED\nOPINIONS FREE',{x:B.x,y:y+3.45,z:B.z-D-.1,a:PI,w:2.6,h:.62,double:false,size:.36})
  sign(kit,'THE CAMP',{x:B.x,y:y+4.4,z:B.z+D+.1,w:4.4,h:1.0,double:false,size:.55,draw:(g,W,H)=>{loon(g,W,H,.12,.62);loon(g,W,H,.88,.62)}})
 }
 yield
 // --- the fry: a pan the size of a cart wheel, tables and lanterns
 {
  const {x,z}=fry
  campfire(b,x,0,z,1.25,{smoke:.4});for(let i=0;i<3;i++){const a=i*tau/3+.5;b.tube('plain',iron,[[x+.95*sin(a),0,z+.95*cos(a)],[x+.8*sin(a),.72,z+.8*cos(a)]],.03,7)}
  lathe(b,'plain',0x2a2725,x,.7,z,[[.5,0],[.82,.06],[.9,.16],[.86,.17],[.78,.085],[.001,.05]],30);b.beam('plain',0x2a2725,[x+.85,.84,z+.2],[x+1.9,.98,z+.5],.09,.03)
  for(let i=0;i<11;i++){const a=i*2.4,r=.17*Math.sqrt(i*2);b.put(['perch','trout','perch'][i%3],x+r*cos(a),.8,z+r*sin(a),a*2,.75,0xd9a866)}
  for(const [tx,s] of [[x-5,1],[x+4.4,-1]]){
   const m=b.at(tx,0,z+(s>0?-.4:.5),PI/2)
   for(const f of [-1,1]){log(m,[f*1.9,0,-.32],[f*1.9,.74,.26],.055);log(m,[f*1.9,0,.32],[f*1.9,.74,-.26],.055)}
   for(let i=0;i<4;i++)m.box('oak',peeled[(i+1)%4],0,.74,-.37+i*.25,4.6,.055,.24)
   for(const f of [-1,1])bench(m,0,0,f*.85,0,4.2)
   for(let i=0;i<6;i++){const u=-1.9+i*.76,f=i%2?1:-1;m.put('plates',u,.795,f*.25,i,.6);if(i%2)m.put('tankard',u+.3,.795,f*.1,i);else m.put('perch',u,.83,f*.25,i,.7,0xd9a866)}
   m.put('loaf',.3,.795,.05,.4,1.1);m.put('pitcher',-1.1,.795,0,1);m.put('basket',1.4,.795,-.05,1,.7);m.put('onions',-.5,.795,.05,1,.6)
  }
  const post=(px,pz,h=3.4)=>{log(b,[px,-.6,pz],[px,h,pz],.1,{tint:peeled[3]});return [px,h-.05,pz]}
  const P=[post(x-7.6,z-4),post(x+7,z-4.4),post(x+7.4,z+5),post(x-7.2,z+5)],dye=[0xffb766,0xff8a4f,0xffd489,0xe86a4a]
  for(let i=0;i<4;i++)lanternLine(b,P[i],P[(i+1)%4],6,{sag:.6,colours:dye,glow:1.6});lanternLine(b,P[0],P[2],7,{sag:.7,colours:dye,glow:1.6})
  lights.push({x,y:1.6,z,power:20,colour:0xff9440},{x:x-5,y:2.4,z,power:9},{x:x+4.5,y:2.4,z,power:9})
  b.put('sack',x+2.4,0,z-2.3,1,.8);b.put('keg',x+3.1,0,z-2.6,1,1);b.put('barrel',x+2.3,0,z-3.2,2);b.put('fishbasket',x-1.9,0,z-1.6,1);b.put('woodpile',x-3,0,z-3.4,.2,.8)
 }
 yield
 // --- the ice shed, with its new ventilation, and the wagon
 {
  const m=b.at(shed.x,0,shed.z,shed.a);cabin(m,{w:shed.w,d:shed.d,h:2.1,r:.13,rise:1.3,seed:40,tints:grey,inside:false,holes:[{side:'f',at:.1,w:1,y0:0,y1:1.8,kind:'door',ajar:-.9,dye:0x6b5a46}]})
  for(let i=0;i<4;i++){const u=-.95+i*.11;m.face('plain',0xe2c79a,[u,2.0-.05*i,shed.d/2+.15],[u-.1,1.25,shed.d/2+.155],[u-.07,1.25,shed.d/2+.155],[u+.035,2.0-.05*i,shed.d/2+.15])}
  m.put('barrel',2.4,0,1.2,1,1,null,PI/2);m.put('crate',2.1,0,.1,.5)
 }
 {
  const m=b.at(31,0,-15.5,.4)
  if(has('wagon'))m.put('wagon',0,0,0,0,1)
  else{
   for(const f of [-1,1])for(const e of [-1,1]){const r=e<0?.52:.62;ring(m,f*.86,r,e*1.15,r)}
   m.box('oak',0x7b5839,0,.72,0,1.5,.08,3.1);for(const f of [-1,1])for(let j=0;j<3;j++)m.box('oak',peeled[j],f*.74,.82+j*.17,0,.045,.15,3.0);m.box('oak',peeled[1],0,.82,1.5,1.5,.48,.045)
   for(const f of [-1,1])m.beam('oak',0x6b4d33,[f*.32,.6,1.4],[f*.3,.32,4.0],.08,.08)
  }
  // The seat, less one mouthful.
  m.box('oak',0x6b4d33,0,1.12,.95,1.42,.05,.5);const n=24,pts=[];for(let i=0;i<=n;i++){const u=i/n,x=-.68+1.36*u,bite=abs(x-.24)<.27?.3*Math.sqrt(1-((x-.24)/.27)**2)+.02*sin(i*7):0;pts.push([x,bite])}
  for(let i=0;i<n;i++){const [x0,b0]=pts[i],[x1,b1]=pts[i+1],z0=1.2,z1=.7;m.face('canvas',0x6d2f22,[x0,1.33,z0-b0],[x1,1.33,z0-b1],[x1,1.33,z1],[x0,1.33,z1]);m.face('canvas',b0?0xd8c08a:0x6d2f22,[x0,1.17,z0-b0],[x1,1.17,z0-b1],[x1,1.33,z0-b1],[x0,1.33,z0-b0],.8);m.face('canvas',0x6d2f22,[x1,1.17,z1],[x0,1.17,z1],[x0,1.33,z1],[x1,1.33,z1],.7)
   if(b0>.02)for(let k=0;k<3;k++){const h=hash(i,k);m.beam('plain',0xc9ab70,[x0+.01*k,1.25,z0-b0],[x0+.03*(h-.5)+.01*k,1.32+.05*h,z0-b0+.09],.004,.004)}}
  m.put('sack',-.3,.8,-.5,1,.9);m.put('crate',.35,.8,-.9,.2,.9)
 }
 // --- prints, and where they lead
 const route=[[27.6,-44.5],[20,-47],[6,-46.5],[-10,-46],[-24,-43],[-37,-42],[-43,-47],[den.x+1,den.z+3]]
 for(let i=1,k=0;i<route.length;i++){const [p,q]=[route[i-1],route[i]],L=Math.hypot(q[0]-p[0],q[1]-p[1]);for(let s=0;s<L;s+=.8,k++){const a=Math.atan2(q[0]-p[0],q[1]-p[1]),x=p[0]+(q[0]-p[0])*s/L+cos(a)*.24*(k%2?1:-1),z=p[1]+(q[1]-p[1])*s/L-sin(a)*.24*(k%2?1:-1);paw(b.at(x,ground(x,z)+.018,z,a+(k%2?-.25:.25)))}}
 for(const [x,z,w,h,s] of [[0,-4.4,6.4,3.6,3],[-3.4,-3.2,3.4,3.2,5],[3.3,-3,3.2,2.8,8],[-1.9,-.9,1.5,1.2,2],[2.6,-.6,1.3,.9,6],[0,-6.4,5,4,9]])boulder(b,den.x+x,ground(den.x+x,den.z+z)+h*.28,den.z+z,w,h,w*.85,{seed:s,a:s,moss:.7})
 boulder(b,den.x,ground(den.x,den.z-2)+2.75,den.z-2,4.8,1.5,3.6,{seed:4,moss:.8});b.panel('plain',0x050505,den.x,ground(den.x,den.z)-.4,den.z-2.35,3.2,2.6)
 yield
 // --- everybody
 const lute=has('lute')?'lute':null
 const folk=makeFolk(kit,[
  {id:'host',x:-3.2,z:-30.4,y:.32,a:0,as:'goodwife',dye:0x7a3f2c,size:.97},
  {id:'shipwright',x:B.x-2.35,z:B.z+1.4,y:B.y,a:-PI/2,as:'elder',pose:'tend',turns:true,holds:[[-1,'plane',.02,-.12,-.05,PI/2,0,0,1]]},
  {id:'cook',x:fry.x-.1,z:fry.z-1.35,y:0,a:0,as:'cook',pose:'tend',turns:true,holds:[[-1,'spoon',0,-.1,-.05,0,.4,0,1.6]]},
  {id:'guide',x:-6.4,z:38.4,y:dockTop-.0,a:0,as:'archer',pose:'sit',sits:.5,dye:0x3f5f4a},
  {id:'fiddler',x:fry.x-1.6,z:fry.z+3.4,y:0,a:PI-.3,as:'sailor',pose:'fiddle',dye:0x5a3a5e,when:(g,n)=>n>.3},
  {id:'dancer',x:fry.x+1.2,z:fry.z+3.2,y:0,a:-.6,as:'maid',pose:'dance',when:(g,n)=>n>.3},
  {id:'eater1',x:fry.x-5.85,z:fry.z+.2,y:0,a:PI/2,as:'merchant',pose:'sit',sits:.5},{id:'eater2',x:fry.x-4.15,z:fry.z-1.2,y:0,a:-PI/2,as:'deckhand',pose:'sit'},{id:'eater3',x:fry.x+5.25,z:fry.z+1.3,y:0,a:-PI/2,as:'docker',pose:'sit',dye:0x2f5d6b},
  {id:'guest',x:5.2,z:-29.95,y:.18,a:-.2,as:'clerk',pose:'sit'},{id:'drinker',x:2.2,z:-36.2,y:.32,a:PI,as:'rover',pose:'sit'}
 ])
 // A neighbour who does not pay.
 const bear=makeBeast('bear',{scale:1.02,seed:4});root.add(bear.group);bear.group.visible=false
 // Fell out of her at breakfast.
 const lost=rowboat(kit,40,60,0,{L:5,B:1.7,paint:0x9b3b28,y:-1.65,oars:false,load:m=>{log(m,[0,.2,-.5],[0,4.6,-.5],.05,{tint:peeled[0]});log(m,[0,1.1,-.45],[.55,1.25,1.7],.03,{tint:peeled[1]});const s=[[0,4.4,-.42],[0,1.2,-.42],[.55,1.35,1.6]];for(let i=0;i<8;i++){const f=u=>{const k=s[0].map((v,j)=>v+(s[1][j]-v)*u),e=s[0].map((v,j)=>v+(s[2][j]-v)*u);return [k,[(k[0]+e[0])/2+.28*sin(PI*u),(k[1]+e[1])/2,(k[2]+e[2])/2],e]},[p,q]=[f(i/8),f((i+1)/8)];for(let j=0;j<2;j++){m.face('canvas',0xd9c8a0,p[j],q[j],q[j+1],p[j+1]);m.face('canvas',0xc9b890,p[j+1],q[j+1],q[j],p[j])}}m.put('fishbasket',.1,.1,.9,1,.6)}})
 return {
  update(o){
   folk.update({t:o.t,g:o.g,camera:o.camera,night:o.night})
   if(o.d<400){for(const f of fleet)f.bob(o.t)}
   const a=-o.t*.16,x=44+26*cos(a),z=52+19*sin(a);lost.bob(o.t);lost.position.x=x;lost.position.z=z;lost.rotation.y=Math.atan2(26*sin(a)*-1,-(19*cos(a)))*1+0;lost.rotation.y=Math.atan2(-(-26*sin(a)*-1),-(19*cos(a)*-1));lost.rotation.z+=.09
   const settled=o.open('settled'),tame=o.open('tame'),here=!settled||tame
   bear.group.visible=here&&o.d<220
   if(bear.group.visible){
    const [bx,bz,ba]=tame?[shed.x+3.6,shed.z-1.6,2.2]:[den.x+.4,den.z+.4,PI],near=Math.hypot(o.eye.x-bx,o.eye.z-bz)
    bear.group.position.set(bx,ground(bx,bz),bz);bear.group.rotation.y=ba
    bear.update(o.t,o.dt,0,tame?{graze:.75}:{rear:near<7?.8:0,graze:near<7?0:.5,look:0},near)
   }
  },
  dispose(){folk.dispose();bear.dispose()}
 }
}
function shingleFish(b,i){
 const L=.5+.16*hash(i,1),h=.36,c=[0x6b7f4a,0x9a8a3e,0x5f7480,0x8a5a3a][i%4]
 b.box('oak',0x8d7a64,0,-h/2,0,.68,h,.02);if(i===7)return
 const n=8,at=(u,e)=>[-L/2+u*L*.84,e*(.02+.075*sin(PI*min(1,u*.9+.06)))*(1+.3*hash(i,2)),.016]
 for(let k=0;k<n;k++)b.face('plain',c,at(k/n,-1),at((k+1)/n,-1),at((k+1)/n,1),at(k/n,1),.8)
 const t=-L/2+L*.84;b.face('plain',c,[t-.02,0,.016],[L/2,-.08,.016],[L/2,.08,.016]);b.round('plain',0x111111,-L/2+.06,.014,.018,.008,.004,.008,8)
}
function paw(b){
 const f=(x,z,w,d)=>b.face('plain',0x1b130d,[x-w,0,z+d],[x+w,0,z+d],[x+w,0,z-d],[x-w,0,z-d]);f(0,0,.075,.07);for(let i=-2;i<=2;i++)f(i*.036,.1-.012*i*i*.6,.014,.02)
}
function ring(b,x,y,z,r){
 const p=Array.from({length:21},(_,i)=>{const a=i*tau/20;return [x,y+r*sin(a),z+r*cos(a)]});b.tube('oak',0x6b4d33,p,.045,7);b.tube('plain',iron,p.map(([a,h,c])=>[a,y+(h-y)*1.07,z+(c-z)*1.07]),.018,6)
 for(let i=0;i<10;i++){const a=i*tau/10;b.beam('oak',peeled[1],[x,y,z],[x,y+r*sin(a),z+r*cos(a)],.035,.05)}b.at(x,y,z,PI/2).tube('oak',0x5b432e,[[0,0,-.14],[0,0,.14]],.085,10)
}
