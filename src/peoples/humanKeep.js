import {sides,oak,honey,soot,iron,granite} from '../portsMason.js'
import {flag,banner} from '../portsStreet.js'
import {portal,noticeBoard} from '../portsLandmarks.js'
import {bell} from '../portsTrades.js'
import {greatHall} from '../../shared/greatHalls.js'
import {streetRandom} from '../../shared/streets.js'
import {roof,heart,weathered,candle,logs} from './humanTimber.js'

const {PI,min,max,abs,sin,cos,ceil,round}=Math
const cut=0xc2b39b

function stakes(b,w,h,seed){
 const n=ceil(w/.39),step=w/n,rng=streetRandom(seed)
 for(let i=0;i<n;i++){
  const x=(i+.5-n/2)*step,z=(rng()-.5)*.076,y=h-.39+rng()*.29
  const r=step*.568
  b.facets('oak',[weathered,0x806148,0x694d36,0x82654e][i%4],x,-.09,z,r,.09+y,r,6,false,.46)
  b.facets('oak',i%3?0xb18e66:0xa57954,x,y,z,r,.38+rng()*.26,.019,6,false)
 }
 for(const y of [h*.31,h-.88])b.box('oak',heart,0,y,.19,w,.19,.18)
}
export function wall(b,p,l,stage){
 const {w,h,d}=p
 if(!stage){
  b.box('oak',heart,0,-.22,0,w,h-.56,d-.29)
  b.box('oak',weathered,0,h-1.67,0,w,.25,d+.49)
 }else if(stage===1)for(const f of sides){
  const m=b.at(0,0,f*(d/2-.13),f<0?PI:0)
  stakes(m,w,h,p.seed+f)
  const n=ceil(w/3.31)
  for(let i=0;i<n;i++){
   const x=(i+.5-n/2)*w/n
   m.beam('oak',heart,[x,.04,.56],[x,h-.68,.28],.33)
   m.beam('oak',oak,[x,h-2.6,.32],[x+w*.46/n,h-1.53,.39],.19)
  }
 }
}

// The breastwork projects beyond the masonry on the ends of the joists.
// Narrow sights between the boards, open air above the rail.
function hoard(b,w,h,stage,lit){
 const n=round(w/1.74),step=w/n
 if(!stage){
  b.box('oak',heart,0,0,0,w,.32,.49)
  b.box('oak',weathered,0,.28,0,w,1.02,.17)
  b.box('oak',heart,0,h-.28,0,w,.29,.34)
 }else if(stage===1){
  b.box('oak',heart,0,1.19,.04,w+.12,.15,.28)
  for(let i=0;i<=n;i++){
   const x=(i-n/2)*step
   b.box('oak',heart,x,-.19,0,.23,h+.21,.28)
   b.box('oak',weathered,x,-.27,-.43,.28,.32,1.64)
   b.beam('oak',heart,[x,-1.3,-.94],[x,-.16,.08],.21)
   if(i===n)break
   const u=x+step/2
   for(let j=0;j<6;j++){
    const slit=j===2&&i%2===0
    b.panel('oak',j%3?0x906b4d:weathered,x+(j+.5)*step/6,.32,.097,step/6-.012,slit?.51:.91,.53)
    if(slit)b.panel('plain',0x201712,x+2.5*step/6,.83,.098,step/6-.02,.38)
   }
   if(lit){
    b.panel('plain',0x211610,u,1.32,-.21,step,h-1.44)
    if(i%3===1)b.panel('fire',0x653319,u,1.36,-.2,step-.31,h-1.57,.36)
   }
   for(const f of sides)b.beam('oak',oak,[u+f*step*.49,h-.84,0],[u+f*step*.18,h-.19,0],.136)
  }
 }else for(let i=0;i<=n;i++){
  const x=(i-n/2)*step
  b.box('plain',iron,x,.23,0,.243,.13,.31)
  b.box('oak',honey,x,.263,.17,.067,.064,.048)
 }
}

