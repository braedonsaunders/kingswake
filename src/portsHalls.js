import {sides,soot,oak,honey,iron,brass,granite,tau} from './portsMason.js'
import {streetRandom} from '../shared/streets.js'
import {plan,relief,riddles} from '../shared/quayRooms.js'
import {shell} from './portsInn.js'
import {kinds,hanging,between} from './portsInnLooks.js'
import {fielded} from './portsTrades.js'
import {wrought,worn} from './portsIronwork.js'
import {moulding,lathe,band,scale} from './timbers.js'
import {picture,rug} from './prints.js'
import {has,high} from './props.js'

// The other big building on the quay, with its doors open. What stands where is
// settled in shared/quayRooms.js. Whatever moves is in quayRooms.js next door.
const {cos,sin,PI,floor,max,min,abs,round}=Math,walnut=0x5b3a26,elm=0xb8854f,pale=0xd8b483,paper=0xf4ecd8
const looks={
 lake:{...kinds.cabin,wain:0x35505f,cap:0xe3d3ae,chalk:0xe6dac0,lamp:'lanterns',art:'charts',boards:[0x8a6242,0x94694a]},
 grand:{...kinds.royal,chalk:0x3f5563,lamp:'lanterns',art:'charts'},
 boats:{...kinds.log,lamp:'lanterns',art:'paddles'},
 scales:{...kinds.cellar,beam:0x5a402b,sky:0x7a5a3c,lamp:'none',art:'tools'},
 press:{...kinds.cabin,wain:0x4b3b33,chalk:0xe9e2cf,lamp:'lanterns',art:'none'},
 glass:{...kinds.brick,brick:0xcdbcab,boards:[0x9c9186,0x877c72],lamp:'none',art:'none'},
 finds:{...kinds.marsh,lamp:'lanterns',art:'none'}
}
const turned=[[.07,0],[.085,.03],[.08,.08],[.055,.12],[.05,.2],[.085,.3],[.095,.38],[.065,.46],[.055,.5],[.08,.56],[.08,.7]]
const legs=(b,X,Z,h,xs=[-1,1])=>{const k=h/.7;for(const x of xs)for(const f of sides)lathe(b,'oak',oak,x*X,0,f*Z,turned.map(([r,y])=>[r,y*k]),12)}
const edge=[[-.03,-.04],[.03,-.04],[.045,-.02],[.045,.01],[.03,.035],[-.03,.035]]
// The posts along the back wall, and the middle of each space between them.
const bays=w=>{const n=max(3,floor(w/2.21));return Array.from({length:n},(_,i)=>(w-.86)*((i+.5)/n-.5))}
// A moulded edge right round, mitred at the corners.
const rim=(b,m,c,x,y,z,w,d,profile)=>{
 const X=w/2,Z=d/2,ring=(o,h)=>[[x-X-o,y+h,z+Z+o],[x+X+o,y+h,z+Z+o],[x+X+o,y+h,z-Z-o],[x-X-o,y+h,z-Z-o]]
 for(let k=0;k<profile.length;k++){
  const [o,h]=profile[k],[O,H]=profile[(k+1)%profile.length],p=ring(o,h),q=ring(O,H),l=Math.hypot(O-o,H-h),up=(O-o)/l,out=(H-h)/l
  for(let i=0;i<4;i++){const j=(i+1)%4;b.face(m,c,p[i],p[j],q[j],q[i],out<-.5||up>.5?.7:up<-.5?1:.9)}
 }
}
// A plain board table on four legs.
const table=(b,x,z,w,d,h,c=honey)=>{
 const m=b.at(x,0,z);m.box('oak',c,0,h-.055,0,w,.055,d);rim(m,'oak',c,0,h-.03,0,w,d,edge)
 m.box('oak',walnut,0,h-.19,0,w-.16,.135,d-.14);legs(m,w/2-.12,d/2-.11,h-.19);return m
}
const crate=(b,x,y,z,w,h,d,c=0xa47c50)=>{
 b.box('oak',c,x,y,z,w,h,d)
 for(const f of sides){b.box('oak',honey,x+f*(w/2-.03),y,z,.075,h+.004,d+.024);b.panel('oak',honey,x,y+h*.42,z+d/2+.01,w-.12,.08)}
}
export function hall(b,p,l,stage){
 const {w,d}=p,q=plan(l.port.id,w,d),ceiling=p.hall.ceiling,look=q.kind==='lake'&&l.port.id==='crown'?looks.grand:looks[q.kind]
 shell(b,l,{w,d,door:q.door,ceiling},look,stage)
 if(!stage)return
 const o={q,l,look,ceiling,w,d,X:w/2-.36,Z:d/2-.35,rng:streetRandom(p.seed^70921),id:l.port.id}
 if(stage===1){
  // Two leaves, folded back against the wall. They have not been shut for years.
  for(const f of sides){
   const m=b.at(f*(q.door/2+.13),.02,o.Z-.075,PI),n=6,L=1.27
   for(let i=0;i<n;i++)m.box('oak',l.dye,-f*(i+.5)*L/n,0,0,L/n-.008,2.42,.05,.8+.07*sin(i*3.1))
   for(const y of [.34,1.98]){m.box('oak',oak,-f*L/2,y,.045,L-.06,.16,.04);m.box('plain',iron,-f*L*.42,y+.055,.072,L*.8,.05,.012)}
   m.beam('oak',oak,[-f*.12,.5,.045],[-f*(L-.12),1.98,.045],.13,.035)
  }
  rooms[q.kind][0](b,o)
 }else{
  if(look.lamp!=='none')hanging(b.at(0,0,q.kind==='lake'||q.kind==='finds'?-.5:.5),look,ceiling,w*(q.kind==='lake'?.36:.6))
  if(look.art!=='none')for(const f of sides)if(!(q.kind==='boats'&&f===q.f)&&!(q.kind==='scales'))between(b.at(f*(w/2-.35),0,0,-f*PI/2),look,f,l,p.seed,.03)
  rooms[q.kind][1](b,o)
 }
}
const framed=(b,name,x,y,z,w,h)=>{
 picture(b,name,x,y,z+.012,w,h);const pr=[[-.02,-.03],[.03,-.03],[.045,-.01],[.03,.03],[-.02,.03]]
 for(const f of sides){moulding(b,'oak',walnut,[[x-w/2-.03,y+f*h/2,z+.01],[x+w/2+.03,y+f*h/2,z+.01]],[0,0,1],pr);moulding(b,'oak',walnut,[[x+f*w/2,y-h/2-.03,z+.01],[x+f*w/2,y+h/2+.03,z+.01]],[0,0,1],pr,{up:[1,0,0]})}
}
// --- Where the whole lake lies on a table ------------------------------------
function lake(b,{q,Z,X}){
 const t=b.at(q.table.x,0,q.table.z),W=relief.w,D=relief.d
 t.box('plain',0x140d09,0,.8,0,W+.1,.05,D+.1)
 rim(t,'oak',0x7b4c2c,0,.93,0,W+.05,D+.05,[[-.035,-.1],[.09,-.1],[.105,-.07],[.105,-.01],[.075,.02],[.03,.03],[-.01,.02],[-.035,-.02]])
 t.box('oak',walnut,0,.6,0,W+.06,.23,D+.06)
 for(const f of sides){const m=t.at(0,0,f*(D/2+.03),f>0?0:PI);for(let i=0;i<6;i++)fielded(m,0x7d5334,(i-3)*.72+.04,(i-2)*.72-.04,.62,.81,.004,.04)}
 legs(t,W/2-.06,D/2-.06,.62,[-1,0,1])
 for(const f of sides)moulding(t,'oak',oak,[[-W/2+.06,.13,f*(D/2-.06)],[W/2-.06,.13,f*(D/2-.06)]],[0,0,1],[[-.035,-.03],[.035,-.03],[.035,.03],[-.035,.03]])
 // A chest of two dozen shallow drawers, for the sheets it was made from.
 const c=q.chest,m=b.at(c.x,0,c.z),n=round(c.w/1.02),s=c.w/n
 m.box('oak',walnut,0,.06,0,c.w,.92,c.d);rim(m,'oak',honey,0,1,0,c.w,c.d,edge);m.box('oak',honey,0,.965,0,c.w,.045,c.d)
 for(let i=0;i<n;i++)for(let j=0;j<6;j++){
  const x=(i+.5)*s-c.w/2,y=.11+j*.142
  fielded(m,j%2?0x8a5c38:0x80532f,x-s/2+.02,x+s/2-.02,y,y+.128,c.d/2+.002,.018)
  for(const f of sides)m.round('brass',brass,x+f*s*.28,y+.045,c.d/2+.03,.013,.026,.013,8)
  m.panel('lime',paper,x,y+.045,c.d/2+.034,.15,.042)
 }
 // A globe in its cradle, with a good deal of it still to be filled in.
 const g=b.at(q.globe.x,0,q.globe.z);lathe(g,'oak',oak,0,0,0,[[.3,0],[.32,.04],[.2,.08],[.06,.12],[.05,.4],[.09,.46]],16)
 const R=.36,Y=.98,P=(u,v,r=R)=>{const a=u*tau,e=(v-.5)*PI;return [r*cos(e)*cos(a),Y+r*sin(e),r*cos(e)*sin(a)]}
 for(let j=0;j<14;j++)for(let i=0;i<28;i++){
  const u=i/28,v=j/14,u1=(i+1)/28,v1=(j+1)/14,h=sin(u*tau*2+1.3)*cos(v*7)+.7*sin(u*tau*3-v*9)+.4*sin(u*tau*7+v*17),c=h>.45?(j<2||j>11?0xefe6d0:0xb59a63):0x7d8f86
  if(j===0)g.face('lime',c,P(u,v),P(u1,v1),P(u,v1),null,1);else g.face('lime',c,P(u1,v),P(u,v),P(u,v1),P(u1,v1),1)
 }
 const ring=(a,r)=>Array.from({length:33},(_,i)=>{const t=i/32*tau;return a?[r*cos(t),Y+r*sin(t),0]:[r*cos(t),Y,r*sin(t)]})
 g.tube('brass',brass,ring(1,.395),.012,6);g.tube('oak',honey,ring(0,.42),.026,8)
 for(let i=0;i<4;i++){const a=(i+.5)/4*tau;g.tube('oak',oak,[[.42*cos(a),Y-.02,.42*sin(a)],[.3*cos(a),.62,.3*sin(a)],[.05*cos(a),.42,.05*sin(a)]],.02,7)}
}
function lakeSmall(b,{q,Z,l,w}){
 const c=b.at(q.chest.x,0,q.chest.z),W=q.chest.w
 rug(b,'faded',0,.014,.95,2.2,3.1)
 c.put('scrolls',-W*.36,1.03,0,.3,1);c.put('tomes',-W*.2,1.03,.02,1.2,1);c.put('compass',-W*.08,1.03,.05,.4,1.5);c.put('books',W*.1,1.03,0,.1,.9);c.put('candelabra',W*.22,1.03,-.05,0,1);c.put('scrolls',W*.36,1.03,0,2,.9)
 c.effect('wick',W*.22,1.42,-.05,.03,.07)
 const y=1.98,z=-Z+.045
 for(const [i,x] of bays(w).entries())framed(b,i%2?'pilot':'chart',x,y+(i%2?-.05:.03),z,i%2?1.1:1.3,i%2?1.1:1.3)
 // A sounding line, and the lead it was done with.
 b.put('coil',-q.f*(w/2-.85),.012,-Z+.5,.5,.8);b.put('stool',q.f*2.9,.012,1.1,.4,1)
 const t=b.at(q.table.x,0,q.table.z)
 for(const f of sides){const m=t.at(0,0,f*(relief.d/2+.062),f>0?0:PI);m.panel('brass',brass,0,.655,.02,.62,.105);m.panel('plain',0x3a2a18,0,.7,.022,.5,.012);m.panel('plain',0x3a2a18,0,.68,.022,.34,.008)}
}
// --- Where boats are built, one plank at a time ---------------------------------
const hull=(m,L,B,D,colour,z=0)=>{
 // Half a boat, sawn down the middle and put up on the wall.
 const n=16,k=5,P=(i,j)=>{const t=i/n,s=sin(PI*min(1,t*1.04))**.62*(t>.96?.7:1),u=j/k*PI/2,sheer=.18*(2*t-1)**2;return [(t-.5)*L,-D*(cos(u))**.8*(.55+.45*s)+sheer*D,z+B*s*sin(u)**.7]}
 for(let i=0;i<n;i++)for(let j=0;j<k;j++)m.face('oak',j<2?0x7a3b2c:colour,P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1),.8+.06*j)
}
function boats(b,{q,X,Z,w,l,ceiling}){
 const c=b.at(q.boat.x,0,q.boat.z)
 // Cradles, cut to her shape.
 for(const x of [-1.55,0,1.5]){
  c.box('oak',oak,x,0,0,.12,.14,1.24);for(const f of sides){c.box('oak',oak,x,.1,f*.5,.1,.46,.1);c.beam('oak',honey,[x,.56,f*.55],[x,.36,f*.12],.09,.1)}
  c.box('oak',honey,x,.13,0,.1,.2,.2)
 }
 // The bench, with the light from the window on it.
 const s=q.bench,m=b.at(s.x,0,s.z,-q.f*PI/2),W=s.d
 m.box('oak',elm,0,.79,0,W,.085,s.w-.06);rim(m,'oak',elm,0,.835,0,W,s.w-.06,edge)
 for(const f of sides)for(const k of sides)m.box('oak',oak,f*(W/2-.2),0,k*.24,.12,.79,.12)
 m.box('oak',oak,0,.2,0,W-.3,.04,.54);m.box('oak',walnut,0,.62,.2,W-.4,.16,.05)
 m.box('oak',0x7d5334,W/2-.07,.86,.12,.05,.075,.12)
 // The steam box: planks go in stiff at one end and come out polite.
 const t=b.at(q.steam.x,0,q.steam.z)
 for(const k of [-1.1,0,1.1]){t.box('oak',oak,0,0,k,.48,.05,.09);for(const f of sides)t.beam('oak',oak,[f*.2,.04,k],[f*.14,.86,k],.07)}
 t.box('oak',0x9a7450,0,.86,0,.36,.32,2.9);for(const k of [-1.3,-.65,0,.65,1.3])t.box('plain',iron,0,.852,k,.376,.336,.035)
 t.box('canvas',0xcbbd9b,0,.9,1.47,.3,.24,.07);t.tube('brass',wrought,[[0,.5,.4],[0,.7,.4],[0,.87,.4]],.035,8)
 // Stock overhead, laid across the beams to dry.
 for(let i=0;i<9;i++)b.box('oak',[pale,0xc9a06a,0xd0a878][i%3],(i%2?.3:-.4),ceiling-.33+.045*(i%2),-Z+.42+i*.155,w*.74,.04,.14,.9)
 for(const f of sides)for(const k of [-2.3,-1])b.tube('brass',iron,[[f*w*.3,ceiling-.1,k],[f*w*.3,ceiling-.37,k-.03],[f*w*.3,ceiling-.38,k+.06]],.012,5)
 // Half models of everything that has gone out of that door.
 for(const [i,x] of bays(w).slice(0,3).entries()){const y=1.78+.1*(i%2),h=b.at(bays(w)[i+(bays(w).length>4?1:0)],y,-Z+.05);h.box('oak',walnut,0,-.3,0,1.5,.42,.03);hull(h,1.3,.17,.2,[0xe9dcc0,l.dye,0xd9b98a][i],.02)}
 if(q.horse){const h=b.at(q.horse.x,0,q.horse.z);for(const f of sides){h.box('oak',honey,f*.55,.55,0,.1,.1,.62);for(const k of sides)h.beam('oak',oak,[f*.55,.56,k*.2],[f*.62,0,k*.27],.07)}for(let i=0;i<3;i++)h.box('oak',[pale,elm,0xc9a06a][i],.05*i,.65+i*.035,-.1+.1*i,1.7,.032,.2)}
}
const curl=(b,x,y,z,a,r,n=2)=>{const pts=[];for(let i=0;i<=n*8;i++){const t=i/8*tau,k=r*(1-.35*i/(n*8));pts.push([.022*i/8,r+k*sin(t),k*cos(t)])}const m=b.at(x,y,z,a);let last
 for(const p of pts){const e=[[p[0],p[1],p[2]],[p[0]+.026,p[1],p[2]]];if(last)m.face('oak',0xe2c293,last[0],last[1],e[1],e[0]),m.face('oak',0xd9b480,last[1],last[0],e[0],e[1]);last=e}}
