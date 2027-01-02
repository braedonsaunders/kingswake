// Walk the spaces between the built fronts on a two metre grid. Every
// connected patch of at least 100 free cells gets a line in the survey.
// Run after tools/lots.mjs. Use --write to publish the placements.
import {writeFileSync} from 'node:fs'
import {lotById,lotsNear,lotCleared,lotsAround,setLotExclusions} from '../shared/lots.js'
import {courtMap} from '../shared/courtMap.js'
import {lotWorld,lotPlan} from '../shared/lotPlan.js'
import {lotBlocked} from '../shared/lotRules.js'
import {farmBlocked} from '../shared/farms.js'
import {parcel,courtPath,courtKey,courtStride} from '../shared/workCourts.js'
import {nearbyGrove} from '../shared/grove.js'
import {houseStrip} from '../shared/backlots.js'
import {approaches} from '../shared/courtWalks.js'
import {otherSeats} from '../shared/otherWards.js'
import {leaveOpen,districtAt} from '../shared/lotDistricts.js'
import {reserveAt} from '../shared/reserves.js'
import {siteCleared} from '../shared/sites.js'
import {track} from '../shared/roads.js'
import {loadAtlas} from '../server/atlas.js'
import {district} from '../shared/streets.js'

const {abs,min,max,floor,ceil,hypot}=Math
// Survey the original crowns before an older bake can suppress them.
for(const id of Object.keys(courtMap))delete courtMap[id]
const land=loadAtlas(),report=[]
const wooded=new Set(['bell','oak','pine','white','ash','rook','tarn'])
function protectedLand(x,z,pad){
 if(reserveAt(x,z)||leaveOpen(x,z,pad)||siteCleared(x,z,pad)||track(x,z,pad+2.4))return true
 const port=land.nearest(x,z)
 if(hypot(x-port.landX,z-port.landZ)<(port.kind==='capital'?530:290)){
  const town=district(land,port)
  if(town.blocked(x,z)||town.reserved(x,z)||town.yard(x,z))return true
 }
 return land.height(x,z)<(land.still(x,z)??0)+.55
}