export function gate(b,p,l,stage){
 const {w,opening,seed}=p,r=opening/2,t=max(p.h,2.72+r+.76),h=2.54
 const wing=(w-opening)/2,castle=p.style==='castle'
 if(!stage){
  for(const f of sides)b.box('granite',l.rock,f*(r+wing/2),-.17,0,wing,t+.17,3.4,.41)
  b.arch(0,2.72,0,r,.49,3.51,l.rock,t,17)
  b.box('oak',soot,0,t-.26,0,w+1.09,.32,5.05)
  b.box('oak',heart,0,t+h-.19,0,w+1.14,.21,5.12)
 }else if(stage===1){
  noticeBoard(b,p)
  for(const f of sides){
   const x=f*(r+wing*.57)
   b.box('oak',heart,x,3.23,1.99,.16,.16,1.09)
   candle(b,x,3.26,2.43,3.2)
   banner(b,x,t-.62,2.11,1.07,min(3,t-4.25),l.dye,l.port.id)
   for(let j=0;j<6;j++){
    b.box('stone',j%3?cut:granite,f*(r+.235),j*.455,0,.49,.447,3.67)
    b.box('stone',granite,f*(w/2-.19),j*.44,0,.45,.421,3.54)
   }
   b.box('stone',cut,f*(r+.32),2.57,0,.79,.22,3.83)
   if(!castle){
    stakes(b.at(f*(w/2-.15),0,.12,PI/2*f),3.26,t-1.16,seed+f)
    stakes(b.at(f*(w/2-.28),0,1.77),.67,t-1.16,seed+f)
   }
  }
  for(const f of sides){
   b.box('oak',heart,f*2.43,t+1.26,2.71,.13,.14,.94)
   candle(b,f*2.43,t+1.26,3.08,2.51)
  }
  banner(b,0,t+1.44,2.87,1.54,1.56,l.dye,l.port.id)
  if(castle)flag(b,0,t+h+2.43,0,5.8,3.39,l.dye)
 }else{
  // The lowered ends of the teeth show below the raised portcullis.
  for(let i=-4;i<=4;i++){
   const x=i*r*.211,y=2.72+Math.sqrt(r*r-x*x)
   b.box('oak',heart,x,y-.42,.89,.16,.75,.18)
   b.facets('plain',iron,x,y-.73,.89,.012,.36,.144,4,false)
  }
 }
 for(let i=0;i<4;i++){
  const m=b.at(0,t,0,i*PI/2).at(0,0,i%2?w/2+.43:2.4)
  hoard(m,i%2?4.8:w+.86,h,stage,false)
 }
 roof(b.at(0,t+h,0,PI/2),4.85,w+1,2.77,l.roof,seed,stage)
}

// A steep four-sided cap with a short kick out over the wall.
function cap(b,r,h,col){
 for(let i=0;i<4;i++){
  const m=b.at(0,0,0,i*PI/2)
  m.face('slate',col,[-r,0,r],[r,0,r],[r*.72,h*.168,r*.72],[-r*.72,h*.168,r*.72],.71)
  m.face('slate',col,[-r*.72,h*.168,r*.72],[r*.72,h*.168,r*.72],[0,h,0],null,.86)
  m.box('oak',heart,0,-.19,r-.11,2*r,.21,.22)
  m.beam('oak',heart,[r,0,r],[r*.72,h*.168,r*.72],.134)
  m.beam('oak',heart,[r*.72,h*.168,r*.72],[0,h,0],.128)
 }
 b.box('oak',soot,0,-.06,0,r*2,.069,r*2)
}

function slit(m,x,y,w,h,lit){
 m.panel('plain',0x211919,x,y,.025,w,h)
 if(lit)m.panel('fire',0x7e3d19,x,y+.13,.037,w*.69,h-.19,.28)
 m.box('stone',cut,x,y-.14,.02,w+.46,.16,.32)
 m.panel('stone',granite,x,y+h,.041,w+.32,.13)
}

