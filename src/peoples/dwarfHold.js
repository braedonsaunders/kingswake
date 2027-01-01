import {greatHall} from '../../shared/greatHalls.js'
import {noticeBoard,portal} from '../portsLandmarks.js'
import {brass,gilt,iron,soot,sides} from '../portsMason.js'
import {basalt,copper,grey,light,pink,course,grille,frieze,stack,lantern,standard,crane,knot} from './dwarfStone.js'

const {PI,min,round}=Math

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

// The grate is cold at the arch and white at the bed of coals. Stagger
// the draught under each bar so they do not all burn to the same height.
export function furnace(b,w,live){
 const r=w*.5
 b.box('dressed',basalt,0,-.22,-.25,w+.61,2.84,.51)
 arch(b.at(0,0,.36),r,2.33,.24,.38,grey)
 b.box('dressed',light,0,-.23,.04,w+.81,.26,.85)
 b.box('brass',iron,0,.08,.21,w,.13,.21)
 b.box('brass',iron,0,1.53,.18,w,.087,.09)
 const n=round(w/.28)
 for(let i=0;i<n;i++){
  const x=w*(i/n-.5),X=x+w/n
  const heat=(k,j)=>[x,X].map((u,f)=>{
   const v=.5+.22*Math.sin((i+f)*4.12+w)
   const h=[.02,v,1.83,2.34][j]
   const c=[0xff9729,v>.54?0xd54b09:0x93240b,0x48110a,0x210c08][j]
   return b.vertex('fire',c,[u,h,.046],[0,0,1],0,0,k)
  })
  let low=heat(live?1:.44,0)
  for(let j=1;j<4;j++){
   const high=heat(live?1:.42,j)
   b.link('fire',low[0],low[1],high[1],low[0],high[1],high[0])
   low=high
  }
  if(i)b.box('brass',iron,x,.12,.16,.074,2.23,.078)
 }
 if(live)b.fire(0,.21,.094,w*.57,.92,{n:4,depth:.14,halo:3.4,sparks:false})
}

