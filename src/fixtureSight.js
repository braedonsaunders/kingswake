import {at} from '../shared/foundation.js'
import {fittings} from '../shared/homes.js'
import {extents,furniture} from '../shared/workshop.js'
import {lift} from '../shared/joinery.js'

// Intersect the sight with the usable part, including at the foot of a long bed.
export function sight(q,p,y,w,h,d,reach=2.45){
 const c=Math.cos(q.pitch),x=p.x-q.x,z=p.z-q.z
 let lo=0,hi=reach
 for(const [offset,half,v] of [[x,w,Math.sin(q.yaw)*c],[z,d,-Math.cos(q.yaw)*c],[y+h/2-q.y-1.67,h/2,Math.sin(q.pitch)]]){
  if(Math.abs(v)<1e-6){if(Math.abs(offset)>half)return false;continue}
  const mid=offset/v,r=half/Math.abs(v)
  lo=Math.max(lo,mid-r);hi=Math.min(hi,mid+r)
  if(!(lo<=hi))return false
 }
 return true
}
const sleepable=f=>f.kind==='cot'||f.kind==='bed'
export function seesPiece(q,f,y){
 const [w,d]=extents(f)
 return sight(q,f,y,w,sleepable(f)?.83:furniture[f.kind].h,d)
}
export function seesBed(q,b){
 if(b.things)return b.things.some(f=>sleepable(f)&&Math.abs(q.y-f.y)<1&&seesPiece(q,f,f.y))
 if(b.kind==='cottage'&&b.furniture)return b.furniture.some(f=>sleepable(f)&&seesPiece(q,f,b.y))
 const plan=fittings[b.kind]
 if(!plan||Math.abs(q.y-b.y)>1)return false
 return [plan.bed,plan.bunk].some(piece=>{
  if(!piece)return false
  const [x,z,w,d,h]=piece
  return sight(q,at(b,x,z),b.y,(b.r%2?d:w)/2,h,(b.r%2?w:d)/2)
 })
}
export function seesDoor(q,b,slot){
 const r=(b.r+Number(slot[2]))&3
 return sight(q,at({...b,r},0,1.5),b.y+lift*Number(slot[1]),r%2?.14:.8,2.16,r%2?.8:.14)
}
