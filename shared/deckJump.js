import {cabinOf,inCabin,paceCabin} from './cabins.js'
import {lowerDeck} from './hullDeck.js'
import {hulls} from './navy.js'
import {jump,rise} from './leap.js'
import {overside,Y0,Y1,Y2,prom,roof} from './steamDeck.js'
const {abs,min,max,hypot}=Math

export function headroom(hull,q){
 if(hull){
  const a=lowerDeck(hull)
  if(a&&q.y<a.lip-.35&&q.z>=a.start&&q.z<=a.end)return max(.08,hulls[hull].H-.065-q.y-1.78)
  const c=cabinOf(hull)
  return inCabin(c,q)?max(.08,c.ceiling-q.y-1.78):Infinity
 }
 for(const [floor,top,b] of [[Y0,Y1,prom],[Y1,Y2,roof]])
  if(abs(q.y-floor)<.4&&abs(q.x)<b.x&&q.z>b.z0&&q.z<b.z1)return max(.1,top-q.y-1.96)
 return Infinity
}
// Test motion across the rail, independent of where the player looks.
// Allow for the space kept clear for shoulders when walking.
export function clearsRail(q,vx,vz,lift){
 const n=hypot(vx,vz)
 if(!n||!(lift>.78))return false
 if(!q.hull)return overside(q,vx,vz,min(.52,n*.2))
 const c=cabinOf(q.hull),f=c.f
 if(inCabin(c,q))return false
 const t=max(-1,min(1,q.z/f.half)),gap=f.width(t)-abs(q.x)
 const side=q.x*vx>0&&gap<=min(.77,abs(vx)*.24)
 const end=q.z*vz>0&&(q.z>0?f.half:.93*f.half)-abs(q.z)<=min(.78,abs(vz)*.24)
 return (side||end)&&lift+q.y>=f.sheer(t)+f.wall(t)-.04
}
export function strideDeck(s,q,[dx,dz,dt,pressed]){
 jump(q,dt,pressed)
 q.lift=min(q.lift,headroom(q.hull,q))
 if(clearsRail(q,dx/dt,dz/dt,q.lift))return {vx:dx/dt,vz:dz/dt,vy:q.spring-18*q.airTime}
 if(dx||dz)paceCabin(q.hull,q,dx,dz,s.cabinOpen,s)
}
export function crossing(d,a){
 const [vx,vz]=Array.isArray(a.deck?.velocity)?a.deck.velocity:[]
 const t=a.air
 d.lift=Number.isFinite(t)&&t>0&&t<.77?min(headroom(d.hull,d),rise(6.85,t)):0
 if(hypot(vx,vz)<=8.2&&Number.isFinite(vx)&&Number.isFinite(vz)&&clearsRail(d,vx,vz,d.lift))return {vx,vz,vy:6.85-18*t}
}
export function fallStep(q,dt){
 const f=q.fall
 q.x+=f.vx*dt;q.z+=f.vz*dt;q.y+=(f.vy-9*dt)*dt;f.vy-=18*dt
}
