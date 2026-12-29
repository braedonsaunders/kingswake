// One local index per street. People with fixed positions and anybody
// coming ashore have priority, then the walkers in stable survey order.
import {visitors} from './crowd.js'
const {abs,floor,hypot,atan2,sin,cos,exp,max,min}=Math
const cell=x=>floor(x/3),key=(i,j)=>i+j*4096
// How much room somebody takes up besides where their feet are, as circles that
// lie so far ahead of them: a bent back and a crate, a wheelbarrow, the ends of a log.
const own=[0,.29],alone=[own],with_=(...l)=>[own,...l]
const loads={crate:with_([.42,.27]),wheelbarrow:with_([.62,.3],[1.05,.3]),log:with_([.85,.16],[-.85,.16]),plank:with_([.9,.14],[-.9,.14])}
const works={lift:with_([.5,.3]),sweep:with_([.55,.22]),reap:with_([.65,.3]),saw:with_([.5,.28]),chop:with_([.6,.25]),hammer:with_([.5,.24]),dig:with_([.55,.25]),haul:with_([-.8,.35])}
export const bulk=(clip,thing)=>works[clip]||loads[thing]||alone
export function streetSpace(site,throng){
 const {d}=site,grid=new Map(),pool=[],near=[]
 let used=0
 function put(x,y,z,r){
  const k=key(cell(x),cell(z)),o=pool[used]??={}
  used++;o.x=x;o.y=y;o.z=z;o.r=r;o.next=grid.get(k);grid.set(k,o)
 }
 function add(x,y,z,a=0,shape=alone){for(const [f,r] of shape)put(x-sin(a)*f,y,z-cos(a)*f,r)}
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
 // Whoever is in the way of somebody of this shape.
 function met(X,Z,y,a,shape){
  for(const [f,r] of shape){
   const x=X-sin(a)*f,z=Z-cos(a)*f,u=cell(x),v=cell(z)
   for(let i=u-1;i<=u+1;i++)for(let j=v-1;j<=v+1;j++)
    for(let o=grid.get(key(i,j));o;o=o.next)if(abs(y-o.y)<1.2&&(o.x-x)**2+(o.z-z)**2<(o.r+r)**2)return o
  }
 }
 function place(h,x,z,a,dt,rise=0,shape=alone,pace=2.8){
  const y=d.level(x,z)+rise,back=hypot(h.x-x,h.z-z),here=h.seen&&back<8,fade=h.seen?exp(-dt*5):0
  // Take up a correction at walking pace, and make up for lost ground a little faster.
  // A hard change of side on one frame is particularly visible when two people pass head on.
  const stride=dt*min(5.4,pace+2.5*max(0,back-.9))
  const go=(u,v)=>{
   const l=here?hypot(u-h.x,v-h.z):0;if(l>stride){u=h.x+(u-h.x)*stride/l;v=h.z+(v-h.z)*stride/l}
   h.dx=u-x;h.dz=v-z
  }
  const usable=(u,v)=>{
   const height=d.level(u,v)+rise
   if(abs(height-y)>.28||met(u,v,height,a,shape))return false
   const w=d.world(u,v);return !d.blocked(w.x,w.z)
  }
  let bx=x+(h.dx||0)*fade,bz=z+(h.dz||0)*fade
  if(here&&back<1.35&&(bx-h.x)*h.vx+(bz-h.z)*h.vz<0){bx=h.x;bz=h.z}
  h.dx=h.dz=0
  if((bx!==x||bz!==z)&&usable(bx,bz))return go(bx,bz)
  const b=met(x,z,y,a,shape)
  if(!b)return go(x,z)
  if(here&&back<1.35&&usable(h.x,h.z))return go(h.x,h.z)
  // Slide along the same shoulder as last frame. At exact coincidence
  // the direction of travel breaks the tie. Try both sides by a wall.
  const angle=hypot(bx-b.x,bz-b.z)>.015?atan2(bx-b.x,bz-b.z):a+Math.PI/2
  for(const r of [.585,.74,.98,1.3,1.66])for(let i=0;i<24;i++){
   const t=angle+(i%2?i+1:-i)*Math.PI/24,u=b.x+sin(t)*r,v=b.z+cos(t)*r
   if(usable(u,v))return go(u,v)
  }
  go(x,z)
 }
 return {begin,neighbours,place,add}
}
