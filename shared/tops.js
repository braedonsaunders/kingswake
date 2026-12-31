// The tops of things that are no floor to anybody walking by: a boulder, a crate,
// a woodpile, a bench. Whoever jumps up there stands on it. Settlers, animals and
// carts still go round, since only somebody in the air or already up there asks.
import {nearbyGrove} from './grove.js'
import {groundSites,toLocal} from './sites.js'
import {works,turn,isPier} from './works.js'
const {abs,hypot,cos,sin,max,min,sqrt}=Math
// Broad enough for two boots. Rails and pickets are jumped over, not stood on.
const broad=.3,rim=.16
export const climbs=p=>!!(p?.lift>0||p?.perch)&&!p.swim&&!p.ride
// Boulders are flat above and round at the shoulder.
export function rockTop(o,x,z){
 const k=hypot(x-o.x,z-o.z)/(o.radius+.11)
 return k>=1?-Infinity:o.y+o.height*max(.35,sqrt(1-k**4))-.04*o.height
}
export function topsAt(chart,w,x,z,limit){
 let best=-Infinity
 const add=y=>{if(y<=limit&&y>best)best=y}
 for(const o of nearbyGrove(chart.source||chart,x,z,3))if(o.type==='rock'&&!w?.felled?.[o.id])add(rockTop(o,x,z))
 for(const b of w?.builds||[]){
  const p=works[b.kind];if(!b.done||!p?.solids||isPier(b.kind)||abs(b.x-x)>9||abs(b.z-z)>9)continue
  const [u,v]=turn(b,{x,z})
  for(const [cx,cz,sw,sd,h] of p.solids)if(min(sw,sd)>=broad&&abs(u-cx)<sw/2+rim&&abs(v-cz)<sd/2+rim)add(b.y+h+.005)
 }
 for(const s of groundSites(x,z)||[]){
  if(s.gone||s.crawler||hypot(s.x-x,s.z-z)>s.r)continue
  const p=toLocal(s,x,z)
  for(const o of s.solids){
   if(o.ring||o.lock||o.gate||!Number.isFinite(o.top)||s.y+o.top>limit||(o.r?o.r*2:min(o.w,o.d))<broad)continue
   const a=p.x-o.x,b=p.z-o.z,c=o.a?cos(o.a):1,n=o.a?sin(o.a):0
   if(o.r?hypot(a,b)<o.r+rim:abs(c*a-n*b)<o.w/2+rim&&abs(n*a+c*b)<o.d/2+rim)add(s.y+o.top+.005)
  }
 }
 return best
}