function survey(city,rows){
 // The flights from old harbour steps to a street are not roads.
 // Reserve their full 3.7 m paving through bends as well as both ends.
 const paths=approaches.filter(p=>p.city===city)
 function approach(x,z,pad){
  for(const {points} of paths)for(let i=1;i<points.length;i++){
   const a=points[i-1],b=points[i],u=b.x-a.x,v=b.z-a.z
   const t=max(0,min(1,((x-a.x)*u+(z-a.z)*v)/(u*u+v*v)))
   if((x-a.x-t*u)**2+(z-a.z-t*v)**2<(1.85+pad)**2)return true
  }
  return false
 }
 rows.sort((a,b)=>a.x-b.x||a.z-b.z)
 const X=floor(min(...rows.map(q=>q.x))/2)*2-84,Z=floor(min(...rows.map(q=>q.z))/2)*2-84
 const w=ceil((max(...rows.map(q=>q.x))-X+84)/2),h=ceil((max(...rows.map(q=>q.z))-Z+84)/2)
 const open=new Uint8Array(w*h),owner=new Int32Array(w*h),distance=new Float32Array(w*h).fill(64**2)
 const xAt=i=>X+2*(i%w),zAt=i=>Z+2*floor(i/w)
 for(const [n,q] of rows.entries()){
  const i=floor((q.x-X)/2),j=floor((q.z-Z)/2)
  const plot=houseStrip(q)
  for(let b=j-32;b<=j+32;b++)for(let a=i-32;a<=i+32;a++){
   const k=b*w+a,dx=X+2*a-q.x,dz=Z+2*b-q.z,d=dx*dx+dz*dz
   if(d<distance[k]){distance[k]=d;owner[k]=n;if(!open[k])open[k]=1}
   if(plot?.end){
    const t=-dx*q.sinYaw-dz*q.cosYaw-q.d/2
    if(t>=0&&t<=plot.end+1&&abs(dx*q.cosYaw-dz*q.sinYaw)<plot.w+1)open[k]=2
   }
  }
  for(const p of plot?.items||[])if(p.common){
   const k=Math.round((p.x-X)/2)+w*Math.round((p.z-Z)/2)
   for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)open[k+a+b*w]=2
  }
 }
 // A grove is not a vacant court. Fit the elven and headland
 // workshops into clearings between the actual surveyed crowns.
 if(wooded.has(city)){
  const kept=new Set()
  for(const q of rows)for(const tree of nearbyGrove(land,q.x,q.z,78)){
   if(tree.type!=='tree'||kept.has(tree.id))continue
   kept.add(tree.id)
   const r=(tree.diameter/2||3.35*tree.s)+2.75
   for(let i=max(0,floor((tree.x-X-r)/2));i<=min(w-1,(tree.x-X+r)/2);i++)
    for(let j=max(0,floor((tree.z-Z-r)/2));j<=min(h-1,(tree.z-Z+r)/2);j++)
     if((tree.x-X-2*i)**2+(tree.z-Z-2*j)**2<r*r)open[j*w+i]=2
  }
 }
 for(let k=0;k<open.length;k++)if(open[k]===1){
  const x=xAt(k),z=zAt(k)
  // At the centre of wide blocks require enclosure on every side.
  // The last garden may never chase the road into open country.
  const wide=distance[k]>37**2
  if(lotCleared(x,z,1.1)||districtAt(x,z)?.city!==city||lotsAround(x,z,wide?94:68)<(wide?4:3)||protectedLand(x,z,1.1)||approach(x,z,1.1))open[k]=2
 }
 const first=report.length
 // A grove is not a vacant court. Fit the elven and headland
 // workshops into clearings between the actual surveyed crowns.
 if(wooded.has(city)){
  const kept=new Set()
  for(const q of rows)for(const tree of nearbyGrove(land,q.x,q.z,78)){
   if(tree.type!=='tree'||kept.has(tree.id))continue
   kept.add(tree.id)
   const r=(tree.diameter/2||3.35*tree.s)+2.75
   for(let i=max(0,floor((tree.x-X-r)/2));i<=min(w-1,(tree.x-X+r)/2);i++)
    for(let j=max(0,floor((tree.z-Z-r)/2));j<=min(h-1,(tree.z-Z+r)/2);j++)
     if((tree.x-X-2*i)**2+(tree.z-Z-2*j)**2<r*r)open[j*w+i]=2
  }
 }
 for(let k=0;k<open.length;k++)if(open[k]===1){
  const cells=[k]
  open[k]=3
  for(let j=0;j<cells.length;j++)for(const d of [-1,1,-w,w]){
   const t=cells[j]+d
   if(open[t]===1){open[t]=3;cells.push(t)}
  }
  if(cells.length<100)continue
  const court={city,x:xAt(k),z:zAt(k),area:cells.length*4}
  report.push(court)
  // Fill widest pockets first. A radius measured to the first occupied
  // cell leaves an aisle on each side of the new parcel.
  const room=[]
  for(const a of cells){
   let r=8
   for(let b=-4;b<=4;b++)for(let c=-4;c<=4;c++)if(open[a+b*w+c]!==3)r=min(r,Math.sqrt(b*b+c*c)*2)
   if(r>=4)room.push({k:a,x:xAt(a),z:zAt(a),r})
  }
  room.sort((a,b)=>b.r-a.r||a.k-b.k)
  const used=[]
  for(const p of room){
   const q=rows[owner[p.k]]
   const size=p.r>=6.3?3:p.r>=5.1?2:1
   const radius=[0,2.25,3.65,5][size]
   if(used.some(a=>(a.x-p.x)**2+(a.z-p.z)**2<(a.radius+radius+(size===1?3.05:2.1))**2))continue
   if(lotCleared(p.x,p.z,radius+.26)||protectedLand(p.x,p.z,radius)||approach(p.x,p.z,radius+.15))continue
   if([0,1,2,3,4,5,6,7].some(i=>protectedLand(p.x+radius*Math.cos(i*Math.PI/4),p.z+radius*Math.sin(i*Math.PI/4),.4)))continue
   const y=land.height(p.x,p.z)
   if([1,-1].some(d=>[1,-1].some(e=>abs(land.height(p.x+.69*d*radius,p.z+.69*e*radius)-y)>.62)))continue
   used.push({q,x:p.x,z:p.z,radius,size})
  }
  // Even the narrow and very steep remnants get a worn common.
  if(!used.length){
   const mid=cells[floor(cells.length/2)]
   const {k,x,z}=room[0]||{k:mid,x:xAt(mid),z:zAt(mid)}
   used.push({q:rows[owner[k]],x,z,size:0})
  }
  court.parcels=used.map(({q,x,z,size})=>[q.id,x,z,size])
  for(const a of cells)open[a]=4
 }
 const list=report.slice(first)
 console.log(city,rows.length,list.length,list.filter(c=>c.parcels.length).length,list.reduce((n,c)=>n+c.parcels.length,0),list.reduce((n,c)=>n+c.area,0))
}

