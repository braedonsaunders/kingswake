import {crowns} from './purse.js'
// The boat of whoever has come to help themselves, raiders by day or thieves by
// night: where she is, who sits where, and how she goes with fewer at the oars.
import {lengthOf} from './holds.js'
const {max,min,hypot,atan2,sin,cos}=Math
export const hull={L:8.4,B:2.5,H:1.95}
// Two balls would be fair. One is what everybody remembers.
export const timber=46
export const seats={
 raid:[[0,-2.35],[.36,-.95],[-.36,-.35],[.36,.2],[-.36,.75],[.36,1.3],[-.36,1.8]],
 thief:[[-.34,-.1],[.34,-.45]]
}
// Out of sight, for a boat that size and anybody who is after her.
export const gone=1000
// How fast she goes home: a sail, and whoever can still pull.
export const pace=(k,able,leaks)=>able?(k==='raid'?2.7:3.1)+min(4,able)*.5-(leaks?1.7:0):0
// b.p is the way in. b.out is the way home, and is followed from its start.
export function boatAt(b,time){
 const p=b.out?.p||b.p,L=lengthOf(p),back=time-b.in-b.stay
 let run=b.out?max(0,min(L,(time-b.out.at)*b.out.v)):back>0?max(0,L-back*b.v):max(0,min(L,(time-b.at)*b.v))
 let x=p[0],z=p[1],yaw=b.out?.yaw||0
 const from=run
 for(let k=2;k<p.length;k+=2){
  const dx=p[k]-x,dz=p[k+1]-z,D=hypot(dx,dz);if(D>1e-6)yaw=atan2(dx,-dz)
  if(run<=D||k===p.length-2){const f=D?min(1,run/D):1;return {x:x+dx*f,z:z+dz*f,k,yaw,run:from,L}}
  run-=D;x=p[k];z=p[k+1]
 }
 return {x,z,k:2,yaw,run:from,L}
}
// Where a seat is on the lake.
export const seatAt=(at,[x,z])=>({x:at.x+cos(at.yaw)*x-sin(at.yaw)*z,z:at.z+sin(at.yaw)*x+cos(at.yaw)*z})
// Who is behind that part of the side: the nearest of them who can still be hurt,
// and how far off along the keel.
export function nearestSeat(k,men,at,hit){
 const z=(hit.z-at.z)*cos(at.yaw)-(hit.x-at.x)*sin(at.yaw);let best=null,d=1e9
 for(const m of men)if(m.hp>0){const r=Math.abs((seats[k][m.i]||[0,1.9])[1]-z);if(r<d){d=r;best=m}}
 return best&&{m:best,d}
}
// What they have, in so many words.
const goods={wood:'timber',stone:'stone',food:'rations',ore:'iron',gold:'coin'}
export const listed=o=>{const l=Object.entries(o).filter(([,n])=>n>0).map(([k,n])=>k==='gold'?crowns(n):n+' '+goods[k]);return l.length>1?l.slice(0,-1).join(', ')+' and '+l.at(-1):l[0]||'Nothing'}
