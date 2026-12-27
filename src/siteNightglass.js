import * as T from 'three'
import {Mason,tau,brass,gilt} from './portsMason.js'
import {band,lathe,moulding,norm,hash} from './timbers.js'
import {curve,shell,plate,boards,ringwall,winder,railing,lancet,bearing,spot,arcs} from './masonry.js'
import {stair,galleries,lens} from '../shared/siteNightglass.js'
import {has} from './props.js'

const {sin,cos,PI,min,max,abs}=Math
const pale=0xfff6ea,rib=0xb4ada4,dark=0x55585c,teal=0x2f7f86,night=0x24485c
const planks=[0x8a6243,0x7b5539,0x946a48,0x805a3e]

function books(b,x,y,z,a,w,rng){
 // A shelf's worth, leaning where one has been taken out.
 const m=b.at(x,y,z,a);let u=-w/2
 while(u<w/2-.05){
  const t=.028+.045*rng(),h=.2+.12*rng(),d=.15+.05*rng(),c=[0x6b2f24,0x2f4a3c,0x3a3f63,0x7a5a2c,0x4a2a3f,0x8c7a55,0x27424c][rng()*7|0]
  if(rng()<.06){u+=.09;continue}
  m.box('canvas',c,u+t/2,0,0,t,h,d,.75);if(rng()<.5)m.box('brass',gilt,u+t/2,h*.72,d/2,t,.012,.003)
  u+=t+.002
 }
}
function shelf(b,a,y,rows,w,rng,r=5.1){
 const m=b.at(0,0,0,a),z=r-.0
 for(const f of [-1,1])m.box('oak',0x5e3f28,f*w/2,y,z-3.6+1.0,.05,rows*.42+.08,.3)
 for(let i=0;i<=rows;i++){m.box('oak',0x6b482e,0,y+i*.42,z-2.6,w,.035,.3);if(i<rows)books(m,0,y+i*.42+.035,z-2.58,0,w-.08,rng)}
}

