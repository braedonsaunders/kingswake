import {sides,tau,soot,oak,honey,iron} from '../portsMason.js'
import {noticeBoard,portal} from '../portsLandmarks.js'
import {streetRandom} from '../../shared/streets.js'
import {greatHall} from '../../shared/greatHalls.js'
import {roof,courses,colours,char,ochre,hide,bone} from './orcTimber.js'

const {PI,sin,cos,min,max,ceil}=Math

function stakes(b,w,h,seed,thick){
 const rng=streetRandom(seed),n=ceil(w/thick),dx=w/n
 for(let i=0;i<n;i++){
  const x=dx*(i+.5-n/2),z=(rng()-.5)*dx*.27,r=dx*.57,y=h+dx*(rng()-.5)
  b.facets('oak',[0x553b2d,0x614536,0x48342a,0x70503b][i%4],x,-.11,z,r,y+.11,r*.93,6,false,.4)
  b.facets('oak',i%3?honey:0x916845,x,y,z,r*.93,dx*(.78+rng()*.86),0,6,false)
 }
}

export function wall(b,p,l,stage){
 const {h,w,d}=p
 if(!stage){
  b.box('oak',char,0,-.2,0,w,h-.49,d)
  b.box('oak',oak,0,h-1.07,0,w,.4,d+.55)
 }else if(stage===1){
  for(const f of sides){
   const m=b.at(0,0,f*(d/2-.18),f<0?PI:0)
   stakes(m,w,h,p.seed,.56)
   for(const y of [h*.29,h-.72])m.box('oak',soot,0,y,.32,w,.26,.24)
   const n=ceil(w/3.9)
   for(let i=1;i<n;i++){
    const x=w*(i/n-.5)
    m.beam('oak',oak,[x,0,.54],[x,h-.62,.32],.37)
    m.box('plain',iron,x,h-.78,.42,.48,.33,.37)
   }
  }
 }
}

function hearth(b,r){
 b.facets('plain',iron,0,0,0,r*.65,r*.47,r,10)
 for(let i=0;i<7;i++){
  const m=b.at(0,0,0,i*tau/7)
  m.beam('oak',soot,[0,.3*r,.85*r],[0,.84*r,-.19*r],r*.19)
 }
 b.fire(0,r*.53,0,1.48*r,2.06*r,{halo:r*5,smoke:.39*r})
}

// One pair of braces carries each lift. Keep the ladder on the inside,
// behind the knees supporting the overhanging fighting deck.
export function tower(b,r,h,style,l,stage,foot=min(-.5,-b.y-1.6)){
 const y=h-1.75,R=r*.89,n=ceil(y/6.3),wide=t=>r*(.77-.24*t),s=wide(1)
 if(!stage){
  b.facets('rock',l.rock,0,foot,0,1.16*r,.96-foot,1.12*r,10)
  b.box('oak',char,0,y-.59,0,R*2,.62,R*2)
  hearth(b.at(0,y,0),min(1.51,r*.42))
 }else if(stage===2){
  for(const f of sides)b.beam('oak',honey,[f*.42,.2,-r*.69],[f*.42,y+.86,-s],.11)
  for(let j=1;j<y/.41;j++)b.box('oak',oak,0,.41*j,-r*.69+(r*.69-s)*j*.41/(y+.86),1.02,.08,.093)
  return
 }
 for(let i=0;i<4;i++){
  const m=b.at(0,0,0,i*PI/2)
  if(!stage){
   m.beam('oak',char,[wide(0),.2,wide(0)],[s,y,s],.67)
   for(let j=0;j<n;j++){
    const t=j/n,u=(j+1)/n
    m.box('oak',oak,0,y*t+.8,wide(t),2*wide(t)+.58,.36,.43)
    for(const f of sides)m.beam('oak',oak,[f*wide(t),y*t+.92,wide(t)+.14*f],[-f*wide(u),y*u-.34,wide(u)+.14*f],.29)
   }
   m.box('oak',oak,0,y,R,2*R,.99,.27)
   m.facets('oak',char,R,y-.7,R,.29,2.72,.21,6,false)
   m.facets('oak',bone,R,y+2.02,R,.21,1.13,0,6,false)
  }else{
   stakes(m.at(0,y,R),R*2,1.32,i+h,.54)
   for(const f of sides)m.beam('oak',oak,[f*s,y-3,s],[f*R,y-.42,R],.37)
   for(const v of [-.46,.7])m.box('oak',soot,0,y+v,R+.27,2*R+.43,.22,.24)
   if(i%2===0)colours(m.at(0,y-.24,R+.42),r*.44,min(5,y*.42),l.dye)
  }
 }
}

