// The fish market runs from the ferry up the slope. Its ridge is the old
// spine, with paired scutes still lashed to it. The stalls lean out under it.
import {Mason} from './portsMason.js'
import {pressureIce} from './barrow.js'
import {flag,banner,silk} from './portsStreet.js'
import {chain} from './portsFronts.js'
import {hang} from './cordage.js'
import {sides,oak,honey,iron,brass,soot} from './portsMason.js'
import {market} from './portsMarket.js'
import {tower as tree} from './peoples/elfGrove.js'
import {nest} from './peoples/krell.js'
import {furnace} from './peoples/dwarfHold.js'
import {builders} from './peoples/index.js'
const {sin,cos,PI}=Math
const bone=0xead5a3,shadow=0xb49666
// Hewn ends turn ochre. On a snapped rib, two iron collars bind the
// halves to a splint. Use the same curve for the cracks and the grain.
function oldRib(b,points,i,f,stage){
 const phase=i*3.73+f*1.76,last=points.length-1
 const breakAt=(i*2+f+8)%5===2?5+(i%4):0
 const width=t=>.076+(.36+.085*sin(phase))*(1-t)**1.9+.17*Math.exp(-((t-.58-.045*cos(phase))**2)*91)+.021*cos(t*27+phase)
 if(breakAt){
  for(let j=breakAt;j<=last;j++)points[j]=points[j].map((v,u)=>v+(u===2?.137:u===1?-.071:0)*(last-j)/(last-breakAt))
 }
 if(!stage){
  const tone=[0xd6b57c,0xe3c990,0xdac391,0xcda572][(i+(f>0?1:0))%4]
  b.tube('oak',tone,points,width,10,([,y,z],d)=>.85+.12*sin(5*d+z+phase)+.09*cos(y*2.3))
  return
 }
 const seam=breakAt||4+(i%6)
 for(const j of [seam-1,seam,seam+1]){
  const a=points[j],c=points[j+1],r=width(j/last),s=width((j+1)/last)
  const point=(t,u)=>a.map((v,k)=>v+(c[k]-v)*t+(k===2?(r+(s-r)*t)*.93:k===0?u:0))
  b.tube('oak',0x5f4229,[point(0,0),point(.31,-.052*f),point(.49,.03*f),point(.64,.023*f),point(1,0)],t=>.012+.013*sin(t*PI),4)
 }
 if(!breakAt)return
 const a=points[seam-2],c=points[seam+1]
 b.beam('oak',soot,a,c,.29)
 for(const j of [seam-2,seam]){
  const a=points[j],c=points[j+1],r=width(j/last)
  const at=t=>a.map((v,k)=>v+(c[k]-v)*t)
  b.tube('brass',iron,[at(.13),at(.19),at(.47),at(.57)],t=>r+.073*sin(t*PI),10)
 }
}

