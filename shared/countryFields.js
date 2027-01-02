// Read the lie of a field in three-metre fence panels. Each test runs
// against the original atlas. No levelling, tree felling or new paths.
import {crofts,openGround} from './countryPlaces.js'
import {reserved} from './grove.js'
import {yardAt} from './farms.js'
import {reserveAt} from './reserves.js'
import {lotEdge} from './farmland.js'
import {track,roadLines,spans} from './roads.js'
import {gameScope} from './gameScope.js'
import {wardAt,lotsNear,lotRevision,lotExcluded} from './lots.js'
const {hypot,abs,min,floor,ceil,atan2,PI}=Math

export function freeBank(land,x,z,pad,excluded){
 return !reserveAt(x,z)&&!excluded(x,z,pad)&&!reserved(land,x,z,pad)&&!yardAt(land,x,z,pad)
}

// Largest continuous enclosure with at least three panels on each side.
// A road through the middle splits a field. It never runs through a rail.
export function enclosure(rows){
 let best=null,area=0
 const heights=new Int16Array(rows[0].length)
 for(let j=0;j<rows.length;j++){
  for(let i=0;i<heights.length;i++){
   heights[i]=rows[j][i]?heights[i]+1:0
   let h=heights[i]
   for(let k=i;k>=0&&h>=3;k--){
    h=min(h,heights[k])
    const w=i-k+1
    if(w>=3&&h>=3&&w*h>area){
     area=w*h;best={i:k,j:j+1-h,w,d:h}
    }
   }
  }
 }
 return best
}

export function* fields(land,lot,excluded){
 // Leave a headland between neighbours. A pair of crofts on opposite
 // sides of a sheet boundary must choose the same division of the land.
 const neighbours=lotsNear(lot.x,lot.z,178).filter(l=>l.id!==lot.id&&!l.tier&&l.kind==='farm')
 let side=-1,used=0
 for(const point of crofts(lot)){
  side++
  // Rear strip first. Leave a lane between its rails and the side plots.
  const start=side===1?-36:side===2?-6:-30,n=side?14:20
  const loc=(i,j)=>point(start+3*i,3*j+(side?0:4))
  const rows=[]
  for(let j=0;j<18;j++){
   const row=[]
   for(let i=0;i<n;i++){
    const {x,z}=loc(i+.5,j+.5)
    // Leave the forecourt for the well, the hay wagon and the hens.
    const across=start+3*(i+.5)
    let ok=!(side&&j<3&&(side===1?-across:across)>14)&&openGround(land.country,x,z)
    if(ok&&neighbours.length){
     const radius=hypot(x-lot.x,z-lot.z)+5
     if(neighbours.some(l=>(x-l.x)**2+(z-l.z)**2<radius*radius))ok=false
    }
    if(ok)for(const a of [-1,1])for(const b of [-1,1]){
     const p=loc(i+.5+a*.48,j+.5+b*.48)
     if(!openGround(land.country,p.x,p.z))ok=false
    }
    if(ok&&(land.country.kind(x,z)===5&&lotEdge(x,z)<4||
      !freeBank(land,x,z,2.5,excluded)||land.country.nearWater(x,z)<3))ok=false
    if(ok){
     const y=land.height(x,z)
     ok=y>.6&&abs(land.height(x-1.5,z)-land.height(x+1.5,z))<.72&&
       abs(land.height(x,z-1.5)-land.height(x,z+1.5))<.72
    }
    row.push(ok)
   }
   rows.push(row)
   yield
  }
  const plot=enclosure(rows)
  if(!plot)continue
  const {i,j,w,d}=plot
  const at=(u,v)=>loc(i+u,j+v)
  const crop=['orchard','oats','pasture'][(lot.seed+used)%3]
  yield {at,w,d,crop}
  used++
 }
}

// The carter's tallies count miles from one end of this surveyed road.
// Use a half-open interval so an exact vertex never gets two stones.
export function* milestones(land,x,z,r,excluded){
 for(const s of spans(x,z,r+10)){
  if(!s.on||s.bridge||roadLines[s.road].class==='forest')continue
  const mile=1609.344
  for(let n=Math.max(1,ceil(s.at/mile));n*mile<s.at+s.long;n++){
   const d=n*mile-s.at,a=s.dx/s.long,b=s.dz/s.long
   const u=s.u+d*a,v=s.v+d*b
   if(hypot(u-x,v-z)>r||wardAt(u,v)?.tier>=2)continue
   for(const sign of [1,-1]){
    const off=sign*(s.r+2.15),X=u+off*b,Z=v-off*a
    if(!freeBank(land,X,Z,.5,excluded)||track(X,Z,1.35))continue
    const y=land.height(X,Z)
    if(y<(land.still(X,Z)??0)+.3||abs(y-land.height(u,v))>1)continue
    yield {n,x:X,z:Z,y,yaw:atan2(a,b)-sign*PI/2}
    break
   }
  }
 }
}

// A field and its cleared headland use the same boundary on both sides.
// Index only the cells which are actually queried by rocks or sheaves.
// Never move a mineable node to a different grove cell.
const fieldBooks=new WeakMap()
export function inCroft(chart,x,z,pad=0,yard=false){
 const land=chart.source||chart
 if(!land.country?.woodsAt||!land.country?.survey)return false
 const scope=gameScope()||land
 let book=fieldBooks.get(scope)
 if(!book||book.land!==land||book.stamp!==land.country.stamp||book.revision!==lotRevision){
  book={land,stamp:land.country.stamp,revision:lotRevision,cells:new Map(),plans:new WeakMap()}
  fieldBooks.set(scope,book)
 }
 const i=floor(x/64),j=floor(z/64),k=i+2048*j
 let farms=book.cells.get(k)
 if(!farms){
  farms=lotsNear(i*64+32,j*64+32,136).filter(q=>q.kind==='farm'&&!q.tier)
  if(book.cells.size>=2048)book.cells.delete(book.cells.keys().next().value)
  book.cells.set(k,farms)
 }
 for(const lot of farms){
  const dx=x-lot.x,dz=z-lot.z
  if(dx*dx+dz*dz>90*90)continue
  // Near the house the cart turns from the well towards the barn.
  // This clearance also covers the pitch of an open gate.
  const c=Math.cos(lot.yaw),s=Math.sin(lot.yaw),u=abs(c*dx-s*dz),v=s*dx+c*dz-lot.d*.5
  if(yard&&u<17+pad&&v> -4-pad&&v<min(26,lot.set)+pad&&openGround(land.country,x,z))return true
  let plans=book.plans.get(lot)
  if(!plans){
   plans=[]
   for(const q of fields(land,lot,lotExcluded))if(q){
    const p=q.at(q.w*.5,q.d*.5)
    plans.push({...p,c:Math.cos(p.yaw),s:Math.sin(p.yaw),w:q.w*1.5,d:q.d*1.5})
   }
   book.plans.set(lot,plans)
  }
  for(const p of plans){
   const a=x-p.x,b=z-p.z
   if(abs(a*p.c-b*p.s)<p.w+pad&&abs(a*p.s+b*p.c)<p.d+pad)return true
  }
 }
 return false
}
