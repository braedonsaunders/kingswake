// One local index per street. People with fixed positions and anybody
// coming ashore have priority, then the walkers in stable survey order.
import {visitors} from './crowd.js'
const {abs,floor,hypot,atan2,sin,cos,exp}=Math
const cell=x=>floor(x/3),key=(i,j)=>i+j*4096
export function streetSpace(site,throng){
 const {d}=site,grid=new Map(),pool=[],near=[]
 let used=0
 function add(x,y,z){
  const k=key(cell(x),cell(z)),o=pool[used]??={}
  used++;o.x=x;o.y=y;o.z=z;o.next=grid.get(k);grid.set(k,o)
 }
 function visit(p){
  const q=d.local(p.x,p.z)
  if(abs(q.x)<240&&abs(q.z)<480)add(q.x,p.y,q.z)
 }
 function begin(){
  grid.clear();used=0
  for(const q of site.people||[])if(q.group.visible){
   const {x,y,z}=q.group.position;add(x,y,z)
  }
  visitors(visit)
  // Ferry and steamer passengers share the instanced crowd renderer.
  for(const p of throng.people||[])if(p.shown&&!p.flat&&!p.street)visit(p)
 }
 function neighbours(x,y,z){
  near.length=0
  const u=cell(x),v=cell(z)
  for(let i=u-1;i<=u+1;i++)for(let j=v-1;j<=v+1;j++)
   for(let o=grid.get(key(i,j));o;o=o.next)if(abs(y-o.y)<1.2&&abs(x-o.x)<3&&abs(z-o.z)<3)near.push(o)
  return near
 }
 function free(x,z,y){
  const u=cell(x),v=cell(z)
  for(let i=u-1;i<=u+1;i++)for(let j=v-1;j<=v+1;j++)
   for(let o=grid.get(key(i,j));o;o=o.next)if(abs(y-o.y)<1.2&&(o.x-x)**2+(o.z-z)**2<.46**2)return o
 }
 function place(h,x,z,a,dt,rise=0){
  const fade=h.seen?exp(-dt*5):0,y=d.level(x,z)+rise
  let bx=x+(h.dx||0)*fade,bz=z+(h.dz||0)*fade
  // Take up a correction at walking pace. A hard change of side on
  // one frame is particularly visible when two people pass head on.
  const dist=hypot(bx-h.x,bz-h.z),stride=dt*2.8,close=hypot(h.x-x,h.z-z)<1.35
  if(h.seen&&dist>stride&&close){bx=h.x+(bx-h.x)*stride/dist;bz=h.z+(bz-h.z)*stride/dist}
  const usable=(u,v)=>{
   const height=d.level(u,v)+rise
   if(abs(height-y)>.28||free(u,v,height))return false
   const w=d.world(u,v);return !d.blocked(w.x,w.z)
  }
  if(h.seen&&close){
   const dx=bx-h.x,dz=bz-h.z
   if(dx*h.vx+dz*h.vz<0){bx=h.x;bz=h.z}
  }
  h.dx=h.dz=0
  if((bx!==x||bz!==z)&&usable(bx,bz)){h.dx=bx-x;h.dz=bz-z;return}
  const b=free(x,z,y)
  if(!b)return
  if(h.seen&&close&&usable(h.x,h.z)){
   h.dx=h.x-x;h.dz=h.z-z;return
  }
  // Slide along the same shoulder as last frame. At exact coincidence
  // the direction of travel breaks the tie. Try both sides by a wall.
  const angle=hypot(bx-b.x,bz-b.z)>.015?atan2(bx-b.x,bz-b.z):a+Math.PI/2
  for(const r of [.461,.68,.94,1.28,1.64])for(let i=0;i<24;i++){
   const t=angle+(i%2?i+1:-i)*Math.PI/24,u=b.x+sin(t)*r,v=b.z+cos(t)*r
   if(usable(u,v)){h.dx=u-x;h.dz=v-z;return}
  }
 }
 return {begin,neighbours,place,add}
}