export function bones(b,d,k){
 if(k===2)return
 const ridge=[]
 for(let i=0;i<8;i++){
  const z=1-3*i,y=d.level(0,z)-b.y,H=9.4+1.35*sin((i+.65)*.48)-.28*i
  const R=5.28+1.13*sin(i*.57),p=[0,y+H,z-.36]
  ridge.push(p)
  if(!k){
   b.tube('lime',shadow,[[0,y+H,z+.24],p,[0,y+H,z-.91]],t=>.46+.26*Math.abs(t-.5),8)
   b.tube('lime',bone,[p,[0,y+H+1,z-.91],[0,y+H+1.62,z-1.73]],t=>.39*(1-t)+.025,6)
  }
  for(const f of sides){
   const at=(x,h,u)=>[f*x,y+H*h,z+u+.29*sin(h*3.14)*cos(f*4+i*2.3)]
   const rib=[p,at(1.45,.966,-.17),at(R*.72,.859,.23),at(R,.654,.41),at(R+.37,.42,.27),at(5.53,.22,-.19),at(5.48,-.07,-.53)]
   const curve=[p]
   for(let j=1;j<rib.length;j++){
    const a=rib[j-1],c=rib[j]
    for(const t of [.2,.8])curve.push(a.map((v,k)=>v+(c[k]-v)*t))
   }
   oldRib(b,[...curve,rib[6]],i,f,k)
   if(!k){
    b.tube('lime',bone,[at(.15,1,-.36),at(1,.99,-.23),at(1.51,.965,-.17)],t=>.28+.17*sin(t*PI),8)
    b.tube('lime',shadow,[rib[3],at(R*.72,.56,.21),at(3.2,.52,-.44)],t=>.22-.2*t,7)
    b.tube('oak',soot,[at(5.48,-.065,-.53),at(5.5,.26,-.42)],.25,7)
   }else{
    for(let j=0;j<3;j++)b.round('hemp',0xae8856,f*5.5,y+1.42+j*.14,z-.36,.285,.11,.28,8)
    const [x,h,u]=at(3.24,.52,-.42)
    if(i%3===1&&f>0)continue
    const drop=.31+.35*(1+sin(i*3.57+f))
    b.beam('brass',iron,[x,h,u],[x,h-drop,u],.045)
    b.lamp(x,h-drop,u,1.15,{glow:3,tint:0xffc97c})
   }
  }
 }
 if(!k)b.tube('lime',bone,ridge,t=>.41-.13*t,9)
 // Half logs at the wet edges below the trestles.
 if(k)for(const f of sides)for(let j=0;j<4;j++){
  const x=f*(3.18+j*.24),end=d.level(0,-23)-b.y
  b.beam('oak',j%2?oak:honey,[x,-.03,-5],[x,end-.03,-23],.23,.11)
 }
}
export function fishbench(b,p,l,k){
 market(b,p,l,k)
 if(k!==1)return
 const rack=b.at(0,0,1.16)
 rack.box('oak',soot,0,2.27,0,3.56,.06,.08)
 // Salt fish hang by the tails. Leave a window for the seller.
 if(p.x<0){
  for(let j=0;j<5;j++){
   const x=-1.43+j*.27
   rack.beam('hemp',honey,[x,2.31,0],[x,2.09,0],.018)
   rack.put('trout',x,1.77,0,0,1.25,null,PI/2)
  }
  return
 }
 b=rack
 // Fox and marten, split, sewn to a hoop and hung up by the paws.
 for(let i=0;i<4;i++){
  const x=(i-1.5)*.79,c=[0x985330,0x573624,0xd69858,0x412a22][i]
  const point=(side,t)=>[x+side*(.19+.11*sin(PI*t)+.071*cos(4*PI*t)),2.29-1.11*t,.08*sin(5*t)+.065]
  if(i===1)continue
  for(let j=0;j<8;j++){
   const a=j/8,u=a+.125
   b.face('flag',c,point(-1,u),point(1,u),point(1,a),point(-1,a),.75)
  }
  b.tube('flag',c,[[x,1.23,0],[x-.05,1.07,.11],[x+.06,.76,.2]],t=>.04+.04*sin(PI*t),5)
 }
}

export function foundry(m,p,k){
 const h=3*p.floors+5
 for(const f of sides){
  const b=m.at(f*p.w*.29,0,0),t=h+(f<0?9:17)
  if(!k){
   b.facets('granite',0x786858,0,-2,0,2.14,t+2,1.13,8)
   b.facets('fire',0xe16d24,0,t-.53,0,1.16,.45,1.16,8)
   b.facets('granite',0x433b39,0,t-.08,0,1.33,.71,1.51,8)
   b.effect('smoke',0,t+.6,0,1.12,.76)
  }else if(k===1)for(let j=0;j<3;j++)b.facets('brass',iron,0,t-1.2-j*2.51,0,1.28+j*.12,.25,1.28+j*.12,8)
 }
 if(k===1)furnace(m.at(0,.24,-p.d*.5,PI),2.3,true)
}

// An old pine by the market and the high watch beyond the houses.
export function treetop(m,p,d,k){
 const l=builders('elf').livery(d)
 tree(m,p.rad,p.h+(d.port.id==='saint'?12:4),p.cap,l,k)
 if(!k&&d.port.id==='saint')for(let i=0;i<10;i++){
  const a=m.at(0,p.h+11-p.rad*.56,0,i*PI/5)
  a.facets('lit',0xffd77e,0,0,1.21*p.rad,.29,1.18,.37,6)
 }
}
export function roost(m,p,k,high){
 const r=Math.min(p.w,p.d)*.39,h=p.floors*3+(high?22:16)
 const n=m.at(0,0,0)
 if(k)return
 n.box('oak',soot,0,h-.46,0,2.7*r,.48,2.7*r)
 if(high)for(const f of sides)n.facets('lit',0xffcf86,f*r,h-.92,r,.27,1.1,.51,6)
 nest(n.at(0,h,0),r*2.5,r*2.5,r*1.89,p.seed,true)
 for(const f of sides)for(const g of sides){
  n.beam('oak',oak,[f*r,-1,g*r],[f*r*.85,h,g*r*.85],.43)
  n.beam('oak',honey,[f*r,h-8,g*r],[0,h,g*r*.86],.25)
 }
}