export function gate(b,p,l,stage){
 const {w,h,opening}=p,r=opening/2,a=w/2-r,H=min(5.72,h-1.74),t=h+1.24
 if(w>10)crane(b.at(w/2-a-.86,t+.98,-.29,.57),stage)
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
 }else if(stage===1){
  noticeBoard(b,p)
  const y=h-(p.style==='castle'?2.19:p.style==='timber'?.74:.77)
  b.box('oak',soot,0,y-.585,1.86,4.84,1.17,.38)
  for(const f of sides){
   b.box('dressed',grey,0,y+f*.64-.086,1.85,5.16,.19,.51)
   b.box('brass',copper,f*2.38,y-.56,2.04,.13,1.12,.061)
  }
  if(p.style==='castle')for(let i=-3;i<=3;i++)grille(b,i*1.06,y+1.19,1.74,.43,1.16,i%3===0)
  for(const f of sides){
   const m=b.at(0,0,0,f>0?0:PI)
   arch(m.at(0,0,2.02),r+.23,H+.23,.47,.38,light)
   frieze(m,0,t-.46,1.729,w-a*1.64,.44,brass)
   for(const k of sides){
    const x=k*(r+a*.62)
    standard(m.at(x,t-.13,2.14),min(1.57,a*.55),min(t-3.78,5.7),l.dye)
    lantern(m.at(k*(r+.41),3.69,2.02),1.83)
    m.box('dressed',grey,k*(r+.35),0,1.89,.78,.75,.51)
    m.box('brass',copper,k*(r+.35),.76,1.89,.77,.09,.49)
   }
   for(const k of sides){
    const x=k*(w/2-.18)
    m.box('dressed',grey,x,0,1.81,.62,1.11,.62)
    for(const y of [1.07,4.21,t-1.14]){
     m.box('dressed',pink,x,y,1.72,.74,.34,.81)
     m.box('brass',copper,x,y+.31,1.73,.72,.12,.78)
    }
   }
   if(f<0)for(let i=-2;i<=2;i++)grille(m,i*1.14,H+1.06,1.726,.52,1.03,i%2===0)
  }
 }else{
  for(const f of sides){
   const x=f*(r+.465)
   b.panel('dressed',basalt,x,1.06,2.026,.26,3.43)
   for(const y of [1.32,2.54,3.86]){
    for(const k of sides)b.panel('brass',brass,x+k*.045,y+.11,2.034,.024,.45)
    knot(b,x,y,2.04,.146,gilt)
   }
   for(const z of [-1.25,0,1.25])b.box('oak',soot,f*(r+.01),.01,z,.1,H-r*.39,.33)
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
  const stair=Math.abs(b.x)<r?l.level(b.x,b.z+r*1.14)-b.y:0,hearth=stair<-1
  for(let i=0;i<8;i++){
   const m=b.at(0,0,0,i*PI/4)
   grille(m,0,neck+.48,r*.93,r*.4,r*.51,i%3===0,.24)
   const knee=m.at(0,0,r*.82)
   for(const f of sides)knee.beam('dressed',grey,[f*.37,neck-1.95,-r*.104],[f*.37,neck,.15*r],.27,.4)
   if(i%2===0){
    const a=m.at(0,0,r*.86)
    const start=!i&&hearth?stair+4.57:foot
    // Bury the tail of the spur in the taper, even on the widest drum.
    course(a.at(0,0,-r*.11),'granite',grey,start,r*.41,r*.76,neck-start,.74,.39+r*.22,.48)
    a.box('dressed',light,0,neck-1.4,0,r*.4,.47,r*.46)
    if(i%4===0)standard(a.at(0,neck-1.43,r*.24),min(1.49,r*.39),min(5,neck*.45),l.dye)
   }else for(let y=2.6;y<neck-3.25;y+=3.2){
    const z=r*.924*(1.14-.35*(y-foot)/(neck-foot))
    m.box('dressed',basalt,0,y-.17,z-.068,.55,1.56,.25)
    m.panel('plain',0x211d19,0,y,z+.061,.25,1.17)
    m.box('dressed',grey,0,y-.19,z,.77,.16,.42)
    m.box('dressed',grey,0,y+1.18,z-.04,.71,.18,.39)
   }
  }
  // The stair rises behind the tower. Face the grate down the slope,
  // where somebody coming through the gate can see the fire.
  if(hearth){
   const y=stair+.72,m=b.at(0,y,r*1.002)
   m.box('granite',basalt,0,-1.46,-.16,2.38,1.26,.93)
   furnace(m,1.61,true)
   course(m,'granite',grey,2.55,2.61,.97,1.43,1.58,.57)
   m.box('dressed',light,0,2.46,.02,2.77,.19,1.19)
   m.box('brass',copper,0,3.91,0,1.71,.15,.7)
   for(const f of sides){
    const a=b.at(0,y,0,f*PI/4)
    grille(a,0,1.22,r*.991,.49,1.72,false)
   }
  }
  b.facets('brass',copper,0,h-.61,0,r*1.01,.28,r*1.06,8)
 }
}

