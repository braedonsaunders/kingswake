// Distances to the visible working edge at contact, in metres from the eye.
// The step closes the gap through normal movement, never extra damage range.
import {arms} from './weapons.js'
import {animalSpec,bodyHeight} from './hunt.js'
const edges={shortsword:1.79,longsword:2.39,greatsword:2.77,waraxe:2.36,wand:1.32,staff:2.48,sword:2.14,steel:2.18,knife:1.37,spear:3.26,boardingaxe:1.71,maul:1.86,musket:2.16,
 axe:1.52,pick:1.49,shovel:1.58,hammer:1.32,drill:1.32,lantern:1.19,hands:1.06}
export const edgeOf=(k,p)=>edges[k==='sword'&&p.gear?.steel?'steel':k]??0
export const impactTime=(k,heavy)=>arms[k]?.[heavy?'heavy':'contact']??(k==='musket'?.25:heavy?.51:.19)
export const swingTime=(k,heavy)=>arms[k]?.[heavy?'power':'delay']??(heavy?.92:.55)
function surface(p,e){
 if(!e.beast)return .385
 const {body:[r,l]}=animalSpec(e.kind),a=Math.atan2(e.x-p.x,p.z-e.z)-e.yaw
 return e.scale/Math.hypot(Math.cos(a)/(e.kind==='bear'&&e.warn?.43:l),Math.sin(a)/r)
}
// A blade meets a tall upright creature at the trunk or hip.
export const contactHeight=e=>bodyHeight(e)>3?1.62:bodyHeight(e)*.8
export function gap(p,e){
 // A rower cuts down at the head as it comes over the side.
 if(p.row&&e.beast&&(e.kind==='marshdrake'||e.kind==='vesksnapper')){
  const nose=e.kind==='marshdrake'?1.85:1.68
  return Math.min(Math.hypot(e.x-p.x,e.z-p.z),Math.hypot(e.x+Math.sin(e.yaw)*nose-p.x,e.z-Math.cos(e.yaw)*nose-p.z))
 }
 const rise=e.beast?e.y+contactHeight(e)-p.y-1.46:e.y-p.y
 return Math.hypot(Math.max(0,Math.hypot(e.x-p.x,e.z-p.z)-surface(p,e)),rise)
}