function trophy(b,s){
 // The long bridge of the nose and two deep eye sockets below the brow.
 const at=(x,y,z)=>[s*x,s*y,s*z]
 const rings=[[.17,-.67,.4],[.21,-.32,.37],[.46,.07,.13],[.39,.34,.1],[.13,.49,.09]]
 let prev
 for(const [w,y,z] of rings){
  const row=Array.from({length:10},(_,j)=>at(w*sin(tau*j/10),y,z+w*.78*cos(tau*j/10)))
  if(prev)for(let j=0;j<10;j++){
   const k=(j+1)%10
   b.face('oak',bone,prev[j],prev[k],row[k],row[j],.69)
  }
  prev=row
 }
 for(const f of sides){
  b.tube('oak',bone,[at(.27*f,.22,0),at(.56*f,.27,.02),at(.84*f,.61,-.11),at(.96*f,1,-.23),at(.89*f,1.37,-.12)],t=>s*(.136-.132*t),7)
  for(let i=0;i<2;i++)b.tube('oak',bone,[at(f*(.56+i*.25),.27+i*.32,0),at(f*(.49+i*.21),.63+i*.31,.04),at(f*(.5+i*.14),.78+i*.35,.14)],t=>s*(.068-.065*t),5)
  b.tube('plain',0x231914,[at(.21*f,.08,.29),at(.26*f,.075,.42),at(.29*f,.066,.44)],t=>s*(.121-.113*t*t),8)
  b.tube('oak',bone,[at(.12*f,.12,.45),at(.28*f,.23,.414),at(.45*f,.2,.23)],s*.074,6)
  b.tube('plain',soot,[at(.084*f,-.66,.54),at(.071*f,-.47,.547)],s*.031,5)
 }
}

export function gate(b,p,l,stage){
 const {w,h,opening,style}=p,k=opening/2,span=w/2-k
 const y=h-(style==='castle'?2.19:style==='timber'?.74:.77),x=k+min(span*.5,1.37)
 if(!stage){
  b.box('oak',soot,0,y-1.24,0,w+.35,1.91,3.41)
  b.box('oak',oak,0,y+.42,0,w+.85,.52,3.93)
 }else if(stage===1){
  noticeBoard(b,p)
  b.box('oak',char,0,y-1.24,1.83,4.81,1.89,.44)
  for(const v of [-1.33,.51])b.box('plain',iron,0,y+v,2.01,5.21,.16,.19)
  trophy(b.at(0,y+1.25,2.14),1.22)
 }
 for(const f of sides){
  const m=b.at(f*(k+span/2),0,0),s=min(1.24,span*.49),z=1.14
  const horn=t=>[f*(x+s*(.76*t-3.23*t*t)),y+.4+t*s*5.46,z+.22+.86*sin(t*PI)]
  const radius=t=>s*(.79-.785*t**1.47)
  if(!stage){
   m.box('oak',char,0,-.13,0,span,y+.34,3.4,.47)
   b.facets('oak',oak,f*x,-.16,z,.85*s,y+1.11,.82*s,9)
   b.tube('oak',bone,Array.from({length:13},(_,i)=>horn(i/12)),radius,11,(_,d)=>min(1,.5+.12*d))
   b.tube('oak',bone,[[x*f,y-.89,z],[f*(x+.85),y+.26,1.55],[f*(x+1.63),y+.9,1.83],[f*(x+2.62),y+1.25,1.99]],t=>.52-.515*t,8)
   for(const a of sides)b.beam('oak',oak,[f*(k+.24),y-3.12,a*1.13],[f*(k-1.59),y-1.09,a*1.13],.49)
  }else if(stage===1){
   stakes(m.at(0,0,-1.48),span,y+.5,p.seed,.57)
   stakes(m.at(0,0,1.47),span,y+.44,p.seed,.6)
   for(const t of [.04,.14,.26])b.tube('brass',iron,[horn(t),horn(t+.042)],u=>radius(t+.042*u)+.049,12)
   for(const v of [1.07,3.21,y-.88])b.facets('plain',iron,x*f,v,z,.91*s,.31,.91*s,10)
   colours(b.at(f*x,y-1.39,2.36),1.19,min(3.49,y-4.04),l.dye)
   b.box('oak',char,x*f,2.63,1.87,.24,.28,1.82)
   hearth(b.at(x*f,2.89,2.5),.49)
  }else{
   for(let i=0;i<15;i++){
    const t=i/14,u=f*(.36+t*(x-.36)),v=y+1.06+1.58*t*t
    b.tube('brass',iron,Array.from({length:9},(_,j)=>{
     const a=j*PI/4,dy=.112*sin(a),dx=.225*cos(a)
     return [u+f*dx,v+dx*.76*t+(i%2?dy:0),2.32+(i%2?0:dy)]
    }),.036,4)
   }
  }
 }
}

