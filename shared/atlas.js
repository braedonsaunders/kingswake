import {valley} from './mattawa.js'
import {ports} from './harbors.js'
import {mould,sitesNear,sites} from './sites.js'
import {clearings} from './clearings.js'
import {grade} from './roads.js'
import {seatSettle} from './settle/kit.js'

// The beaches people drive to: the whole waterfront of the east shore, down to
// the mouth of the La Vase, the lighthouse beach, and the two islands of sand.
const beaches=[{x:34050,z:-7300,r:900},{x:35000,z:-5900,r:1200},{x:35900,z:-4000,r:1300},{x:36700,z:-2100,r:1100},{x:37665,z:5006,r:480},{x:1371,z:801,r:1700,wide:46},{x:5342,z:2004,r:560}]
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
export function decodeAtlas(buffer,country=null){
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
 const clearance=grid(index)
 // Older cached charts have only the clearance band. Their pilot grid
 // still works while the browser fetches a revised shoreline survey.
 const bed=index+clearance.byteLength<buffer.byteLength?grid(index+clearance.byteLength):null
 function sample(field,x,z){
  const fx=Math.min(nx-1.001,Math.max(0,(x+hx)/step-.5)),fz=Math.min(nz-1.001,Math.max(0,(z+hz)/step-.5))
  const u=fx|0,v=fz|0,i=u+v*nx,tx=fx-u,tz=fz-v
  return ((field[i]*(1-tx)+field[i+1]*tx)*(1-tz)+(field[i+nx]*(1-tx)+field[i+nx+1]*tx)*tz)*.25
 }
 const fast=(x,z)=>x>50600?valley(x,z,sample(clearance,x,z)):sample(clearance,x,z)
 const sounding=bed?(x,z)=>sample(bed,x,z):(x,z)=>Math.max(0,-fast(x,z))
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
 function height(x,z){
  const sample=fast(x,z)
  const list=closeEdges(x,z)
  if(!list)return sample
  let best=36*36
  for(let i=0;i<list.length;i++){
   const d=squaredDistance(list[i],x,z)
   if(d<best)best=d
  }
  if(best>=36*36)return sample
  const d=Math.sqrt(best),wet=water(x,z),s=wet?-1:1
  const ramp=Math.min(1,d/36)
  const blend=ramp*ramp*(3-2*ramp)
  return s*((1-blend)*d*(wet?.19:.155)+blend*Math.max(s*sample,.45))
 }
 function nearest(x,z){
  let min=Infinity,winner
  for(const p of ports){
   const d=(x-p.x)**2+(z-p.z)**2
   if(d<min){winner=p;min=d}
  }
  return winner
 }
 country?.strand(coast,beaches)
 country?.settle([...ports.map(p=>({x:p.landX,z:p.landZ,r:p.kind==='capital'?500:255})),...sites.map(s=>({x:s.x,z:s.z,r:s.settled})),...Object.values(clearings).map(([x,z])=>({x,z,r:13}))])
 // Only now does the ground lie as it will. A place seated before this floats.
 seatSettle(country?(x,z)=>grade(x,z,country.shape(x,z,height(x,z))):(x,z)=>grade(x,z,height(x,z)))
 // The lie of the land before anybody cut a road through it. Towns and farms
 // are laid out on this, so that a new road never moves a house.
 const raw=country?(x,z)=>mould(x,z,country.shape(x,z,height(x,z))):(x,z)=>mould(x,z,height(x,z))
 const shaped=(x,z)=>grade(x,z,raw(x,z))
 // The water of ponds, rivers above the lake and brooks. Null on dry land.
 const still=(x,z)=>country?country.still(x,z):null
 return {ports,coast,country,still,height:shaped,raw,fast:(x,z)=>x>49960&&z>-10700&&z<-4400?shaped(x,z):mould(x,z,fast(x,z)),sounding:(x,z)=>sitesNear(x,z).length?Math.max(0,-mould(x,z,-sounding(x,z)||fast(x,z))):sounding(x,z),
  water:(x,z)=>sitesNear(x,z).some(s=>s.shape.length)?(shaped(x,z)||(water(x,z)?-1:1))<0:water(x,z),nearest,lonlat,bounds:{minX:-44000,maxX:44000,minZ:-16000,maxZ:16000}}
}
