import {frame} from '../../shared/settle/frame.js'
import {buildingSpec,buildSeed,roofPitch,gableFront} from '../../shared/settle/kit.js'
import {placesIn} from '../../shared/settle/interiors.js'
import {builders} from '../peoples/index.js'
import {cover} from '../peoples/roofCells.js'
import {cookfire} from '../peoples/fittings.js'
import {furnish} from './rooms.js'
import {hash} from '../timbers.js'
import {sides} from '../portsMason.js'
import {anvil,leaf,chalk,ashes} from './remains.js'

const {PI,min,ceil}=Math
const coal=0x272122
function wall(m,p,q){
 const {far,wood,ruin:r,seed}=p,{w,h,post}=q
 const c=h<p.h||r>.3?coal:wood
 if(p.canvas&&!post){
  m.box('canvas',p.col,0,0,0,w,h,.05)
  if(q.side===0)m.box('canvas',p.dye||0x762f22,0,h-.49,0,w,.22,.06)
  return
 }
 if(far||post){
  m.box('oak',c,0,0,0,p.canvas?.089:w,h,p.canvas?.09:q.d)
  if(post&&h<p.h&&!far){
   for(const f of sides)m.beam('oak',coal,[0,h-.15,0],[f*.082,h+.19+.12*f,.05],.076)
  }
  return
 }
 const rows=ceil(h/.29),dy=h/rows
 for(let i=0;i<rows;i++){
  const burnt=h<p.h||r&&i/rows>1-r*1.65+hash(i,q.x)*.24
  const skin=({dwarf:'dressed',gral:'rock',vesk:'lime',orc:'bark'})[p.race]||'oak'
  m.box(skin,burnt?coal:wood,0,i*dy,0,w,dy-.006,.24+.034*hash(seed,i),.61+.29*hash(seed+i,q.x))
 }
 if(h===p.h&&w>1.52&&q.side!==2&&r<.29){
  p.windows.push(m.at(0,1.09,.16))
 }
 if(r)for(let i=0;i<5;i++){
  const x=w*(hash(i,seed+q.x)-.5)
  m.face('oak',coal,[x-.21,h,.146],[x,h*(.23+.65*hash(seed,i)),.146],[x+.14,h,.146])
 }
}

function threshold(m,p,b,kit){
 const {door,w,h,ruin:r,open}=p,H=min(2.24,h-.17)
 if(r>.34||p.openFront)return
 m.box('oak',r?coal:p.wood,0,H,0,door+.46,h-H,.35)
 if(p.canvas)return
 if(r){
  const u=min((w-door)*.25,door*.53)
  leaf(m.at(-door/2-u-.09,.02,.29,.09),min(door,u*1.9),H,r,.18)
  if(b.id==='home')chalk(m.at(door/2+.12,0,0))
 }else if(open){
  const [x,y,z]=m.point(-door/2,0,0)
  const pivot=kit.part(a=>leaf(a.at(door/2,0,0),door-.04,H,0),x,y,z,m.a)
  pivot.userData.moves=true
  kit.doors.push({pivot,x:m.x,z:m.z,baseA:m.a,dir:1,open:0,buildingId:b.id})
 }else leaf(m,door,H,0)
}