// The lower roof encloses the surveyed room. Its two smaller successors
// straddle the ridge, each with a strip of open wall below its eaves.
export function monument(b,p,l,stage){
 const q=greatHall(l.port.id,l.port.kind,p.landmark)
 const {x,w,d,X,Z,t,door}=q,m=b.at(x,0,0),h=q.open?q.h:q.H+1.42
 const scale=w/13
 if(!stage){
  m.box('oak',char,0,0,-d/2+t/2,w,h,t)
  for(const f of sides){
   m.box('oak',char,f*(X+w/2)/2,0,0,w/2-X,h,2*Z)
   m.box('oak',char,f*(door+w)/4,0,d/2-t/2,(w-door)/2,h,t)
  }
  m.box('oak',char,0,3.95,d/2-t/2,door,h-3.95,t)
  m.face('plain',0x120d0b,[-X,.008,Z],[X,.008,Z],[X,.008,-Z],[-X,.008,-Z])
  if(!q.open)m.box('oak',soot,0,q.H+.3,0,w,.21,d)
  else for(const f of sides)m.face('oak',char,[f*w/2,h,-f*d/2],[-f*w/2,h,-f*d/2],[0,h+q.rise,-f*d/2])
 }else portal(m,l,d,stage)
 let y=h
 for(let j=0;j<3;j++){
  const W=w*(1-j*.222),D=d*(1-j*.112),rise=j===0?q.rise:W*(j===1?.41:.65)
  const H=j?max(3,scale*2.21):h
  roof(m.at(0,y,0),W,D,rise,j===1?hide:l.roof,p.seed+j,stage,{scale:scale*1.29,peak:j===2?1.53:.71,smoke:j===2?5:0})
  if(j&&!stage)m.box('oak',char,0,y-H-rise,0,W,H+rise,D)
  if(stage===1)for(let i=0;i<4;i++){
   const len=i%2?D:W,z=(i%2?W:D)/2,r=m.at(0,y-H,0,i*PI/2).at(0,0,z)
   const n=2*ceil(len/7)
   courses(r,len,H,p.seed+i,i||j?0:door,3.95)
   r.box('oak',soot,0,H-.57,.47,len+1.89,.63,.69)
   for(let a=0;a<=n;a++){
    const x=len*(a/n-.5)
    if(!i&&!j&&Math.abs(x)<2.25)continue
    r.beam('oak',oak,[x,0,.15],[x,H,.61],.62)
    if(a===n)continue
    const u=x+len/(2*n)
    r.panel('plain',soot,u,H-2.42,.4,1.6,1.48)
    for(let k=-1;k<=1;k++)r.panel('fire',0x974415,u+.39*k,H-2.26,.431,.16,1.16,.46)
   }
  }
  y+=rise+max(3,scale*2.21)-.49
 }
 const front=m.at(0,0,d/2)
 if(stage===1){
  for(const f of sides){
   front.beam('oak',char,[f*2.58,0,.48],[f*2.99,5.56,1.06],.74)
   front.beam('oak',oak,[f*2.78,2.83,.69],[f*4.36,5.13,1.76],.46)
   colours(front.at(f*w*.34,h-.41,1.05),w*.113,h*.65,l.dye)
   front.box('oak',oak,f*2.75,2.33,1.13,.29,.28,1.61)
   hearth(front.at(f*2.75,2.59,1.73),.57)
  }
  front.box('oak',char,0,4.73,1.02,9.1,.55,1.98)
  trophy(front.at(0,6.23,2.8),2.09)
 }
 roof(front.at(0,5.23,1.19),7.58,2.04,3.53,hide,p.seed,stage)
 for(const [u,v,r] of q.towers){
  tower(b.at(u,0,v),r,h*(v>0?1.16:1.62)+4,'watch',l,stage,-.29)
 }
}
