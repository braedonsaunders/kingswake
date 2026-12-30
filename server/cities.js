import {cities,leavePlots} from '../shared/cities/blocks.js'
import {nearbyGround} from '../shared/lakeside.js'
import {siteBlocked} from '../shared/sites.js'
import {plans,size} from '../shared/rules.js'
import {berthOf} from '../shared/works.js'
import {shipsOf} from './flotilla.js'
import {pressed} from '../shared/bodies.js'

const {hypot,ceil,PI,sin,cos}=Math
// This revision is independent of roadside stops. A new street must never
// re-run the old vehicle move or retire somebody's existing stop.
export function settleCities(world,saved){
 const land=world.w.province
 if(!cities.length||land.cityPlan>=2)return
 // Only newly added districts can displace somebody. Returning to a
 // settled town must not move a guest standing upstairs or on a landing.
 const added=cities.filter(c=>(land.cityPlan||0)<c.revision)
 const free=new Set(land.wayGone)
 if(saved){
  const owned=[...Object.values(land.vehicles),...land.holds||[]]
  for(const e of world.earth||[])owned.push({...e,radius:(e.r||0)+4})
  for(const set of [land.graves,land.buoys,land.chests,land.crops,land.camps,land.slips])if(set)owned.push(...Object.values(set))
  for(const b of land.builds){
   const [w,d]=plans[b.kind]?size(b):[b.w||8,b.d||8]
   owned.push({...b,radius:hypot(w,d)/2+3})
   if(b.stage){
    const [x,z,a,len]=b.stage,r=(len+2)/2
    owned.push({x:x+sin(a)*r,z:z+cos(a)*r,radius:r+6})
   }
  }
  // Keep even an empty slip, and the water between it and its shore.
  for(const b of land.builds)if(b.kind==='harbour'||b.kind==='wharf'){
   const q=berthOf(b)
   owned.push({...q,radius:45},{x:(b.x+q.x)/2,z:(b.z+q.z)/2,radius:hypot(q.x-b.x,q.z-b.z)/2+10})
  }
  for(const [,s] of shipsOf(world))owned.push({x:s.x,z:s.z,radius:45})
  for(const city of added)for(const b of [...city.lots,...city.quays,...city.terrace,...city.squares,...city.walks,...city.gardens]){
   const r=b.d?hypot(b.w,b.d)/2+(b.landing?12:5):b.plot.r
   if(owned.some(o=>hypot(o.x-b.plot.x,o.z-b.plot.z)<r+(o.radius??hypot(o.w||8,o.d||8))))free.add(b.id)
  }
 }
 land.wayGone=[...free]
 leavePlots(free)
 if(saved)for(const p of Object.values(world.people)){
  const q=p.travel
  if(!q||q.ride||q.row||q.deck||q.swim||q.aboard||q.cave||q.gang||q.rung)continue
  if(!added.some(s=>s.lots.concat(s.squares,s.gardens,s.quays).some(b=>!b.plot.gone&&hypot(q.x-b.plot.x,q.z-b.plot.z)<b.plot.r)))continue
  if(!siteBlocked(q.x,q.y,q.z,land.sites)&&!siteBlocked(q.x,world.atlas.height(q.x,q.z),q.z,land.sites))continue
  out:for(let r=.5;r<30;r+=.5)for(let j=0,n=ceil(2*PI*r/.55);j<n;j++){
   const x=q.x+r*sin(j*2*PI/n),z=q.z+r*cos(j*2*PI/n)
   const y=nearbyGround(world.atlas,{...q,y:world.atlas.height(x,z)+.2},x,z,land)
   if(y<.2||siteBlocked(x,y,z,land.sites)||pressed(land,x,z,y)>0)continue
   Object.assign(q,{x,y,z});break out
  }
 }
 land.cityPlan=2
}
