import {furnitureCollision,furniture,atStation} from './workshop.js'
import {hulls} from './navy.js'
import {form,hullPlan} from './hullDeck.js'
const {min,max,hypot,abs,sin,cos}=Math
const cabins=new Map()
// The stern narrows towards the counter. Small ships need a raised companion
// over the stair. Large ones have room for an ordinary door in the bulkhead.
export function cabinOf(hull){
 if(cabins.has(hull))return cabins.get(hull)
 const f=form(hull),z=f.half*f.quarter,sill=f.sheer(f.quarter)+.035
 const clear=f.width(f.quarter)-.12-f.flank
 const x=f.flank+clear*.49,w=min(.62,clear*.5-.066)
 const floor=max(.04,min(sill-.42,f.floorY-2.12)),run=max(.82,(sill-floor)*1.15)
 const end=f.half-.26,low=f.floorY-sill<2.05
 const ceiling=f.floorY-.1,wide=f.width(1)-.18
 const bed={x:-wide+.46,z:end-1.05},box={x:wide-.51,z:end-.37}
 const span=Math.floor(20*min(wide-.28,(end-z-1.21)*.5,2.5))/20
 const centre=z+.27+span
 const fitted=span>=1.4?[{kind:'pot',x:-span+.61,z:centre-span+.54,r:0,id:-1,rev:0}]:[]
 if(span>=1.94)fitted.push({kind:'bench',x:-span+.49,z:centre-span+1.97,r:3,id:-2,rev:0})
 const plan={span,centre,fitted,f,z,x,w,floor,sill,run,end,bed,box,low,ceiling,wide,
  height:Z=>sill+(floor-sill)*max(0,min(1,(Z-z)/run))}
 cabins.set(hull,plan)
 return plan
}
export function inCabin(c,q){
 return q.z>c.z-.31&&q.y<c.sill+.16&&
  (q.z>c.z+.24||abs(q.x-c.x)<c.w+.1)
}
export function shipLocal(s,q){
 if(!q?.aboard)return
 const dx=q.x-s.x,dz=q.z-s.z,a=cos(s.yaw),b=sin(s.yaw)
 return {x:a*dx+b*dz,z:a*dz-b*dx,y:q.y,yaw:q.yaw-s.yaw}
}
export function cabinUse(s,q){
 if(!q)return
 const c=cabinOf(s.hull),inside=inCabin(c,q)&&q.z>c.z
 if(q.y>=c.sill+.16)return
 const near=(p,r)=>hypot(p.x-q.x,p.z-q.z)<r&&
  ((p.x-q.x)*sin(q.yaw)-(p.z-q.z)*cos(q.yaw)>0||hypot(p.x-q.x,p.z-q.z)<.45)
 if(inside&&q.z>c.z+.31){
  const piece=cabinPiece(s,q)
  if(piece)return 'piece'
  if(near(c.box,1.54))return 'hold'
  if(near(c.bed,1.53))return 'bunk'
 }
 if(near(c,1.83))return s.cabinOpen?'close':'open'
}
// Keep a cabin floor and the weather deck distinct even on the smallest
// packet. One stair is the only route between the cabin and the waist.
export function paceCabin(hull,q,dx,dz,open=false,ship){
 const c=cabinOf(hull),d=hullPlan(hull)
 const steps=Math.max(1,Math.ceil(hypot(dx,dz)/.15))
 for(let i=0;i<steps;i++){
  const X=q.x+dx/steps,Z=q.z+dz/steps
  const below=inCabin(c,q),door=q.y<c.sill+.16&&abs(X-c.x)<c.w-.13
  if(!below&&(!door||!open||Z<c.z-.32||q.z>c.z)){
   // No walking through the companion hood from above.
   if(c.low&&q.y>c.f.floorY-.14&&Z>c.z&&Z<c.z+c.run+.26&&abs(X-c.x)<c.w+.18)continue
   d.pacing(q,dx/steps,dz/steps);continue
  }
  if(Z<c.z-.31){
   if((open&&door)||q.z<c.z){q.z=Z;q.x=X;q.y=c.sill;q.level=0}
   continue
  }
  for(const [x,z] of [[X,Z],[q.x,Z],[X,q.z]]){
   if(x===q.x&&z===q.z||z>c.end-.16)continue
   const shaft=abs(x-c.x)<c.w-.13
   if(z<c.z+.23&&(!shaft||!open))continue
   if(z<c.z+c.run-.18&&!shaft&&c.low&&abs(x-c.x)<c.w+.12)continue
   const y=shaft?c.height(z):c.floor
   if(abs(q.y-y)>.45||abs(x)>c.f.width(z/c.f.half)-.38)continue
   if(shaft&&z<c.z+c.run-.15&&q.z>c.z+c.run-.15&&abs(q.x-c.x)>c.w)continue
   if(abs(x-c.bed.x)<.53&&abs(z-c.bed.z)<1.1||abs(x-c.box.x)<.56&&abs(z-c.box.z)<.4)continue
   if(ship&&furnitureCollision(cabinBase(ship),x,y,z,.19))continue
   Object.assign(q,{x,z,y,level:2});break
  }
 }
}

export function cabinBase(s){
 const c=cabinOf(s.hull)
 return {kind:'cabin',done:true,id:'cabin:'+(s.uid??s.id),owner:s.id,ship:s.name,r:0,
  x:0,y:c.floor,z:c.centre,door:c.x,run:c.run,end:c.end,bed:c.bed.x,span:c.span>=1.05?c.span:0,
  height:c.ceiling-c.floor,furniture:s.furniture||c.fitted}
}
export function cabinPiece(s,q){
 let best,score=Infinity
 for(const f of cabinBase(s).furniture){
  const dx=f.x-q.x,dz=f.z-q.z,d=hypot(dx,dz)
  if(d>2.35||!atStation(f.kind).length&&furniture[f.kind].group!=='Storage')continue
  const look=(dx*sin(q.yaw)-dz*cos(q.yaw))/(d||1)
  if(look>.6&&d-look<score){score=d-look;best=f}
 }
 return best
}
export function inEngine(s,q){
 const h=hulls[s?.hull]
 if(!h?.plant||!q)return false
 return abs(q.x)<h.B*h.house.w&&abs(q.z-h.house.at*h.L)<h.house.d*h.L
}
export function inRoom(s,q){
 if(!s||!q)return false
 const c=cabinOf(s.hull)
 return inCabin(c,q)&&q.z>c.z+.18&&q.z<=c.end
}

// A swimmer can climb a line on either side, including aft of amidships.
export function ladderSide(s,q){
 if(!s?.active||!q?.swim||s.lost||s.pilotage||s.board||Math.abs(s.speed)>2.6)return 0
 const local=shipLocal(s,{...q,aboard:true}),f=form(s.hull)
 if(abs(local.z)>f.half+2.8||abs(local.x)>f.width(max(-1,min(1,local.z/f.half)))+3.4)return 0
 return local.x<0?-1:1
}
export function jumpSide(s,q){
 if(!q||inRoom(s,q))return 0
 const f=form(s.hull),t=q.z/f.half
 if(f.width(t)-abs(q.x)>1.34&&t<.8&&t>-.76)return 0
 return q.x<0?-1:1
}