// The tally clerks cross above the carts. The hauling chain passes over
// both drums and sags low enough to see each link from the approach.
export function customs(b,l,k,d){
 const span=6.35
 if(!k){
  b.box('oak',soot,0,5.9,0,19,.69,4.6)
  b.box('lime',0xf2d7a7,0,6.59,0,18,3.41,4.32)
  for(const f of sides){
   const x=f*span
   b.box('granite',0x887965,x,-.3,0,2.46,6.27,3.94)
   b.beam('oak',oak,[x,3.8,1.3],[f*3.28,6.37,1.3],.54)
   b.beam('oak',oak,[x,3.8,-1.3],[f*3.28,6.37,-1.3],.54)
   b.at(x,8,0).facets('oak',soot,0,0,0,2.56,4.41,2.44,8)
   b.facets('slate',0x42474b,x,12.4,0,3.06,8.1,.12,8)
   flag(b,x,20.1,0,6,3.7,l.dye)
   const a=b.at(0,0,0,f<0?PI:0)
   a.face('slate',0x433d36,[-10,9.86,2.91],[10,9.86,2.91],[10,13,0],[-10,13,0])
   a.box('oak',soot,0,9.78,2.59,20,.35,.54)
  }
  b.tube('plain',iron,hang([-span,5.67,2.87],[span,5.67,2.87],2,18),.057,6)
 }else if(k===1){
  chain(b,[-span,5.67,2.87],[span,5.67,2.87],2,32)
  for(const f of sides){
   const a=b.at(0,0,0,f<0?PI:0)
   for(let j=-4;j<=4;j++){
    const x=j*2
    a.box('oak',soot,x,6.41,2.21,.19,3.55,.18)
    if(j===4)continue
    a.beam('oak',oak,[x,6.62,2.23],[x+2,8.06,2.23],.14)
    a.box('oak',soot,x+1,7.7,2.25,1.54,1.84,.16)
    for(const s of sides)a.panel('lit',0xffbd64,x+1+s*.326,7.91,2.34,.56,1.41)
   }
   for(const y of [.28,2.95,5.67])a.box('dressed',0x51463a,span,y,0,2.71,.35,4.24)
   a.box('oak',soot,span,5.45,2.4,.36,.51,1.72)
   a.lamp(span,5.44,3.1,2.5)
   a.lamp(3.4,5.91,1.31,1.6)
   banner(a,3,9.66,2.49,1.5,3.32,l.dye)
  }
  for(let i=0;i<9;i++)b.box('oak',oak,0,5.84,(i-4)*.49,11,.2,.45)
  // The balance hanging from the lintel.
  b.beam('brass',brass,[-1.6,8.64,2.67],[1.6,8.87,2.67],.12)
  b.box('brass',brass,0,7.1,2.65,.14,2.7,.13)
  for(const f of sides){
   const y=7.47+f*.095
   for(const g of sides)b.beam('brass',brass,[f*1.21,y+1.29,2.67],[f*1.21+g*.49,y,2.67],.039)
   b.facets('brass',brass,1.21*f,y-.23,2.67,.15,.23,.51,8)
  }
  // The two queues narrow as they go up. Each load is opened here.
  for(const f of sides)for(let j=0;j<4;j++){
   const z=-7-j*4,x=f*(7-j),a=b.at(x,d.level(x,z)-b.y,z)
   a.facets('oak',soot,0,-.41,0,.17,4.3,.085,7)
   banner(a,0,3.84,.13,1.27,1.51,f>0?l.dye:0x8d3527)
   a.put('barrel',f*.63,-.16,.12,j,1.08)
   a.put('barrel',f*1.11,-.27,-.58,j,.81)
   if(j%2===0)a.put('coil',-f*.53,.19,.67,0,.93)
   if(j<3)a.cord(hang([0,1.25,0],[-f,1.25+d.level(x-f,z-4)-d.level(x,z),-4],.44,9),.044)
  }
 }
}

