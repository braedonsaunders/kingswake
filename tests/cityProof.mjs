// Run with node tests/cityProof.mjs [port ...]. Select streets from the
// survey alone. Using the buildings themselves would hide empty blocks.
import {pathToFileURL} from 'node:url'
import {writeFileSync} from 'node:fs'
import {shores} from '../shared/harbors.js'
import {isRoad,roadLines} from '../shared/roads.js'
import {townAt,walkable,nearbyGround} from '../shared/lakeside.js'
import {World} from '../server/world.js'

const {min,max,ceil,hypot,round}=Math
export const cities=['crown','lamp','cairn','bell','oak','thorn','salt','saint','elm','pine']
const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const gate=id=>({x:shores[id].landX,z:shores[id].landZ})
export function along(road,s){
 const r=roadLines[road],a=r[3],d=r.S
 s=min(max(0,s),r.length_)
 let l=1,h=d.length-1
 while(l<h){const i=(l+h)>>1;if(d[i]<s)l=i+1;else h=i}
 const t=(s-d[l-1])/(d[l]-d[l-1]),i=2*l,x=a[i-2],z=a[i-1],dx=a[i]-x,dz=a[i+1]-z
 return {x:x+t*dx,z:z+t*dz,yaw:Math.atan2(dx,-dz)}
}
const points=[]
for(const [road,r] of roadLines.entries()){
 if(!isRoad(r))continue
 const n=ceil(r.length_/12),ds=r.length_/n
 for(let i=0;i<n;i++){
  const s=(i+.5)*ds
  points.push({road,s,ds,...along(road,s)})
 }
}
export function streets(id){
 const home=gate(id),R=id==='saint'?6900:2500
 const samples=points.filter(p=>Math.abs(p.x-home.x)<=R&&distance(home,p)<=R)
 const area=cities.filter(k=>k!==id&&distance(home,gate(k))<=R*2).map(gate)
 const candidates=samples.filter(p=>p.s>=21&&p.s+21<=roadLines[p.road].length_&&
  distance(home,p)>=95&&!area.some(q=>distance(q,p)<distance(home,p)))
 // Locate the densest junction inland separately from the harbour.
 const grid=new Map()
 const key=p=>round(p.x/400)+','+round(p.z/400)
 for(const p of candidates)grid.set(key(p),(grid.get(key(p))||0)+p.ds)
 const density=p=>grid.get(key(p))
 const pick=[]
 function take(score,spacing=75,reuse=false){
  let best,high=-Infinity
  for(const p of candidates){
   if(pick.some(q=>!reuse&&p.road===q.road||distance(p,q)<spacing))continue
   const v=score(p)
   if(v>high){best=p;high=v}
  }
  if(best)pick.push(best)
  return best
 }
 take(p=>-distance(p,home))
 take(density)
 const spread=p=>min(...pick.map(q=>distance(p,q)))*Math.sqrt(density(p))
 while(pick.length<10&&(take(spread)||take(spread,45,true))){}
 // Keep the local walks. In small catchments also try the nearest
 // distinct lines of the approach roads, including shared roads.
 const lines=new Set(pick.map(q=>q.road))
 if(lines.size<10){
  const nearest=new Map()
  for(const q of points){
   if(lines.has(q.road)||q.s<21||q.s+21>roadLines[q.road].length_)continue
   const d=distance(home,q)
   if(d<(nearest.get(q.road)?.d??4000))nearest.set(q.road,{...q,d})
  }
  pick.push(...Array.from(nearest.values()).sort((a,b)=>a.d-b.d).slice(0,10-lines.size))
 }
 return {id,metres:round(samples.reduce((n,q)=>n+q.ds,0)),pick}
}
export function walk(world,points){
 const t=world.atlas,w=world.w.province,a=points[0]
 const p={x:a.x,z:a.z,y:t.height(a.x,a.z),yaw:a.yaw||0,pitch:0,steps:0}
 p.y=nearbyGround(t,p,p.x,p.z,w)
 let metres=0
 for(const b of points){
  const n=max(1,ceil(distance(p,b)/.24)),x=p.x,z=p.z
  for(let i=1;i<=n;i++){
   const u=x+(b.x-x)*i/n,v=z+(b.z-z)*i/n,d=hypot(u-p.x,v-p.z)
   if(!walkable(t,p,u,v,w)||p.swim||!Number.isFinite(p.y))return {metres,blocked:{x:u,z:v,y:p.y,swim:!!p.swim}}
   metres+=d
  }
 }
 return {metres,end:p}
}
export function route(q){
 return Array.from({length:81},(_,i)=>along(q.road,q.s-20+i*.5))
}
// Half-metre samples across each old harbour. A blocked sample may be
// a gate or a wall. Keep the station so it can be inspected from either side.
export function crossings(t,id){
 const home=gate(id),blocks=[]
 for(const [road,r] of roadLines.entries()){
  if(!isRoad(r))continue
  let last
  for(let a=0;a<r.length_;){
   const q=along(road,a),gap=distance(q,home)-470
   if(gap>1){a+=Math.floor(gap);continue}
   const d=townAt(t,q.x,q.z)
   if(d?.port.id===id&&d.blocked(q.x,q.z)){
    if(!last||a-last.end>.5)blocks.push(last={road,begin:a,x:q.x,z:q.z})
    last.end=a
   }
   a+=.5
  }
 }
 return blocks
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const world=new World(),ids=process.argv.slice(2)
 world.w.time=680
 const out=[]
 for(const id of ids.length?ids:cities){
  const data=streets(id),runs=data.pick.map(q=>({...q,...walk(world,route(q))}))
  const pass=runs.filter(r=>!r.blocked).length
  const lines=new Set(runs.map(r=>r.road)).size
  console.log(id,data.metres+' m',pass+'/'+runs.length,'clear',lines,'road lines')
  if(pass!==runs.length||lines<10)process.exitCode=1
  const blocks=crossings(world.atlas,id)
  if(blocks.length)console.log('  Check centreline at',blocks.map(p=>p.road+'@'+p.begin).join(', '))
  out.push({...data,runs,blocks})
 }
 if(process.env.PROOF)writeFileSync(process.env.PROOF,JSON.stringify(out,null,2))
}
