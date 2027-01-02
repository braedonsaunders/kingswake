// Country yards face the street. Only the two flanks and the back can
// become a croft. Use the same bearings in the survey and on the page.
import {cover,coverAt} from './realWoods.js'
import {track} from './roads.js'
import {reserveAt} from './reserves.js'
const {sin,cos,hypot,PI}=Math

export function openGround(country,x,z){
 const tile=country.woodsAt(x,z)
 if(!tile)return false
 const ground=coverAt(tile,x,z)
 // The pale stubble of harvested fields also reads as bare mineral ground.
 // Trust that only on the clay plain, never on an outcrop in the bush.
 if(ground===cover.grass)return true
 if(ground!==cover.juniper&&ground!==cover.heath&&ground!==cover.rock)return false
 const k=country.survey(x,z)
 return k===5||k===6&&ground!==cover.rock
}

export function* crofts(lot){
 for(const side of [0,1,-1]){
  const yaw=lot.yaw+PI-side*PI/2,c=cos(yaw),s=sin(yaw)
  const off=(side?lot.w:lot.d)/2+5
  yield (u,v)=>({x:lot.x+c*u+s*(v+off),z:lot.z-s*u+c*(v+off),yaw})
 }
}

// Run down to a working bank, clear of the road and its bridges. The
// river wheel belongs in running water, the ferry beside the open lake.
export function wheelSite(chart,lot){
 const {x,z}=lot,b=chart.country.brookNear(x,z)
 if(!b||b.half<.65||b.d>22||b.steep>.18)return null
 const dx=b.x-x,dz=b.z-z,r=hypot(dx,dz)
 if(r<1)return null
 const X=x+dx*(b.d+.45)/r,Z=z+dz*(b.d+.45)/r
 const y=chart.still(X,Z)
 if(y==null||track(X,Z,2.4)||reserveAt(X,Z))return null
 return {x:X,y,z:Z,yaw:Math.atan2(dx,dz)}
}

export function ferrySite(chart,lot,clear){
 if(chart.outline(lot.x,lot.z)>36)return null
 for(let r=8;r<=36;r+=4)for(let k=-5;k<=5;k++){
  const yaw=lot.yaw+PI+k*PI/8,s=sin(yaw),c=cos(yaw)
  const x=lot.x+s*r,z=lot.z+c*r
  if(!chart.water(x,z)||chart.sounding(x+4*s,z+4*c)<.7)continue
  // Stand on the dry side of the strand. No new floor or obstruction
  // in the sailing channel.
  for(let t=1;t<=5;t++){
   const X=x-t*s,Z=z-t*c
   if(chart.water(X,Z))continue
   const h=chart.height(X,Z)
   if(h>.04&&h<1.15&&!reserveAt(X,Z)&&!track(X,Z,3)&&(!clear||clear(X,Z,yaw,h)))return {x:X,z:Z,yaw,y:h}
   break
  }
 }
 return null
}