// A square watch on a round stone foot. The keep has its own stair
// turrets which stand up past the battlements.
export function tower(b,r,h,style,l,stage,foot=min(-.5,-b.y-1.6)){
 const keep=style==='keep',timber=!l.rich&&!keep,high=style==='spire'
 const a=r*.8,y=h-2.87,R=a+.87,H=high?r*2.59:keep?r*1.48:r*1.11
 if(!stage){
  b.facets('granite',l.rock,0,foot,0,r*1.14,1.19-foot,r*1.06,12)
  b.box(timber?'oak':'granite',timber?weathered:l.rock,0,.74,0,a*2,y-.76,2*a,.52)
  b.box('oak',heart,0,y-.21,0,2*R,.33,2*R)
  if(keep)b.box('granite',l.rock,0,y,0,a*2,2.88,a*2)
  cap(b.at(0,h,0),keep?a:R+.56,H,l.roof)
  if(keep||high)flag(b,0,h+H-.21,0,4.97,2.96,l.dye)
 }
 for(let i=0;i<4;i++){
  const m=b.at(0,0,0,i*PI/2).at(0,0,a)
  if(keep){
   if(!stage){
    m.box('granite',l.rock,0,y-.22,.34,2*R,2.53,1.13)
    for(let j=-2;j<=2;j++)m.box('granite',l.rock,j*R*.414,y+2,.34,.91,1.47,1.16)
    m.facets('granite',l.rock,a,y-2.72,0,.27,2.77,1.24,9)
    m.facets('granite',l.rock,a,y,0,1.23,5.13,1.23,9)
    m.facets('slate',l.tile,a,y+5.03,0,1.61,3.99,.016,9,false)
   }else if(stage===1){
    for(let j=-2;j<=2;j++)m.beam('stone',cut,[j*1.24,y-1.44,0],[j*1.24,y,.81],.52)
    m.box('stone',cut,0,y+.27,.87,2*R,.24,.33)
    m.facets('stone',cut,a,y+4.73,0,1.31,.32,1.53,9,false)
    slit(m.at(a,y+2.4,1.18),0,0,.27,1.31,false)
   }
  }else hoard(m.at(0,y,.87),2*R,2.87,stage,!timber)
  if(stage!==1)continue
  const n=max(1,round((y-1)/4.3)),dy=(y-1)/n
  for(let j=0;j<n;j++){
   const base=1+j*dy
   if(timber){
    m.box('oak',heart,0,base,.05,a*2+.38,.26,.29)
    m.box('oak',heart,a,base,0,.36,dy,.34)
    for(const f of sides){
     const u=f*a*.51
     m.beam('oak',heart,[u-f*a*.45,base+.16,.08],[u+f*a*.45,base+dy,.08],.19)
    }
    m.box('oak',heart,0,base,0,.27,dy,.33)
   }else{
    for(const f of sides){
     slit(m,f*a*.43,base+.33*dy,.33,1.42,(j+i)%3===0)
     if(keep)for(let k=0;k<5;k++)m.box('stone',cut,f*(a-.21),base+k*dy/5,.04,k%2?.68:.43,dy/5-.063,.19)
    }
    m.box('stone',granite,0,base,0,2*a+.23,.21,.25)
   }
  }
  if(i%2===0)banner(m,0,y-.42,.49,1.53,min(5.82,y*.51),l.dye,l.port.id)
 }
}

function greatWindow(b,r,h,rich){
 const n=rich?5:3,step=2*r/n,material=rich?'stone':'oak',rim=rich?cut:weathered
 b.panel('plain',0x221812,0,0,0,r*2,h)
 b.arch(0,h,.04,r,.27,.37,rim,0,15)
 for(let j=0;j<16;j++){
  const a=PI*j/16,c=a+PI/16
  b.face('plain',soot,[0,h,0],[r*cos(a),h+r*sin(a),0],[r*cos(c),h+r*sin(c),0])
 }
 for(let i=0;i<n;i++){
  const x=step*(i+.5-n/2),y=h+Math.sqrt(r*r-x*x)*.68
  b.panel('lit',i%2?0x997245:0xd89955,x,.13,.034,step-.16,y-.55,.45)
  for(const f of sides){
   b.beam(material,rim,[x+f*step*.44,y-.43,.112],[x,y+.06,.112],.102)
  }
  b.face('lit',0xc58449,[x,y,.032],[x-step*.4,y-.45,.032],[x+step*.4,y-.45,.032])
  if(i)b.box(material,rim,x-step/2,0,.14,.129,y-.11,.19)
  if(rich){
   // A small round light fills each spandrel up to the arch.
   const rad=.146+.29*(1-x*x/(r*r)),mid=y+rad+.061
   const pt=(i,R,z)=>[x+R*cos(i*PI/8),mid+R*sin(i*PI/8),z]
   for(let j=0;j<16;j++){
    b.face('stone',rim,pt(j,rad,.125),pt(j+1,rad,.125),pt(j+1,rad-.087,.125),pt(j,rad-.087,.125))
    b.face('lit',0xbf915e,[x,mid,.035],pt(j,rad,.035),pt(j+1,rad,.035))
   }
   for(const f of sides)b.beam('stone',rim,pt(f*2,rad,.12),pt(f*2+8,rad,.12),.043)
  }
 }
 for(const f of sides)b.box(material,rim,f*(r+.13),0,.03,.31,h,.39)
 b.box(material,rim,0,-.17,.06,r*2+.94,.24,.61)
 for(let j=1;j<4;j++)b.box('plain',iron,0,h*j/4,.081,r*2,.054,.05)
}

