import {track,roadFloor} from '../shared/roads.js'
import {iceHeight} from '../shared/ice.js'
// Sample at the contact, so the river under a bridge never splashes a tyre.
export function rideSurface(chart,x,y,z,ice,snow){
 const floor=roadFloor(x,z,y)
 if(Number.isFinite(floor))return {kind:'board',y:floor}
 if(ice)return {kind:'snow',y:iceHeight}
 const ground=chart.height(x,z)
 const water=ground<-.01&&chart.water(x,z)?0:chart.still?.(x,z)
 if(water!=null&&ground<water-.01&&y<water+.18)return {kind:'water',y:water}
 return {kind:snow?'snow':track(x,z)?'road':'dirt',y:ground}
}
