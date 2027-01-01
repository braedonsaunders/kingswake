// The fish market runs from the ferry up the slope. Its ridge is the old
// spine, with paired scutes still lashed to it. The stalls lean out under it.
import {sides,oak,honey,iron,soot} from './portsMason.js'
import {market} from './portsMarket.js'
import {tower as tree} from './peoples/elfGrove.js'
import {nest} from './peoples/krell.js'
import {furnace} from './peoples/dwarfHold.js'
import {builders} from './peoples/index.js'
const {sin,cos,PI}=Math
const bone=0xead5a3,shadow=0xb49666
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
   if(!k){
    const curve=[]
    for(let j=1;j<rib.length;j++){
     const a=rib[j-1],c=rib[j]
     for(const t of [.2,.8])curve.push(a.map((v,k)=>v+(c[k]-v)*t))
    }
    b.tube('lime',bone,[p,...curve,rib[6]],t=>.089+.34*(1-t)**1.9+.17*Math.exp(-((t-.58)**2)*91)+.022*cos(t*17+i),9)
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
 tree(m,p.rad,p.h+4,p.cap,l,k)
}
export function roost(m,p,k){
 const r=Math.min(p.w,p.d)*.39,h=p.floors*3+16
 const n=m.at(0,0,0)
 if(k)return
 n.box('oak',soot,0,h-.46,0,2.7*r,.48,2.7*r)
 nest(n.at(0,h,0),r*2.5,r*2.5,r*1.89,p.seed,true)
 for(const f of sides)for(const g of sides){
  n.beam('oak',oak,[f*r,-1,g*r],[f*r*.85,h,g*r*.85],.43)
  n.beam('oak',honey,[f*r,h-8,g*r],[0,h,g*r*.86],.25)
 }
}