export function monument(b,p,l,stage){
 const q=greatHall(l.port.id,l.port.kind,p.landmark)
 const {w,d,h,X,Z,t,door,open}=q,m=b.at(q.x,0,0)
 const rich=l.rich,mat=rich?'granite':'oak',wall=rich?l.rock:weathered
 const rise=max(q.rise,w*.56),z=d/2
 if(!stage){
  m.box(mat,wall,0,0,-z+t/2,w,h,t)
  for(const f of sides){
   m.box(mat,wall,f*(X+w/2)/2,0,0,w/2-X,h,2*Z)
   m.box(mat,wall,f*(door+w)/4,0,z-t/2,(w-door)/2,h,t)
  }
  m.box(mat,wall,0,3.95,z-t/2,door,h-3.95,t)
  m.face('plain',0x170f0a,[-X,.008,Z],[X,.008,Z],[X,.008,-Z],[-X,.008,-Z])
  if(!open)m.box('oak',soot,0,q.H+.31,0,2*X,.21,2*Z)
 }else portal(m,l,d,stage)
 roof(m.at(0,h,0),w,d,rise,l.tile,p.seed,stage,{plaster:true,wall:l.wash,open})
 const face=m.at(0,0,z)
 if(stage===1){
  for(let i=0;i<4;i++){
   const len=i%2?d:w,n=ceil(len/3.6),a=m.at(0,0,0,i*PI/2).at(0,0,i%2?w/2:z)
   if(!rich)logs(a,len,h,p.seed+i,i?0:door,0,i,3.95)
   for(let j=0;j<=n;j++){
    const x=(j/n-.5)*(len-.44)
    if(!i&&abs(x)<3.64)continue
    if(rich){
     a.box('granite',l.rock,x,0,.24,.74,h-.42,.83)
     for(const y of [0,h*.34,h*.74])a.box('stone',cut,x,y,.24,.89,.29,1.07)
    }else a.box('oak',heart,x,0,.13,.39,h,.44)
    if(i&&j<n)slit(a.at(0,0,.17),x+len/(2*n),h*.48,.63,h*.32,true)
   }
  }
  for(const f of sides){
   const x=f*2.51
   face.box(mat,wall,x,0,.45,.54,4.93,1.09)
   face.beam('oak',heart,[x,2.62,.64],[x,4.41,1.71],.31)
   face.box('oak',heart,x,3.35,.94,.21,.2,1.03)
   candle(face,x,3.32,1.39,3.84)
   banner(face,w*f*.327,h-.32,.83,w*.095,h*.55,l.dye,l.port.id)
  }
  greatWindow(face.at(0,5.08,.31),rich?2.93:1.69,rich?h-6.4:2.37,rich)
  face.box('oak',heart,0,4.2,1.57,6.55,.31,.32)
  face.box('oak',weathered,0,4.65,.86,6.96,.21,2.05,.71,null,null,.67)
 }
 for(const [i,[x,v,r]] of q.towers.entries()){
  const R=min(r,(abs(x-q.x)-X-.08)/1.14),keep=rich&&i===0
  tower(b.at(x,0,v),R,keep?h+13:rich?h+4:h+6,keep?'keep':'spire',l,stage,-.29)
 }
 if(!rich){
  const cup=m.at(0,h+rise-.93,-2.4)
  if(!stage){
   cup.box('oak',heart,0,-1.62,0,3.29,2.66,3.29)
   cap(cup.at(0,3.32,0),2.21,5.42,l.roof)
   flag(cup,0,8.62,0,2.44,1.75,l.dye)
  }else if(stage===1){
   for(const f of sides)for(const s of sides)cup.box('oak',heart,f*1.46,.72,s*1.46,.31,2.74,.31)
   bell(cup,0,1.49,0,.89)
  }
 }
}