// The blue throat under the winter wall. A dark lintel drops a little
// lower with every bay. The last pair of arches frame the sunlit palace.
export function throat(b,d,k){
 if(k===2)return
 const deep=0x4b5051
 const up=z=>d.level(0,z)-b.y
 for(let i=0;i<6;i++){
  const z=-1.8-3.4*i,y=up(z),m=b.at(0,y,z)
  if(!k){
   const h=i===0?15:9.55-i*.46
   for(const f of sides){
    const a=m.at(5.92*f,0,0)
    a.box('granite',deep,0,-1,0,3.86,h+1,3.61)
    a.box('dressed',0x293942,-f*1.89,-.86,1.35,.82,5.38,.73)
    a.beam('dressed',0x293942,[-f*1.9,3.3,1.35],[-f*3.99,5.52,1.35],.81)
   }
   m.box('granite',0x26383b,0,5.34,0,8.51,h-5.34,3.61)
   if(!i){
    m.box('granite',0x595b5c,0,5.3,2.04,10,9.71,1.33)
    m.box('dressed',deep,0,14.71,2.35,11,.81,1.41)
    for(let j=-3;j<=3;j++){
     m.beam('brass',iron,[j*1.5,5.26,2.92],[j*1.5,8.83,2.71],.23,.54)
     m.box('granite',deep,j*1.5,15.45,2.41,1.01,1.4,1.23)
    }
   }
  }else{
   for(let j=-3;j<=3;j++)m.box('oak',soot,j*1.16,5.22,0,.27,.31,3.61)
   for(const f of sides){
    const a=m.at(f*3.61,0,.41)
    a.box('brass',iron,0,2.46,.44,.46,1,.44)
    a.facets('lit',0xffbd68,0,2.73,.71,.15,.51,.18,6)
    a.effect('wick',0,2.76,.904,.069,.25)
    for(const u of sides)a.box('brass',iron,u*.159,2.72,.802,.03,.55,.041)
    a.effect('halo',-f*.18,3,.81,i%2?2.95:2.32)
    // The light catches the stone shelf and the battered toe of each
    // pier. The footing steps with the ramp all the way to the court.
    const shoe=m.at(f*4.04,0,0),h=up(z-1.68)-y,l=up(z+1.68)-y
    for(const [u,v,w,c] of [[0,.21,.43,0x655947],[.21,.64,.34,0x817d6c],[.64,.72,.38,0xb7a889]]){
     const q=shoe.at(0,0,0,f>0?Math.PI:0)
     const a=f>0?h:l,t=f>0?l:h
     q.face('dressed',c,[0,a+u,1.68],[w,a+u,1.68],[w,a+v,1.68],[0,a+v,1.68],.6)
     q.face('dressed',c,[w,a+u,1.68],[w,t+u,-1.68],[w,t+v,-1.68],[w,a+v,1.68],.61)
     q.face('dressed',c,[w,t+u,-1.68],[0,t+u,-1.68],[0,t+v,-1.68],[w,t+v,-1.68],.6)
     q.face('dressed',c,[0,a+v,1.68],[w,a+v,1.68],[w,t+v,-1.68],[0,t+v,-1.68])
    }
    a.box('brass',brass,0,2.67,.68,.46,.073,.51)
    a.box('brass',brass,0,3.24,.68,.41,.064,.42)
   }
  }
 }
 for(const f of sides){
  const m=b.at(f*6,0,-1.97)
  if(!k){
   m.facets('granite',deep,0,-.46,0,2.86,19,2.43,8)
   // The stem throws the ice down and away from the sally port.
   m.facets('granite',0x414749,0,-.24,0,3.08,9.44,2.81,8)
   m.face('granite',deep,[-2.26,0,1.66],[0,0,3.97],[0,9,2.77],[-2.1,9,1.78],.39)
   m.face('granite',deep,[0,0,3.97],[2.26,0,1.66],[2.1,9,1.78],[0,9,2.77],.39)
   for(const j of [-1,0,1]){
    const x=j*1.61
    m.beam('brass',0x392e29,[x,-.1,4.04-Math.abs(x)],[x,9.12,2.83-.28*Math.abs(x)],.34,.46)
   }
   m.facets('dressed',deep,0,18.49,0,2.75,1.42,3.12,8)
   m.facets('lit',0xffcd7e,0,19.89,0,2.33,3.15,2.11,8)
   for(let j=0;j<8;j++)m.at(0,0,0,j*PI/4).box('brass',iron,0,19.64,2.27,.32,3.6,.41)
   m.facets('granite',deep,0,23,0,3.06,2.39,1.45,8)
   m.effect('glow',0,21,0,12)
   flag(m,0,25,0,6,4,0x2b465c)
  }else{
   for(let j=0;j<32;j++){
    const x=1.95*sin(j*2.11),y=.41+2.29*(.5+.5*sin(j*7.43))
    const edge=(x,y)=>[x,y,4.01-.133*y-Math.abs(x)*(1.01-.06*y)]
    m.beam('plain',j%2?0xa5a094:0x908b80,edge(x,y),edge(x*.66,y+.16*cos(j)),.02+(j%4)*.012)
   }
   banner(m,0,16.6,2.92,2.04,4.75,0x22425e)
   for(const y of [2,6.1,13.8,18.4])m.facets('brass',iron,0,y,0,3.04-.021*y,.24,3.04-.021*y,8)
  }
 }
 if(k===1){
  for(const f of sides)b.box('brass',iron,5.97*f,9.87,.79,.81,.81,1.26)
  chain(b,[-5.97,10.28,1.1],[5.97,10.28,1.1],3.82,39,0x753e25)
  // The ice cut in February is kept in straw under the third arch.
  for(const f of sides){
   const a=b.at(f*3.75,up(-10),-10)
   a.box('oak',oak,0,-.37,0,.91,1.08,2.37)
   a.box('oak',0xd8a756,0,.67,0,.98,.25,2.52)
   for(let j=0;j<44;j++)a.beam('oak',j%2?0xe0bf74:0xbc9247,[-f*.28,.88,j*.054-1.17],[-f*(.51+.17*sin(j)),.54+.55*cos(j*4),j*.054-1.29],.044)
  }
 }
}

