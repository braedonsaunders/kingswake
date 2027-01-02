// Projecting rooms and working lofts. The measurements for the outline
// at the next bend are taken from the same cutting list as the joinery.
import {sides,soot,iron} from '../../portsMason.js'
import {opening} from '../../peoples/humanTimber.js'
import {lancet} from '../../peoples/elfWood.js'
import {grille} from '../../peoples/dwarfStone.js'
import {hullLines,tar,drift} from '../../peoples/gralWreck.js'
import {eye} from '../../peoples/veskReed.js'
import {shopSign,stud} from '../../portsIronwork.js'
import {light} from '../../portsStreet.js'
import {windowBox} from '../../portsGreens.js'
import {streetRandom} from '../../../shared/streets.js'

const {PI,min,max,round}=Math
function glass(m,p,w,h,lit){
 const {race,l}=p
 if(race==='dwarf')return grille(m,0,0,0,w,h,lit)
 for(const stage of [1,2]){
  if(race==='elf')lancet(m,0,0,0,w,h,lit,stage,true)
  else if(race==='human')opening(m,w,h,lit,l.rich,false,l.dye,stage,false)
  else if(race==='vesk'||race==='gral')eye(m.at(0,h/2,0),min(w,h)*.46,lit,stage)
  else light(m,0,0,0,w,race==='orc'?h*.67:h,lit,stage)
 }
 if(race==='krell'||race==='orc'){
  for(const f of sides)m.beam('oak',l.style.rim,[w*f*.63,-.13,.21],[w*f*.35,h+.36,.21],.078)
 }
}

// Lay a shallow hip, leaning ridge, pointed gable or long catslide over
// a bay. The back runs under the original slate or thatch.
function hood(m,p,X,H,Z,far){
 const {cover,roofColor:c,l}=p,hip=cover===1
 const z=Z+.24,x=X+.22,back=-1.14,y=H+.12
 if(cover===3){
  m.face('slate',c,[-x,y,z],[x,y,z],[x,y+.96,back],[-x,y+.96,back])
  for(const f of sides){
   const a=[f*x,y,z],b=[f*x,y+.96,back]
   m.face('plain',l.style.wood,a,b,[f*x,y,back])
   if(!far)m.beam('oak',l.style.rim,a,b,.14)
  }
  if(!far)m.box('oak',l.style.wood,0,y-.13,z,x*2,.16,.16)
  return
 }
 const lean=cover===2?x*.33:0,rise=x*[1.17,.73,.91][cover],u=hip?z-.78:z
 const top=[lean,y+rise,u],end=[lean,y+rise,back]
 for(const f of sides){
  const a=[f*x,y,z],b=[f*x,y,back]
  m.face('slate',c,...(f>0?[a,b,end,top]:[b,a,top,end]))
  if(far)continue
  m.beam('oak',l.style.wood,[f*x,y-.081,z],[f*x,y-.081,back],.19)
  m.beam('oak',l.style.rim,a,top,.132)
  m.face('oak',soot,...(f>0?[top,end,b,a]:[end,top,a,b]))
 }
 if(hip)m.face('slate',c,[-x,y,z],[x,y,z],top)
 else m.face('plain',p.wallColor,[-x,H,Z],[x,H,Z],[lean,y+rise,Z])
 if(far)return
 if(!hip)m.beam('oak',l.style.wood,[0,H,Z+.04],[lean,y+rise,Z+.04],.12)
 m.beam('oak',soot,top,end,.16)
 m.box('oak',l.style.wood,0,H-.04,Z,2*x,.19,.22)
}

