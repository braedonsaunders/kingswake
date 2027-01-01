import {buildingLook} from './paint.js'
import {sign} from '../backwoods.js'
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
import {wheel} from '../farmYard.js'
import {sides,iron,brass,tau} from '../portsMason.js'
import {anvil,leaf,chalk,ashes} from './remains.js'

const {PI,min,max,abs,round,ceil,sin,cos}=Math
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
 const paint=p.race==='human'||p.race==='elf'||p.race==='vesk'||p.race==='dwarf'?p.paint:null
 const c=h<p.h||r>.3?coal:post?paint?.trim??wood:paint?.wallCol??wood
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
  const tone=burnt?coal:paint?.tints[(i+seed)%4]??wood,shade=(paint?.85:.61)+(paint?.13:.29)*hash(seed+i,q.x)
  if(p.race==='gral')block(m,tone,0,i*dy,0,w,dy,.3,seed+i)
  else if(p.race==='dwarf')course(m,'dressed',tone,i*dy,w,.3,dy,w-.022,.257,shade)
  else m.box('oak',tone,0,i*dy,0,w,dy-.006,.24+.034*hash(seed,i),shade)
 }
 // The stone courses remain exposed at the plinth. Painted oak above them
 // carries the inn and shop colours right across the front, clear of the glass.
 if(!r&&paint&&p.race==='dwarf'&&q.side===0&&h>2){
  const n=ceil(w/.28),dx=w/n
  for(let i=0;i<n;i++)m.box('oak',paint.tints[(seed+i)%4],(i+.5)*dx-w*.5,.34,.157,dx-.008,h-.56,.034)
  for(const y of [.30,h-.24])m.box('oak',paint.trim,0,y,.17,w,.075,.06)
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
   m.box('oak',p.paint?.trim??style.wood,x*f,0,.175,.19,H+.17,.23)
   m.beam('oak',style.rim,[x*f,H-.29,.24],[(x+.31)*f,H,.24],.13)
  }
  m.box('oak',p.paint?.trim??style.wood,0,H,.24,door+1.27,.19,.29)
  if(p.porch||b.type==='smithy')style.candle(m,x+.38,H+.1,.44,1.75,.78)
  if(!p.veranda&&['inn','store','cookhouse','smithy','boathouse','netshed'].includes(b.type)){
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
   leaf(a.at(door/2,0,0),door-.04,H,0,0,p.paint?.doorCol)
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
 }else leaf(m,door,H,0,0,p.paint?.doorCol)
}

export function croft(root,b,y,place,kit){
 const sp=buildingSpec(b),{w,d,h,porch}=sp,m=root.at(b.x,y+.08,b.z,b.a||0)
 const set=builders(place.race),l=set.livery({port:place,level:0})
 const seed=buildSeed(b),ruin=b.ruin||0,front=sp.canvas||gableFront(b,sp)
 const p={...sp,type:b.type,soup:b.soup,windows:[],race:place.race||'human',dye:l.dye,seed,ruin,far:!kit,croft:true,span:front?w:d,run:front?d:w,rise:roofPitch(b,sp),
  wood:({krell:0xb7ab97,dwarf:l.rock,elf:0xb09770,gral:0x655c54,vesk:0xb99d72,orc:0x573e31})[place.race]??[0x827565,0x856e58,0x716558,0x92816d][seed%4],skin:seed%3?'rock':'bark',
  col:[0x675647,0x777045,0x626038,0x766149,0x76704e][seed%5]}
 if((place.roadside||place.frontage)&&!ruin&&!sp.canvas&&!sp.tower&&!sp.pavilion)p.paint=buildingLook(place,b)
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
 if((place.roadside||place.frontage)&&!ruin)tradeRoof(m,b,p,front)
 if(!kit)return
 if((place.roadside||place.frontage)&&!ruin&&!sp.canvas&&!sp.openFront){
  p.veranda=porch
  frontage(kit,m.at(0,-.08,0),b,p)
 }
 threshold(m.at(0,0,d/2),p,b,kit)
 if(ruin)ashes(m,b,p,kit)
 if(sp.open&&ruin<.4){
  const wallStyle=p.race==='orc'?'log':p.race==='dwarf'?'brick':'plaster'
  furnishRoom(kit,m.at(0,-.08,0),b,p,{seed,place,frontGable:front,ridge:p.rise,
   holes:openings(b,p,parts),hearth:stack,look:{wallStyle,trim:fittings(p.race).rim}})
 }
}

