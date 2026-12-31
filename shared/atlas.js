import {valley} from './mattawa.js'
import {ports} from './harbors.js'
import {mould,sitesNear,sites} from './sites.js'
import {clearings} from './clearings.js'
import {grade,bridges} from './roads.js'
import {seatCities} from './cities/blocks.js'
import {seatSettle,seatSteps} from './settle/kit.js'
import {decodeCountry} from './country.js'

import {surveyed} from './forestStand.js'
import {readRelief,coverage,measured} from './lidar.js'
import {beaches,shield} from './shore.js'
import {field} from './field.js'
import {narrows,rockPlanes} from './rockPlanes.js'
import {rapids} from './rapids.js'

export {beaches}
const kettles=rapids.find(r=>r.section)
const spans=bridges.filter(b=>b.long>15).map(b=>{const p=b.p[0],q=b.p.at(-1);return [p[0],p[2],q[0],q[2]]})
// White water runs where the chart has it, by squares of 64 m.
const falls=new Map(),none=[]
for(const r of rapids)for(const [x,z] of r.points)for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
 const k=Math.floor(x/64)+i+(Math.floor(z/64)+j)*4096,l=falls.get(k)
 if(l)l.push([x,z]);else falls.set(k,[[x,z]])
}
// UTM 17 N in metres, origin E584000 N5122000. Keep Z increasing south, the
// same convention as the on-foot camera. Centre meridian of zone 17 is 81°W.
function lonlat(x,z){
 const a=6378137,e=.00669437999014,k=.9996,ep=e/(1-e)
 const m=(5122000-z)/k,mu=m/(a*(1-e/4-3*e**2/64-5*e**3/256))
 const h=(1-Math.sqrt(1-e))/(1+Math.sqrt(1-e))
 const p=mu+(1.5*h-27*h**3/32)*Math.sin(2*mu)+(21*h*h/16-55*h**4/32)*Math.sin(4*mu)+151*h**3/96*Math.sin(6*mu)+1097*h**4/512*Math.sin(8*mu)
 const c=ep*Math.cos(p)**2,t=Math.tan(p)**2,q=1-e*Math.sin(p)**2
 const n=a/Math.sqrt(q),r=a*(1-e)/q**1.5,d=(84000+x)/(n*k)
 const phi=p-n*Math.tan(p)/r*(d*d/2-(5+3*t+10*c-4*c*c-9*ep)*d**4/24+(61+90*t+298*c+45*t*t-252*ep-3*c*c)*d**6/720)
 const lambda=(d-(1+2*t+c)*d**3/6+(5-2*c+28*t-3*c*c+8*ep+24*t*t)*d**5/120)/Math.cos(p)
 return {lon:-81+lambda*180/Math.PI,lat:phi*180/Math.PI}
}

// Precompute short strips of coast segments. A contour winding test is
// only needed in the cells next to a shoreline. The coarse field handles
// open water and distant terrain, with every island ring retained up close.
export function decodeAtlas(buffer,country=null,tiled=null){
 return finish(readAtlas(buffer,country,tiled))
}

function finish(parts){
 let step
 do{step=parts.next()}while(!step.done)
 return step.value
}

