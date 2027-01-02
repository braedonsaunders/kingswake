// The two rows on a harbour rock share one paved court. Each house owns
// just its share along the front, so the paving leaves with the building.
// Nothing extends past the last door to make a road across open ground.
import {lotsNear,lotAt} from './lots.js'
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
  // Where a workshop closes the end of a court, stop the rounded
  // cobbles at its foot rather than carrying them under the corner.
  const c=Math.cos(q.yaw),s=-Math.sin(q.yaw),radius=1.53
  let half=q.w/2+.5
  while(half>0&&(lotAt(u-c*half,v-s*half,radius)||lotAt(u+c*half,v+s*half,radius)))half-=.25
  if(half>0)lines.push([u-c*half,v-s*half,2*c*half,2*s*half,radius])
 }
 return lines
}