export function croft(root,b,y,place,kit){
 const sp=buildingSpec(b),{w,d,h,porch}=sp,m=root.at(b.x,y+.08,b.z,b.a||0)
 const set=builders(place.race),l=set.livery({port:place,level:0})
 const seed=buildSeed(b),ruin=b.ruin||0,front=sp.canvas||gableFront(b,sp)
 const p={...sp,windows:[],race:place.race,dye:l.dye,seed,ruin,far:!kit,croft:true,span:front?w:d,run:front?d:w,rise:roofPitch(b,sp),
  wood:({dwarf:l.rock,elf:0xb09770,gral:0x655c54,vesk:0xb99d72,orc:0x573e31})[place.race]??[0x827565,0x856e58,0x716558,0x92816d][seed%4],skin:seed%3?'rock':'bark',
  col:[0x675647,0x777045,0x626038,0x766149,0x76704e][seed%5]}
 if(sp.tower||sp.pavilion){
  const deck=sp.tower?h:.45,top=sp.tower?h+2.5:h,e=sp.tower?.2:.25
  const u=root.at(b.x,y,b.z,b.a||0)
  u.box('oak',p.wood,0,deck-.24,0,w,.24,d)
  for(const f of sides)for(const g of sides)u.box('oak',p.wood,f*(w/2-e),-.7,g*(d/2-e),e,top+.7,e)
  if(sp.tower){
   for(const f of sides)u.box('oak',p.wood,f*.4,0,d/2,.1,h+.5,.12)
   for(let i=.23;i<h;i+=.31)u.box('oak',p.wood,0,i,d/2,.91,.064,.085)
  }else{
   for(let i=0;i<3;i++)u.box('oak',p.wood,0,.3-.15*i,d/2+.18+.36*i,2.2,.15,.36)
   if(kit)for(const q of placesIn(b,sp).seats)u.put('stool',q.x,deck,q.z,q.a,1.1)
  }
  set.house(u.at(0,top,0,front?0:PI/2),p,l,0)
  return
 }
 if(sp.canvas)p.col=seed%2?0xb19975:0xc7b28d
 m.box(kit?'rock':'oak',ruin>.32?0x38302e:l.rock,0,-1.48,porch/2,w,1.45,d+porch)
 if(kit){
  const n=ceil(w/.35)
  for(let i=0;i<n;i++)m.box('oak',ruin>.31?i%4?coal:0x433b39:p.wood,(i+.5)*w/n-w/2,-.14,porch/2,w/n-.006,.14,d+porch,.76)
 }
 for(const q of frame(b,sp,seed)){
  const a=m.at(q.x,0,q.z,q.a)
  if(q.stack){
   const hearth=kit&&!ruin&&sp.open?1.6:0
   if(hearth)cookfire(a,hearth,.94,l.rock)
   a.facets(kit?'rock':'oak',ruin>.25?0x524747:l.rock,0,hearth,0,.56,q.h-hearth,.39,7)
   if(!kit)continue
   for(let i=hearth/.36;i<q.h/.36;i++){
    const R=.56-.25*i*.36/q.h
    for(let j=0;j<6;j++)a.at(0,i*.36,0,(j+i*.5)*PI/3).box('rock',i%4?0x766960:0x85786b,0,0,R,R+.04,.35,.186)
   }
   a.facets('rock',coal,0,q.h,0,.47,.16,.42,8)
   if(!ruin)kit.chimneys.push({buildingId:b.id,x:a.x,y:a.y+q.h,z:a.z})
  }else if(q.anvil)anvil(a)
  else wall(a,p,q)
 }
 if(sp.canvas){
  const a=m.at(0,h,0)
  p.skin='canvas'
  const pt=(f,u,t,v=0)=>[f*(w/2+.32)*(1-t),p.rise*t-.16*(1-u*u)+v,u*(d/2+.49)]
  if(ruin<.5)cover(a,p,pt)
  if(ruin<.38)for(const f of sides){
   const end=a.at(0,0,f*d/2,f===1?0:PI)
   end.face('canvas',p.col,[-w/2,-.1,0],[w/2,-.1,0],[0,p.rise,0])
   end.beam('oak',0x553623,[-w/2,-.02,0],[w/2,-.02,0],.1)
   for(const k of sides){
    a.cord([pt(f,k,0),[f*(w/2+.98),-h,k*(d/2+.69)]],.024,0xaa9372,4)
    a.box('oak',0x44332b,f*(w/2+.98),-h-.2,k*(d/2+.69),.089,.46,.09)
   }
  }
 }else if(ruin<.5)set.house(m.at(0,h,0,front?0:PI/2),p,l,0)
 if(!kit)return
 threshold(m.at(0,0,d/2),p,b,kit)
 if(ruin)ashes(m,b,p,kit)
 if(sp.open&&ruin<.4)furnish(m,b,p)
}
