// node tests/wardProof.mjs [city ...] with PROOF pointing to a report
// outside the checkout. Leave every example reproducible by lot id.
import {writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {World} from '../server/world.js'
import {lotAt,lotsNear,wardAt,lotSheets} from '../shared/lots.js'
import {lotWorld,lotLocal,lotPlan,lotBase,stairGap} from '../shared/lotPlan.js'
import {sheetSide} from '../shared/lidar.js'
import {roadAt} from '../shared/roads.js'
import {walk} from './cityProof.mjs'
import {profile} from '../src/lots/kits/profile.js'

const {abs,cos,sin,hypot,min,max}=Math
const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const push=(o,k)=>o[k]=(o[k]||0)+1
const radius=q=>hypot(q.w,q.d)/2
function apart(a,b){
 const p=lotLocal(a,b.x,b.z),c=abs(cos(a.yaw-b.yaw)),s=abs(sin(a.yaw-b.yaw))
 return abs(p.x)>=.5*(a.w+c*b.w+s*b.d)-.01||abs(p.z)>=.5*(a.d+s*b.w+c*b.d)-.01
}
export const overlap=(a,b)=>!apart(a,b)&&!apart(b,a)
export function threshold(lot){
 const {ramp}=lotPlan(lot)
 return [lot.road,lotWorld(lot,0,lot.d/2+ramp.d+.2),lotWorld(lot,0,lot.d/2-1)]
}
// Turn off each landing, cross the floor, then take the next flight.
// Checking the height catches a walk that silently stays on the ground.
function upstairs(world,q,issue){
 const {stairs,h}=lotPlan(q),{z}=stairGap(q)
 const path=[lotWorld(q,0,q.d/2-1)]
 for(let i=1;i<q.floors;i++){
  for(const [u,v] of [[0,z],[stairs.x,z],[stairs.x,-z],[0,-z]])path.push(lotWorld(q,u,v))
 }
 const {blocked,end}=walk(world,path)
 const top=lotBase(world.atlas,q)+(q.floors-1)*h
 if(blocked||abs(end.y-top)>.1)issue('stairs',q,{blocked,top,y:end?.y})
 else{
  const down=walk(world,path.concat(path.slice(0,-1).reverse()))
  if(down.blocked||abs(down.end.y-lotBase(world.atlas,q))>.1)issue('descent',q,{blocked:down.blocked})
 }
}
// Probe the open room in its own axes. The survey samples in world
// axes, so these points also exercise ground interpolation between cells.
function floorCheck(t,q,base,issue){
 // Sample at most a third of a metre apart up to the inner wall faces.
 const X=q.w/2-.21,Z=q.d/2-.21,n=Math.ceil(3*X),m=Math.ceil(3*Z)
 let peak=0,at
 for(let i=-n;i<=n;i++)for(let j=-m;j<=m;j++){
  const p=lotWorld(q,X*i/n,Z*j/m),rise=t.height(p.x,p.z)-base
  if(rise>peak){peak=rise;at=p}
 }
 if(peak>0)issue('ground',q,{peak,at})
}
export function inspect(world,list,limit=100){
 const t=world.atlas,counts={},examples={},kinds={},wards={},doors=[],shapes=new Map()
 const issue=(k,q,details={})=>{
  if(push(counts,k)<=(k==='blocked'?1000:30))(examples[k]??=[]).push({id:q.id,kind:q.kind,x:q.x,z:q.z,...details})
 }
 for(const q of list){
  const a=lotPlan(q),path=threshold(q),w=wardAt(q.x,q.z),appearance=profile(q)
  push(kinds,q.kind)
  push(wards,w?.name||'outside')
  if(a.enter)doors.push(q)
  if(!Number.isFinite(q.sill))issue('missingSill',q)
  if(appearance.roof==='flat')issue('flat',q)
  if(lotAt(q.x,q.z)?.id!==q.id)issue('missing',q)
  if(lotLocal(q,q.road.x,q.road.z).z<q.d/2-.1)issue('facesAway',q)
  if(roadAt(q.x,q.z,1)?.edge<-.1)issue('roadCentre',q)
  const edge=lotWorld(q,0,q.d/2)
  const base=lotBase(t,q),rise=base-t.height(path[1].x,path[1].z)
  if(a.enter)floorCheck(t,q,base,issue)
  if(rise>1.25)issue('highSill',q,{rise})
  const signature=[appearance.form,appearance.cover,appearance.front,appearance.pair,appearance.use,appearance.wallColor,appearance.roof,appearance.roofColor,q.floors].join('/')
  for(const o of lotsNear(q.x,q.z,max(24,radius(q)))){
   if(o.id===q.id)continue
   if(o.id<q.id&&overlap(q,o))issue('overlap',q,{other:o.id})
   if(shapes.get(o.id)===signature&&distance(q,o)<22)issue('similar',q,{other:o.id})
  }
  shapes.set(q.id,signature)
  const n=Math.ceil(distance(q.road,edge)*2)
  for(let i=1;i<=n;i++){
   const p=lotAt(edge.x+(q.road.x-edge.x)*i/n,edge.z+(q.road.z-edge.z)*i/n,.25)
   if(p&&p.id!==q.id){issue('path',q,{other:p.id});break}
  }
 }
 // Sample across the whole set, including private homes, public rooms
 // and every sheet. Cross the sill in both directions in one walk.
 let flights=0
 const tried=min(limit,doors.length)
 for(let i=0;i<tried;i++){
  const q=doors[Math.floor(i*doors.length/tried)],path=threshold(q)
  const {blocked}=walk(world,[...path,path[1],path[0]])
  if(lotPlan(q).stairs&&flights<60){
   upstairs(world,q,issue)
   flights++
  }
  if(blocked)issue('blocked',q,{blocked,fromDoor:distance(blocked,lotWorld(q,0,q.d/2))})
 }
 return {lots:list.length,enterable:doors.length,tried,flights,kinds,wards,counts,examples}
}
export function groups(){
 const all=new Map()
 for(const [i,j] of lotSheets){
  const list=lotsNear((i+.5)*sheetSide,(j+.5)*sheetSide,sheetSide*Math.SQRT1_2)
  for(const q of list){
   if(Math.floor(q.x/sheetSide)!==i||Math.floor(q.z/sheetSide)!==j)continue
   const id=wardAt(q.x,q.z)?.city||'country'
   if(!all.has(id))all.set(id,[])
   all.get(id).push(q)
  }
 }
 return all
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 if(!lotSheets.length)throw Error('No streets baked yet')
 const world=new World(),ids=process.argv.slice(2),out={}
 world.w.time=680
 const all=groups()
 for(const id of ids.length?ids:all.keys()){
  if(!all.has(id))throw Error('No lots for '+id)
  const report=out[id]=inspect(world,all.get(id),Number(process.env.DOORS||Infinity))
  // Height and appearance are leads for a visual check, not proof of a defect.
  if(Object.keys(report.counts).some(k=>k!=='similar'&&k!=='highSill'))process.exitCode=1
  console.log(id,report.lots,report.enterable,report.tried,report.counts)
 }
 if(process.env.PROOF)writeFileSync(process.env.PROOF,JSON.stringify(out,null,2))
}
