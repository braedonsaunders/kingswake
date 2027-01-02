import {daylightSpan,sinceDawn,seasonAt} from './season.js'
import {windAt,wrap} from './navy.js'
const {abs,sin,cos,min}=Math
export const wingHunt=kind=>kind==='lasthatch'||kind==='reddrummer'
export const waveSpeed=10
export const hollowLogs=[[-5,3,.85],[6,-4,-1.2],[4,9,.42]]
export const shellTree={x:42372.5,z:2755.5,id:'97ldxk'}
export const pool={x:42367,z:2779}
export function hatchTime(w){
 const span=daylightSpan(seasonAt(w).cold)
 return sinceDawn(w.time,span)-span
}
// The hatch begins in the last minute of light. The sunset before it
// is full of little shadflies. There is a fresh hatch every other day.
export const hatchDay=w=>Math.floor((w.time+620)/2400)%2===0
export const swarming=w=>{const t=hatchTime(w);return t> -115&&t<220}
export const timeToHatch=w=>hatchDay(w)&&swarming(w)&&hatchTime(w)>=-65
export const trailGap=3.6
// The final moult borrows the direction the quarry was looking at
// the first beat. The silk stops turning long before it can cut.
export function silkWind(now,face){
 const yaw=windAt(now).yaw
 return face==null?{yaw}:{yaw,from:yaw,turn:wrap(face-yaw),still:now+.86}
}
export function threadYaw(a,t){
 if(a.still==null)return a.yaw
 const u=1-min(1,Math.max(0,(a.still-t)/.86))
 return a.from+a.turn*u*u*(3-2*u)
}
export function across(a,q){
 return (q.x-a.x)*cos(a.yaw)+(q.z-a.z)*sin(a.yaw)
}
export const along=(a,q)=>(q.x-a.x)*sin(a.yaw)-(q.z-a.z)*cos(a.yaw)
export function inThread(a,q){
 const d=abs(across(a,q))
 return abs(along(a,q))<13&&min(d,abs(d-trailGap))<.96
}
// Sweep the segment against the trunk, including the broken ends.
export function behindLog(home,a,p){
 for(const [x,z,yaw] of hollowLogs){
  const s=sin(yaw),c=cos(yaw)
  const i=(a.x-home.x-x)*c-(a.z-home.z-z)*s
  const j=(p.x-home.x-x)*c-(p.z-home.z-z)*s
  if(i*j>=0)continue
  const u=i/(i-j)
  if(abs((a.x-home.x-x+(p.x-a.x)*u)*s+(a.z-home.z-z+(p.z-a.z)*u)*c)<2.8)return true
 }
 return false
}
