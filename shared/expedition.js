import {siteById} from './sites.js'
import {spotOf,step} from './flight.js'
import {iceLanding} from './navy.js'
import {townAt} from './lakeside.js'
export function findBeach(chart,ship){
 if(ship.lift){
  const site=siteById.get(ship.mast)
  if(!site)return
  const {x,z}=site
  const landing=site.settle?.watch?{x,z,y:chart.height(x,z)}:spotOf(site.id,step)
  if(Math.hypot(ship.x-landing.x,ship.z-landing.z)>38)return
  return {...landing,yaw:site.yaw,pitch:0}
 }
 const landing=iceLanding(chart,ship);if(landing)return landing
 // Fan out from the bow first. A tender may cross shallow water but must
 // never put its passengers inside a building or on a sea stack.
 for(let d=3;d<=70;d+=1.5){
  for(let j=0;j<80;j++){
   const yaw=ship.yaw+(j%2?-1:1)*Math.ceil(j/2)*Math.PI/40
   const x=ship.x+d*Math.sin(yaw),z=ship.z-d*Math.cos(yaw)
   const town=townAt(chart,x,z)
   const y=town?town.ground(x,z):chart.height(x,z)
   if(y<.17||y>2.2||town?.blocked(x,z))continue
   return {x,y,z,yaw,pitch:0}
  }
 }
}