export function* nightglass({b,root,site,part,palette,rng,ground,lights}){
 const stone='stone'
 // --- footing and front steps
 lathe(b,stone,rib,0,-3.5,0,[[12.4,0],[11.6,3.1],[11.2,3.5],[11.2,3.9],[10.9,4.05],[10.6,4.4],[10.6,4.4]],48)
 plate(b,'pave',0xcfc6b4,7.8,10.6,.9)
 for(let i=0;i<5;i++)b.box(stone,i%2?pale:0xd6cdb9,0,-.2-i*.18,11.0+i*.6,5.2+i*.12,1.1,.75)
 for(const f of [-1,1]){
  b.box(stone,rib,f*2.95,-.6,11.1,.8,1.5,3.2);b.box(stone,pale,f*2.95,.9,11.1,.95,.14,3.35)
  lathe(b,stone,pale,f*2.95,1.04,12.1,[[.34,0],[.34,.08],[.22,.16],[.17,.5],[.26,.62],[.3,.66],[.3,.72],[.0001,.74]],16)
  // Bronze herons hold the porch lamps.
  heron(b.at(f*2.95,1.78,12.1,-f*.5),1.05)
 }
 yield
 // --- the shaft
 const doors=[{a:0,half:.205,y0:.9,y1:3.1,arch:1.15}]
 ringwall(b,stone,pale,{inner:6.95,outer:8.5,top:8.1,y:.4,h:4.2,gaps:doors,insideM:'lime',inside:0xd8cdb8,n:56,caps:false,shade:1.15})
 yield
 shell(b,stone,pale,8.1,4.6,23.4,0,tau,{top:7.55,n:56,shade:1.22,low:1.12});yield
 shell(b,'lime',0xd8cdb8,6.95,4.6,24.9,0,tau,{face:-1,n:56});yield
 for(const [y,r,h] of [[4.4,8.28,.5],[12.2,7.98,.34],[20,7.78,.34]])lathe(b,stone,rib,0,y,0,[[r,0],[r+.12,.06],[r+.12,h-.08],[r,h]],56)
 for(let i=0;i<8;i++){
  const m=b.at(0,0,0,i*tau/8+tau/16)
  // Buttresses, stepped and gabled, with a pinnacle over each.
  for(const [z,w,h,d] of [[8.75,1.15,6.2,1.7],[8.3,1.0,13,1.1],[7.95,.86,19.5,.9]]){
   m.box(stone,rib,0,-.6,z,w,h+.6,d,.8)
   m.face(stone,pale,[-w/2-.05,h,z+d/2+.05],[w/2+.05,h,z+d/2+.05],[w/2+.05,h+.95,z-d/2],[-w/2-.05,h+.95,z-d/2])
   for(const f of [-1,1])m.face(stone,pale,...(f>0?[[w/2+.05,h,z+d/2+.05],[w/2+.05,h,z-d/2],[w/2+.05,h+.95,z-d/2]]:[[-w/2-.05,h,z-d/2],[-w/2-.05,h,z+d/2+.05],[-w/2-.05,h+.95,z-d/2]]))
  }
  if(i%2===0)yield
 }
 // Windows climb the outside at the pace of the stair within.
 for(let k=0;k<17;k++){
  const y=3.6+k*1.2,a=stair.from+(y-1.6)/stair.rise*tau,off=((a/(tau/8)-.5)%1+1)%1
  if(y>21||abs(off-0)<.17||off>.83)continue
  const m=b.at(0,0,0,a),r=8.12-.55*(y-4.6)/18.8
  lancet(m.at(0,0,r-.02),{y,w:.62,h:2.1,glass:k%3===1?'lit':'pane',tint:k%3===1?0x9ad6c8:night,mullion:false})
  // Inside, the same light over the treads.
  const q=b.at(0,0,0,a).at(0,0,6.93,PI);lancet(q,{y,w:.62,h:2.1,glass:'pane',tint:0x9cc4cf,mullion:false,depth:.1})
 }
 yield
 // --- the door
 {
  const m=b.at(0,0,0)
  for(let i=0;i<=16;i++){
   const t=i/16*PI,x=1.72*cos(t),y=3.1+1.32*sin(t)
   if(i<16){const u=(i+1)/16*PI;m.beam(stone,i%2?pale:0xcabfa9,[x*1.09,y+.1*sin(t),8.42],[1.72*1.09*cos(u),3.1+1.42*sin(u),8.42],.34,.5)}
  }
  for(const f of [-1,1]){m.box(stone,pale,f*1.88,.9,8.42,.36,2.25,.5);m.box(stone,rib,f*1.88,3.05,8.42,.5,.2,.62);
   // Doors stand open against the wall inside.
   const d=m.at(f*1.62,0,7.3,f*1.32)
   for(let j=0;j<5;j++)d.box('oak',planks[j%4],-f*(.16+j*.3),.94,0,.29,2.5+.5*sin((j+.5)/5*PI*.5),.09)
   for(const y of [1.3,2.6])d.box('plain',0x24211f,-f*.75,y,.055,1.4,.09,.02)}
  // Over it, the three beasts' star.
  m.round('brass',gilt,0,5.15,8.3,.42,.05,.42,8);const n=8;for(let i=0;i<n;i++){const t=i*tau/n,c=cos(t),s=sin(t),l=i%2?.5:.95;m.beam('brass',gilt,[c*.3,5.6+s*.3-.02,8.46],[c*l,5.6+s*l,8.44],.1,.05)}
 }
 yield
 // --- stair, galleries and floors
 plate(b,'pave',0xb8ae9c,0,6.95,.92)
 for(const [r,c]of[[5.0,0x39454a],[3.4,0xb58a4a],[3.3,0x39454a]])plate(b,'plain',c,r-.09,r,.93)
 winder(b,stone,0xd9cfbd,stair,{each:.2,riser:0xb9ae9a});yield
 const line=[];for(let i=0;i<=132;i++){const t=.055+i/132*(stair.turns-.06),y=stair.y+t*stair.rise,a=stair.from+t*tau;line.push([...spot(a,5.33,y+.1),a,y])}
 const gap=p=>galleries.some(g=>abs(p[4]-g.y)<1.3&&abs(((p[3]-g.a+PI)%tau+tau)%tau-PI)<.3)
 let run=[];for(const p of [...line,null]){if(p&&!gap(p))run.push(p);else{if(run.length>1)railing(b,run,{every:2});run=[]}}
 yield
 for(const [k,g] of galleries.entries()){
  const a0=g.a-1.15,len=2.3
  boards(b,planks,5.34,g.y,{hole:2.5,from:((a0%tau)+tau)%tau,length:len});yield
  // Carried on brackets from the wall and an iron ring.
  for(const t of [.12,.5,.88]){const a=a0+len*t,p=spot(a,5.3,g.y-.12),q=spot(a,2.55,g.y-.12);b.beam('oak',0x5a3d28,p,q,.16,.2);}
  for(const [r,y] of [[2.55,-.1],[5.28,-.1]])b.tube('plain',0x2b2826,arcs(a0,len,20).map(a=>spot(a,r,g.y+y)),.05,7)
  railing(b,arcs(a0,len,22).map(a=>spot(a,2.6,g.y)),{every:2})
  for(const e of [0,1]){const a=a0+len*e;railing(b,[0,.25,.5,.75,1].map(t=>spot(a,2.6+2.65*t,g.y)),{every:1})}
  const m=b.at(0,0,0,g.a)
  if(k===0){// a chart table
   m.at(1.75,g.y,3.6,.5).box('oak',0x6b482e,0,.72,0,1.6,.07,.85);for(const f of [-1,1])for(const e of [-1,1])m.at(1.75,g.y,3.6,.5).round('oak',0x5a3b26,f*.68,0,e*.33,.045,.72,.035,8)
   m.at(1.75,g.y+.795,3.6,.62).box('canvas',0xe8d6ab,0,0,0,1.1,.006,.6);if(has('candle'))m.put('candle',2.3,g.y+.79,3.4,0,1);m.effect('wick',2.3,g.y+1.0,3.4,.03,.06)
  }else if(k===1){for(const t of [-.78,-.42,.42,.78]){const s=b.at(0,0,0,g.a+t);shelfAt(s,g.y,5,1.15,rng)}}
  else if(k===2){
   const t=m.at(-1.5,g.y,3.5,-.45);t.box('oak',0x6b482e,0,.78,0,1.7,.08,.8);for(const f of [-1,1])t.box('oak',0x5a3b26,f*.7,0,0,.1,.78,.7)
   for(let i=0;i<7;i++){const x=-.7+i*.22,r=.05+.05*hash(i,3);lathe(t,'brass',i%2?brass:0xb98a48,x,.86,.12*sin(i*4),[[r,0],[r,.02],[r*.3,.025],[r*.3,.05],[r*.7,.055],[.0001,.06]],12)}
   lathe(t,'brass',gilt,.45,.86,-.2,[[.1,0],[.09,.03],[.03,.05],[.03,.3],[.0001,.32]],12);t.tube('brass',brass,[[.25,1.12,-.35],[.45,1.18,-.2],[.72,1.26,.0]],w=>.028+.012*w,10)
  }else{
   const t=m.at(-1.4,g.y,3.7,-.4);t.box('oak',0x6b482e,0,.25,0,.95,.1,2.0);for(const f of [-1,1])for(const e of [-1,1])t.box('oak',0x5a3b26,f*.42,0,e*.93,.09,e<0?.95:.6,.09)
   t.box('canvas',0xc9bca0,0,.35,0,.88,.14,1.9);t.box('canvas',0x40566b,0,.42,.3,.94,.09,1.36);t.box('canvas',0xeae1ca,0,.49,-.7,.6,.11,.36)
  }
  b.lamp(...spot(g.a+.95,4.9,g.y+2.5),.8);lights.push({...pick(spot(g.a+.95,4.4,g.y+2.2)),power:7})
  yield
 }
 // Underneath the first turn: a panelled wall with stores let into it.
 for(let i=0;i<26;i++){
  const t=.06+i*.0135*1.6,a=stair.from+t*tau,y=stair.y+t*stair.rise-.2;if(y>3.2)break
  b.at(0,0,0,a).box('oak',planks[i%4],0,.92,5.36,.6,y-.92,.06,.7)
 }
 b.lamp(...spot(-.45,5.8,3.9),1);b.lamp(...spot(PI,5.9,4.2),1);lights.push({...pick(spot(-.3,5,3)),power:9},{...pick(spot(PI,4,3.2)),power:9})
 yield
 // --- the lens room
 const L=lens.y
 plate(b,'pave',0xbfb6a4,0,5.34,L+.015);plate(b,'pave',0xbfb6a4,5.2,6.95,L+.015,stair.from-.05,tau-lens.open)
 plate(b,stone,0x8f887b,0,5.34,L-.32,0,tau,{face:-1,shade:.6});plate(b,stone,0x8f887b,5.2,6.95,L-.32,stair.from-.05,tau-lens.open,{face:-1,shade:.6})
 {const from=stair.from-lens.open,pts=arcs(from+.05,lens.open-.1,18).map(a=>spot(a,5.26,L));railing(b,pts.slice(0,-2),{every:2});railing(b,[0,.5,1].map(t=>spot(from+.02,5.3+1.5*t,L)),{every:1})}
 lathe(b,stone,pale,0,22.6,0,[[7.6,0],[7.8,.5],[8.4,1.1],[9.1,1.7],[9.25,1.9],[9.25,2.3],[8.9,2.45],[8.6,2.5]],56);yield
 for(let i=0;i<24;i++)b.at(0,0,0,i*tau/24).box(stone,rib,0,22.75,8.15,.42,1.5,1.0,.7)
 const win=arcs(0,tau,8).slice(1).map(a=>({a:a-tau/16*0,half:.29,y0:L+1.05,y1:L+4.4,arch:1.75}))
 ringwall(b,stone,pale,{inner:7.2,outer:8.35,y:24.9,h:7.9,gaps:win,inside:0xd8cdb8,n:64,shade:1.22});yield
 for(const w of win){
  const m=b.at(0,0,0,w.a),W=7.75*sin(.29)
  // Iron glazing bars, open to the air above the first pane.
  for(let i=-2;i<=2;i++)m.box('plain',0x2b2f31,i*W*.38,w.y0,7.75,.05,3.35+1.55*Math.sqrt(1-(i*.38)**2),.06)
  for(let j=0;j<4;j++)m.box('plain',0x2b2f31,0,w.y0+.02+j*1.12,7.75,2*W,.045,.05)
  m.box(stone,rib,0,w.y0-.2,7.85,2*W+.5,.22,1.5)
 }
 yield
 plate(b,stone,0x9a9386,0,7.2,32.8,0,tau,{face:-1,shade:.55})
 for(let i=0;i<8;i++){const a=i*tau/8+tau/16;b.tube(stone,rib,[spot(a,7.1,30.2),spot(a,5.9,31.7),spot(a,3.4,32.5),spot(a,.6,32.7)],.2,8)}
 lathe(b,stone,pale,0,32.4,0,[[8.35,0],[8.8,.3],[9.15,.45],[9.15,.85],[8.75,.9],[8.75,1.05],[8.62,1.05],[8.62,2.2],[8.72,2.25],[8.72,2.4],[8.2,2.4],[8.2,.92]],56)
 plate(b,'pave',0xb5ac9a,0,8.62,33.31)
 for(let i=0;i<16;i++)b.at(0,0,0,i*tau/16+tau/32).box(stone,rib,0,34.6,8.42,.9,.55,.6)
 yield
 // The ladder to the leads.
 for(const f of [-1,1]){const p=spot(2.75,6.75,L),n=[cos(2.75)*f*.24,0,-sin(2.75)*f*.24];b.tube('plain',0x2b2826,[[p[0]+n[0],L,p[2]+n[2]],[p[0]+n[0],34.3,p[2]+n[2]]],.028,7)}
 for(let y=L+.3;y<34.2;y+=.3){const m=b.at(0,0,0,2.75);m.box('plain',0x2b2826,0,y,6.75,.48,.03,.03)}
 // --- the claws and the glass itself
 // Eight ribs close over the glass and run up into one needle.
 for(let i=0;i<8;i++){
  const m=b.at(0,0,0,i*tau/8),path=curve([[7.85,33.2],[8.05,36],[7.5,40],[6.1,45],[4.3,50.5],[2.5,56],[1.15,61.5],[.35,67]].map(([r,y])=>[0,y,r]),5)
  const n=path.length
  for(let j=0;j<n-1;j++){const k=1-.72*j/n,q=1-.72*(j+1)/n;const [p,o]=[path[j],path[j+1]];band(m,stone,4,(e,f)=>{const c=[[-.3,-.36],[.3,-.36],[.3,.36],[-.3,.36],[-.3,-.36]][e],w=f?q:k,v=f?o:p,N=[[0,0,-1],[1,0,0],[0,0,1],[-1,0,0],[0,0,-1]];return [[c[0]*w,v[1],v[2]+c[1]*w],norm([c[0],.2,c[1]]),e*.2,v[1]/4.7,i%2?pale:0xf2ead9,1.2]})}
  m.tube('brass',gilt,path.map(([x,y,z],j)=>[x,y,z+.44*(1-.72*j/n)]),w=>.075-.04*w,6)
  // Claws reach in to hold the glass above and below.
  for(const [y,r,e] of [[43.6,6.4,1],[50.2,4.35,-1]])m.tube('brass',gilt,curve([[0,y,r],[0,y+e*.2,r-.9],[0,y+e*.9,3.0],[0,y+e*2.0,2.78]]),w=>.14*(1-w)+.03,8)
 }
 for(const [y,r] of [[37.6,7.95],[45,6.1],[53.6,3.3]])b.tube('brass',brass,arcs(0,tau,48).map(a=>spot(a,r,y)),.085,8)
 lathe(b,'brass',gilt,0,65.6,0,[[.62,0],[.7,.3],[.34,.8],[.5,1.4],[.26,1.9],[.12,3.4],[.3,3.6],[.32,3.85],[.1,4.05],[.05,6.4],[.0001,6.6]],16)
 yield
 // The telescope on the roof.
 {const m=b.at(...spot(1.2,5.6,33.3),1.2);lathe(m,'brass',brass,0,0,0,[[.42,0],[.42,.05],[.12,.12],[.09,.9],[.15,1.02],[.0001,1.05]],16);m.tube('brass',0xc08a45,[[0,1.02,-.85],[0,1.22,.1],[0,1.42,1.05]],w=>w<.3?.09:w<.65?.115:.15,16);m.tube('brass',gilt,[[0,1.39,.95],[0,1.44,1.12]],.18,16)}

 // --- moving parts: the great orrery in the well
 const rings=[]
 const orrery=(draw,y)=>{const o=part(draw,0,y,0);o.userData.moves=true;rings.push(o);return o}
 lathe(b,stone,rib,0,.9,0,[[1.6,0],[1.6,.2],[1.35,.3],[1.2,.9],[1.4,1.05],[1.4,1.2],[.0001,1.22]],24)
 lathe(b,'brass',brass,0,2.1,0,[[.5,0],[.24,.25],[.12,.5],[.09,8],[.09,19.6],[.0001,19.7]],14)
 for(const [i,[y,r,c,n]] of [[4.6,1.9,gilt,2],[8.4,1.55,0xb7c3c4,1],[12.3,2.05,gilt,3],[16.3,1.5,0xb98a48,2],[19.8,1.8,0xb7c3c4,1]].entries()){
  orrery(m=>{
   m.tube('brass',i%2?0x9fb0b2:brass,arcs(0,tau,56).map(a=>spot(a,r,.0)),.035,8)
   for(let j=0;j<4;j++){const a=j*tau/4;m.tube('brass',brass,[spot(a,.1),spot(a,r)],.018,6)}
   for(let j=0;j<n;j++){const a=j*tau/n+i,s=.13+.12*hash(i,j);lathe(m,'brass',c,...spot(a,r,-s),[[.0001,0],[s*.7,s*.3],[s,s],[s*.7,s*1.7],[.0001,2*s]],18);if(j===0&&i%2===0){m.tube('brass',gilt,arcs(0,tau,24).map(t=>{const p=spot(a,r);return [p[0]+s*1.8*cos(t),s*.5*sin(t),p[2]+s*1.8*sin(t)]}),.012,6)}}
  },y)
 }
 yield
 // The three dials: a bronze beast on a turntable, facing where it is told to.
 const beasts=site.dials.map((d,i)=>{
  const p=spot(2.2+i*tau/3,2.5,L)
  lathe(b,stone,rib,p[0],L,p[2],[[.62,0],[.62,.12],[.46,.2],[.4,.82],[.56,.94],[.56,1.02],[.0001,1.03]],24)
  for(let j=0;j<8;j++){const a=bearing(site,j*45);b.box('brass',j?brass:gilt,p[0]+.48*sin(a),L+1.03,p[2]+.48*cos(a),.05,.012,.05)}
  const o=part(m=>{lathe(m,'brass',brass,0,0,0,[[.4,0],[.4,.05],[.0001,.06]],24);m.beam('brass',gilt,[0,.03,.2],[0,.03,.52],.07,.03);[bear,sturgeon,heron][i](m.at(0,.06,0),i===2?.55:.5)},p[0],L+1.03,p[2])
  o.userData.moves=true
  return {o,d,a:null}
 })
 // The lens itself, a stack of cut rings that takes the light when it wakes.
 lathe(b,'brass',brass,0,L,0,[[1.5,0],[1.5,.25],[1.1,.4],[.7,1.2],[.9,1.45]],28)
 const glassy=new T.MeshStandardMaterial({name:'Nightglass lens',color:0xbfe6e4,roughness:.06,metalness:.15,transparent:true,opacity:.62,emissive:0x7fe8dc,emissiveIntensity:.1,side:T.DoubleSide})
 const prof=[[.001,0],[.62,0]];for(let i=0;i<=22;i++){const t=i/22,r=.72+.36*Math.sin(PI*t)**.6+(Math.abs(t-.5)<.14?.12*(1-((t-.5)/.14)**2):0),y=.1+t*3.1;prof.push([r,y],[r+.085,y+.085])}prof.push([.6,3.35],[.001,3.35])
 for(let i=0;i<6;i++){const a=i*tau/6;b.tube('brass',brass,[spot(a,.8,L+1.45),spot(a,1.28,L+1.7),spot(a,1.3,L+4.3),spot(a,.8,L+4.75)],.035,8)}
 lathe(b,'brass',brass,0,L+4.7,0,[[1.0,0],[1.02,.08],[.7,.2],[.3,.42],[.12,.8],[.0001,.85]],24)
 const lg=new T.Mesh(new T.LatheGeometry(prof.map(([r,y])=>new T.Vector2(r,y)),32),glassy);lg.position.y=L+1.4;lg.renderOrder=3;root.add(lg)
 const orbM=new T.MeshStandardMaterial({name:'Nightglass',color:0x86c9cc,roughness:.08,metalness:.35,emissive:0x8ff5e6,emissiveIntensity:.05})
 const orb=new T.Mesh(new T.SphereGeometry(2.9,48,32),orbM);orb.position.y=46.9;orb.castShadow=true;root.add(orb)
 for(let i=0;i<4;i++)b.lamp(...spot(i*tau/4+.4,6.4,L+3.3),1);lights.push({x:0,y:L+3,z:0,power:14,colour:0xffc07a},{x:0,y:36,z:5,power:8,colour:0x9ffbe9,on:g=>!!g.w.province.sites?.open['nightglass.light']})
 b.lamp(...[2.95*-1,3.9,12.3],.9,{glow:3})
 let lit=0
 const face=(a,to,dt)=>a==null?to:a+Math.atan2(sin(to-a),cos(to-a))*(1-Math.exp(-3*dt))
 return {
  update({dt,t,night:dusk,open,read}){
   rings.forEach((o,i)=>{o.rotation.y=t*(.05+.021*i)*(i%2?-1:1);o.rotation.x=.16*sin(i*2);o.rotation.z=.12*cos(i*3)})
   for(const q of beasts){q.a=face(q.a,bearing(site,read(q.d.id)*45),dt);q.o.rotation.y=q.a}
   lit=T.MathUtils.damp(lit,open('light')?1:0,.7,dt)
   glassy.emissiveIntensity=.06+lit*(1.1+.12*sin(t*1.7))
   orbM.emissiveIntensity=.03+.12*dusk+lit*(1.4+2.6*dusk)
  },
  dispose(){for(const m of [glassy,orbM])m.dispose()}
 }
}
const pick=([x,y,z])=>({x,y,z})
function shelfAt(s,y,rows,w,rng){
 for(const f of [-1,1])s.box('oak',0x5e3f28,f*w/2,y,4.95,.05,rows*.42+.12,.3)
 s.box('oak',0x4e3421,0,y,5.09,w,rows*.42+.1,.03)
 for(let i=0;i<=rows;i++){s.box('oak',0x6b482e,0,y+i*.42,4.95,w,.035,.3);if(i<rows)books(s,0,y+i*.42+.035,4.94,PI,w-.1,rng)}
}

