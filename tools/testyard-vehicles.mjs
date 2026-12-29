// Imported only by the Mac test yard. No filesystem access or live-world hook.
import {loadedTrunk} from '../shared/trunks.js'
import {vehicle,ahead,fitsOnLand} from '../shared/transport.js'
import {flyStep,trimmed} from '../shared/flying.js'
import {distance} from '../shared/rules.js'
import {hulls} from '../shared/navy.js'
import {shipsOf} from '../server/flotilla.js'
import {onWharf} from '../shared/works.js'

const kinds=['horse','buggy','carriage','car','plane']
const {PI,sin,cos,abs}=Math
const directions=Array.from({length:16},(_,i)=>i*PI/8)
function* rings(camp){
 for(let r=10;r<=120;r+=2){
  const count=Math.ceil(PI*r)
  for(let i=0;i<count;i++){
   const yaw=i*2*PI/count
   yield {x:camp.x+r*sin(yaw),z:camp.z-r*cos(yaw),yaw}
  }
 }
}
export function vehicles(world,p,spots){
 const {w,atlas}=world,land=w.province,fleet=land.vehicles||{}
 const holds=land.holds?.filter(h=>h.owner===p.id)||[]
 const camp=holds.find(h=>h.name==='Bear Landing')||holds[0]
 if(!camp&&!spots)throw Error('A test yard needs a town or five parking spots.')
 const previous=Object.values(fleet).filter(v=>v.testyard&&v.owner===p.id)
 if(previous.some(v=>v.id===p.travel?.ride))throw Error('Dismount before resetting the test yard.')
 const others=Object.values(fleet).filter(v=>!previous.includes(v)),space={...land,vehicles:Object.fromEntries(others.map(v=>[v.id,v]))}
 const boats=Array.from(shipsOf(world),([,s])=>s)
 const blocked=q=>others.some(v=>distance(q,v)<(v.kind==='plane'?8:5.4))
 const wet=(x,z)=>atlas.height(x,z)<-.65&&atlas.water(x,z)
 function launch(at){
  const q=trimmed(vehicle(0,'plane',p.id,at))
  for(let i=0;i<=100;i+=3){
   for(const side of [-5,0,5]){
    const a=ahead(at,i,side)
    if(!wet(a.x,a.z)||blocked(a)||land.builds.some(b=>b.jetty&&onWharf(b,a.x,a.z,1.6)))return false
    for(const s of boats){
     const dx=a.x-s.x,dz=a.z-s.z,h=hulls[s.hull]
     if(abs(dx*sin(s.yaw)-dz*cos(s.yaw))<(h?.L||16)*.5+2&&abs(dx*cos(s.yaw)+dz*sin(s.yaw))<(h?.B||4)*.5+2)return false
    }
   }
  }
  for(let i=0;i<620;i++)flyStep(atlas,land,q,{go:1,climb:i>300?.6:0,turn:0},1/50)
  return q.air&&q.y>2&&q.hp===100
 }
 function usable(kind,at){
  const {x,z,yaw}=at
  if(!Number.isFinite(x+z+yaw)||blocked(at))return false
  if(kind==='plane')return wet(x,z)&&launch(at)
  const y=atlas.height(x,z)
  if(y<.25)return false
  const start=vehicle(0,kind,p.id,{...at,y})
  for(const d of [0,1.2,2.4,3.6]){
   const q={...start,...ahead(start,d)}
   if(abs(atlas.height(q.x,q.z)-y)>.46||!fitsOnLand(atlas,space,start,q,true))return false
  }
  return true
 }
 function choose(kind,preferred){
  if(preferred&&usable(kind,preferred))return preferred
  if(!camp)throw Error('No usable spot for '+kind+'.')
  for(const at of rings(camp)){
   const h=atlas.height(at.x,at.z)
   if((kind==='plane'?h>-.65:h<.25)||blocked(at))continue
   if(land.builds.some(b=>distance(b,at)<(kind==='plane'?6:7)))continue
   for(const yaw of directions){
    const q={...at,yaw:at.yaw+yaw}
    if(usable(kind,q))return q
   }
  }
  throw Error('No clear space for '+kind+' within 120 m of '+camp.name+'.')
 }
 // Validate the whole row before changing the supplied save, including
 // checking a full takeoff run in the actual direction of the floats.
 let serial=w.serial
 const row=kinds.map((kind,i)=>{
  const at=choose(kind,spots?.[i])
  const id=previous.find(o=>o.kind===kind)?.id??++serial
  const v=vehicle(id,kind,p.id,{...at,y:atlas.height(at.x,at.z)})
  v.testyard=true
  others.push(v)
  return v
 })
 const removed=previous.filter(v=>!row.some(o=>o.id===v.id))
 if(removed.some(v=>loadedTrunk(land,v)))throw Error('Remove goods and equipment before removing a vehicle from the test yard.')
 for(const v of removed){delete land.trunks?.[v.id];delete fleet[v.id]}
 for(const v of row)fleet[v.id]=v
 land.vehicles=fleet;w.serial=serial
 return row.map(v=>v.id)
}
