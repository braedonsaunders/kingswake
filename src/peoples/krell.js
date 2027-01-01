import {peoples} from '../../shared/peoples.js'
import {sides,tau} from '../portsMason.js'
import {entry} from '../portsStreet.js'
import {noticeBoard,portal} from '../portsLandmarks.js'
import {hash} from '../timbers.js'

const {sin,cos,abs,sign,min,max,ceil,PI}=Math
const {dye,trim}=peoples.krell
const ash=0xb7ab97,quill=0x252631,ochre=0xd68b32,bone=0xf4e8c9,rock=0x716c69
export function livery({port}){
 return {port,dye,trim,roof:quill,tile:ash,rock,wash:bone,accent:ochre,rustic:true,carvedSigns:true}
}

// A forked tail on a long counterweight, silhouetted even in the distant batch.
function vane(b,s){
 b.facets('oak',ash,0,-.7*s,0,.19*s,3*s,.083*s,6)
 b.beam('oak',quill,[-1.8*s,1.8*s,0],[1.9*s,1.8*s,0],.135*s)
 for(const f of sides){
  const p=(x,y)=>[x*s,y*s,f*.008*s],face=(c,...points)=>b.face('oak',c,...(f<0?points.reverse():points))
  face(ochre,p(-.42,1.74),p(-2.52,2.92),p(-1.73,1.8),p(-2.29,1.01))
  face(bone,p(1.28,1.44),p(2.32,1.83),p(1.18,2.2))
 }
}

function ribs(m,r,h,far=false){
 for(const f of sides){
  const x=r*f
  m.tube(far?'oak':'lime',bone,[[x,0,0],[1.09*x,h*.42,.13],[x,h*.76,.22],[.72*x,h*.95,.31],[.23*x,h*1.04,.36],[-.47*x,h*1.16,.29]],t=>min(.32,.12*r)*(1-.92*t*t),7)
  if(!far)for(let i=0;i<3;i++)m.facets('hemp',dye,x*1.04,.24+i*.096,.06,min(.36,.14*r),.082,min(.36,.14*r),7,false)
 }
}

// Split willow crosses in and out of the stakes. The frame behind it has the
// exact openings and charred edges used by the settlement's collision plan.
export function infill(m,p,{w,h}){
 m.box('oak',dye,0,0,-.031,w,h,.18)
 const n=2*ceil(w/.96),rows=ceil(h/.155)
 for(let i=0;i<n;i++){
  const x=w*(i/n-.5),u=x+w/n
  m.box('oak',ash,x,0,.125,.062,h,.074)
  for(let j=0;j<rows;j++){
   const y=h*j/rows,H=h/rows-.012,z=(i+j)%2?.073:.18
   m.face('oak',j%8<2?quill:j%8===2?ochre:i%3?ash:trim,[x,y,z],[u,y,.253-z],[u,y+H,.253-z],[x,y+H,z],.66+.31*hash(i,j))
  }
 }
}

function chimes(m){
 m.beam('oak',ash,[-.83,0,0],[.83,0,0],.075)
 for(let i=-4;i<=4;i++){
  const x=i*.18,h=.34+.31*cos(i*.63)
  m.cord([[x,0,0],[x,-h,0]],.012,dye,3)
  m.facets('plain',i%2?0x45989a:ochre,x,-h,0,.071,.13,.036,5)
  m.facets('lime',bone,x,-h-.31,0,.029,.32,.059,5)
 }
}

