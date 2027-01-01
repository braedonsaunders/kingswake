import {greatHall} from '../../shared/greatHalls.js'
import {noticeboard,portal} from '../portsLandmarks.js'
import {brass,gilt,iron,oak,soot,sides} from '../portsMason.js'
import {basalt,copper,grey,light,pink,course,grille,frieze,stack,lantern,standard,crane,knot} from './dwarfStone.js'

const {PI,min,max,round}=Math

// A single five-sided cut, with the iron lining just inside the first
// rebate. The road is full width until well above the horses.
function arch(b,r,h,band,d,c){
 const outline=t=>[[-r-t,0],[-r-t,h-r*.39+t*.414],[-r*.61-t*.414,h+t],[r*.61+t*.414,h+t],[r+t,h-r*.39+t*.414],[r+t,0]]
 const inner=outline(0),outer=outline(band)
 for(let i=0;i<5;i++){
  const j=i+1,A=[...inner[i],0],B=[...inner[j],0],C=[...outer[j],0],D=[...outer[i],0]
  b.face('dressed',c,A,B,C,D,.81)
  b.face('dressed',basalt,[...inner[i],-d],[...inner[j],-d],B,A,.42)
  b.face('dressed',c,D,C,[...outer[j],-d],[...outer[i],-d])
 }
}

function beacon(b,w){
 b.facets('brass',iron,0,0,0,w*.38,.48,w*.51,8)
 b.facets('fire',0xfd721e,0,.48,0,w*.41,.09,w*.29,8)
 b.fire(0,.51,0,w*.71,w*.89,{n:4,halo:3.5})
 for(let i=0;i<8;i++)b.at(0,0,0,i*PI/4).beam('brass',iron,[0,.12,w*.36],[0,.79,w*.51],.07)
}

export function gate(b,p,l,stage){
 const {w,h,opening}=p,r=opening/2,a=w/2-r,H=min(5.72,h-1.74),t=h+1.24
 if(!stage){
  for(const f of sides){
   b.box('granite',l.rock,f*(r+a/2),-.13,0,a,t+.13,3.4,.51)
   const x=f*(w/2-a*.26),m=b.at(x,t,0)
   course(m,'granite',grey,-t,a*.63,3.91,t+1.22,a*.45,3.13,.46)
   m.box('dressed',light,0,1.18,0,a*.57,.37,3.35)
   course(m,'dressed',basalt,1.55,a*.55,3.27,.71,a*.37,2.29)
   beacon(m.at(0,2.26,0),1.28)
   const n=b.at(0,0,0,f>0?0:PI)
   for(const k of sides){
    const A=[k*r,H-r*.39,1.7],B=[k*r,H,1.7],C=[k*r*.61,H,1.7]
    n.face('granite',l.rock,A,...(k>0?[B,C]:[C,B]))
   }
   arch(n.at(0,0,1.78),r,H,.24,1.78,grey)
  }
  b.box('granite',l.rock,0,H,0,opening,t-H,3.4)
  course(b,'dressed',grey,t-.12,w-2,3.85,.81,w-3,2.8)
  b.box('dressed',light,0,t+.67,0,w-2.83,.32,2.94)
  if(w>10)crane(b.at(w*.5-a*.26,t+1.54,-1,-.96),stage)
 }else if(stage===1){
  noticeboard(b,p)
  const y=h-(p.style==='castle'?2.19:p.style==='timber'?.74:.77)
  b.box('oak',soot,0,y-.585,1.86,4.84,1.17,.38)
  for(const f of sides){
   const m=b.at(0,0,0,f>0?0:PI)
   arch(m.at(0,0,2.02),r+.23,H+.23,.47,.38,light)
   frieze(m,0,t-.46,1.729,w-a*1.64,.44,brass)
   for(const k of sides){
    const x=k*(r+a*.56)
    standard(m.at(x,t-.13,2.14),min(1.57,a*.55),min(t-3.78,5.7),l.dye)
    lantern(m.at(k*(r+.41),3.69,2.02),1.83)
    m.box('dressed',grey,k*(r+.35),0,1.89,.78,.75,.51)
    m.box('brass',copper,k*(r+.35),.76,1.89,.77,.09,.49)
   }
   if(f<0)for(let i=-2;i<=2;i++)grille(m,i*1.14,H+1.06,1.726,.52,1.03,i%2===0,false)
  }
  if(w>10)crane(b.at(w*.5-a*.26,t+1.54,-1,-.96),stage)
 }else{
  for(const f of sides){
   for(const y of [1.18,2.13,3.08,4.03])knot(b,f*(r+.465),y,2.03,.155,gilt)
   for(const z of [-1.25,0,1.25])b.box('oak',soot,f*(r-.02),.01,z,.1,H-r*.39,.33)
  }
 }
}