function* readAtlas(buffer,country,tiled){
 const [version,nx,nz,step,n]=new Uint32Array(buffer,0,5)
 if(version!==1||nx!==5120||nz!==2304||step!==20||n<1038||n>4000)throw Error('Unrecognized shore survey')
 const hx=nx*step/2,hz=nz*step/2
 const coast=[],strips=[],squares=new Map(),cell=96
 const key=(a,b)=>a+b*2048
 let index=20
 for(let i=0;i<n;i++){
  const count=new Uint32Array(buffer,index,1)[0];index+=4
  const pairs=new Float32Array(buffer,index,2*count);index+=8*count
  const ring=[]
  for(let j=0;j<count;j++){
   if((j&2047)===0)yield
   const x=pairs[j*2],z=pairs[j*2+1]
   ring.push([x,z])
   if(j===0)continue
   const ax=pairs[j*2-2],az=pairs[j*2-1],dx=x-ax,dz=z-az
   if(!dx&&!dz)continue
   const segment={x:ax,z:az,dx,dz,inv:1/(dx*dx+dz*dz)}
   const a=Math.min(z,az),b=Math.max(z,az)
   for(let k=Math.floor((a+hz)/48);k<=Math.floor((b+hz)/48);k++)(strips[k]??=[]).push(segment)
   for(let row=Math.floor((a-36)/cell);row<=Math.floor((b+36)/cell);row++)
    for(let col=Math.floor((Math.min(x,ax)-36)/cell);col<=Math.floor((Math.max(x,ax)+36)/cell);col++){
     const id=key(col,row)
     if(!squares.has(id))squares.set(id,[])
     squares.get(id).push(segment)
    }
  }
  coast.push(ring)
 }
 function grid(offset){
  const samples=new Int16Array(buffer,offset,nx*nz)
  for(let i=0;i<samples.length;i+=nx)for(let j=i+1;j<i+nx;j++)samples[j]+=samples[j-1]
  return samples
 }
 const clearance=tiled?tiled.clearance:grid(index)
 // Older cached charts have only the clearance band. Their pilot grid
 // still works while the browser fetches a revised shoreline survey.
 const bed=tiled?tiled.bed:(index+clearance.byteLength<buffer.byteLength?grid(index+clearance.byteLength):null)
 function sample(field,x,z){
  const fx=Math.min(nx-1.001,Math.max(0,(x+hx)/step-.5)),fz=Math.min(nz-1.001,Math.max(0,(z+hz)/step-.5))
  const u=fx|0,v=fz|0,i=u+v*nx,tx=fx-u,tz=fz-v
  return ((field[i]*(1-tx)+field[i+1]*tx)*(1-tz)+(field[i+nx]*(1-tx)+field[i+nx+1]*tx)*tz)*.25
 }
 // Which ground is asked for. 3 is today's, with the walls and ledges of the
 // raw returns. Saves still need 2, with laser heights on all the land but
 // its edges rounded, 1, with only the shore survey, and 0, before it.
 let era=3
 const chartAt=(x,z)=>x>50600?valley(x,z,sample(clearance,x,z)):sample(clearance,x,z)
 // The twenty metre chart knows depth and clearance. On dry land the laser
 // sheet, once it is here, says how high the ground stands.
 function fast(x,z){
  const s=chartAt(x,z)
  if(era<2||!country)return s
  const h=country.inlandAt(x,z)
  if(h===null)return s
  if(s>0)return h>.35?h:.35
  return h>.6&&!water(x,z)?h:s
 }
 const measuredAt=(x,z)=>era>=2&&!!country&&country.inlandAt(x,z)!==null
 const sounding=bed?(x,z)=>sample(bed,x,z):(x,z)=>Math.max(0,-chartAt(x,z))
 // Cache the winding test over 64 × 48 m rectangles. An edge wholly
 // east of this rectangle changes ray parity only at its two endpoint
 // heights. Duplicate endpoints cancel. Only edges crossing this column
 // need an exact intersection for every query.
 const blocks=new Map()
 function water(x,z){
  const i=Math.floor(x/64),j=Math.floor((z+hz)/48)
  const lines=strips[j]
  if(!lines||Math.abs(i)>900)return false
  const id=key(i,j)
  let block=blocks.get(id)
  if(!block){
   const x0=i*64,x1=x0+64,z0=j*48-hz,z1=z0+48
   const changes=new Set(),edges=[]
   let base=false
   const toggle=y=>{
    if(y<=z0)return
    base=!base
    if(y<z1){if(changes.has(y))changes.delete(y);else changes.add(y)}
   }
   for(const a of lines){
    const end=a.x+a.dx
    if(a.x<x0&&end<x0)continue
    if(a.x>=x1&&end>=x1){toggle(a.z);toggle(a.z+a.dz)}
    else edges.push(a)
   }
   block={edges,base,changes:[...changes]}
   if(blocks.size>=8192)blocks.clear()
   blocks.set(id,block)
  }
  let inside=block.base
  for(const h of block.changes)if(z>=h)inside=!inside
  for(const a of block.edges){
   if((a.z>z)!==(a.z+a.dz>z)&&x<a.x+a.dx*((z-a.z)/a.dz))inside=!inside
  }
  return inside
 }
 function squaredDistance(e,x,z){
  const u=x-e.x,v=z-e.z
  const t=Math.min(1,Math.max(0,(u*e.dx+v*e.dz)*e.inv))
  return (u-e.dx*t)**2+(v-e.dz*t)**2
 }
 // An edge farther from a cell centre than the nearest edge plus
 // twice the half-diagonal cannot become nearest anywhere in that cell.
 // Refine only visited parts of dense shore, bounded across long voyages.
 const fine=new Map()
 function closeEdges(x,z){
  const i=Math.floor(x/16),j=Math.floor(z/16),id=i+j*8192
  let list=fine.get(id)
  if(list!==undefined)return list
  const candidates=squares.get(key(Math.floor(i/6),Math.floor(j/6)))
  if(!candidates)return null
  if(candidates.length<8)return candidates
  const cx=i*16+8,cz=j*16+8,r=Math.SQRT2*8+.00001
  let best=(36+r)**2
  for(const e of candidates)best=Math.min(best,squaredDistance(e,cx,cz))
  const max=Math.min(36+r,Math.sqrt(best)+2*r)**2
  list=candidates.filter(e=>squaredDistance(e,cx,cz)<=max)
  if(fine.size>=8192)fine.clear()
  fine.set(id,list)
  return list
 }
 function lakeEdge(x,z){
  const list=closeEdges(x,z)
  if(!list)return 36
  let best=36*36
  for(let i=0;i<list.length;i++){
   const d=squaredDistance(list[i],x,z)
   if(d<best)best=d
  }
  return Math.sqrt(best)
 }
 // Thin soil on exposed rock extends much farther than the wave wash.
 // Test a survey cell once for all its trunks, including on tiny islands.
 const rim=new Map()
 function nearLake(x,z){
  const i=Math.floor(x/20),j=Math.floor(z/20),id=i+j*8192
  if(rim.has(id))return rim.get(id)
  x=i*20+10;z=j*20+10
  let near=false
  for(let u=Math.floor((x-150)/cell);!near&&u<=Math.floor((x+150)/cell);u++)
   for(let v=Math.floor((z-150)/cell);!near&&v<=Math.floor((z+150)/cell);v++){
    const edges=squares.get(key(u,v))
    if(edges)for(const e of edges)if(squaredDistance(e,x,z)<150*150){near=true;break}
   }
  if(rim.size>=8192)rim.clear()
  rim.set(id,near)
  return near
 }
 const relief=country&&shield(country,fast)
 // On the east side of the West Arm bridge a straight chart segment
 // can span twenty laser returns. Recover the points and little coves
 // from those returns, fading out well before the bridge abutments.
 const [,strike]=rockPlanes()
 const ridge=(x,z)=>field((x*strike.x+z*strike.z)*.29,(z*strike.x-x*strike.z)*.084)
 function rimWeight(x,z,d){
  const u=Math.min(narrows(x,z),(6-d)/3)
  return u*u*(3-2*u)
 }
 function rimDistance(x,z,tile,d){
  const shift=Math.min(1.5,(measured(tile,x,z)-.23)*3.5)+(ridge(x,z)-.5)*1.52
  return (water(x,z)?-d:d)+shift*rimWeight(x,z,d)
 }
 function edge(x,z){
  const rim=era<3?null:country.rimAt(x,z)
  if(rim!==null){
   const part=free(x,z)
   if(part)return charted(x,z,rim,part)
  }
  const d=lakeEdge(x,z)
  if(d>=6||!narrows(x,z))return d
  const tile=country.crowns(x,z)
  return tile&&!tile.cells?Math.abs(rimDistance(x,z,tile,d)):d
 }
 if(country)Object.assign(country,{lakeEdge:edge,nearLake,lastEdge:36})
 function height(x,z){
  const sample=fast(x,z),d=lakeEdge(x,z)
  if(country)country.lastEdge=d
  if(d>=36)return sample
  const wet=water(x,z),s=wet?-1:1
  const ramp=Math.min(1,d/36)
  const blend=ramp*ramp*(3-2*ramp)
  const h=s*((1-blend)*d*(wet?.19:.155)+blend*Math.max(s*sample,.45))
  return wet||!relief?h:relief(x,z,d,h)
 }
 function nearest(x,z){
  let min=Infinity,winner
  for(const p of ports){
   const d=(x-p.x)**2+(z-p.z)**2
   if(d<min){winner=p;min=d}
  }
  return winner
 }
 if(!tiled?.skipStrand)country?.strand(coast,beaches)
 country?.settle([...ports.map(p=>({x:p.landX,z:p.landZ,r:p.kind==='capital'?500:255})),...sites.filter(s=>!s.city&&!s.settle?.wild).map(s=>({x:s.x,z:s.z,r:s.settled})),...Object.values(clearings).map(([x,z])=>({x,z,r:13}))])
 // The Sturgeon approach fills fan out from the bridge ends. Their
 // engineered slope must meet the same bed the road was graded on.
 const abutments=bridges.filter(b=>b.road===52&&b.long>50).flatMap(b=>[b.p[0],b.p.at(-1)])
 const original=country?(x,z)=>country.shape(x,z,height(x,z),undefined,measuredAt(x,z)):height
 const surveyAt=(x,z)=>country?.crowns(x,z)?1:0
 // What lay here before the shore survey, and before the inland one. Roads
 // are today's in both, so that none has a step beside an old foundation.
 function old(then,f,x,z){
  const now=era
  era=then
  try{return grade(x,z,mould(x,z,f(x,z)))}finally{era=now}
 }
 const heightBeforeSurvey=(x,z)=>old(0,original,x,z)
 const heightBeforeLaser=(x,z)=>old(1,ground,x,z)
 const heightBeforeCrags=(x,z)=>old(2,ground,x,z)
 // The lie of the land before the inland survey and before any road, which
 // tools/reheight.mjs needs to move each road bed with its ground.
 function rawBeforeLaser(x,z){
  const now=era,brooks=country?.coarse
  era=1
  // Without the brooks, whose levels moved with the survey.
  if(country)country.coarse=true
  try{return mould(x,z,ground(x,z))}finally{era=now;if(country)country.coarse=brooks}
 }
 // Under a town the knolls the laser found are taken down to where the ground
 // lay before, as whoever built the terraces would have done. Nothing is
 // filled: the stone foot of a floor reaches down to any hollow.
 function ground(x,z){
  const h=lay(x,z)
  if(era<2)return h
  let near=Infinity
  for(const p of ports)near=Math.min(near,(p.landX-x)**2+(p.landZ-z)**2)
  if(near>=170*170)return h
  const now=era
  era=1
  let before
  try{before=lay(x,z)}finally{era=now}
  if(h<=before+.15)return h
  const t=Math.min(1,Math.max(0,(Math.sqrt(near)-135)/35))
  return before+.15+(h-before-.15)*t*t*(3-2*t)
 }
 // The smooth survey, and then the edges it rounded off. Built ground and
 // hand-placed stops keep the slope they were graded to.
 function lay(x,z){
  const h=smooth(x,z)
  if(era<3)return h
  const rise=country?.cragAt(x,z),rim=country?.rimAt(x,z)??null
  if(rim===null){
   // Far from any bank the bed is the chart's, on both sides of a join.
   if(!rise||h<-.06&&water(x,z))return h
   const y=h+rise*free(x,z)
   return water(x,z)?Math.min(y,Math.max(h,-.06)):y
  }
  const part=free(x,z)
  if(!part)return h
  country.lastEdge=charted(x,z,rim,part)
  let y=h+rise*part
  // The laser saw where the water begins and nothing under it. From three
  // metres out the bed is as deep as the chart has always had it.
  if(rim<0&&h<y&&h<0)y+=(h-y)*Math.min(1,-rim/3)*part
  // Two metres in there is no doubt which side of the waterline it is.
  return part<1?y:rim>2?Math.max(y,.06):rim<-2?Math.min(y,-.06):y
 }
 // From the charted waterline, at a stop whose bank was built, to the real one.
 function charted(x,z,rim,part){
  // The survey of the edge itself ends fifteen metres out.
  const near=Math.abs(rim),far=Math.min(1,Math.max(0,(near-8)/5))
  if(part===1&&!far)return near
  const d=lakeEdge(x,z),e=near+(Math.max(near,d)-near)*far
  return part===1?e:Math.abs((rim<0?-e:e)*part+(water(x,z)?-d:d)*(1-part))
 }
 function free(x,z){
  let weight=country.wild(x,z)*surveyed(x,z)
  // The kettles were built ledge by ledge.
  const k=(Math.max(Math.abs(x-kettles.x),Math.abs(z-kettles.z))-70)/20
  if(k<=0)return 0
  if(k<1)weight*=k*k*(3-2*k)
  // The laser also saw the banks somebody tipped into the river for the real
  // bridge. The game's bridges are longer and stand on banks of their own.
  for(const [x0,z0,x1,z1] of spans){
   if(x<Math.min(x0,x1)-60||x>Math.max(x0,x1)+60||z<Math.min(z0,z1)-60||z>Math.max(z0,z1)+60)continue
   const dx=x1-x0,dz=z1-z0,t=Math.min(1,Math.max(0,((x-x0)*dx+(z-z0)*dz)/(dx*dx+dz*dz)))
   const a=(Math.hypot(x-x0-dx*t,z-z0-dz*t)-28)/28
   if(a<=0)return 0
   if(a<1)weight*=a*a*(3-2*a)
  }
  for(const [u,v] of falls.get(Math.floor(x/64)+Math.floor(z/64)*4096)||none){
   const a=(Math.hypot(x-u,z-v)-6)/10
   if(a<=0)return 0
   if(a<1)weight*=a*a*(3-2*a)
  }
  for(const s of bankSites(x,z)){
   if(s.gone||s.pinOnly)continue
   const a=(Math.hypot(x-s.x,z-s.z)-(s.reach??s.r)-8)/24
   if(a<=0)return 0
   if(a<1)weight*=a*a*(3-2*a)
  }
  return weight
 }
 function smooth(x,z){
  const tile=country?.crowns(x,z)
  if(!tile)return country?country.shape(x,z,height(x,z),water,measuredAt(x,z)):height(x,z)
  let d=country.lastEdge=lakeEdge(x,z)
  if(!tile.cells&&d<6&&narrows(x,z)){
   const signed=rimDistance(x,z,tile,d)
   country.lastEdge=Math.abs(signed)
   if(signed<=0){
    // A submerged continuation of each rib. Leave the deeper
    // sounding alone and never raise a shoal above the surface.
    const shoal=signed*(.25-.217*ridge(x,z)),fade=rimWeight(x,z,d)
    if(fade===1)return shoal
    const old=country.shape(x,z,height(x,z),water,measuredAt(x,z))
    country.lastEdge=-signed
    return Math.min(0,old+(shoal-old)*fade)
   }
   d=signed
  }else if(water(x,z))return country.shape(x,z,height(x,z),water,measuredAt(x,z))
  // Away from the narrows keep the chart outline and the old
  // bed of each brook and pond.
  const near=country.nearWater(x,z)
  // Blend the more precise crossing into the continuous lake survey
  // instead of dipping back to radar ground at the square boundary.
  if(!tile.cells){
   const a=coverage(tile,x,z)
   if(a<1){
    const outer=country.sheetAt(x,z)
    if(outer)return bank(tile,x,z,d,near,1)*a+bank(outer,x,z,d,near,coverage(outer,x,z))*(1-a)
   }
  }
  return bank(tile,x,z,d,near,coverage(tile,x,z))
 }
 // A stop's grade fades over a further 32 metres beyond its plots.
 // At the edge of a lookup square include the stops across the line,
 // or that fade ends in a vertical step, even on identical samples.
 const margins=new Map()
 function bankSites(x,z){
  const i=Math.floor(x/256),j=Math.floor(z/256),key=i+j*4096
  let list=margins.get(key)
  if(list)return list
  list=[]
  for(let u=i-1;u<=i+1;u++)for(let v=j-1;v<=j+1;v++)for(const s of sitesNear(u*256,v*256)){
   const r=(s.reach??s.r)+32
   if(s.x+r<i*256||s.x-r>=(i+1)*256||s.z+r<j*256||s.z-r>=(j+1)*256||list.includes(s))continue
   list.push(s)
  }
  margins.set(key,list)
  return list
 }
 function bank(tile,x,z,d,near,extent){
  // A pond bank behind a point must not raise the front of the
  // point across the waterline. Keep actual pond and creek beds.
  const inland=tile.cells&&d<8&&near>0?1-d/8:0
  let weight=extent*country.wild(x,z)*Math.max(inland,Math.min(1,near/8))
  if(tile.cells){
   weight*=surveyed(x,z)
   for(const [u,,v] of abutments)if(Math.abs(x-u)<36&&Math.abs(z-v)<36){
    const t=Math.min(1,Math.max(0,(Math.hypot(x-u,z-v)-21)/15))
    weight*=t*t*(3-2*t)
   }
  }
  // A landing or a wilderness stop may extend beyond the clearing.
  // Keep its grade, including the walk from the water.
  if(tile.cells)for(const s of bankSites(x,z)){
   if(s.gone||s.pinOnly)continue
   const a=(Math.hypot(x-s.x,z-s.z)-(s.reach??s.r)-8)/24
   if(a<=0)return original(x,z)
   if(a<1)weight*=a*a*(3-2*a)
  }
  if(!weight)return original(x,z)
  const rise=Math.max(Math.min(.14,d*.07),measured(tile,x,z))*Math.min(1,d/1.5)
  return weight===1?rise:rise*weight+original(x,z)*(1-weight)
 }
 // Only now does the ground lie as it will. A place seated before this floats.
 const baseGround=(x,z)=>grade(x,z,ground(x,z))
 yield* seatSteps(baseGround)
 seatCities(baseGround)
 // The lie of the land before anybody cut a road through it. Towns and farms
 // are laid out on this, so that a new road never moves a house.
 const raw=(x,z)=>mould(x,z,ground(x,z))
 const shaped=(x,z)=>grade(x,z,raw(x,z))
 // The water of ponds, rivers above the lake and brooks. Null on dry land.
 const still=(x,z)=>country?country.still(x,z):null
 function depth(x,z){
  if(country&&country.rimAt(x,z)!==null&&free(x,z))return Math.max(0,-shaped(x,z))
  const old=sitesNear(x,z).length?Math.max(0,-mould(x,z,-sounding(x,z)||fast(x,z))):sounding(x,z)
  if(!narrows(x,z))return old
  const d=lakeEdge(x,z)
  return d<6?old+(Math.max(0,-shaped(x,z))-old)*rimWeight(x,z,d):old
 }
 function afloat(x,z){
  if(country&&country.rimAt(x,z)!==null&&free(x,z))return shaped(x,z)<0
  if(narrows(x,z)&&lakeEdge(x,z)<6)return shaped(x,z)<0
  return sitesNear(x,z).some(s=>s.shape.length)?(shaped(x,z)||(water(x,z)?-1:1))<0:water(x,z)
 }
 return {ports,coast,country,still,height:shaped,raw,surveyAt,surveyVersion:1,heightBeforeSurvey,heightBeforeLaser,heightBeforeCrags,rawBeforeLaser,smooth,outline:(x,z)=>water(x,z)?-lakeEdge(x,z):lakeEdge(x,z),fast:(x,z)=>surveyAt(x,z)||x>49960&&z>-10700&&z<-4400?shaped(x,z):mould(x,z,fast(x,z)),
  sounding:depth,water:afloat,nearest,lonlat,bounds:{minX:-44000,maxX:44000,minZ:-16000,maxZ:16000},
  *_seatSteps(changed){yield* seatSteps(baseGround,changed);seatCities(baseGround,changed)},_reseat:changed=>{seatSettle(baseGround,changed);seatCities(baseGround,changed)}}
}