export function ledge(m,p,kit){
 const {w,d,h,porch,seed,door}=p,z=d/2+porch
 m.box(kit?'rock':'oak',rock,0,-2.3,0,w*.86,2,d*.85)
 m.box('oak',ash,0,-.32,porch/2,w,.22,d+porch)
 if(!kit)return
 for(const f of sides){
  const x=f*(w/2-.37)
  m.beam('oak',ash,[x,-.27,-d*.57],[x,-.27,z+.53],.27)
  m.beam('oak',dye,[x,-1.93,d*.32],[x,-.33,z+.12],.22)
  for(let j=0;j<4;j++)m.box('hemp',dye,x,-.44,z+.06+j*.07,.32,.34,.053)
  for(let j=0;j<6;j++){
   const u=x+f*(hash(j,seed)-.55),v=z+.013
   m.face('lime',bone,[u,-.117,v],[u+.067,-.32,v],[u+.14,-.117,v])
  }
  // A landing spar projects from the gable, above a walker's head.
  const y=max(2.38,h-.25)
  m.beam('oak',ash,[x,y,0],[x+f*2.24,y,.21],.18)
  m.beam('oak',dye,[x,1.22,0],[x+f*1.76,y,.16],.13)
 }
 const front=m.at(0,0,d/2+.31)
 ribs(front,door/2+.39,max(2.58,h))
 if(w>5){
  const x=(w+door)*.25
  front.beam('oak',ash,[x,h,0],[x,h-.12,.71],.092)
  chimes(front.at(x,h-.13,.69))
  const prev=kit.turn,at=kit.toWorld?.(front.x,front.z)
  let next=0
  kit.turn=env=>{
   prev?.(env)
   const {t,g,eye}=env
   if(t<next||Math.hypot(eye.x-front.x,eye.z-front.z)>16)return
   next=t+5+11*hash(seed,Math.floor(t))
   g.sound?.emit('bone-chimes',{at:{...at,y:kit.site.y+m.y+h},rate:2.25+.51*hash(seed,t),v:.13,r:19})
  }
 }
}

// The first courses follow a nearly square wall. Above the eaves they pull
// tight into a round throat. Each overlapping course casts its own thin shadow.
export function nest(b,w,d,h,seed,far){
 const n=far?12:24,rows=far?3:12,lean=.18*w*sin(seed)
 function point(i,t,out=0){
  const a=tau*i/n,curve=v=>sign(v)*abs(v)**(.32+.68*t)
  const r=(1-t)*(1-.47*t)+.048+out
  return [lean*t+curve(sin(a))*(w/2+.47)*r,h*t-.19*(1-t)+.09*cos(4*a+seed)*(1-t),curve(cos(a))*(d/2+.47)*r]
 }
 for(let i=0;i<n;i++){
  for(let j=0;j<rows;j++){
   const lo=j/rows,hi=(j+1)/rows,c=lo>.68?quill:j===1?ochre:j%4===0?dye:seed%2?ash:0xb49165
   const a=point(i,lo,far?0:.045),u=point(i+1,lo,far?0:.045)
   b.face('oak',c,a,u,point(i+1,hi),point(i,hi),.73+.27*hash(i,j))
   if(!far)b.face('oak',dye,u,a,point(i,lo,-.012),point(i+1,lo,-.012),.58)
  }
  if(!far&&i%2===0){
   b.tube('oak',i%4?trim:quill,[point(i,0,.065),point(i,.36,.061),point(i,.73,.053),point(i,1,.035),[lean+.82*sin(tau*i/n),h+.96,.82*cos(tau*i/n)]],t=>.104-.053*t,5)
  }
  if(!far)b.face('oak',quill,point(i+1,0),point(i,0),[0,-.09,0])
 }
 b.facets('oak',quill,lean,h-.34,0,.42,.68,.24,8)
 vane(b.at(lean,h,0,seed*.51),min(1.8,.42+w*.086))
}