// Both batches warm on approach. The summer cache and the seasonal
// overhang share the same material and opaque passes as the barrow.
export function wallIce(d){
 const b=new Mason(),c=new Mason(),y=d.level(0,0)
 for(const f of sides){
  const m=b.at(f*3.75,d.level(0,-10),-10)
  for(let i=-1;i<=1;i++)m.at(0,0,i*.73,i*.14).box('ice',0x6995b4,0,.82,0,.83,.56+.19*cos(i*3),.71)
  for(let i=0;i<6;i++)c.facets('ice',0xa2c9de,6*f,y+i*.37,-1.97,3.31-i*.05,.4,3.27-i*.05,10)
 }
 for(let i=0;i<41;i++){
  if(cos(i*4.53)>.66)continue
  const h=.13+.39*(1+sin(i*2.413))**2,x=(i-20)*.23+.061*sin(i*7)
  c.facets('ice',0x9fc1d9,x,y+5.41-h,.99+.094*cos(i*4),.016,h,.074+h*.051,5)
 }
 c.box('ice',0xcbdfed,0,y+5.23,.95,10,.27,.69)
 const palette={ice:pressureIce()}
 return {store:b.finish(palette),rim:c.finish(palette)}
}

// The southern stair runs between the great standards of the fleet.
// A cutaway at each foot leaves the pennant tails free of the crowd.
export function procession(b,p,l,k){
 if(k===2)return
 for(const {x,z,y,h} of p.standards){
  const m=b.at(x,y-b.y,z)
  if(!k){
   m.facets('granite',0xb8b09f,0,-.37,0,.84,1.35,.68,8)
   m.facets('marble',0xe3dace,0,.97,0,.75,1.86,.52,8)
   m.facets('oak',soot,0,2.81,0,.23,h-2.81,.126,8)
   m.facets('brass',brass,0,h,0,.39,1.1,.054,8)
   m.box('oak',oak,0,h-1,.14,4.21,.21,.21)
   const point=(i,v)=>[1.79*i,h-1-(h-5.8)*v-.19*cos(i*1.57)-.81*Math.abs(i)*v**5,.24+.21*sin(6*i+v*3)+v*v*.82]
   const cols=Array.from({length:25},(_,i)=>i/24),rows=Array.from({length:22},(_,i)=>i/21)
   silk(m,(u,v)=>point(2*u-1,v),cols,rows,(i,j)=>{
    const x=Math.abs(Math.floor(i/2)-5.5),n=Math.floor(j/3)
    const crown=x<4&&(n===3||n===2&&(x>3||x<1))
    return x>5||n===6?brass:crown?0xffda76:l.dye
   },true)
  }else{
   m.facets('brass',brass,0,2.46,0,.62,.36,.62,8)
   for(const g of sides){
    m.beam('brass',brass,[0,4.38,0],[g*1.02,4.84,0],.12)
    m.lamp(g*1.02,4.84,0,1.7,{glow:3.2})
   }
  }
 }
}