// Decodes lake/base.bin and stamps spatial tiles (lake/t_<tx>_<ty>.bin) into
// exact bit-for-bit raster grids on demand.
export function decodeTiledAtlas(baseBuf){
 return finish(tiledSurvey(baseBuf))
}

export function* tiledSurvey(baseBuf,initial=[]){
 const dv=new DataView(baseBuf)
 if(dv.getUint32(0,true)!==0x4B574C42)throw Error('Unrecognized tiled shore survey')
 const metaLen=dv.getUint32(4,true)
 const meta=JSON.parse(new TextDecoder().decode(new Uint8Array(baseBuf,8,metaLen)))
 const {nx,nz,step,tx:TX,tz:TZ,co:CO,hasBed,ringsBytes,landHeadLen,nonRasterLayout,portPatches}=meta
 const pad4=n=>(n+3)&~3,pad8=n=>(n+7)&~7
 let at=pad8(8+metaLen)
 const ringsBuf=baseBuf.slice(at,at+ringsBytes);at+=pad4(ringsBytes)
 const landHead=JSON.parse(new TextDecoder().decode(new Uint8Array(baseBuf,at,landHeadLen)));at+=pad4(landHeadLen)
 const block={}
 for(const [k,n] of Object.entries(nonRasterLayout)){block[k]=at;at+=n}

 // Decode 8x coarse overview and expand into full-sized typed arrays
 const ox=nx/CO,oz=nz/CO,ocLen=ox*oz
 const decodeRowDelta=(off,w,h)=>{
  const src=new Int16Array(baseBuf,off,w*h),out=new Int16Array(w*h)
  for(let y=0;y<h;y++){
   let acc=0,row=y*w
   for(let x=0;x<w;x++){acc+=src[row+x];out[row+x]=acc}
  }
  return out
 }
 const oc=decodeRowDelta(at,ox,oz);at+=ocLen*2
 const ob=decodeRowDelta(at,ox,oz);at+=ocLen*2
 const ocov=new Uint8Array(baseBuf,at,ocLen);at+=ocLen
 const cox=ox>>2,coz=oz>>2,coPlane=cox*coz
 const ocan=new Uint8Array(baseBuf,at,5*coPlane);at+=pad4(5*coPlane)

 // Each overview cell fills a square. Expand one row per strip and
 // copy it for the other seven, including across all five canopy planes.
 function expand(source,width){
  const out=new source.constructor(source.length*CO*CO)
  for(let row=0,i=0;row<out.length;row+=width*CO){
   for(let j=row;j<row+width;j+=CO)out.fill(source[i++],j,j+CO)
   for(let y=1;y<CO;y++)out.copyWithin(row+y*width,row,row+width)
  }
  return out
 }
 const clearance=expand(oc,nx),bed=hasBed?expand(ob,nx):null,cover=expand(ocov,nx)
 // Stamp exact high-res patches around all 18 ports so district(), headOf(),
 // and berthOf() match the server atlas before distant tiles arrive.
 if(portPatches){
  for(const [x0,y0,pw,ph] of portPatches){
   const pn=pw*ph
   const pc=new Int16Array(baseBuf,at,pn);at+=pn*2
   const pb=new Int16Array(baseBuf,at,pn);at+=pn*2
   const pcov=new Uint8Array(baseBuf,at,pn);at+=pad4(pn)
   for(let y=0;y<ph;y++){
    let ac=0,ab=0,sRow=y*pw,dRow=(y0+y)*nx+x0
    for(let x=0;x<pw;x++){
     ac+=pc[sRow+x];clearance[dRow+x]=ac
     if(bed){ab+=pb[sRow+x];bed[dRow+x]=ab}
     cover[dRow+x]=pcov[sRow+x]
    }
   }
  }
 }
 const canopy=expand(ocan,nx>>2)

 yield
 const country=decodeCountry(baseBuf,{head:landHead,block,cover,canopy})
 yield
 const tw=nx/TX,th=nz/TZ,hx=nx*step/2,hz=nz*step/2
 const loaded=new Uint8Array(TX*TZ)

 function tilesFor(x,z,margin=1800){
  const gx0=Math.max(0,Math.floor(((x-margin)+hx)/step/tw))
  const gx1=Math.min(TX-1,Math.floor(((x+margin)+hx)/step/tw))
  const gy0=Math.max(0,Math.floor(((z-margin)+hz)/step/th))
  const gy1=Math.min(TZ-1,Math.floor(((z+margin)+hz)/step/th))
  const out=[]
  for(let ty=gy0;ty<=gy1;ty++)for(let tx=gx0;tx<=gx1;tx++)out.push([tx,ty])
  return out
 }

 function applyTile(tileBuf,reseat=true){
  return finish(tileSteps(tileBuf,reseat))
 }

 function* tileSteps(tileBuf,reseat=true){
  const tdv=new DataView(tileBuf)
  if(tdv.getUint32(0,true)!==0x4B574C54)throw Error('Unrecognized lake tile')
  const tx=tdv.getUint32(4,true),ty=tdv.getUint32(8,true),w=tdv.getUint32(12,true),h=tdv.getUint32(16,true)
  const x0=tx*w,y0=ty*h,n=w*h
  let p=20
  const tc=new Int16Array(tileBuf,p,n);p+=n*2
  const tb=new Int16Array(tileBuf,p,n);p+=n*2
  const tcov=new Uint8Array(tileBuf,p,n);p+=n
  const tcan=new Uint8Array(tileBuf,p,5*(w>>2)*(h>>2))
  // Unpack long rows in slices. Publish the entire tile together so
  // a walker cannot see half a channel before its banks arrive.
  const heights=new Int16Array(n),depths=bed&&new Int16Array(n)
  for(let y=0;y<h;y++){
   let ac=0,ab=0,sRow=y*w
   for(let i=sRow;i<sRow+w;i++){
    heights[i]=ac+=tc[i]
    if(depths)depths[i]=ab+=tb[i]
   }
   if(reseat&&(y&127)===127)yield
  }
  for(let y=0;y<h;y++){
   const src=y*w,dst=(y0+y)*nx+x0
   clearance.set(heights.subarray(src,src+w),dst)
   if(bed)bed.set(depths.subarray(src,src+w),dst)
  }
  // The chart worker takes ownership of tileBuf after this call.
  p+=tcan.byteLength
  country.stampTile(tx,ty,w,h,tcov,tcan,p<tileBuf.byteLength?readRelief(tileBuf.slice(p)):null)
  if(reseat){
   yield
   // Cover samples wander by up to 17.5 m and interpolate across
   // a cell boundary. Include both sides of the seam and the whole
   // footprint of any settlement that touches this tile.
   const x=x0*step-hx,z=y0*step-hz,edge=step*2
   yield* chart._seatSteps(s=>{
    const r=(s.reach??s.r)+edge
    return s.x+r>=x&&s.x-r<=x+w*step&&s.z+r>=z&&s.z-r<=z+h*step
   })
  }
  // A landing waits for the final house, including across a tile seam.
  loaded[ty*TX+tx]=1
  return [tx,ty]
 }

 // The initial squares are already here. Stamp them before seating the
 // settlements so every house is placed just once, on the exact survey.
 for(const tile of initial){applyTile(tile,false);yield}
 const chart=yield* readAtlas(ringsBuf,country,{clearance,bed,skipStrand:true})
 return Object.assign(chart,{
  tiled:true,tx:TX,tz:TZ,tileLoaded:loaded,tilesFor,applyTile,tileSteps,
  hasAt:(x,z,margin=120)=>tilesFor(x,z,margin).every(([tx,ty])=>loaded[ty*TX+tx]===1)
 })
}