export function house(b,p,l,stage){
 if(p.croft){
  nest(b,p.span,p.run,p.rise,p.seed,p.far)
  return
 }
 const {w,d,inside,seed,floors=1}=p,H=inside?.ceiling??3.1,h=H+(floors-1)*3+.55
 if(!stage){
  b.box('oak',dye,0,inside?H:-.4,0,w,inside?h-H:h+.4,d)
  nest(b.at(0,h,0),w,d,min(w,d)*.73,seed,true)
  return
 }
 const m=b.at(0,0,d/2),gap=inside?.door??1.64
 if(!inside)entry(m,0,.14,gap,2.43,stage,dye,p)
 if(stage===1){
  ribs(m.at(0,0,.34),gap/2+.42,3)
  for(let i=0;i<4;i++){
   const W=i%2?d:w,D=i%2?w:d,a=b.at(0,0,0,i*PI/2).at(0,0,D/2)
   for(const f of sides){
    a.beam('oak',ash,[f*W*.45,-.44,.08],[f*W*.51,h,.29],.29)
    if(inside&&!i)a.panel('oak',ash,f*(W+gap)/4,0,.032,(W-gap)/2,H)
   }
   if(inside&&i)a.panel('oak',ash,0,0,.032,W,H)
   a.box('oak',quill,0,h-.52,.05,W,.39,.36)
  }
 }else chimes(m.at(w*.32,h-.11,.34))
}

export function wall(b,{w,d,h},l,stage){
 if(!stage)b.box('rock',rock,0,-.51,0,w,h+.51,d)
 else for(const f of sides){
  const m=b.at(0,0,f*d/2,f<0?PI:0)
  if(stage===1)m.box('oak',ash,0,h-.36,0,w,.38,.32)
  else for(let i=0;i<w;i+=1.38)m.beam('oak',ash,[i-w/2,.16,0],[i-w/2,h+.96,.32],.18)
 }
}

export function gate(b,p,l,stage){
 const {w,h,opening}=p,W=(w-opening)/2
 for(const f of sides)wall(b.at(f*(w-W)/2,0,0),{w:W,h,d:3.6},l,stage)
 if(!stage){
  b.box('oak',quill,0,h-.67,0,w,.74,3.7)
  nest(b.at(0,h,0),opening+3,4,4,p.seed,true)
 }else if(stage===1){
  ribs(b.at(0,0,1.93),opening/2+.38,h)
  noticeBoard(b,p)
 }
 if(stage)portal(b,l,3.6,stage)
}

export function tower(b,r,h,style,l,stage,foot=min(-.5,-b.y-1.6)){
 if(!stage){
  b.facets('rock',rock,0,foot,0,r,h+1-foot,.71*r,9)
  b.facets('oak',ash,0,h-1,0,r*.74,1,r*1.43,10)
  nest(b.at(0,h+1,0),r*2.5,r*2.5,r*2,7,true)
 }else for(let i=0;i<8;i++){
  const m=b.at(0,0,0,i*PI/4)
  if(stage===1)m.beam('oak',ash,[0,h-4,r*.64],[0,h,r*1.47],.21)
  else m.beam('oak',quill,[0,h,r],[0,h,r+2.7],.19)
 }
}
export function monument(b,p,l,stage){
 if(!stage){
  b.facets('rock',rock,0,-.25,0,1.6,1.34,1.17,7)
  vane(b.at(0,2,0),2.3)
 }else if(stage===1)ribs(b.at(0,1,0),1.09,3.8)
 else chimes(b.at(0,3.91,.27))
}