// Keep the craft visible above the roofline, even from the road.
function tradeRoof(m,b,p,frontGable){
 const {h,w,d,wood:wallCol,rise:ridge,run:rw,span:rd}=p,X=w/2,Z=d/2
 const trim=fittings(p.race).rim,wallStyle=p.race==='human'?'plaster':'log'
 const roof={mat:'oak',col:p.col},rm=frontGable?m.at(0,0,0,Math.PI/2):m
 if(b.type==='chapel'||b.type==='school'){
  // Roof belfry / mission steeple seated into the front-gable ridge slope with substantial
  // corner posts, upper cornice entablature, and slatted timber louvres on all four faces.
  const isCh=b.type==='chapel'
  const bx=0,bz=frontGable?Z*.42:0,baseY=h+ridge*.62,by=h+ridge+.32,bw=isCh?1.64:1.24,bh=isCh?2.18:1.38
  const wMat=wallStyle==='plaster'?'lime':'oak'
  // Solid lower belfry base rising from the ridge + moulded water-table sill
  m.box(wMat,wallCol,bx,baseY,bz,bw,by-baseY+.10,bw,.86)
  m.box('oak',trim,bx,by-.06,bz,bw+.22,.14,bw+.22,.92)
  // Substantial corner posts with moulded plinth bases and upper frieze capitals
  const pW=isCh?.24:.18,apronH=isCh?.34:.22,friezeH=isCh?.28:.20
  m.box(wMat,wallCol,bx,by+.04,bz,bw-.06,apronH,bw-.06,.86)
  m.box('oak',trim,bx,by+apronH,bz,bw+.06,.08,bw+.06,.90)
  for(const fx of sides)for(const fz of sides){
   const px=bx+fx*(bw/2-pW*.45),pz=bz+fz*(bw/2-pW*.45)
   m.box('oak',trim,px,by,pz,pW,bh,pW,.90)
   m.box('oak',trim,px,by+bh-friezeH-.08,pz,pW+.06,.10,pW+.06,.94)
  }
  // Solid upper entablature frieze & cornice crown seating the pyramid spire roof cleanly
  m.box(wMat,wallCol,bx,by+bh-friezeH,bz,bw+.02,friezeH,bw+.02,.88)
  m.box('oak',trim,bx,by+bh-.08,bz,bw+.26,.12,bw+.26,.94)
  m.box('oak',trim,bx,by+bh-friezeH-.02,bz,bw+.14,.07,bw+.14,.90)
  // Chapel slatted timber louvre bays on all four faces + recessed shadowed bell-chamber core
  if(isCh){
   const lBot=by+apronH+.08,lTop=by+bh-friezeH-.04,lH=lTop-lBot,lW=bw-pW*2+.06
   m.box('oak',0x241f1a,bx,lBot,bz,lW-.10,lH,lW-.10,.45)
   const slats=7
   for(let faceI=0;faceI<4;faceI++){
    const fm=m.at(bx,0,bz,faceI*PI/2)
    // Inner louvre casing jambs
    for(const sx of sides)fm.box('oak',trim,sx*(lW/2-.04),lBot,bw/2-.07,.07,lH,.10,.88)
    // Angled horizontal wooden louvre slats shedding rain while venting the bell
    for(let k=0;k<slats;k++){
     const sy=lBot+.08+(k+.5)*(lH-.14)/slats
     fm.face('oak',trim,[-lW/2+.05,sy-.045,bw/2-.01],[lW/2-.05,sy-.045,bw/2-.01],[lW/2-.05,sy+.055,bw/2-.13],[-lW/2+.05,sy+.055,bw/2-.13],.90)
     fm.face('oak',0x322b23,[-lW/2+.05,sy+.055,bw/2-.13],[lW/2-.05,sy+.055,bw/2-.13],[lW/2-.05,sy-.045,bw/2-.01],[-lW/2+.05,sy-.045,bw/2-.01],.62)
    }
   }
  }
  m.put('bell',bx,by+bh*.48,bz,0,isCh?1.15:.9)
  const spH=isCh?2.65:1.3,pk=[bx,by+bh+spH,bz],e=bw/2+.24
  m.face(roof.mat,roof.col,[bx-e,by+bh,bz+e],[bx+e,by+bh,bz+e],pk)
  m.face(roof.mat,roof.col,[bx+e,by+bh,bz-e],[bx-e,by+bh,bz-e],pk)
  m.face(roof.mat,roof.col,[bx+e,by+bh,bz+e],[bx+e,by+bh,bz-e],pk)
  m.face(roof.mat,roof.col,[bx-e,by+bh,bz-e],[bx-e,by+bh,bz+e],pk)
  if(b.type==='chapel'){
   m.box('plain',brass,bx,by+bh+spH,bz,.06,.75,.06,.95)
   m.box('plain',brass,bx,by+bh+spH+.48,bz,.42,.06,.06,.95)
  }
 }
 if(b.type==='sugarshack'){
  // Ridge ventilator / sugarshack steam cupola seated along the true ridge axis
  const cw=b.type==='sugarshack'?rw*.62:1.3,cd=1.1,cy=h+ridge-.48,ch=1.18
  rm.box('oak',trim,0,cy,0,cw,ch,cd,.84)
  for(const f of sides){
   const a=[-cw/2-.18,cy+ch,f*(cd/2+.2)],c=[cw/2+.18,cy+ch,f*(cd/2+.2)],e=[-cw/2-.18,cy+ch+.48,0],g=[cw/2+.18,cy+ch+.48,0]
   if(f>0)rm.face(roof.mat,roof.col,a,c,g,e,.9)
   else rm.face(roof.mat,roof.col,c,a,e,g,.9)
  }
 }
 if(b.type==='mill'){
  // Spoked timber waterwheel mounted on the mill gable side
  wheel(m,X+.38,1.55,0,1.65,0)
  wheel(m,X+.88,1.55,0,1.65,0)
  for(let k=0;k<12;k++){
   const a=k*tau/12
   m.box('oak',0x5c422a,X+.63,1.55+1.52*sin(a),1.52*cos(a),.54,.08,.24,.8)
  }
 }
 if(b.type==='barn'){
  // Loft door & projecting hay-hoist beam mounted on the true gable end + ridge weathervane
  const bm=frontGable?m:m.at(0,0,0,PI/2),bZ=frontGable?Z:X
  const ly=h+.25,lh=min(1.25,ridge*.52),lw=min(1.25,rd*.28)
  bm.box('oak',trim,0,ly-.05,bZ+.13,lw+.18,lh+.14,.08,.85)
  bm.box('oak',0x2a1e15,0,ly,bZ+.16,lw,lh,.05,.72)
  bm.beam('oak',trim,[-lw/2,ly,bZ+.19],[lw/2,ly+lh,bZ+.19],.045)
  bm.beam('oak',trim,[lw/2,ly,bZ+.19],[-lw/2,ly+lh,bZ+.19],.045)
  const hy=h+ridge-.48
  bm.box('oak',0x6b4d33,0,hy,bZ+.48,.14,.14,1.08,.86)
  bm.cord([[0,hy,bZ+.94],[0,h+.35,bZ+.94]],.018,0x7a684e,4)
  m.round('plain',iron,0,h+ridge+.1,0,.028,.95,.016,6)
  m.box('plain',iron,0,h+ridge+.86,0,.78,.045,.035,.85)
  m.box('plain',iron,.34,h+ridge+.88,0,.18,.12,.025,.85)
 }
 if(b.type==='henhouse'){
  // Slatted chicken ramp ladder & pop-hole
  m.box('plain',0x120e0b,X*.45,.32,Z+.06,.38,.44,.04,.6)
  m.beam('oak',0x8d7252,[X*.45,.32,Z+.08],[X*.45,.0,Z+.82],.32,.04)
 }
 if(b.type==='privy'){
  // Crescent vent cutout detail above door
  m.round('plain',0x181310,0,h-.32,Z+.13,.1,.1,.04,8)
 }

}

