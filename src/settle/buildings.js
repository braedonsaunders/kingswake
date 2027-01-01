import {galleyShelter} from './saltStair.js'
import {frame} from '../../shared/settle/frame.js'
import {buildingSpec,buildSeed,roofPitch,gableFront} from '../../shared/settle/kit.js'
import {builders} from '../peoples/index.js'
import {cover} from '../peoples/roofCells.js'
import {courses} from '../peoples/orcTimber.js'
import {course} from '../peoples/dwarfStone.js'
import {block} from '../peoples/gralWreck.js'
import {fittings,cookfire} from '../peoples/fittings.js'
import {furnishRoom} from './rooms.js'
import {hash} from '../timbers.js'
import {sides} from '../portsMason.js'
import {anvil,leaf,chalk,ashes} from './remains.js'

const {PI,min,ceil}=Math
const coal=0x272122
// Keep the entrance wall clear for a peg rail, and a solid bay between lights
// for the charts, shelves and tools that hang there.
function casement(p,q){
 if(q.post||q.side==null||q.side===2||q.h!==p.h||q.w<=1.52||p.openFront||p.canvas||p.soup||p.ruin>=.23)return false
 if(!p.open||p.type==='chapel')return true
 if(!q.side)return q.x>0&&q.x<p.door/2+q.w
 return p.d<7?Math.abs(q.z)<=q.w*.51:Math.abs(q.z)>.1
}
function wall(m,p,q){
 const {far,wood,ruin:r,seed}=p,{w,h,post}=q
 const c=h<p.h||r>.3?coal:wood
 if(p.soup&&!post&&!r){
  m.box('lime',0xead6ac,0,0,0,w,h,.22)
  for(const y of [0,.91,h-.16])m.box('oak',0x573824,0,y,0,w,.16,.29)
  const x=(q.side%2?1:-1)*(w/2-.05)
  m.beam('oak',0x593a29,[-x,1,0],[x,h-.09,0],.156,.29)
  return
 }
 if(p.canvas&&!post){
  m.box('canvas',p.col,0,0,0,w,h,.05)
  if(q.side===0&&h>.49)m.box('canvas',p.dye||0x762f22,0,h-.49,0,w,.22,.06)
  return
 }
 if(far||post){
  m.box('oak',c,0,0,0,p.canvas?.089:w,h,p.canvas?.09:q.d)
  if(post&&h<p.h&&!far){
   for(const f of sides)m.beam('oak',coal,[0,h-.15,0],[f*.082,h+.19+.12*f,.05],.076)
  }
  return
 }
 const rows=ceil(h/.32),dy=h/rows
 if(p.race==='orc'&&!r){
  m.box('oak',wood,0,0,-.053,w,h,.15)
  courses(m,w,h,seed+q.side,0,0,0)
 }else if(p.race==='vesk'){
  m.box('lime',c,0,0,0,w,h,.24)
  for(const f of sides)m.beam('oak',0x795538,[f*w*.46,.01,.118],[f*w*.29,h,.118],.064)
 }else for(let i=0;i<rows;i++){
  const burnt=h<p.h||r&&i/rows>1-r*1.65+hash(i,q.x)*.24
  const tone=burnt?coal:wood,shade=.61+.29*hash(seed+i,q.x)
  if(p.race==='gral')block(m,tone,0,i*dy,0,w,dy,.3,seed+i)
  else if(p.race==='dwarf')course(m,'dressed',tone,i*dy,w,.3,dy,w-.022,.257,shade)
  else m.box('oak',tone,0,i*dy,0,w,dy-.006,.24+.034*hash(seed,i),shade)
 }
 if(casement(p,q)){
  p.windows.push(m.at(0,1.09,.16))
 }
 if(!r&&p.race==='elf'&&w>1.44){
  for(const f of sides)m.beam('oak',0x71462e,[f*w*.47,h*.69,.166],[f*w*.19,h,.166],.094)
 }
 if(r)for(let i=0;i<5;i++){
  const x=w*(hash(i,seed+q.x)-.5)
  m.face('oak',coal,[x-.21,h,.146],[x,h*(.23+.65*hash(seed,i)),.146],[x+.14,h,.146])
 }
}

