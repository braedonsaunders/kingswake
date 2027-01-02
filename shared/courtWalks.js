// The two rows on a harbour rock share one paved court. Each house owns
// just its share along the front, so the paving leaves with the building.
// Nothing extends past the last door to make a road across open ground.
import {lotsNear,lotAt,lotExcluded} from './lots.js'
import {roadAt,track} from './roads.js'
import {anchorSquares} from './anchorWards.js'
import {districtAt} from './lotDistricts.js'
import {shores} from './harbors.js'

// Short flights from the end of the actual stair to a surveyed street
// or the footway of the nearest court. Follow the bends round houses and
// rock. The road itself keeps its gutter and its own width.
export const approaches=[
 ['crown',[[33128.49,-8661.38],[33123.27,-8664.91]]],
 ['lamp',[[-20433,-7962.18],[-20424.2,-7957.58]]],
 ['lamp',[[-20505,-7977.58],[-20532.3,-7995.48]]],
 ['salt',[[-2289.83,-9090.67],[-2297.04,-9086.97]]],
 ['salt',[[-2271.94,-9120.42],[-2281.95,-9122.84],[-2285.57,-9124.81]]],
 ['bell',[[-30887.67,2748.75],[-30889.99,2755.58],[-30899.65,2758.16],[-30902.35,2755.78],[-30904.43,2753.02]]],
 ['cairn',[[-30422.81,3686.25],[-30416.9,3681.16]]],
 ['cairn',[[-30456.81,3686.19],[-30477.76,3656.16],[-30481.96,3655.25]]],
 ['oak',[[-28035.98,2707.58],[-28042.71,2674.72],[-28042.13,2668.66],[-28047.88,2665.78]]],
 ['thorn',[[-28271.75,3252.43],[-28304.18,3259.03]]],
 ['pine',[[28591.38,12794.82],[28548.87,12813.01],[28546.05,12811.59],[28543.31,12808.39]]],
 ['elm',[[-13362.94,911.84],[-13353.02,905.01],[-13348.37,900.05]]],
 ['elm',[[-13401.12,933.7],[-13430.17,955.63]]],
 ['saint',[[-6437.63,-12456.09],[-6433.44,-12444.62],[-6431.8,-12441.49]]],
 ['white',[[25228.95,-3264.74],[25242.85,-3276.77],[25244.76,-3279.54]]],
 ['white',[[25226.21,-3226.84],[25236.04,-3186.63]]],
 ['ash',[[5306,2815.87],[5325,2822.87],[5324,2833.87],[5322,2834.87],[5308.4,2836.17]]],
 ['rook',[[7423.87,4607.91],[7420.94,4611.89]]],
 ['tarn',[[16722.01,4249.57],[16726.41,4268.17],[16726.3,4270.4],[16731.77,4276.95],[16732.9,4281.04],[16732.04,4283.78]]]
].map(([city,path])=>({city,points:path.map(([x,z])=>({x,z}))}))

const ports=[...new Set(approaches.map(o=>shores[o.city]))]
// The old lane banks and the clover at the end of a stair meet the same
// paving. Include the flags outside the gutter in the inner wards.
export function onHarbourPaving(id,x,z){
 if(track(x,z,districtAt(x,z)?.tier===3?4.82:.94))return true
 for(const {city,points} of approaches)if(city===id){
  for(let i=1;i<points.length;i++){
   const a=points[i-1],b=points[i],u=b.x-a.x,v=b.z-a.z
   const t=Math.max(0,Math.min(1,((x-a.x)*u+(z-a.z)*v)/(u*u+v*v)))
   if((a.x+t*u-x)**2+(a.z+t*v-z)**2<1.85**2)return true
  }
 }
 return false
}
export function courtWalks(x,z,r){
 if(!ports.some(p=>Math.abs(p.landX-x)<r+445&&Math.abs(p.landZ-z)<r+445))return []
 const lines=courtFronts(x,z,r)
 for(const {points} of approaches){
  const end=points.at(-1)
  if(Math.abs(x-end.x)>r+50||Math.abs(z-end.z)>r+50)continue
  if(points.some(p=>lotExcluded(p.x,p.z,1.32)))continue
  for(let i=1;i<points.length;i++){
   const a=points[i-1],b=points[i]
   // An existing street may reach right to the old timber.
   if(roadAt((a.x+b.x)/2,(a.z+b.z)/2,1)?.edge<=0)continue
   lines.push([a.x,a.z,b.x-a.x,b.z-a.z,1.32])
  }
 }
 return lines
}
export function courtFronts(x,z,r){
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
