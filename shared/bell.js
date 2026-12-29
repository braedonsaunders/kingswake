import {blockedBy} from './outlaws.js'
import {campPoint} from './combat.js'
import {distance} from './rules.js'
const {cos,sin}=Math
export function rope(c){
 return campPoint(c,c.bell[0]-.78,c.bell[1])
}
// The gates matter to the alarm runner as much as to a player. Share
// paths between everybody heading for the same opening or bell.
const routes=new WeakMap()
function lanes(c){
 const cells=new Map(),limit=c.radius+3
 const key=(i,j)=>i*100+j
 for(let z=-limit;z<=limit;z++)for(let x=-limit;x<=limit;x++){
  if(blockedBy(c,x,z,0,false)||Math.hypot(x-.45,z-.84)<.88||!c.chest&&Math.abs(x+.94)<.7&&Math.abs(z-.28)<.56)continue
  cells.set(key(x,z),{x,z,at:campPoint(c,x,z),near:[]})
 }
 for(const node of cells.values())for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
  if(!i&&!j)continue
  const to=cells.get(key(node.x+i,node.z+j))
  if(to&&!blockedBy(c,node.x+i*.5,node.z+j*.5,0,false))node.near.push(to)
 }
 const nearest=q=>{
  const x=q.x-c.x,z=q.z-c.z,a=cos(c.facing),b=sin(c.facing)
  const u=Math.round(x*a-z*b),v=Math.round(x*b+z*a)
  let best,gap=Infinity
  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
   const o=cells.get(key(u+i,v+j))
   if(o&&distance(q,o.at)<gap){gap=distance(q,o.at);best=o}
  }
  return best
 }
 const maps=new Map()
 function route(from,to){
  if(!to||!from||from===to)return
  let m=maps.get(to)
  if(!m){
   if(maps.size>12)maps.delete(maps.keys().next().value)
   m=new Map([[to,to]]);maps.set(to,m)
   const q=[to]
   for(let j=0;j<q.length;j++)for(const n of q[j].near)if(!m.has(n)){m.set(n,q[j]);q.push(n)}
  }
  return m.get(from)
 }
 return (e,dest)=>{
  const to=nearest(dest),next=route(nearest(e),to)
  return next&&next!==to?next.at:dest
 }
}
export function waypoint(e,c,dest){
 if(!c?.size||distance(e,c)>c.radius+4)return dest
 if(c.kind==='crag'&&Math.abs(e.y-dest.y)>1.25){
  const high=e.y>dest.y?e:dest,low=high===e?dest:e
  const t=q=>(q.x-c.x)*sin(c.facing)+(q.z-c.z)*cos(c.facing)
  const side=t(high)+t(low)<0?-1:1
  if(high===e)return campPoint(c,6,11.5*side)
  if(Math.abs(t(low))<10&&distance(low,campPoint(c,6,t(low)))>1)return campPoint(c,6,11.5*side)
 }
 if(distance(e,dest)<1.45)return dest
 const a=cos(c.facing),b=sin(c.facing),x=e.x-c.x,z=e.z-c.z
 const dx=dest.x-e.x,dz=dest.z-e.z,n=Math.ceil(distance(e,dest)*2)
 for(let j=1;j<n;j++){
  const u=x+dx*j/n,v=z+dz*j/n
  if(!blockedBy(c,a*u-b*v,u*b+v*a,0,false))continue
  if(!routes.has(c))routes.set(c,lanes(c))
  return routes.get(c)(e,dest)
 }
 return dest
}