// The sheltered counter and name board use the old frontage at the porch
// depth surveyed for this house. The floor already reaches the outer posts.
function frontage(kit,m,b,sp){
 const {w,d,h,porch,race}=sp
 const trim=fittings(race).rim
 if(porch)addPorch(kit,m,b,sp,trim)
 if(b.type==='smithy')wheel(m,w/2-.67,.68,d/2+.31,.68,PI/2)
 if(!b.name||typeof document==='undefined'||!kit.palette)return
 const hood=['smithy','boathouse','netshed','store','cookhouse','inn'].includes(b.type)
 const sy=porch?min(h-.18,2.45)+.06:min(h-.12,2.6)
 const sz=d/2+(porch?porch+.36:hood?1.37:.54)
 const [x,y,z]=m.point(0,sy,sz)
 const sw=min(w*.78,max(1.8,b.name.length*.13+.5))
 sign(kit,b.name,{x,y,z,a:b.a||0,w:sw,h:.48,double:false,px:128,border:true})
}

function addPorch(kit,m,b,sp,trim){
 const rail=!['depot','station','store'].includes(b.type)
 const w=sp.w,X=w/2,Z=sp.d/2,P=sp.porch
 if(P<=0)return
 const deckY=.08,eaveY=min(sp.h-.18,2.45)
 // Front steps aligned with doorway on solid stone step plinth
 const sw=max(1.5,sp.door+.25)
 m.box('rock',0x8d8578,0,-1.15,Z+P+.48,sw+.12,1.06,.74,.78)
 m.box('boardwood',0x8d8376,0,deckY-.08,Z+P+.32,sw,.07,.38,.86)
 m.box('boardwood',0x80776b,0,-.12,Z+P+.64,sw,.07,.36,.82)
 for(const f of sides)m.beam('oak',trim,[f*(sw/2-.06),deckY-.05,Z+P],[f*(sw/2-.06),-.32,Z+P+.82],.07,.16)
 // Porch posts grounded down into stone footing & diagonal knee braces
 const gap=max(.85,sp.door/2+.2)
 const xs=w>6.8?[-X+.16,-gap,gap,X-.16]:[-X+.16,X-.16]
 for(const px of xs){
  m.box('oak',trim,px,-1.15,Z+P-.12,.13,eaveY+1.15,.13,.88)
  for(const f of sides)if(abs(px+f*.32)<X)m.beam('oak',trim,[px,eaveY-.35,Z+P-.12],[px+f*.32,eaveY-.02,Z+P-.12],.065)
 }
 m.box('oak',trim,0,eaveY-.06,Z+P-.12,w+.24,.14,.14,.9)
 // Balustrade railing leaving doorway entry open
 if(rail&&w>5.4){
  for(const f of sides){
   const x0=f>0?gap:-X+.16,x1=f>0?X-.16:-gap,len=x1-x0
   if(len<.6)continue
   for(const ry of [.22,.88])m.box('oak',trim,(x0+x1)/2,ry,Z+P-.12,len,.06,.06,.88)
   const nb=max(2,round(len/.28))
   for(let i=1;i<nb;i++)m.box('oak',trim,x0+i*len/nb,.24,Z+P-.12,.04,.64,.035,.85)
  }
 }
 const rMat=sp.race==='dwarf'?'slate':'boardwood',rCol=sp.col
 const a=[-X-.32,eaveY+.02,Z+P+.32],c=[X+.32,eaveY+.02,Z+P+.32],e=[-X-.32,min(sp.h+.06,eaveY+.62),Z-.02],g=[X+.32,min(sp.h+.06,eaveY+.62),Z-.02]
 m.face(rMat,rCol,a,c,g,e,.88)
 m.face('oak',0x5c4734,e,g,c,a,.62)
 // Porch lantern + warm night point light (glow >= 3.2 writes into the night lampfield)
 const lx=min(X-.5,sp.door/2+.55)
 m.lamp(lx,eaveY-.12,Z+P-.22,.65,{glow:3.6})
 const lp=m.point(lx,eaveY-.35,Z+P-.22)
 kit.lights.push({x:lp[0],y:lp[1],z:lp[2],colour:0xffb066,power:10,on:g=>(g.day??1)<.75})
}