// Only the thickness outside X and Z belongs to the stonemasons.
// The room, dais and people inside are the same at every distance.
// Two roof pitches shed the snow into the side courts. Iron dogs hold it
// back above the entrance. The two doors stand open against the reveals.
function siegeRoof(b,w,d,h,k){
 const x=w/2+1.42,z=d/2+1.78
 for(const f of sides){
  if(!k){
   const m=b.at(0,0,0,f>0?0:PI)
   m.face('oak',soot,[-x,0,z-.7],[x,0,z-.7],[0,h,z-.7])
   m.face('slate',0x37414b,[x,0,z],[x,0,-z],[0,h,-z],[0,h,z])
   for(const s of sides)m.beam('oak',soot,[s*x,-.26,z],[0,h,z],.71)
   m.box('oak',soot,x,-.47,0,.91,.71,2*z)
   m.box('oak',soot,0,0,z-.74,2*x,1.17,1.42)
   for(const g of sides){
    m.beam('oak',0x836044,[0,1.02,z-.09],[x*g*.58,h*.41,z-.09],.57)
    m.beam('oak',0x836044,[0,h*.63,z-.09],[x*g*.58,1.02,z-.09],.57)
   }
   m.box('oak',0x694a32,0,0,z,.92,h,.71)
   for(let j=-3;j<=3;j++)m.box('oak',0x594332,j*x*.22,0,z-.52,.44,h*(1-Math.abs(j)*.22),.64)
  }else if(k===1){
   for(let i=1;i<4;i++){
    const y=h*i*.17,u=f*x*(1-i*.17)
    for(let j=-4;j<=4;j++)b.beam('brass',iron,[u,y-.17,z*j*.23],[u+f*.46,y+.72,z*j*.23],.14)
    b.box('brass',iron,u+f*.41,y+.55,0,.19,.34,2*z)
   }
  }
 }
}
function siegeHall(b,q,l,k){
 const {w,d,t,X,Z,door,h}=q,F=d/2,m=b.at(0,0,F)
 const stone=0x6e7272,lintel=0x49494b
 siegeRoof(b.at(0,h,0),w,d,21,k)
 if(!k){
  b.box('granite',stone,0,0,-F+t/2,w,h,t)
  b.box('oak',soot,0,q.H+.28,0,w-.48,.17,d-.4)
  b.box('plain',0x160f0c,0,-.094,0,w,.1,d)
  m.box('granite',stone,0,10,-t/2,door,h-10,t)
  m.box('dressed',lintel,0,10,.15,8,1.22,1.36)
  for(const f of sides){
   b.box('granite',stone,f*(X+w/2)*.5,0,0,w/2-X,h,2*Z)
   m.box('granite',stone,f*(door+w)/4,0,-t/2,(w-door)/2,h,t)
   const a=m.at(f*door/2,0,0,f*1.72)
   a.box('oak',soot,f*door/4,0,0,door*.5,10,.33)
   for(const x of [3.41,8.91])course(m.at(f*x,0,.22),'granite',lintel,0,2.73,2.85,h,1.7,1.12)
   m.box('dressed',grey,f*5.6,0,.45,2.42,1.87,1.41)
   beacon(m.at(f*5.6,1.87,1.01),2.72)
  }
  m.box('dressed',lintel,0,h-3,1,21,2.9,2.54)
  for(let j=-5;j<=5;j++)m.beam('granite',stone,[j*1.89,h-5,0],[j*1.89,h-2,2.04],1.02,1.36)
 }else if(k===1){
  for(const f of sides){
   const a=m.at(f*door/2,0,0,f*1.72)
   for(const y of [.52,2.31,5.14,7.7,9.34])a.box('brass',iron,f*door/4,y,0,door*.5,.26,.4)
   for(const y of [14.6,22.8])grille(m,f*5.69,y,.054,.84,2.13,true,.29)
   standard(m.at(3.4*f,23.91,1.46),1.59,11.81,l.dye)
   m.box('brass',iron,3.41*f,10.3,1.22,2.42,.46,.51)
   m.box('brass',copper,3.41*f,10.63,1.22,2.49,.17,.57)
  }
  knot(m,0,18.84,.12,2.4,gilt)
  for(let i=-3;i<=3;i++)grille(m,i*2.87,h-2.53,2.31,.56,1.57,i%3===0,.12)
 }
}

