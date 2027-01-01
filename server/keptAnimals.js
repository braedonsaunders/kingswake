import {walkable} from '../shared/lakeside.js'
import {iceMargin,iceHeight} from '../shared/ice.js'
import {ANIMAL_KINDS} from '../shared/animals.js'

const {hypot,sin,cos,min,abs}=Math
// Try each footfall before committing it. No swimming, jumping off a cliff,
// rounding across a lead, or following a person onto a skin of new ice.
export function footing(world,d,x,z,margin=.045){
 const {atlas,w}=world,q={x:d.x,y:d.y,z:d.z}
 if(!walkable(atlas,q,x,z,w.province)||q.swim||q.wade>.19||abs(q.y-d.y)>.69)return
 if(q.y<=iceHeight+.01&&atlas.water(x,z)&&atlas.height(x,z)<0&&iceMargin(atlas,x,z)<margin)return
 return q
}
export function stride(world,d,yaw,speed,margin){
 const pace=min(speed,ANIMAL_KINDS[d.kind].run)
 for(const turn of [0,.47,-.47,.95,-.95]){
  const a=yaw+turn,x=d.x+sin(a)*pace*.1,z=d.z-cos(a)*pace*.1
  const q=footing(world,d,x,z,margin)
  if(!q)continue
  Object.assign(d,{x,y:q.y,z,yaw:a,v:pace})
  return true
 }
 d.v=0
 return false
}
