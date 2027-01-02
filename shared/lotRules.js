import {yardBlocked,yardAlong} from './backlots.js'
import {wardSolid,wardReserved} from './anchorWards.js'
import {lotAt,lotsNear} from './lots.js'
import {lotBase,lotCounter,lotLocal,lotPlan,lotWorld,stairGap} from './lotPlan.js'
const {abs,min,max,hypot,floor,round}=Math
const wall=.2
const stairAt=(s,p)=>s&&abs(p.x-s.x)<s.w/2&&abs(p.z-s.z)<s.d/2
const rise=(s,p)=>.5-(p.z-s.z)/s.d

// The nearest flight is the one under the walker. At either end it joins
// a level landing, so a player can turn around and take the next flight.
export function lotFloor(chart,x,z,feet){
 const lot=lotAt(x,z)||lotAt(x,z,1.4)
 if(!lot)return -Infinity
 const plan=lotPlan(lot),{w,d,h,stairs,ramp}=plan
 if(!plan.enter)return -Infinity
 const p=lotLocal(lot,x,z),out=p.z-d/2
 if(abs(p.x)>w/2||p.z< -d/2)return -Infinity
 if(out>0&&(out>ramp.d||abs(p.x)>ramp.w/2))return -Infinity
 const y=lotBase(chart,lot)
 if(out>0){
  const end=lotWorld(lot,p.x,d/2+ramp.d)
  return y+((chart.source||chart).height(end.x,end.z)-y)*out/ramp.d
 }
 if(!stairs)return y
 const level=(feet-y)/h
 if(stairAt(stairs,p)){
  const t=rise(stairs,p)
  return y+h*(max(0,min(lot.floors-2,round(level-t)))+t)
 }
 return y+h*max(0,min(lot.floors-1,floor(level+.2)))
}

// Most short lines of sight in the open miss every house. A disk
// containing the ray rules out houses and ward works at every height.
export function buildingsAlong(a,b,len){
 if(len>16)return true
 const x=(a.x+b.x)/2,z=(a.z+b.z)/2,r=len/2+.01
 return !!lotAt(x,z,r)||wardReserved(x,z,r)||yardAlong(a,b)
}
export function lotBlocked(chart,x,y,z,pad=.18,head=1.7){
 if(wardSolid(x,y,z,pad,chart))return true
 if(yardBlocked(chart,x,y,z,pad,head))return true
 const lot=lotAt(x,z,pad)
 if(!lot)return false
 const p=lotLocal(lot,x,z),X=lot.w/2,Z=lot.d/2,u=abs(p.x)
 const {h,enter,door,lintel,stairs}=lotPlan(lot)
 const up=y-lotBase(chart,lot),top=up+head,roof=h*lot.floors
 if(up>roof+.12||top< -2)return false
 if(!enter)return true
 if(u>X-wall-pad||abs(p.z)>Z-wall-pad){
  return !(p.z>0&&u<door/2-pad&&top<lintel&&up>-.58)
 }
 if(stairs&&abs(p.x-X+1.5)<.065+pad){
  const gap=stairGap(lot)
  if(abs(abs(p.z)-gap.z)>gap.w/2-pad)return true
 }
 if(up<1.11){
  const c=lotCounter(lot)
  if(c&&abs(p.x-c.x)<c.w/2+pad&&abs(p.z-c.z)<c.d/2+pad)return true
 }
 if(top>=roof-.14)return true
 if(stairAt(stairs,p)){
  const base=rise(stairs,p)*h
  for(let i=0;i<lot.floors-1;i++){
   const tread=base+i*h
   if(up<tread-.01&&top>=tread-.21)return true
  }
  return false
 }
 // A shot can strike a plank from either side. Feet on it are clear.
 const next=h*(floor((up+.01)/h)+1)
 return next<=roof&&top>=next-.21
}

export function lotScreened(chart,a,b){
 const dx=b.x-a.x,dz=b.z-a.z,dy=b.y-a.y
 const n=Math.ceil(hypot(dx,dy,dz)/.17)
 for(let i=1;i<n;i++){
  const t=i/n
  if(lotBlocked(chart,a.x+dx*t,a.y+1.36+dy*t,a.z+dz*t,0,0))return true
 }
 return false
}

export function lotRooms(chart,eye){
 const nearby=lotsNear(eye.x,eye.z,9),rooms=[]
 for(const l of nearby){
  if(!lotPlan(l).enter)continue
  const y0=lotBase(chart,l)
  rooms.push({x:l.x,z:l.z,a:l.yaw,w:l.w/2,d:l.d/2,y0:y0-.15,y1:y0+lotPlan(l).h*l.floors,near:true})
 }
 return rooms
}