function hall(b,q,l,stage){
 const {w,d,t,X,Z,door}=q,h=q.open?q.h+q.rise:q.h,F=d/2,wing=w/2-X
 if(q.kind==='capital')return siegeHall(b,q,l,stage)
 if(!stage){
  b.box('granite',l.rock,0,0,-F+t/2,w,h,t,.49)
  for(const f of sides){
   b.box('granite',l.rock,f*(X+wing/2),0,0,wing,h,2*Z,.49)
   b.box('granite',l.rock,f*(door+w)/4,0,F-t/2,(w-door)/2,h,t,.49)
   const side=min(2.16,wing+.18)
   course(b.at(f*(w/2+.18-side/2),0,0),'granite',grey,0,side,d+.55,h+1.75,side*.67,d-1.12,.52)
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
  // Four fingers hold the fire above the roofs and shield it from the wind.
  const peak=b.at(0,top+3.77,0)
  for(const f of sides)for(const k of sides){
   const a=peak.at(f*w*.137,0,k*d*.112)
   course(a,'dressed',light,0,1.15,1.22,3.1,.64,.77)
   a.box('brass',copper,0,2.65,0,.93,.23,.99)
  }
  beacon(peak,min(w*.21,4.3))
  peak.effect('smoke',0,2.41,0,1.15)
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
  m.box('dressed',basalt,0,h-.91,.06,w-.3,.87,.27)
  frieze(m,0,h-.51,.206,w-.61,.74,brass)
  for(const f of sides){
   const side=m.at(f*(w/2-.89),0,0)
   course(side,'granite',grey,0,1.99,1.35,h+1.19,1.14,.76)
   for(const y of [1.05,7.75,h+.7]){
    side.box('dressed',light,0,y,0,2.08,.37,1.61)
    side.box('brass',copper,0,y-.18,0,1.98,.21,1.43)
   }
  }
  for(let i=-2;i<=2;i++)grille(m,i*1.21,8.18,.043,.76,h-9.62,i!==1,.37)
  for(let i=0;i<4;i++){
   const a=b.at(0,0,0,i*PI/2),len=i%2?d:w,z=(i%2?w:d)*.5
   for(let j=-1;j<=1;j++)grille(a,j*len*.13,h+7.89,z*.39+.04,len*.079,1.68,true)
   if(!i)continue
   const n=round(len/3.12)
   for(let j=0;j<n;j++){
    const x=len*((j+.5)/n-.5)
    grille(a,x,h-5.62,z+.05,1.31,3.62,j%3!==0,.29)
    course(a.at(x+len/n*.45,0,z),'granite',grey,0,1.18,1.07,h,.54,.57)
   }
  }
 }
}

export function monument(b,p,l,stage){
 const {id,kind}=l.port,q=greatHall(id,kind,p.landmark)
 hall(b.at(q.x,0,0),q,l,stage)
 if(kind==='capital')for(const f of sides){
  const m=b.at(f*23,0,-1)
  siegeRoof(m.at(0,22,0),17,24,12,stage)
  if(!stage){
   course(m,'granite',0x606567,0,18,25,21,16,23)
   m.box('dressed',grey,0,21,0,17.5,1,24.5)
  }else if(stage===1)for(const y of [4,12,17])for(const x of [-3,3])
   grille(m,x,y,12.56-y/21,.67,1.83,x>0)
 }
 for(const [i,[x,z,r]] of q.towers.entries()){
  const m=b.at(x,0,z)
  if((kind==='glass'||kind==='forge')&&i<2){
   const h=i?12:18
   if(!stage){
    m.facets('granite',l.rock,0,0,0,r*1.14,h*.52,r*.96,8)
    m.facets('granite',grey,0,h*.52,0,r,h*.28,r*.52,8)
   }
   stack(m,h*.72,h*.56,r*.55,true,stage)
   if(stage===1){
    for(const t of [.82,.94,1.16]){
     const W=r*.55*(1+.67*(1.28-t)/.56)
     m.box('brass',iron,0,h*t,0,W+.13,.26,W+.09)
    }
    for(const t of [.16,.37,.5])m.facets('brass',iron,0,h*t,0,r*(1.17-.34*t),.21,r*(1.17-.34*t),8)
    for(let j=0;j<8;j++){
     const a=m.at(0,0,0,j*PI/4)
     if(j%2===0||!i&&j!==6)furnace(a.at(0,.81,r*1.047),min(2.14,r*.44),!j||j===1)
     if(j%2===0)course(a.at(0,0,r*.89),'granite',grey,3.56,r*.72,r*.39,h*.5-3.55,r*.62,r*.25)
    }
   }
  }else{
   const h=kind==='capital'?[32,39,25][i%3]:kind==='market'?21:24
   if(kind==='capital'&&!stage){
    m.facets('slate',0x38404a,0,h+.57*r,0,r*1.22,2.51*r,.21,8)
    m.facets('brass',copper,0,h+3*r,0,.34,1.91,.02,7)
   }
   tower(m,r,h,kind==='market'?'lantern':'watch',l,stage)
  }
 }
}