// The inner frame and the exterior casement belong to the same surveyed bay.
// Coordinates on each wall run to the right when seen from outdoors.
function openings(b,p,parts){
 const {w,d,h,door}=p,holes={front:[{kind:'door',at:0,w:door,y0:.08,y1:.08+(b.soup?1.89:min(2.24,h-.17))}]}
 if(b.type==='boathouse')holes.back=[{kind:'door',at:0,w:w-.8,y0:.08,y1:h-.18}]
 if(!p.canvas&&!p.openFront&&!b.soup&&p.ruin<.23){
  for(const q of parts){
   if(!casement(p,q))continue
   const name=['front','right','back','left'][q.side]
   const at=q.x*Math.cos(q.a)-q.z*Math.sin(q.a)
   ;(holes[name]??=[]).push({at,kind:'window',w:b.type==='store'?1.04:.76,y0:1.05,y1:min(h-.19,b.type==='chapel'?2.58:2.09)})
  }
 }
 return holes
}

function threshold(m,p,b,kit){
 const {door,w,h,ruin:r,open}=p,H=b.soup?1.89:min(2.24,h-.17)
 if(r>.34||p.openFront)return
 if(!r&&!p.canvas&&w>4){
  const x=door*.5+.18
  const style=fittings(p.race)
  for(const f of sides){
   m.box('oak',style.wood,x*f,0,.175,.19,H+.17,.23)
   m.beam('oak',style.rim,[x*f,H-.29,.24],[(x+.31)*f,H,.24],.13)
  }
  m.box('oak',style.wood,0,H,.24,door+1.27,.19,.29)
  if(p.porch||b.type==='smithy')style.candle(m,x+.38,H+.1,.44,1.75,.78)
  if(['inn','store','cookhouse','smithy','boathouse','netshed'].includes(b.type)){
   // A shallow hood on knee braces, just wide enough to unload a basket in rain.
   const u=x+.74
   for(const f of sides){
    m.beam('oak',style.wood,[f*x,H-.43,.2],[f*x,H+.12,1],.107)
    m.beam('oak',style.wood,[f*x,H+.11,1.23],[f*x,H+.43,0],.138)
   }
   for(let j=0;j<5;j++)m.box('oak',style.rim,0,H+.51-.071*j,.23+.226*j,2*u,.082,.28,.79)
   m.box('oak',style.wood,0,H+.11,1.16,2*u+.17,.13,.16)
   if(b.type==='store'||b.type==='netshed'){
    for(let j=0;j<5;j++){
     const rope=Array.from({length:21},(_,i)=>[.24*Math.cos(i*PI/10)-x,H+.12+.42*Math.sin(i*PI/10)-.32,.57+.031*j])
     m.tube('oak',0xc99c61,rope,.022,5)
    }
   }
  }
 }
 m.box('oak',r?coal:p.wood,0,H,0,door+.46,h-H,.35)
 if(p.canvas)return
 if(r){
  const u=min((w-door)*.25,door*.53)
  leaf(m.at(-door/2-u-.09,.02,.29,.09),min(door,u*1.9),H,r,.18)
  if(b.id==='home')chalk(m.at(door/2+.12,0,0))
 }else if(open){
  const [x,y,z]=m.point(-door/2,0,0)
  const pivot=kit.part(a=>{
   leaf(a.at(door/2,0,0),door-.04,H,0)
   if(b.type==='icehouse'){
    const lock=a.at(door-.22,.91,.101)
    lock.box('plain',0x353239,0,.21,0,.54,.096,.08)
    lock.box('plain',0xaa8347,0,0,.067,.184,.154,.103)
    lock.box('plain',0x241d18,0,.055,.121,.023,.052,.008)
    lock.tube('plain',0x776658,[[-.06,.136,.07],[-.06,.245,.07],[-.03,.293,.067],[.034,.293,.065],[.06,.25,.064],[.06,.198,.064]],.018,6)
   }
  },x,y,z,m.a)
  pivot.userData.moves=true
  kit.doors.push({pivot,x:m.x,z:m.z,baseA:m.a,dir:1,open:0,buildingId:b.id})
 }else leaf(m,door,H,0)
}

