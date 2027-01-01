// Survey addresses of flat clearings on the lake. The wildlife is unmodified.
import {herdById,roam} from '../shared/wildlife.js'
import {nearbyGrove} from '../shared/grove.js'
export const sites={bear:'-31.-9.0',wolf:'-52.8.1',moose:'-43.3.1',deer:'-51.1.1',fox:'-30.3.0',hare:'-37.-10.3',raccoon:'-49.0.2'}
export function clearing(world,p,kind,range){
 const a=world.atlas,w=world.w
 w.time=['wolf','raccoon'].includes(kind)?1800:630
 const h=herdById(a,sites[kind]),{x,z}=roam(a,h,0,w.time)
 p.tool='sword';p.district='';p.shipless=false
 p.travel={x,z:z+range,y:a.height(x,z+range),yaw:0,pitch:-.1,steps:0}
 for(const n of nearbyGrove(a.source,x,z,26))w.province.felled[n.id]=-1
 return {x,z,id:h.id+'/0'}
}
