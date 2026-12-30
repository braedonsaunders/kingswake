import {byRoad} from './marches.js'
import {campPoint} from './combat.js'

const camp=byRoad.get('den-mouth'),c=Math.cos(camp.facing),s=Math.sin(camp.facing)
export const chain=campPoint(camp,30,9)
export function chainUp(land){
 const m=land?.encounters?.[camp.id]
 return !(m?.cut||m?.cleared||m?.retired||m?.blown)
}
// Sweep the hull across the gate in jetty coordinates. The catches swing
// outwards, so a boat already at the jetty can always come away.
export function stoppedByChain(land,from,to,h){
 const x=from.x-chain.x,z=from.z-chain.z,dx=to.x-from.x,dz=to.z-from.z
 if(Math.abs(x)>50+Math.abs(dx)||Math.abs(z)>50+Math.abs(dz)||!chainUp(land))return false
 const v=x*s+z*c,dv=dx*s+dz*c
 if(v<0||dv>=0)return false
 const yaw=from.yaw-camp.facing,half=(h.L-h.B)*.5
 const reach=h.B*.5+half*Math.abs(Math.cos(yaw))
 if(v+dv>reach)return false
 const u=x*c-z*s,du=dx*c-dz*s,edge=11+h.B*.5+half*Math.abs(Math.sin(yaw))
 const a=u+du*Math.max(0,(reach-v)/dv),b=u+du*Math.min(1,(-reach-v)/dv)
 return Math.min(a,b)<edge&&Math.max(a,b)>-edge
}