export function croft(root,b,y,place,kit){
 const sp=buildingSpec(b),{w,d,h,porch}=sp,m=root.at(b.x,y+.08,b.z,b.a||0)
 const set=builders(place.race),l=set.livery({port:place,level:0})
 const seed=buildSeed(b),ruin=b.ruin||0,front=sp.canvas||gableFront(b,sp)
 const p={...sp,type:b.type,soup:b.soup,windows:[],race:place.race||'human',dye:l.dye,seed,ruin,far:!kit,croft:true,span:front?w:d,run:front?d:w,rise:roofPitch(b,sp),
  wood:({krell:0xb7ab97,dwarf:l.rock,elf:0xb09770,gral:0x655c54,vesk:0xb99d72,orc:0x573e31})[place.race]??[0x827565,0x856e58,0x716558,0x92816d][seed%4],skin:seed%3?'rock':'bark',
  col:[0x675647,0x777045,0x626038,0x766149,0x76704e][seed%5]}
 if(place.race==='krell'&&place.watch)set.flight(m,place,b,p)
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
   if(kit)furnishRoom(kit,u,b,p,{seed,place})
  }
  set.house(u.at(0,top,0,front?0:PI/2),p,l,0)
  return
 }
 if(sp.canvas)p.col=p.race==='human'?(seed%2?0xb19975:0xc7b28d):fittings(place.race).cloth
 if(set.ledge&&!ruin)set.ledge(m,p,kit)
 else m.box(kit?'rock':'oak',ruin>.32?0x38302e:l.rock,0,-1.48,porch/2,w,1.45,d+porch)
 if(kit){
  const n=ceil(w/.35)
  for(let i=0;i<n;i++)m.box('oak',ruin>.31?i%4?coal:0x433b39:p.wood,(i+.5)*w/n-w/2,-.14,porch/2,w/n-.006,sp.open&&!sp.canvas&&!sp.openFront&&ruin<=.23?.126:.14,d+porch,.76)
 }
 const parts=frame(b,sp,seed),stack=parts.find(q=>q.stack)
 p.stone=l.rock
 if(b.type==='hull')return galleyShelter(m,b,p,parts)
 for(const q of parts){
  const a=m.at(q.x,0,q.z,q.a)
  if(q.stack){
   const hearth=kit&&sp.open&&ruin<.4?(b.soup?1.6:h):0
   if(b.soup&&hearth)cookfire(a,hearth,.94,l.rock)
   a.facets(kit?'rock':'oak',ruin>.25?0x524747:l.rock,0,hearth,0,.56,q.h-hearth,.39,7)
   if(!kit)continue
   for(let i=hearth/.36;i<q.h/.36;i++){
    const R=.56-.25*i*.36/q.h
    for(let j=0;j<6;j++)a.at(0,i*.36,0,(j+i*.5)*PI/3).box('rock',i%4?0x766960:0x85786b,0,0,R,R+.04,.35,.186)
   }
   a.facets('rock',coal,0,q.h,0,.47,.16,.42,8)
   if(!ruin)kit.chimneys.push({buildingId:b.id,always:b.soup,x:a.x,y:a.y+q.h,z:a.z})
  }else if(q.anvil){
   if(kit&&ruin<.4)a.put('anvil',0,0,0,.35,1.22)
   else anvil(a)
  }
  else if(set.infill&&kit&&!ruin&&!q.post)set.infill(a,p,q)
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
 }else if(sp.openFront&&ruin<.5){
  // One sheet, high enough to stand at the mouth and low over the bedding.
  const a=m.at(0,h,0,PI/2)
  const point=(f,u,t,v)=>[(d+.96)*(.5-t),p.rise*t+v,u*(w/2+.49)]
  cover(a,{...p,span:d,run:w,col:l.roof,skin:p.race==='dwarf'?'dressed':'bark'},point)
  if(ruin<.35)for(const f of sides){
   const x=f*(w/2-.117)
   m.box('oak',p.wood,x,h-.15,d/2,.2,p.rise+.15,.22)
   m.beam('oak',p.wood,[x,h+.04,-d/2],[x,h+p.rise-.1,d/2],.17)
   m.beam('oak',p.wood,[x,h-.47,d/2],[x,h+p.rise-.27,d/2-.74],.13)
  }
 }else if(ruin<.5)set.house(m.at(0,h,0,front?0:PI/2),p,l,0)
 if(!kit)return
 threshold(m.at(0,0,d/2),p,b,kit)
 if(ruin)ashes(m,b,p,kit)
 if(sp.open&&ruin<.4){
  const wallStyle=p.race==='orc'?'log':p.race==='dwarf'?'brick':'plaster'
  furnishRoom(kit,m.at(0,-.08,0),b,p,{seed,place,frontGable:front,ridge:p.rise,
   holes:openings(b,p,parts),hearth:stack,look:{wallStyle,trim:fittings(p.race).rim}})
 }
}
