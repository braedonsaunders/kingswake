// The two rows on a harbour rock share one paved court. Each house owns
// just its share along the front, so the paving leaves with the building.
// Nothing extends past the last door to make a road across open ground.
import {lotsNear} from './lots.js'
import {roadAt} from './roads.js'
import {anchorSquares} from './anchorWards.js'
import {shores} from './harbors.js'

const ports=['crown','lamp','salt','rook','white','tarn','ash','elm','pine','saint','oak','thorn','bell','cairn'].map(id=>shores[id])
export function courtWalks(x,z,r){
 if(!ports.some(p=>Math.abs(p.landX-x)<r+445&&Math.abs(p.landZ-z)<r+445))return []
 const seen=new Set(),lines=[]
 for(const q of lotsNear(x,z,r*Math.SQRT2+15)){
  if(!q.city||q.court||q.set>4.6||q.set<3)continue
  const {x:u,z:v}=q.road
  if(Math.abs(u-x)>r+7||Math.abs(v-z)>r+7)continue
  // The houses on Anchor Market already open onto its flags.
  const market=anchorSquares[0]
  if(q.city==='crown'&&Math.hypot(u-market.x,v-market.z)<market.r*2)continue
  // On surveyed streets the path already ends in the gutter.
  const key=u+','+v
  if(seen.has(key)||roadAt(u,v,1)?.gap<.02)continue
  seen.add(key)
  const half=q.w/2+.5,a=Math.cos(q.yaw)*half,b=-Math.sin(q.yaw)*half
  lines.push([u-a,v-b,2*a,2*b,1.53])
 }
 return lines
}