export function wall(b,p,l,stage){
 const {w,d,h}=p
 if(!stage){
  course(b,'granite',l.rock,0,w,d+.34,h,w,d-.54,.41)
  b.box('dressed',light,0,h-.48,0,w,.53,d+.17)
  const n=round(w/4.2)
  for(let i=0;i<n;i++){
   const m=b.at(w*((i+.5)/n-.5),0,0)
   course(m,'granite',grey,0,1.46,d+.53,h,1.12,d+.07)
   m.box('granite',grey,0,h,0,w/n-.74,1,d+.05)
  }
 }else if(stage===1)for(const f of sides){
  const m=b.at(0,0,0,f>0?0:PI)
  m.box('brass',copper,0,h-.63,d/2-.05,w,.16,.22)
  for(let i=-2;i<=2;i++)standard(m.at(i*w*.2,h-.68,d/2+.38),1.51,4.7,l.dye)
 }
}

export function tower(b,r,h,style,l,stage,foot=min(-.5,-b.y-1.6)){
 const lamp=style==='lantern',neck=h-r*.88
 if(!stage){
  b.facets('granite',l.rock,0,foot,0,r*1.14,neck-foot,r*.79,8,true,.45)
  b.facets('dressed',grey,0,neck-.98,0,r*.8,1.02,r*1.03,8)
  b.facets('granite',grey,0,neck,0,r,h-neck,r*.98,8)
  b.facets('dressed',light,0,h-.34,0,r*1.06,.42,r*1.06,8)
  if(lamp){
   b.facets('lit',0xffb156,0,h,0,r*.69,r*.8,r*.69,8)
   for(let i=0;i<8;i++)b.at(0,0,0,(i+.5)*PI/4).box('dressed',basalt,0,h,r*.69,.39,r*.83,.51)
   b.effect('glow',0,h+r*.37,0,r*4)
  }
  const y=h+(lamp?r*.8:0)
  b.facets('dressed',basalt,0,y,0,r*.96,r*.46,r*.68,8)
  b.facets('dressed',grey,0,y+r*.46,0,r*.72,r*.18,r*.61,8)
  if(lamp||style==='teeth')beacon(b.at(0,y+r*.64,0),r*.6)
 }else if(stage===1){
  for(let i=0;i<8;i++){
   const m=b.at(0,0,0,i*PI/4)
   grille(m,0,neck+.48,r*.93,r*.4,r*.51,i%3===0,false,.24)
   if(i%2===0){
    const a=m.at(0,0,r*.86)
    course(a,'granite',grey,foot,r*.41,r*.54,neck-foot,.74,.39,.48)
    a.box('dressed',light,0,neck-1.4,0,r*.4,.47,r*.46)
    standard(a.at(0,neck-1.43,r*.29),min(1.49,r*.39),min(5,neck*.45),l.dye)
   }else for(let y=2.6;y<neck-2;y+=3.2){
    const z=r*.924*(1.14-.35*(y-foot)/(neck-foot))
    m.box('plain',iron,0,y,z,.35,1.3,.18)
   }
  }
  b.facets('brass',copper,0,h-.61,0,r*1.01,.28,r*1.06,8)
 }
}