// Small bronzes, each a few swept forms.
export function heron(b,k=1,m='brass',c=0x7f9a86){
 const p=(...q)=>q.map(v=>v.map(n=>n*k))
 for(const f of [-1,1]){b.tube(m,c,p([f*.05,0,0],[f*.045,.3,.02],[f*.04,.62,-.03]),.014*k,6);for(const t of [-.5,0,.5])b.tube(m,c,p([f*.05,.01,0],[f*.05+.09*sin(t),.008,.1*cos(t)]),.009*k,5)}
 b.tube(m,c,p([0,.6,-.34],[0,.68,-.16],[0,.78,.02],[0,.86,.12]),w=>(.03+.1*Math.sin(PI*min(1,w*.95+.05)))*k,12)
 b.tube(m,c,p([0,.84,.1],[0,.98,.2],[0,1.14,.14],[0,1.28,.16],[0,1.36,.22]),w=>(.05-.022*w)*k,9)
 b.tube(m,c,p([0,1.36,.18],[0,1.37,.27]),w=>(.045-.01*w)*k,9);b.tube('brass',gilt,p([0,1.365,.27],[0,1.34,.5]),w=>(.02*(1-w)+.002)*k,7)
 b.tube(m,c,p([0,1.38,.2],[0,1.4,.05],[0,1.36,-.08]),w=>(.014*(1-w)+.002)*k,5)
}
function bear(b,k=1,m='brass',c=0x8a6a45){
 const p=(...q)=>q.map(v=>v.map(n=>n*k))
 b.tube(m,c,p([0,.5,-.5],[0,.6,-.25],[0,.63,.05],[0,.62,.32]),w=>(.13+.13*sin(PI*min(1,w*.8+.15)))*k,14)
 b.tube(m,c,p([0,.62,.3],[0,.62,.52],[0,.55,.72]),w=>(.15-.07*w)*k,12);b.tube(m,c,p([0,.54,.68],[0,.5,.82]),w=>(.07-.02*w)*k,9)
 for(const f of [-1,1]){b.round(m,c,f*.1*k,.72*k,.5*k,.04*k,.06*k,.03*k,8);for(const z of [-.38,.24])b.tube(m,c,p([f*.13,.5,z],[f*.15,.25,z+.03],[f*.15,.05,z],[f*.15,.03,z+.12]),w=>(.095-.03*w)*k,9)}
}
function sturgeon(b,k=1,m='brass',c=0x6f8f93){
 const p=(...q)=>q.map(v=>v.map(n=>n*k))
 b.tube('brass',brass,p([0,0,0],[0,.3,0]),.03*k,8)
 b.tube(m,c,p([.1,.42,-.78],[-.05,.4,-.45],[.03,.4,-.05],[0,.4,.35],[0,.38,.62],[0,.36,.86]),w=>(w<.85?.03+.12*sin(PI*min(1,w*.82+.14)):.05*(1-w)/.15+.012)*k,12)
 for(let i=0;i<9;i++){const z=-.5+i*.12;b.face(m,0xa7bdbc,[-.015*k,.5*k,z*k-.05*k],[.015*k,.5*k,z*k-.05*k],[0,(.57-.004*i*i)*k,z*k])}
 for(const f of [-1,1]){b.face(m,c,[f*.1*k,.36*k,.35*k],[f*.32*k,.3*k,.16*k],[f*.1*k,.36*k,.14*k]);b.face(m,c,[f*.1*k,.36*k,.14*k],[f*.32*k,.3*k,.16*k],[f*.1*k,.36*k,.35*k])}
 for(const e of [1,-1]){b.face(m,c,...(e>0?[[.1*k,.42*k,-.72*k],[.14*k,.78*k,-1.0*k],[.09*k,.42*k,-.86*k]]:[[.09*k,.42*k,-.86*k],[.14*k,.78*k,-1.0*k],[.1*k,.42*k,-.72*k]]));b.face(m,c,...(e>0?[[.09*k,.44*k,-.86*k],[.12*k,.22*k,-.95*k],[.1*k,.42*k,-.72*k]]:[[.1*k,.42*k,-.72*k],[.12*k,.22*k,-.95*k],[.09*k,.44*k,-.86*k]]))}
}