function bay(m,p,X,H,Z,far){
 const {l,form,seed,race}=p,{wood,rim}=l.style
 const hatch=form===2,gallery=form===1||form===4
 const mat=far?'plain':race==='dwarf'?'granite':race==='human'?'lime':'oak'
 const front=gallery?.19:Z
 m.box(mat,p.wallColor,0,0,front/2-.36,2*X,H,front+.72)
 if(form!==1||H<2)hood(m,p,X,H,Z,far)
 if(far){
  if(gallery)m.panel('plain',wood,0,.02,Z,2*X,.7)
  m.panel(hatch?'plain':'lit',hatch?wood:race==='gral'?0x363b39:0xaebbbc,0,H*.23,front+.04,X,H*.59)
  return
 }
 m.box('oak',wood,0,-.14,Z*.5,X*2+.23,.21,Z+.37)
 for(const f of sides){
  const x=f*(X-.07)
  m.box('oak',wood,x,-.22,Z*.5,.16,.21,Z+.56)
  m.beam('oak',wood,[x,-.81,-.05],[x,-.12,Z-.06],.15)
  m.box('oak',wood,x,0,front,.147,H,.186)
  if(form===4){
   m.box('oak',wood,x,0,Z,.162,H,.17)
   m.beam('oak',rim,[x,H-.65,Z],[x*.51,H,Z],.105)
  }
  if(!gallery&&form!==3){
   const side=m.at(f*X,.18,Z*.54,f*PI/2)
   side.panel('oak',wood,0,0,.014,Z*.64,H-.32)
   side.panel('lit',0xaebbbc,0,.25,.03,Z*.5,H-.83)
   side.box('oak',rim,0,.24,.045,.055,H-.8,.07)
  }
 }
 if(hatch){
  const W=X*1.37
  for(let j=0;j<8;j++)m.box('oak',j%3?wood:rim,W*(j-3.5)/8,.06,Z+.06,W/8-.01,H-.19,.12)
  for(const f of sides)for(const y of [.31,H-.38]){
   m.box('plain',iron,f*W*.31,y,Z+.13,W*.4,.085,.05)
   stud(m,f*W*.16,y+.04,Z+.16,.024)
  }
  m.box('oak',wood,0,H-.17,Z,.17,.21,1.36)
  m.beam('oak',rim,[0,H-.91,Z+.22],[0,H-.12,Z+.58],.12)
  const a=m.at(0,H-.15,Z+.53)
  a.cord([[-.092,0,0],[-.071,-1.18,0],[.067,-1.18,0],[.074,.09,0]],.027)
  a.round('oak',rim,0,-1.28,0,.103,.24,.14,7)
  a.tube('brass',iron,[[0,-1.2,0],[0,-1.41,0],[.08,-1.56,0],[.19,-1.49,0],[.18,-1.41,0]],t=>.035*(1-.85*t*t),6)
  return
 }
 const n=X>1.57?3:X>1.08?2:1,w=min(.85,X*1.82/n-.28)
 for(let i=0;i<n;i++){
  const x=(i-(n-1)/2)*X*1.79/n
  glass(m.at(x,H*.24,front+.026),p,w,H*.56,(seed+i)%3!==0)
 }
 if(gallery){
  m.box('oak',rim,0,.97,Z,2*X+.26,.114,.152)
  for(const f of sides)m.box('oak',rim,f*X,.97,Z/2,.14,.114,Z)
  const N=round(X*5)
  for(let i=0;i<=N;i++){
   const x=X*(2*i/N-1)
   if(race==='gral'||race==='krell'){
    for(const f of sides)if(i<N)m.cord([[x,.97,Z],[x+X/N,.54,Z+.086*f],[x+2*X/N,.11,Z]],.023,rim,4)
   }else m.box('oak',i%3?wood:rim,x,.05,Z,.077,.95,.078)
  }
  if(seed%2)windowBox(m.at(-X*.37,.62,Z+.17),streetRandom(seed),l,min(1.53,X))
 }else if(form===0)windowBox(m.at(0,.16,Z+.17),streetRandom(seed),l,1.52)
}

export function projections(m,lot,p,far=false){
 const {w,d,floors}=lot,{eave,form,jet,seed,l,race}=p
 if(!far&&race==='krell'){
  const face=m.at(0,0,d/2+.15)
  if(p.trade||p.use==='inn')shopSign(face,w*.39,3.87,.1,l.dye,p.trade||'inn')
  for(const f of sides){
   if(w>=6)glass(face.at(f*w*.324,1.14,0),p,.63,.91,true)
   for(let j=0;j<floors;j++)for(const u of sides)
    glass(m.at(f*(w/2+.14),1.16+j*3,d*.25*u,f*PI/2),p,.81,.96,(seed+j)%3===0)
  }
  face.lamp(-1.37,2.93,.38)
 }
 const attic=floors===1||form===3||form===5
 const high=attic?max(eave,3.74):max(3.66,eave-2.83)
 const face=m.at(0,high,d/2+jet)
 if(form===3){
  // Look out from the slope when the high gable faces the street.
  const side=p.front&&p.roof==='gable'
  const at=side?m.at(w/2+jet,eave,0,PI/2):face
  const W=side?d:w
  for(const f of W>=6.4?sides:[0])bay(at.at(f*W*.237,0,0),p,.81,1.39,.64,far)
 }else{
  const X=min(w*(p.trade?.29:.35),[1.46,3.21,1.13,0,2.43,2.02][form])
  const x=(seed%2?1:-1)*min(w*.5-X-.25,w*(form===0?.14:form===5?.085:0))
  const Z=[.98,1.51,1.15,0,1.32,1.05][form]
  bay(face.at(x,0,0),p,X,attic?form===5?1.66:1.83:2.32,Z,far)
 }
}

// A Gral family roofs its house with an upturned boat. Sample the
// harbour hull at five stations and keep the exposed hoops at the stern.
export function gralHull(m,lot,p){
 const {w,d}=lot,{l,seed,eave,front,pair}=p
 m.face('plain',tar,[-w/2,eave,d/2],[w/2,eave,d/2],[w/2,eave,-d/2],[-w/2,eave,-d/2])
 for(const k of pair?sides:[0]){
  const h=pair?w*(.22+.04*k):front?w*.37:d*.48
  const at=hullLines(pair?w*.49:front?w:d,front?d:w,h)
  const a=m.at(w*k*.25,eave,0,front?0:(seed%7<3?-1:1)*PI/2)
  const c=front&&k>=0?l.roof:l.tile
  for(let j=-2;j<2;j++){
   const u=j/2,v=u+.5
   for(let i=-2;i<2;i++){
    const t=i/2,s=t+.5
    if(k<=0&&front&&i===1)continue
    a.face('slate',j===-2||j===1?tar:c,at(t,u),at(s,u),at(s,v),at(t,v),.71)
   }
   for(const t of [-.5,0,.5])a.face('plain',drift,at(t-.022,u,.097),at(t+.022,u,.097),at(t+.022,v,.097),at(t-.022,v,.097))
   a.face('plain',tar,at(u,-.045,.087),at(v,-.045,.087),at(v,.045,.087),at(u,.045,.087))
  }
  for(const f of sides){
   const [x,y,z]=at(f,0)
   a.face('plain',drift,[x-.16,0,z*.91],[x+.16,0,z*.91],[x+.1,y+.69,z+f*.43],[x-.1,y+.69,z+f*.43])
  }
 }
}