// Only the thickness outside X and Z belongs to the stonemasons.
// The room, dais and people inside are the same at every distance.
function hall(b,q,l,stage){
 const {w,d,t,X,Z,door}=q,h=q.open?q.h+q.rise:q.h,F=d/2,wing=w/2-X
 if(!stage){
  b.box('granite',l.rock,0,0,-F+t/2,w,h,t,.49)
  for(const f of sides){
   b.box('granite',l.rock,f*(X+wing/2),0,0,wing,h,2*Z,.49)
   b.box('granite',l.rock,f*(door+w)/4,0,F-t/2,(w-door)/2,h,t,.49)
   course(b.at(f*(w/2-.86),0,0),'granite',grey,0,2.16,d+.55,h+1.75,1.27,d-1.12,.52)
  }
  b.box('granite',l.rock,0,3.95,F-t/2,door,h-3.95,t,.49)
  b.box('oak',soot,0,q.open?h:q.H+.28,0,w-.48,.17,d-.4)
  b.box('plain',0x160f0c,0,-.094,0,w,.1,d)
  b.box('dressed',grey,0,h,0,w+.38,.66,d+.42)
  for(let i=0;i<3;i++){
   const W=w*(1-i*.19),D=d*(1-i*.2),y=h+.66+i*2.24
   course(b,'granite',l.rock,y,W,D,2.24,W-w*.215,D-d*.23,.63)
   b.box('dressed',light,0,y+2.13,0,W-w*.15,.27,D-d*.15)
  }
  const top=h+7.54
  b.box('granite',basalt,0,top,0,w*.42,2.44,d*.39)
  course(b,'dressed',grey,top+2.44,w*.49,d*.46,1.33,w*.36,d*.31)
  for(const f of sides)beacon(b.at(f*w*.16,top+3.77,0),1.84)
 }else{
  portal(b,l,d,stage)
  if(stage===2)return
  const m=b.at(0,0,F)
  arch(m.at(0,0,.56),2.19,6.52,.48,.61,pink)
  arch(m.at(0,0,.91),2.71,7.04,.56,.95,light)
  m.panel('dressed',basalt,0,4.24,.024,4.41,2.37)
  knot(m,0,5.28,.06,.87,gilt)
  for(const f of sides){
   const a=m.at(f*3.75,0,.23)
   course(a,'granite',grey,0,1.49,1.17,h,1,1.02)
   standard(a.at(0,h-.83,.74),1.11,h-4.31,l.dye)
   lantern(a.at(0,3.57,.62),2.37)
  }
  frieze(m,0,h-.51,.14,w-.61,.74,brass)
  for(let i=-2;i<=2;i++)grille(m,i*1.21,8.18,.043,.79,h-9.62,i!==1,false,.37)
  for(let i=0;i<4;i++){
   const a=b.at(0,0,0,i*PI/2),len=i%2?d:w,z=(i%2?w:d)*.5
   for(let j=-1;j<=1;j++)grille(a,j*len*.13,h+7.89,z*.39+.04,len*.079,1.68,true,false)
   if(!i)continue
   const n=round(len/3.12)
   for(let j=0;j<n;j++){
    const x=len*((j+.5)/n-.5)
    grille(a,x,h-5.62,z+.05,1.31,3.62,j%3!==0,false,.29)
    course(a.at(x+len/n*.45,0,z),'granite',grey,0,1.18,1.07,h,.54,.57)
   }
  }
 }
}

export function monument(b,p,l,stage){
 const {id,kind}=l.port,q=greatHall(id,kind,p.landmark)
 hall(b.at(q.x,0,0),q,l,stage)
 if(kind==='capital'&&!stage)for(const f of sides){
  const m=b.at(f*23,0,-1)
  course(m,'granite',l.rock,0,18,25,18,16,23)
  course(m,'dressed',grey,18,17,24,3,13,20)
 }
 for(const [i,[x,z,r]] of q.towers.entries()){
  const m=b.at(x,0,z)
  if((kind==='glass'||kind==='forge')&&i<2){
   const h=i?12:18
   if(!stage){
    m.facets('granite',l.rock,0,0,0,r*1.14,h*.52,r*.96,8)
    m.facets('granite',grey,0,h*.52,0,r,h*.28,r*.52,8)
   }
   stack(m,h*.71,h*.61,r*.77,true,stage)
   if(stage===1)for(let j=0;j<8;j++){
    const a=m.at(0,0,0,j*PI/4)
    grille(a,0,1.1,r*1.04,r*.43,2.42,true,false,.36)
    a.panel('fire',0xea530c,0,1.12,r*1.08,r*.4,1.4,1.86)
    for(let k=-2;k<=2;k++)a.box('brass',iron,k*r*.073,1.11,r*1.09,.076,2.36,.11)
   }
  }else{
   const h=kind==='capital'?[32,39,25][i%3]:kind==='market'?21:24
   tower(m,r,h,i===2||kind==='market'?'lantern':'watch',l,stage)
  }
 }
}