// A double stair of split cedar. The long edges follow the old slope,
// so the rise underfoot stays the same on either side of the roots.
export function heartTree(b,d,l,k){
 const r=2.25,x=-1.9,z=-14,y=d.level(x,z)-b.y
 tree(b.at(x,y,z),r,19,'watch',l,k,-2.1)
 if(k!==1)return
 const n=Math.ceil((d.court-d.quay)/.14),rise=t=>(d.court-d.quay)*t
 for(const f of sides){
  const point=(i,u,h)=>{
   const t=i/n,s=sin(t*PI)
   return [x+1.9*(1-s)+f*(1.64+(f<0?2.35:3.02)*s+u*(1.48+.32*s)),h,-5-18*t]
  }
  for(let i=0;i<n;i++){
   const y=rise((i+.5)/n)+.066
   const [a,c,e,g]=[point(i,-f,y),point(i,f,y),point(i+1,f,y),point(i+1,-f,y)]
   b.face('oak',i%4?0xb78651:0xa4774b,a,c,e,g,.88)
   b.face('oak',soot,point(i,-f,y-.18),point(i,f,y-.18),c,a)
   b.beam('oak',honey,a,c,.06,.045)
  }
  const tips=[]
  for(let j=0;j<5;j++){
   const t=.2+.15*j,[u,h,v]=point(n*t,-1.29,rise(t))
   const up=3.2+.64*sin(t*PI),to=[u+1.08*f,h+up+.15,v]
   b.tube('bark',0x5b3d29,[[u,h-.13,v],[u-.1*f,h+up*.62,v],[u+.23*f,h+up,v],to,[u+1.31*f,h+up+.52,v]],a=>.158-.129*a,6)
   b.lamp(...to,1.25,{tint:0xbde9af,glow:3.2})
   tips.push([u-.1*f,h+.91,v])
  }
  b.tube('oak',oak,tips,.083,6)
 }
}

// Loads swing in over the landing from two sheer legs. The near winch
// has just raised a granite lintel high enough for the dray.
export function sheers(b,k){
 if(k===2)return
 for(const f of sides){
  const m=b.at(f*5.46,0,.2,-f*.29),h=f===1?13:19,H=h+3,D=h*.71
  if(!k){
   m.facets('granite',0x807b77,0,-.46,0,1.42,2.42,1.13,8)
   for(const s of sides){
    m.beam('oak',soot,[s*.73,1.91,0],[s*.34,h,-.3],.64)
    m.beam('oak',oak,[s*.63,3,-.21],[s*.18,H,D],.54)
    m.beam('oak',soot,[s*.47,h,-.3],[s*.18,H,D],.36)
   }
   m.beam('oak',oak,[0,1,-.62],[0,h,-3.6],.48)
   m.beam('plain',iron,[0,h,-3.6],[0,H+.34,D],.13)
   m.box('plain',iron,0,h-.41,-1.91,.42,.62,4)
   m.box('granite',0x605b59,0,h-3.1,-3.41,1.72,3.26,1.72)
  }else{
   for(let i=0;i<7;i++)m.box('brass',iron,0,2.02+i*(h-2)/7,-.16,2.23-i*.115,.41,.94)
   m.lamp(0,4.65,.64,2.1)
   m.beam('brass',iron,[-.9,H,D],[.9,H,D],.72)
   const r=f>0?7.1:10
   chain(m,[0,H,D],[0,r,D],0,Math.round((H-r)*2.15))
   for(const s of sides){
    m.beam('hemp',0x977153,[0,r,D],[s*1.42,r-1.99,D],.12)
    m.box('brass',iron,s*1.42,r-3.5,D,.23,1.57,1.49)
   }
   m.box('rock',0x977f72,0,r-3.41,D,4.35,1.41,1.44)
  }
 }
}
