import {seasonAt,dayOfYear} from './season.js'
import {ways} from './steamWays.js'
import {lanes} from './lanes.js'
import {berthOf,isPier} from './works.js'

// Both simulations use the same signed margin. Positive is load-bearing.
// The ice front travels out from sheltered, shallow water. A cut channel
// is open even at maximum cover. No changes to the atlas or bathymetry.
const {floor,max,min,hypot,sin}=Math
const lakes=new WeakMap()
const cell=(x,z)=>floor(x/192)+2048*floor(z/192)
const project=(l,x,z)=>max(0,min(1,((x-l.x)*l.u+(z-l.z)*l.v)*l.inv))
function segment(a,b,r){
 const u=b.x-a.x,v=b.z-a.z
 return {x:a.x,z:a.z,u,v,r,inv:1/(u*u+v*v||1)}
}
function index(lines){
 const bins=new Map()
 for(const l of lines){
  const n=max(1,Math.ceil(hypot(l.u,l.v)/96))
  let last
  for(let i=0;i<=n;i++){
   const k=cell(l.x+l.u*i/n,l.z+l.v*i/n)
   if(k===last)continue
   last=k
   for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
    const key=k+a+2048*b
    let bin=bins.get(key)
    if(!bin)bins.set(key,bin=[])
    if(!bin.includes(l))bin.push(l)
   }
  }
 }
 return bins
}
let trunk
function mainCuts(){
 if(trunk)return trunk
 trunk=[]
 const path=(points,stride,k,r)=>{
  let a
  for(let i=0;i<points.length;i+=stride){
   const b={x:points[i]/k,z:points[i+1]/k}
   if(a)trunk.push(segment(a,b,r))
   a=b
  }
 }
 for(const [,,p] of lanes)path(p,2,1,42)
 for(const way of Object.values(ways))for(const [,p] of way)path(p,3,10,48)
 return trunk
}
function joinPier(lines,chart,p,plot){
 const near=[]
 for(const l of mainCuts()){
  const f=project(l,p.x,p.z),x=l.x+f*l.u,z=l.z+f*l.v
  near.push({x,z,d:hypot(x-p.x,z-p.z)})
 }
 near.sort((a,b)=>a.d-b.d)
 let from=p
 // An unfinished approach in shallow water must not cause a route
 // search to every single segment of the shipping network.
 const tried=[]
 for(const q of near){
  if(q.d<55||tried.length===4||chart.height(p.x,p.z)>-.58)break
  if(tried.some(a=>hypot(a.x-q.x,a.z-q.z)<80))continue
  tried.push(q)
  // Go round a point or island, using the same planner that steers a ship.
  const path=plot?.(chart,p,q,{draft:.58})
  if(!path?.length)continue
  for(const to of path){lines.push(segment(from,to,34));from=to}
  return
 }
 lines.push(segment(from,near[0],34))
}
export function iceClock(chart,w,plot){
 if(!w?.province?.builds||!chart)return
 const second=floor(w.time),key=w.yearStart
 let ice=lakes.get(chart)
 if(ice&&ice.second===second&&ice.key===key)return ice
 const d=dayOfYear(w)
 if(d>=48&&d<129){if(ice)lakes.delete(chart);return}
 if(!ice){ice={};lakes.set(chart,ice)}
 Object.assign(ice,{second,key,level:seasonAt(w).ice,thaw:d>28&&d<48?min(1,(d-28)/12):0})
 const piers=w.province.builds.filter(b=>b.done&&isPier(b.kind))
 const id=piers.map(b=>[b.id,b.x,b.z,b.r,b.jetty].join(',')).join('|')
 if(id!==ice.id){
  const lines=mainCuts().slice(),served=[]
  for(const o of chart.ports)lines.push(segment(o,o,77))
  for(const b of piers){
   const p=berthOf(b)
   lines.push(segment(b,p,51))
   if(!served.some(o=>hypot(o.x-p.x,o.z-p.z)<42)){
    joinPier(lines,chart,p,plot);served.push(p)
   }
  }
  ice.id=id;ice.bins=index(lines)
 }
 return ice
}
export const iceState=chart=>lakes.get(chart)
export function channelGap(ice,x,z){
 const list=ice?.bins.get(cell(x,z))
 if(!list)return 100
 let gap=100
 for(const l of list){
  const f=project(l,x,z),dx=x-l.x-l.u*f,dz=z-l.z-l.v*f
  if(dx*dx+dz*dz<(gap+l.r)**2)gap=Math.sqrt(dx*dx+dz*dz)-l.r
 }
 return gap
}
export function freezeAt(chart,ice,x,z){
 const gap=channelGap(ice,x,z)
 if(gap<=0)return 1.28
 const depth=max(0,-chart.height(x,z))
 const shoal=.21+.39*min(1,depth/12)+.032*sin(.013*x+.023*z)+.023*sin(.054*x-.071*z)
 // Runoff opens a narrow lead at the waterline while sheltered bays
 // farther out still bear. The deep centre breaks up first.
 return max(shoal+ice.thaw*.56*max(0,1-depth/1.7),1.09-gap*.04)
}
export function iceMargin(chart,x,z){
 const ice=lakes.get(chart)
 return ice&&chart.water(x,z)?ice.level-freezeAt(chart,ice,x,z):-2
}
export const bearingIce=(chart,x,z)=>iceMargin(chart,x,z)>=0
export const iceHeight=.075