function boatsSmall(b,{q,X,Z,rng,ceiling}){
 const s=b.at(q.bench.x,0,q.bench.z,-q.f*PI/2),W=q.bench.d
 s.put('vice',-W/2+.2,.875,.1,0,.8);s.put('hammer',-.5,.875,-.24,1.4,1,null,0,PI/2);s.put('can',W/2-.24,.875,-.2,.4,.8);s.put('hatchet',.2,.24,.05,1,1,null,0,PI/2);s.put('plane',.62,.24,0,.3,.9);s.put('bucket',-.7,.24,0,0,.75);s.put('candle',-W/2+.3,.875,-.25,0,1)
 s.effect('wick',-W/2+.3,1.03,-.25,.03,.07)
 // Tools on the wall, each with its own outline chalked behind it.
 const m=b.at(q.f*(X-.0),0,q.bench.z,-q.f*PI/2);m.box('oak',0x6d4a30,0,1.42,.02,1,.07,.04);m.box('oak',0x6d4a30,0,1.94,.02,1,.07,.04)
 for(const [i,n] of ['saw','hammer','trowel','hatchet'].entries())if(has(n)){const x=-.36+i*.24;m.tube('brass',iron,[[x,1.97,.03],[x,1.98,.09]],.008,5);m.put(n,x,1.93-high(n)*(n==='saw'?.9:1),.08,n==='saw'?PI/2:0,n==='saw'?.9:1)}
 for(let i=0;i<46;i++){const a=rng()*6.3,r=.3+rng()*1.1;curl(b,q.bench.x-q.f*(.3+rng()*.9),.012,q.bench.z+(rng()-.5)*2.4,a,.016+.02*rng(),1+rng()*1.6)}
 for(let i=0;i<7;i++)curl(s,(rng()-.5)*W*.8,.875,(rng()-.5)*.3,rng()*6,.018+.012*rng(),2)
 {const x=q.bench.x-q.f*.12,z=q.bench.z+.35;b.cord([[x,ceiling-.08,z],[x,2.42,z]],.006);b.lamp(x,2.42,z,.85,{a:.4,glow:1.9})}
 const t=b.at(q.steam.x,0,q.steam.z);t.put('stockpot',0,.32,.4,0,1);t.put('brazier',0,-.35,.4,0,.62);t.effect('halo',0,.4,.4,.9);t.fire(0,.28,.4,.26,.16,{n:2,depth:.8,sparks:false})
 b.put('barrel',-q.f*(X-.5),.012,Z-.62,0,.85);b.put('coil',-q.f*(X-.5),.75,Z-.62,1,.7);b.put('bucket',q.f*(X-.4),.012,1.35,.5,1);b.put('bucket',q.f*(X-.75),.012,1.5,1.5,.9)
 // Oars against the back wall, and one that was a mistake.
 for(let i=0;i<4;i++){const x=q.boat.x+(i-1.5)*.23+(i>1?2.6:-2.6);b.tube('oak',0xc79a62,[[x,.1,-Z+.32],[x+.02,1.4,-Z+.16],[x+.03,2.5,-Z+.06]],t=>.028-.006*t,8);b.box('oak',i===3?0xb8442e:0xc79a62,x-.002,.02,-Z+.33,.15,.62,.025)}
}
// --- Where things are weighed ------------------------------------------------------
function scales(b,{q,X,Z,w,ceiling,l}){
 const c=b.at(q.beam.x,0,q.beam.z)
 c.box('oak',walnut,0,0,0,q.beam.w,.1,q.beam.d);c.box('oak',0x7d5334,0,.1,0,q.beam.w-.12,.055,q.beam.d-.1)
 for(const f of sides)c.box('plain',iron,f*(q.beam.w/2-.18),.004,0,.05,.106,q.beam.d+.01)
 lathe(c,'oak',0x7a5030,0,.155,0,[[.2,0],[.21,.04],[.17,.08],[.12,.12],[.1,.2],[.13,.3],[.14,.36],[.09,.44],[.075,.55],[.068,1.6],[.085,1.68],[.075,1.74],[.1,1.8],[.1,1.86],[.0001,1.88]],20)
 for(const y of [.62,1.8])lathe(c,'brass',brass,0,y,0,[[.08,0],[.105,.01],[.105,.05],[.08,.06]],20)
 for(const f of sides)c.tube('brass',wrought,[[f*.06,2,.0],[f*.075,2.14,0],[f*.04,2.24,0]],.018,7)
 // A bench for the four of them, each in the hollow it has worn.
 const s=b.at(q.bench.x,0,q.bench.z)
 s.box('oak',elm,0,.44,0,q.bench.w,.06,q.bench.d);rim(s,'oak',elm,0,.47,0,q.bench.w,q.bench.d,edge)
 for(const f of sides){s.box('oak',oak,f*(q.bench.w/2-.16),0,0,.1,.44,q.bench.d-.1)}s.box('oak',oak,0,.16,0,q.bench.w-.4,.08,.06)
 for(let i=0;i<4;i++)lathe(s,'plain',0x2a1d13,(i-1.5)*.45,.501,0,[[.0001,0],[.1+.012*i,.001],[.115+.012*i,.004]],18)
 // The counter, where it is written down.
 const n=b.at(q.counter.x,0,q.counter.z),W=q.counter.w;n.box('oak',0x6d4a30,0,.03,0,W,.93,q.counter.d-.04)
 for(let i=0;i<3;i++)fielded(n,0x7d5637,(i-1.5)*W/3+.05,(i-.5)*W/3-.05,.14,.86,q.counter.d/2-.018,.06)
 n.box('oak',elm,0,.96,0,W+.05,.05,q.counter.d);rim(n,'oak',elm,0,.985,0,W+.05,q.counter.d,edge)
 // Shelves right along the back, and marks on the wall for how tall you were.
 for(const y of [1.5,2.05]){b.box('oak',honey,0,y,-Z+.17,w*.52,.045,.3);for(const k of [-1,0,1])b.beam('oak',oak,[k*w*.23,y,-Z+.28],[k*w*.23,y-.24,-Z+.03],.05)}
 const e=b.at(-q.f*(X-.03),0,1.96,q.f*PI/2);e.box('oak',0xd8c49a,0,.4,0,.17,1.75,.03);for(let i=0;i<22;i++)e.panel('plain',0x3a2a1c,-.03+(i%4?0:.02),.5+i*.075,.017,i%4?.05:.1,.008)
}
function scalesSmall(b,{q,X,Z,w,rng,ceiling}){
 const n=b.at(q.counter.x,0,q.counter.z),W=q.counter.w
 n.put('scale',-W*.3,1.02,0,0,1);n.put('tomes',.1,1.02,.02,.5,1);n.put('candlestick',W*.24,1.02,-.05,0,1.3);n.put('scrolls',W*.36,1.02,0,.4,.7);n.effect('wick',W*.24,1.33,-.05,.03,.07);n.effect('halo',W*.24,1.36,0,1.3)
 const h=b.at(q.heap.x,0,q.heap.z);h.put('sack',-.4,.012,-.3,.3,1);h.put('sack',.3,.012,-.35,1.4,.95);h.put('sack',.0,.5,-.35,2.2,.85);h.put('barrel',.35,.012,.3,0,.95);h.put('keg',-.35,.012,.32,1,.75);h.put('grain',-.36,.68,.3,.6,.62);h.put('pumpkin',.35,.84,.3,1,.9)
 if(q.heap2){const g=b.at(q.heap2.x,0,q.heap2.z);crate(g,0,.012,-.3,.95,.62,.6);crate(g,.05,.64,-.3,.7,.42,.46,0xb58d5c);g.put('basket',0,1.07,-.3,.4,1.5);g.put('barrel',.1,.012,.4,.4,.8);g.put('cheese',.1,.72,.4,1,1)}
 for(const [j,y] of [1.545,2.095].entries())for(let i=0,k=floor(w*.5/.36);i<k;i++){if(rng()<.16)continue;const m=['jar','bottle','jug','box','jar','books','pitcher','bowl'][floor(rng()*8)],x=(i-(k-1)/2)*.36;if(m==='box')crate(b,x,y,-Z+.17,.26,.18,.2);else b.put(m,x,y,-Z+.17,rng()*6,.85)}
 // Whoever reads the beam has to see it.
 for(const [x,z] of [[-1.75,-.2],[1.75,-.2],[q.counter.x,1.1],[q.heap.x,.9]]){b.cord([[x,ceiling-.08,z],[x,2.86,z]],.006);b.lamp(x,2.86,z,.85,{a:x,glow:1.9})}
 const y=ceiling-.42;b.tube('brass',wrought,[[-w*.24,y,-Z+.62],[w*.24,y,-Z+.62]],.014,8);for(const f of sides)b.tube('brass',wrought,[[f*w*.2,ceiling-.08,-Z+.62],[f*w*.2,y,-Z+.62]],.009,6)
 for(const [i,m] of ['ham','garlic','onions','ham','herbs'].entries())if(has(m)){const x=(i/4-.5)*w*.42,s=m==='ham'?.72:.85;b.cord([[x,y,-Z+.62],[x,y-.14,-Z+.62]],.0045);b.put(m,x,y-.13-high(m)*s,-Z+.62,i*1.7,s)}
 for(const f of sides){const m=b.at(f*(X-.0),0,0,-f*PI/2);m.tube('brass',wrought,[[0,2.05,-.0],[0,2.2,.06],[0,2.24,.2],[0,2.2,.28]],.011,6);m.lamp(0,2.2,.28,.62,{a:f,glow:1.5})}
}
// --- Where it is all written down -----------------------------------------------------
export function sheet(b,x,y,z,a,k,s=1,lean=0){
 const w=.34*s,h=.5*s,m=b.at(x,y,z,a)
 for(const f of sides){
  const g=f>0?m:m.at(0,0,0,PI);g.face('lime',paper,[-w/2,-h,.002+lean],[w/2,-h,.002+lean],[w/2,0,.002],[-w/2,0,.002],.97)
  if(f<0)continue
  const line=(u,v,W,H)=>g.face('plain',0x2c2622,[u-W/2,-v-H,.004+lean*(v+H)/h],[u+W/2,-v-H,.004+lean*(v+H)/h],[u+W/2,-v,.004+lean*v/h],[u-W/2,-v,.004+lean*v/h],1)
  line(0,.04*s,w*.8,.035*s);line(0,.09*s,w*.86,.004*s);line((k%2-.5)*.02,.108*s,w*(.6+.1*(k%3)),.02*s)
  for(const c of [-1,0,1])for(let i=0;i<11;i++){if(c===k%3-1&&i<4){if(!i)line(c*w*.29,.15*s,w*.25,.085*s);continue}line(c*w*.29-(i*7+k)%5*.002*s,(.15+i*.028)*s,w*.25-((i*7+k)%5)*.004*s,.007*s)}
 }
}
function press(b,{q,X,Z,w,ceiling}){
 const c=b.at(q.press.x,0,q.press.z),back=-.55
 // Two oak cheeks as thick as a door is wide, and a cap to hold them together.
 for(const f of sides){
  c.box('oak',0x6a4429,f*.47,0,back,.17,2.12,.24);c.box('oak',walnut,f*.47,0,back,.24,.12,1.1)
  moulding(c,'oak',honey,[[f*.47-.12,2.14,back],[f*.47+.12,2.14,back]],[0,0,1],[[-.17,-.03],[.17,-.03],[.19,.02],[.16,.06],[-.16,.06],[-.19,.02]])
  c.beam('oak',0x6a4429,[f*.47,.11,back+.44],[f*.47,.66,back+.1],.1)
 }
 c.box('oak',0x7a5030,0,1.72,back,.8,.27,.23);c.box('oak',0x6a4429,0,2.02,back,1.16,.12,.27);c.box('oak',0x7a5030,0,1.2,back,.78,.1,.16);c.box('oak',0x6a4429,0,.5,back,.8,.18,.24)
 lathe(c,'brass',brass,0,1.62,back,[[.09,0],[.1,.02],[.1,.08],[.08,.1]],16)
 // The rails the bed runs out on.
 for(const f of sides){c.box('oak',honey,f*.24,.69,.12,.07,.075,2);c.box('brass',worn,f*.24,.765,.12,.022,.012,2)}
 for(const f of sides)lathe(c,'oak',oak,f*.24,0,1,turned.map(([r,y])=>[r*.7,y*.985]),10)
 c.box('oak',oak,0,.62,1.02,.62,.08,.07)
 // Cases of type: capitals above, the rest below, and an e has always just run out.
 const s=q.frame,m=b.at(s.x,0,s.z,-q.f*PI/2),W=s.d
 m.box('oak',walnut,0,0,-.05,W,.82,s.w-.2);for(let i=0;i<8;i++)for(let j=0;j<5;j++){const x=(i-3.5)*W/8;fielded(m,0x7d5334,x-W/16+.012,x+W/16-.012,.07+j*.146,.205+j*.146,s.w/2-.146,.015);m.box('brass',brass,x,.125+j*.146,s.w/2-.11,.05,.012,.016)}
 for(const [k,[z0,y0,z1,y1]] of [[.36,.84,.02,1.0],[0,1.02,-.34,1.26]].entries())for(const f of sides){
  const at=(u,v,h=0)=>{const l=Math.hypot(z1-z0,y1-y0),ny=(z0-z1)/l,nz=(y1-y0)/l;return [f*W*.25+u,y0+(y1-y0)*v+h*ny,z0+(z1-z0)*v+h*nz]},U=W*.235,C=k?9:11,R=k?5:4
  m.face('oak',0x4a3020,at(-U,0),at(U,0),at(U,1),at(-U,1),.8)
  const wall=(p,r,h)=>{const a=at(...p),e=at(...r),A=at(...p,h),E=at(...r,h);m.face('oak',honey,a,e,E,A,.9);m.face('oak',honey,e,a,A,E,.9)}
  for(let i=0;i<=C;i++)wall([-U+2*U*i/C,0],[-U+2*U*i/C,1],.03);for(let j=0;j<=R;j++)wall([-U,j/R],[U,j/R],.03)
  for(let i=0;i<C;i++)for(let j=0;j<R;j++){if((i*7+j*3+k)%11===4)continue;const x=-U+2*U*(i+.5)/C,v=(j+.5)/R,e=U/C*.78,g=.36/R;m.face('plain',[0x6d6f73,0x5b5d62,0x7a7c80][(i+j*2)%3],at(x-e,v-g,.012),at(x+e,v-g,.012),at(x+e,v+g,.02),at(x-e,v+g,.02),1)}
 }
 m.box('oak',walnut,0,.82,-.2,W,.2,.36)
 // The stone, and paper waiting its turn.
 const t=q.stone;const e=b.at(t.x,0,t.z);e.box('oak',walnut,0,0,0,t.w-.1,.76,t.d-.1);e.box('marble',0xd9d6cc,0,.76,0,t.w,.09,t.d,.9)
 if(q.stone2){const u=b.at(q.stone2.x,0,q.stone2.z);u.box('oak',oak,0,0,0,1.1,.12,1.1);for(let i=0;i<4;i++)u.at(.02*sin(i*4),.12+i*.17,.02*cos(i*3),.03*sin(i*7)).box('lime',i%2?0xe9dfc8:paper,0,0,0,.92,.165,.84,.93)}
}
function pressSmall(b,{q,X,Z,w,ceiling,rng}){
 // Yesterday, hung up to dry.
 const span=w*.42
 for(const [j,z] of [-2.1,-1.1].entries()){
  const y=ceiling-.52;b.cord([[-span,y+.05,z],[-span/2,y-.02,z],[0,y-.05,z],[span/2,y-.02,z],[span,y+.05,z]],.006,0xc9b48a)
  const n=floor(span*2/.44);for(let i=0;i<n;i++){const x=(i-(n-1)/2)*.44;if(j&&abs(x-q.press.x)<.75||rng()<.12)continue;sheet(b,x,y-.03+.05*(x/span)**2,z,.12*sin(i*5+j),i*3+j,1,.02*sin(i*2.1))}
 }
 for(const f of sides)b.lamp(q.press.x+f*1.25,ceiling-.55,q.press.z+.35,.7,{a:f,glow:1.6}),b.cord([[q.press.x+f*1.25,ceiling-.08,q.press.z+.35],[q.press.x+f*1.25,ceiling-.55,q.press.z+.35]],.006)
 const e=b.at(q.stone.x,.85,q.stone.z);for(let i=0;i<3;i++)e.at(.24,.0+i*.05,-.05,.05*i).box('lime',paper,0,0,0,.42,.048,.56,.93)
 e.put('candlestick',-.45,0,-.2,0,1.2);e.effect('wick',-.45,.3,-.2,.03,.07);e.put('hammer',-.2,.0,.2,.6,.9,null,0,PI/2);e.put('bottle',-.5,0,.15,0,.9)
 b.put('keg',-q.f*(X-.5),.012,-.75,0,.75);b.put('bucket',-q.f*(X-.55),.012,-.1,.4,.9);b.put('basket',q.press.x-q.f*.9,.012,.35,.4,1.5);sheet(b,q.press.x-q.f*.9,.2,.38,.5,4,.9,.2)
 b.put('cat',q.f*(X-.55),1.03,q.frame.z-.95,q.f*-.9,.9)
 // The best front pages, framed. All of them are about the weather.
 for(const f of sides){const m=b.at(f*(X-.0),0,0,-f*PI/2);if(f!==q.f){sheet(m,0,2.2,.045,0,2+f,1.6);m.box('oak',walnut,0,1.36,.02,.66,.045,.05);m.box('oak',walnut,0,2.24,.02,.66,.045,.05);for(const k of sides)m.box('oak',walnut,k*.31,1.36,.02,.045,.9,.05)}}
}
// --- Where the glass is ---------------------------------------------------------------
function glass(b,{q,X,Z,w,ceiling}){
 const s=q.furnace,c=b.at(s.x,0,s.z),D=s.d,W=s.w,R=.27,Y=1.24,F=D/2,red=0xb58a76
 // Brick, with a mouth in the front of it. The rest of the room keeps its distance.
 for(const f of sides){c.box('brick',red,f*(W/2+R)/2,0,0,W/2-R,1.78,D);c.box('stone',granite,f*(W/2-.02),0,F-.02,.12,1.8,.12)}
 c.box('brick',red,0,0,0,R*2,Y-.16,D);c.box('brick',red,0,Y+R+.16,0,R*2,1.78-Y-R-.16,D)
 for(let i=0;i<10;i++){const a=i/10*PI,e=(i+1)/10*PI,p=[R*cos(e),Y+R*sin(e),F],s=[R*cos(a),Y+R*sin(a),F];c.face('brick',red,p,s,[s[0],Y+R+.16,F],[p[0],Y+R+.16,F])}
 for(const f of sides)c.box('brick',red,f*(R+.001),Y-.16,F-.06,.004,.16,.12)
 c.arch(0,Y,F-.12,R,.15,.3,0xb06a50,0,11);c.box('stone',granite,0,Y-.2,F+.02,R*2+.5,.09,.26)
 c.panel('fire',0xff8a2a,0,Y-.16,F-.5,R*2.1,R+.34);for(const f of sides)c.at(f*R*.98,0,0,-f*PI/2).panel('fire',0xff6a18,0,Y-.12,.0,D*.8,R*.9)
 c.face('fire',0xffa040,[-R,Y-.115,F-.06],[R,Y-.115,F-.06],[R,Y-.115,F-.6],[-R,Y-.115,F-.6])
 // Shoulders, and a flue.
 const top=[[-W/2,1.78],[-.62,2.42],[.62,2.42],[W/2,1.78]]
 for(let i=0;i<3;i++){const [a,e]=[top[i],top[i+1]];
  c.face('brick',red,[a[0],a[1],a===top[0]?F:.45],[e[0],e[1],e===top[3]?F:.45],[e[0],e[1],e===top[3]?-F:-.45],[a[0],a[1],a===top[0]?-F:-.45],.9)}
 c.face('brick',red,[-W/2,1.78,F],[W/2,1.78,F],[.62,2.42,.45],[-.62,2.42,.45],.95)
 c.box('brick',red,0,2.4,0,1.1,ceiling-2.42,.86);moulding(c,'stone',granite,[[-W/2-.04,1.79,F],[W/2+.04,1.79,F]],[0,0,1],[[-.06,-.05],[.05,-.05],[.08,0],[.05,.05],[-.06,.05]])
 for(const y of [.42,1.02])c.box('plain',iron,0,y,0,W+.02,.05,D+.02)
 for(const f of sides){const m=c.at(f*.83,0,F);m.box('plain',0x2a2624,0,.52,.02,.5,.4,.04);m.tube('brass',wrought,[[-.1,.76,.05],[0,.78,.09],[.1,.76,.05]],.012,6);for(const k of [.58,.84])m.box('plain',iron,-f*.2,k,.045,.14,.03,.02)}
 // Two forks for the pipe, and the iron ring that every float has to fill.
 const r=b.at(q.rest.x,0,q.rest.z)
 for(const z of [.0,.42]){r.tube('brass',wrought,[[0,.02,z],[0,1.12,z]],.016,7);for(const f of sides){r.tube('brass',wrought,[[0,1.1,z],[f*.05,1.15,z],[f*.055,1.21,z]],.011,6);r.tube('brass',wrought,[[f*.2,.012,z],[0,.2,z]],.012,6)}}
 // The slab, the pipes and the water.
 const m=b.at(q.marver.x,0,q.marver.z);m.box('plain',0x4a4a4c,0,.74,0,q.marver.w,.06,q.marver.d,.9);legs(m,q.marver.w/2-.1,q.marver.d/2-.1,.74)
 m.box('oak',oak,0,.24,0,q.marver.w-.2,.04,q.marver.d-.16)
 const k=b.at(q.rack.x,0,q.rack.z,q.f*PI/2),L=q.rack.d
 for(const y of [.42,.92,1.42,1.92]){k.box('oak',0x8a6038,0,y,0,L,.04,.4);moulding(k,'oak',honey,[[-L/2,y+.05,.2],[L/2,y+.05,.2]],[0,0,1],[[-.01,-.025],[.015,-.025],[.015,.025],[-.01,.025]])}
 for(const f of [-1,0,1])for(const e of sides)k.box('oak',oak,f*(L/2-.03),0,e*.17,.06,2.1,.05)
 if(q.bins){const g=b.at(q.bins.x,0,q.bins.z);for(const f of sides){g.box('oak',0x7d5a3a,f*.3,0,0,.58,.62,1);g.box('plain',f>0?0xe3d6b4:0x4f8a86,f*.3,.58,0,.5,.05,.92)}}
}
function glassSmall(b,{q,X,Z,w,ceiling}){
 const c=b.at(q.furnace.x,0,q.furnace.z),F=q.furnace.d/2
 c.put('embers',0,1.12,F-.34,0,.52);c.fire(0,1.13,F-.36,.42,.26,{n:5,depth:.5,halo:3.2});c.effect('halo',0,1.35,F+.25,2.6)
 const m=b.at(q.marver.x,0,q.marver.z);m.put('bucket',.62,.012,.25,.4,1);m.put('board',-.2,.8,0,.3,.8);m.put('spoon',.15,.8,.1,1,1)
 for(let i=0;i<4;i++){const x=q.f*(X-.25)-q.f*.14*i;b.tube('brass',i%2?worn:wrought,[[x,.02,-.9+.04*i],[x+q.f*.1,1.5,-1.0+.02*i]],.012,7);b.tube('oak',oak,[[x+q.f*.066,1.0,-.967],[x+q.f*.1,1.5,-1]],.019,7)}
 for(const f of sides){const s=b.at(f*(X-.0),0,0,-f*PI/2);if(f===q.f){s.tube('brass',wrought,[[0,1.95,0],[0,2.1,.06],[0,2.14,.2],[0,2.1,.28]],.011,6);s.lamp(0,2.1,.28,.7,{a:f,glow:1.7})}}
 b.put('basket',-q.f*(X-.7),.012,1.5,.4,1.7);b.put('broom',q.f*(X-.12),.012,1.9,q.f*PI/2,1,null,0,0);b.put('sack',q.f*(X-.5),.012,.45,.6,.9);b.put('sack',q.f*(X-.95),.012,.15,2,.8);b.put('stool',q.f*1.15,.012,-.15,.4,1)
}
// --- Where it is all kept, in case ------------------------------------------------------
function finds(b,{q,X,Z,w,ceiling,l}){
 const t=table(b,q.table.x,q.table.z,q.table.w,q.table.d,.84,0x9a6b40)
 t.box('canvas',0x3f5a48,0,.845,0,q.table.w-.3,.006,q.table.d-.2)
 for(let i=0;i<riddles.length;i++){const x=(i-(riddles.length-1)/2)*.35;t.face('lime',paper,[x-.075,.854,.4],[x+.075,.854,.4],[x+.075,.856,.33],[x-.075,.856,.33],1);for(let k=0;k<2;k++)t.face('plain',0x33291f,[x-.05,.857,.385-k*.024],[x+.05-.02*k,.857,.385-k*.024],[x+.05-.02*k,.857,.377-k*.024],[x-.05,.857,.377-k*.024],1)}
 const s=q.shelf,m=b.at(s.x,0,s.z),n=round(s.w/1.3)
 for(const y of [.06,.62,1.14,1.64,2.14])m.box('oak',y>2?0x7a5a38:0x8a6844,0,y,0,s.w,.045,s.d)
 for(let i=0;i<=n;i++)m.box('oak',0x6f5236,(i/n-.5)*(s.w-.05),0,0,.05,2.3,s.d);m.panel('oak',0x5d452c,0,.05,-s.d/2+.012,s.w,2.2,.8)
 moulding(m,'oak',0x5f7a52,[[-s.w/2-.05,2.34,s.d/2],[s.w/2+.05,2.34,s.d/2]],[0,0,1],[[-.3,-.05],[.03,-.05],[.05,-.01],[.09,.03],[.09,.06],[-.3,.06]])
 fish(b.at(0,ceiling-.92,.95),w>11?3.5:2.9)
 for(const x of [-1,1])b.tube('brass',wrought,[[x,ceiling-.08,.95],[x,ceiling-.84,.95]],.005,5)
}
// A sturgeon, all that is left of her, hung up by two wires.
function fish(b,L){
 const bone=0xe2d8bd,n=26,at=t=>[(t-.5)*L,.1*sin(t*PI)-.05+(t>.86?(t-.86)*1.7*L*.32:0),0],g=t=>.14*sin(PI*min(1,t*.92+.1))**.8*L/3
 b.tube('marble',bone,Array.from({length:n+1},(_,i)=>at(i/n*.99)),t=>.021*(1-.6*t)*L/3,7)
 for(let i=5;i<n-5;i++){const t=i/n,[x,y]=at(t),r=g(t);for(const f of sides)b.tube('marble',bone,[[x,y,0],[x+.02,y-r*.35,f*r*.72],[x+.05,y-r*1.15,f*r*.62],[x+.075,y-r*1.6,f*r*.18]],k=>.0062*(1-.6*k),5)}
 // Plates: one row down the back and one along each side.
 for(let i=3;i<n-3;i++){const t=i/n,[x,y]=at(t),r=g(t),k=.05*L/3*(1-.5*t)
  for(const [Y,Zz,ny,nz] of [[y+r*.55,0,1,0],[y-r*.3,r*.95,.2,1],[y-r*.3,-r*.95,.2,-1]]){
   const T=[x+k*.2,Y+.022*ny,Zz+.022*nz],A=[x-k,Y,Zz],B=[x+k,Y,Zz],C=ny>nz&&nz===0?[x,Y-.012,k*.7]:[x,Y+k*.7,Zz],D=nz===0?[x,Y-.012,-k*.7]:[x,Y-k*.7,Zz]
   for(const [p,s] of [[A,C],[C,B],[B,D],[D,A]]){b.face('marble',bone,p,s,T,null,.95);b.face('marble',bone,s,p,T,null,.95)}
  }}
 // The long nose, turned up at the end.
 const [hx,hy]=at(0),H=.42*L/3,ringOf=(u)=>{const r=.1*L/3*(1-u)**.7+.012;return Array.from({length:11},(_,i)=>{const a=i/10*tau;return [hx-u*H,hy+u*u*.09+r*.72*sin(a),r*cos(a)]})}
 for(let i=0;i<7;i++){const p=ringOf(i/7),s=ringOf((i+1)/7);for(let j=0;j<10;j++)b.face('marble',i%3===1?0xcfc3a4:bone,p[j],s[j],s[j+1],p[j+1],.9)}
 for(const f of sides){b.round('plain',0x2a211a,hx-.1*L/3,hy+.035,f*.082*L/3,.014,.012,.014,8);b.tube('marble',bone,[[hx+.02,hy-.08,f*.08],[hx+.22,hy-.17,f*.24],[hx+.36,hy-.2,f*.33]],k=>.018*(1-.7*k),6)}
 const [tx,ty]=at(.99);for(let i=0;i<7;i++)b.tube('marble',bone,[[tx-.03*i,ty-.03*i,0],[tx+.03-.035*i,ty-.13-.05*i,0]],.005,4)
}
function findsSmall(b,{q,X,Z,w,rng,ceiling}){
 const s=q.shelf,m=b.at(s.x,0,s.z),things=['jar','bottle','books','tomes','jug','fishskull','bowl','goblet','lantern','pewter','vase','can','bust','clockless','candlestick','horse','owl','helmet','whale','platter','trap','glove','lion','block','deadeye','buoyless']
 for(const [j,y] of [.107,.667,1.187].entries())for(let i=0,n=floor(s.w/.42);i<n;i++){
  const k=things[floor(rng()*things.length)];if(!has(k))continue
  const x=(i-(n-1)/2)*.42,h=high(k),z=min(.95,.4/h);m.put(k,x,y,-.02,rng()*6,z>0?min(z,.36/Math.max(.2,h*.8)):1)
  if(rng()<.75)m.at(x,y,s.d/2-.01).face('lime',paper,[-.05,-.035,.012],[.05,-.035,.012],[.05,-.002,.012],[-.05,-.002,.012],1)
 }
 b.put('chest',q.trunk.x,.012,q.trunk.z,q.f*-PI/2,.9);b.put('figurehead',-q.f*(X-.55),.012,1.35,q.f*PI/2+.3,.92);b.put('clock',-q.f*(X-.2),.012,-1.05,q.f*PI/2,1)
 rug(b,'kilim',0,.014,.95,1.7,2.9);b.put('anchor',q.f*(X-.55),.012,-.4,.7,.6)
 for(const f of sides){const g=b.at(f*(X-.0),0,0,-f*PI/2);framed(g,f>0?'pilot':'hanging',0,1.75,.03,.8,.8)}
 const t=b.at(q.table.x,.85,q.table.z);t.put('candelabra',-1.72,0,-.15,0,1);t.put('candelabra',1.72,0,-.15,1,1);for(const f of sides)t.effect('wick',f*1.72,.39,-.15,.03,.07)
}
const rooms={lake:[lake,lakeSmall],boats:[boats,boatsSmall],scales:[scales,scalesSmall],press:[press,pressSmall],glass:[glass,glassSmall],finds:[finds,findsSmall]}
