import {caveNear,caveById,caveMouthSpot} from './index.js'
import {survey,mouthBasis} from './stone.js'
import {stature} from '../posture.js'
const {abs,hypot}=Math

export function hollow(x,y,z){
 const c=caveNear(x,z)
 if(!c||y>c.y+c.bounds[4]+.5||y<c.y+c.bounds[1]-1)return
 const s=survey(c).span(x-c.x,y-c.y,z-c.z)
 if(s)return {c,lo:c.y+s.lo,hi:c.y+s.hi}
}
export function air(x,y,z){
 const c=caveNear(x,z)
 return c?survey(c).phi(x-c.x,y-c.y,z-c.z):-2
}
export function caveDoorSolid(c,x,y,z,w){
 if(!c.doors?.length)return false
 const lx=x-c.x,ly=y-c.y,lz=z-c.z
 for(const d of c.doors){
  if(w?.caves?.[c.id]?.[d.id])continue
  const [dx,dz]=mouthBasis(d),px=lx-d.at[0],pz=lz-d.at[2]
  const s=px*dx+pz*dz,u=-px*dz+pz*dx
  if(abs(s)<(d.thick||.7)&&abs(u)<(d.w||2)*.5+.25&&ly>=d.at[1]-.4&&ly<=d.at[1]+(d.h||3)+.3)return true
 }
 return false
}
export function cavePoolAt(c,x,lo,z,w){
 const lx=x-c.x,lz=z-c.z,ly=lo-c.y
 for(const p of c.pools||[]){
  if(abs(lx-p.x)>p.rx||abs(lz-p.z)>p.rz)continue
  const drained=p.drain&&w?.caves?.[c.id]?.[p.drain]
  const level=drained?p.drainedY:p.y
  if(level==null)continue
  if(ly>=p.deep-.5&&ly<level+.05)return c.y+level
 }
 return -Infinity
}
function nearOpenMouth(c,x,z){
 const lx=x-c.x,lz=z-c.z
 for(const m of c.mouths||[]){
  if(m.kind==='sink')continue
  const [dx,dz]=mouthBasis(m),px=lx-m.x,pz=lz-m.z
  const s=px*dx+pz*dz,u=-px*dz+pz*dx
  if(abs(u)<m.w+.1&&s>= -m.d-.25&&s<= -m.d+1.6)return true
 }
 return false
}
export function caveStep(p,x,z,s,w){
 const {lo,hi,c}=s
 const water=cavePoolAt(c,x,lo,z,w)
 const swim=water-lo>(p.swim?1:1.2),depth=swim?Math.min(p.depth||0,water-lo-.59):0
 const y=swim?water-.59-depth:lo,h=swim?1.09:stature(p)
 if(y>p.y+(p.swim?1.15:.65)&&!swim||y+h>hi)return false
 if(caveDoorSolid(c,x,y+h*.5,z,w))return false
 const open=nearOpenMouth(c,x,z)
 const clearance=p.posture?.14:.2
 if(!open&&(air(x,y+h*.6,z)<clearance||air(x,y+h-.12,z)<clearance-.04))return false
 Object.assign(p,{x,y,z,swim,pool:swim?water:0,depth,cave:c.id})
 if(!swim&&water>lo)p.wade=Math.round((water-lo)*100)/100
 else delete p.wade
 return true
}
// Validate a saved/rejoining underground position; never strand anyone on the hilltop.
export function caveSafeSpot(chart,q,w){
 if(!q?.cave)return null
 const c=caveById.get(q.cave)
 if(!c)return null
 const s=hollow(q.x,q.y,q.z)
 if(s){
  const probe={...q}
  if(caveStep(probe,q.x,q.z,s,w))return probe
 }
 const out=caveMouthSpot(c,chart)
 return {...q,x:out.x,y:out.y,z:out.z,yaw:out.yaw,pitch:0,swim:false,pool:0,depth:0,cave:''}
}