const cities=new Map([['crown',lotsNear(33800,-9150,4010).filter(q=>q.city==='crown'&&q.tier>=2)]])
for(const {city,x,z,r} of otherSeats){
 if(!cities.has(city))cities.set(city,new Set())
 for(const q of lotsNear(x,z,r+20))if(q.city===city&&q.tier>=2)cities.get(city).add(q)
}
console.log('city  lots  courts  fitted  parcels  m²')
for(const [city,rows] of cities)survey(city,[...rows])
if(process.env.OUT)writeFileSync(process.env.OUT,JSON.stringify(report))

// Do the expensive foot survey here, never on a crowd tick. A gate
// onto an alley may offer a direct approach or either side of a house.
function clear(q,c,walk){
 const kid=c.kind==='game',foot=lotWorld(q,kid?0:.34,q.d/2+Math.max(.52,lotPlan(q).ramp.d))
 let a=foot,last=land.height(a.x,a.z)
 for(const b of courtPath(q,c,walk)){
  const n=ceil(hypot(b.x-a.x,b.z-a.z)/.45)
  for(let i=1;i<=n;i++){
   const x=a.x+(b.x-a.x)*i/n,z=a.z+(b.z-a.z)*i/n,y=land.height(x,z)
   if(abs(y-last)>.36||y<(land.still(x,z)??0)+.38||reserveAt(x,z)||siteCleared(x,z,.53)||
    lotBlocked(land,x,y,z,.44,1.75)||farmBlocked(land,x,z,y))return false
   if(wooded.has(q.city)&&nearbyGrove(land,x,z,9).some(t=>t.type==='tree'&&
    hypot(x-t.x,z-t.z)<(t.diameter/2||3.35*t.s)+2.2))return false
   last=y
  }
  a=b
 }
 return true
}
if(process.argv.includes('--write')){
 const plans=new Map()
 for(const court of report)for(const [key,x,z,size] of court.parcels){
  if(!plans.has(key))plans.set(key,[])
  const q=lotById(key)
  plans.get(key).push(courtKey(q,x,z,size))
 }
 const homes=new Map()
 for(const list of cities.values())for(const q of list){
  if(!plans.has(q.id))continue
  courtMap[q.id]=plans.get(q.id)
  if(q.kind==='house'||q.kind==='row')homes.set(q.id,q)
 }
 // Begin a fresh collision survey after the empty-court forest pass.
 setLotExclusions([])
 let workers=0,kids=0
 for(const [key,q] of homes){
  const choices=plans.get(key)
  for(const [i,code] of choices.entries()){
   const c=parcel(q,code),game=c.kind==='game'
   if(c.size<2||hypot(q.x-c.x,q.z-c.z)>43||game&&(q.seed%7||q.tier!==3&&q.seed%3))continue
   const route=[1,2,3,4,5].find(walk=>clear(q,c,walk))
   if(!route)continue
   choices[i]+=route*courtStride
   if(game)kids++
   else workers++
   break
  }
 }
 console.log({workers,kids})
 const lines=['// Surveyed by tools/courtSurvey.mjs. Two metre offsets from each lot, then size.','export const courtMap={']
 for(const [id,v] of plans)lines.push(' "'+id+'":['+v.join(',')+'],')
 writeFileSync(new URL('../shared/courtMap.js',import.meta.url),lines.join('\n')+'\n}\n')
}