// The lookouts take the weight of two long flight spars. Their mortises
// sit above the ladder opening. The signal feathers show the windward side.
export function flight(m,place,b,p){
 const {w,h,d,far}=p
 if(b.type==='lookout'){
  const lean=b.id==='spire'?-1:1
  for(const f of sides){
   const x=f*(w*.5-.21)
   for(const g of sides){
    const z=g*(d*.5-.21)
    for(let j=0;j<3;j++){
     const y=h*j/3
     m.beam('oak',quill,[x,y,z],[-x,y+h/3,z],.21)
    }
    m.beam('oak',ash,[x,h-3,z],[x+lean*5,h+.23,z],.31)
    m.beam('oak',quill,[x,h,z],[x+lean*6,h+.31,z],.25)
   }
  }
  m.beam('oak',ash,[lean*7,h+.29,-d*.49],[lean*7,h+.29,d*.49],.32)
  m.facets('oak',quill,lean*7,h+.28,0,.19,9.16,.082,6)
  for(let i=0;i<3;i++){
   const a=m.at(lean*7,h+8.87-i*1.43,0)
   const point=(t,r)=>[lean*t*(6-i*1.05),r*(1-t*.84)-.93*t+.32*sin(t*6),.48*sin(8*t+i)]
   for(let j=0;j<7;j++){
    const u=j/7,v=(j+1)/7
    const q=[point(u,-.61),point(v,-.61),point(v,.61),point(u,.61)]
    a.face('oak',i===1?ochre:bone,...q)
    a.face('oak',i===1?ochre:bone,...q.reverse())
   }
  }
  return
 }
 // A stripped pine bound to the uphill corner carries the signal
 // vane above the canopy. It uses the watch's existing foundation.
 if(b.id==='watch'&&place.id!=='high-pinion'){
  const a=m.at(-w*.44,0,-d*.44),H=26+(p.seed%4)
  a.facets('oak',ash,0,-.6,0,.39,H+1,.16,8)
  vane(a.at(0,H,0),1.83)
  for(const f of sides){
   a.beam('oak',quill,[0,H-8,0],[f*2.83,H-3,0],.18)
   a.beam('oak',ash,[0,H-3,0],[f*3.26,H-3,0],.23)
   for(let i=0;i<3;i++){
    const u=f*(1.15+i*.79),t=H-3,v=t-2.4-i*.75
    const q=[[u-.37,t,0],[u+.37,t,0],[u+.32,v+.44,.39],[u-.28,v,.37]]
    a.face('oak',i===1?ochre:bone,...q)
    a.face('oak',i===1?ochre:bone,...q.reverse())
   }
  }
  if(!far)for(const y of [1,2.6,5,9,H-7,H-3])a.facets('hemp',dye,0,y,0,.46,.33,.45,9)
  return
 }
 if(b.id!=='hall')return
 const front=m.at(0,h,d*.5)
 if(place.id==='high-pinion'){
  // The pike's backbone projects over the stairs. Its ribs hang clear
  // of the tallest visitor even at the root of the spine.
  front.tube('oak',ash,[[0,.26,-.9],[0,1.9,1.5],[0,2.48,3.82],[0,2.91,6.6]],t=>.34-.21*t,8)
  for(const f of sides){
   front.beam('oak',quill,[f*w*.38,-.69,0],[0,2.49,4.2],.25)
   for(let i=0;i<7;i++){
    const z=.9+.82*i,H=1.55+.25*i,R=f*(1.4+1.03*sin(i*.57))
    front.tube('oak',i%3?bone:0xcaad79,[[0,H,z],[R*.61,H-.19,z+.07],[R,H-.89,z+.3],[R*.91,H-1.87,z+.73],[R*.68,H-2.39,z+.93]],t=>.173-.134*t,7)
   }
  }
  return
 }
 for(const f of sides){
  const a=front.at(f*(w/2-.31),0,.09)
  const spur=place.id==='gale-roost'?5.8:3.16
  a.beam('oak',ash,[0,-.09,-.81],[f*.74,1.32,spur],.22)
  a.beam('oak',quill,[0,-1.23,0],[f*.55,1.03,spur*.81],.18)
  if(place.id==='scarp-hold')ribs(a.at(0,.15,0),.73,3.43,far)
  if(place.id==='talon-crag')nest(a.at(f*.68,1.31,spur),2,2.3,2.17,p.seed+f,true)
  if(place.id==='gale-roost')vane(a.at(f*.74,1.31,spur),1.12)
  if(place.id==='wind-spire'&&!far)for(let i=0;i<3;i++)chimes(a.at(f*(.32+.2*i),.51+.36*i,1+i))
 }
}
