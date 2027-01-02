import {crossStock} from './stockShips.js'
import {gate,breeds} from '../shared/pens.js'
import {keptAnimal} from '../shared/keptAnimals.js'
import {holdingFeed,separation,stockRadius} from '../shared/yardHerd.js'
import {ANIMAL_KINDS} from '../shared/animals.js'
import {roadAt} from '../shared/roads.js'
import {ours} from '../shared/clans.js'
import {iceMargin,iceHeight} from '../shared/ice.js'
import {footing,stride} from './keptAnimals.js'
import {ashore} from './ice.js'
import {pay} from './goods.js'

const {sin,cos,atan2,hypot,min,max,abs}=Math
const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const turn=a=>atan2(sin(a),cos(a))
const ready=p=>p.travel&&!p.travel.swim&&!p.travel.row&&!p.travel.ride&&!p.travel.deck&&!p.travel.aboard&&!p.flight&&!p.soar&&!p.down

// Nothing leaves the ledger until there is room outside for the whole flock.
// A town pen need only remember identities once its animals have travelled.
export function drove(world,p,b,n,from=7.2){
 const heads=[],{atlas,w}=world,kind=breeds[b.kind].one,r=stockRadius(kind),space=Math.max(1,r/.4)
 for(let row=0;row<6&&heads.length<n;row++)for(const side of [-.65,.65,-1.95,1.95]){
  const q=gate(b,from+row*1.46*space),x=q.x+cos(q.a)*side*space,z=q.z-sin(q.a)*side*space
  const y=max(iceHeight,atlas.height(x,z)),spot=footing(world,{x,y,z},x,z,.1)
  if(!spot||abs(spot.y-q.y)>2.5||heads.some(a=>dist(a,spot)<1.12*space))continue
  const old=b.herd?.heads?.[heads.length],id=old?.id??++w.serial
  const o=keptAnimal(id,p,kind,old?.coat??(id*.618034%1),{...spot,yaw:Math.PI-q.a})
  heads.push({...o,r})
  if(heads.length===n)return {heads,from:b.id}
 }
}
// Only the notice is addressed to the keeper. The animal is heard by
// everyone within range, even from the far side of a gangplank.
export function stockCall(world,q,sound=ANIMAL_KINDS[q.kind].sound,v=.53){
 const at={x:q.x,y:q.y+(sound==='cluck'?.37:.81),z:q.z}
 world.emit({type:'shoreHit',local:true,sound,v,at})
}
export function lead(world,p,a){
 const f=p.flock,t=world.w.time
 if(!ready(p)||!f||!f.heads.some(d=>d.id===a.head&&dist(d,p.travel)<4.5&&abs(p.travel.y-d.y)<2.5))return
 if(f.feed>t){
  f.feed=0
  return world.msg('They stop following the grain.','',p.id)
 }
 if(!pay(p,{grain:1}))return world.msg('Drive them from behind or carry grain to lead.','',p.id)
 f.feed=t+55
 stockCall(world,p.travel,'feed')
 world.msg('Shake the grain and walk ahead.  ·  55 seconds','',p.id)
}

// Work at the edge of the flock, covering the side the keeper has left
// open. A stray pulls the dog wider. It eases off as the walkers back off.
export function gather(world,p,d){
 const f=p.flock,q=p.travel
 if(!f||!ready(p)||holdingFeed(p)||f.feed>world.w.time)return false
 const c=centre(f.heads),r=dist(c,q)
 if(r<1||r>9||dist(c,d)>14)return false
 const x=(q.x-c.x)/r,z=(q.z-c.z)/r
 let wing=0,width=.38
 for(const o of f.heads){
  const side=(o.x-c.x)*z-(o.z-c.z)*x
  if(abs(side)>width){width=abs(side);wing=side}
 }
 if(!f.side||width>2.25)f.side=wing<0?-1:1
 const drift=(c.x-q.x)*cos(q.yaw)+(c.z-q.z)*sin(q.yaw)
 if(abs(drift)>.42)f.side=drift<0?-1:1
 const across=f.side*(width+1.5),back=max(1.75,r*.69)
 const a=c.x+x*back+z*across,b=c.z+z*back-x*across
 const dx=a-d.x,dz=b-d.z,l=hypot(dx,dz)
 if(l>.52)stride(world,d,atan2(dx,-dz),min(5.3,l*2.15),.095)
 else d.yaw=atan2(c.x-d.x,d.z-c.z)
 return true
}
function centre(heads){
 const c={x:0,z:0,vx:0,vz:0}
 for(const h of heads){
  c.x+=h.x;c.z+=h.z;c.vx+=sin(h.yaw)*h.v;c.vz-=cos(h.yaw)*h.v
 }
 for(const k in c)c[k]/=heads.length
 return c
}
function pace(h,heads,c,keepers,dog,latch){
 let dx=0,dz=0
 const push=(q,r,strength)=>{
  const l=max(.06,dist(q,h))
  if(l>=r||abs(h.y-q.y)>2.5)return
  const k=(1-l/r)*strength/l
  dx+=(h.x-q.x)*k;dz+=(h.z-q.z)*k
 }
 for(const {q,grain} of keepers){
  if(grain){
   const l=dist(q,h)
   if(l<18&&l>1.8&&abs(h.y-q.y)<5){
    const k=min(2.85,(l-1.8)*1.4)/l
    dx+=(q.x-h.x)*k;dz+=(q.z-h.z)*k
   }
   push(q,1.24,2.1)
  }else{
   // Most of the flight response passes through the flock. The ewe nearest
   // a boot also steps away on her own, so a walker can split the line.
   const l=max(.1,dist(q,c)),force=max(0,6.6-l),u=(c.x-q.x)/l,v=(c.z-q.z)/l
   const x=sin(q.yaw),z=-cos(q.yaw),ahead=x*u+z*v
   // A walker behind the flock can guide all six steadily with their gaze.
   // Move round to a shoulder and the sheep turn away from the pressure.
   const guide=max(0,min(1,(ahead-.48)*2.3))
   dx+=(u+(x-u)*guide)*force;dz+=(v+(z-v)*guide)*force
   push(q,3.1,2.5)
  }
 }
 if(dog)push(dog,4.2,3.45)
 if(latch){
  const l=dist(latch,h),k=min(2.4,max(0,l-2)*.72)/max(1,l)
  dx=dx*.26+(latch.x-h.x)*k;dz=dz*.26+(latch.z-h.z)*k
 }
 // Align on the march, bunch up around a turn, spread apart at rest.
 const gap=dist(c,h),past=max(0,gap-1.1)*.7/max(.1,gap)
 dx+=(c.x-h.x)*past+c.vx*.39;dz+=(c.z-h.z)*past+c.vz*.39
 for(const other of heads)if(other!==h){
  const force=separation(h,other,1.48)*3.5
  dx+=(h.x-other.x)*force;dz+=(h.z-other.z)*force
 }
 const road=roadAt(h.x,h.z,1.7)
 if(road&&road.gap>.6&&hypot(dx,dz)>.4){
  const across=abs(dx*cos(road.yaw)+dz*sin(road.yaw))
  if(across<1.1){
   const pull=min(.9,road.gap*.28)/road.gap
   dx+=(road.x-h.x)*pull;dz+=(road.z-h.z)*pull
  }
 }
 const goal=atan2(dx,-dz),angle=turn(goal-h.yaw),v=hypot(dx,dz)
 const yaw=h.yaw+max(-.51,min(.51,angle))
 const speed=h.v+((v<.22?0:min(ANIMAL_KINDS[h.kind].run,v*(.94+.13*h.coat)))*max(.1,cos(angle))-h.v)*.43
 return {yaw:v<.22?h.yaw:yaw,speed}
}
function thin(world,h,x,z){
 const t=world.atlas
 return h.y<.32&&t.water(x,z)&&t.height(x,z)<-.03&&iceMargin(t,x,z)<.09
}
export function tickFlocks(world){
 const {w}=world
 for(const p of world.active.values()){
  crossStock(world,p)
  const f=p.flock
  if(!f||f.rest>w.time&&p.travel&&dist(f.heads[0],p.travel)<5)continue
  const {heads}=f
  let rescued=false
  for(const h of heads)if(h.y<=iceHeight+.01&&thin(world,h,h.x,h.z)&&iceMargin(world.atlas,h.x,h.z)<0){
   const {x,y,z}=ashore(world,h)
   Object.assign(h,{x,y,z,v:0});rescued=true
  }
  if(rescued){stockCall(world,heads[0]);world.msg('The animals came ashore as the ice gave way.','',p.id)}
  const c=centre(heads),keepers=[]
  for(const who of world.active.values())if(ours(p.id,who)&&ready(who)&&dist(who.travel,c)<32)
   keepers.push({q:who.travel,grain:holdingFeed(who)||who===p&&f.feed>w.time})
  if(!keepers.length){for(const h of heads)h.v=0;continue}
  const d=p.companion,dog=d&&!d.wait&&!d.hurt&&!d.riding&&!(f.feed>w.time)&&!holdingFeed(p)&&ready(p)&&dist(p.travel,c)<9?d:null
  // Compute decisions against the same instant, then let each ewe take a step.
  if(f.from!=null){
   const pen=w.province.builds.find(b=>b.id===f.from)
   if(!pen||dist(c,gate(pen,7.8))>=8)delete f.from
  }
  let latch
  for(const b of w.province.builds)if(b.done&&breeds[b.kind]?.one===heads[0].kind&&dist(c,b)<17){
   const at=gate(b,7.8)
   if(f.from===b.id)continue
   if(dist(c,at)<7&&keepers.some(k=>dist(k.q,at)<9)){latch=at;break}
  }
  const moves=heads.map(h=>pace(h,heads,c,keepers,dog,latch))
  let balk=false
  for(const [i,h] of heads.entries()){
   const {yaw,speed}=moves[i]
   if(speed<.075){h.yaw=yaw;h.v=0;continue}
   if(thin(world,h,h.x+sin(yaw)*.96,h.z-cos(yaw)*.96)){
    balk=true;h.yaw=yaw;h.v=0;h.balk=w.time+1.1;continue
   }
   stride(world,h,yaw,speed,.09)
  }
  if(balk&&!(f.warn>w.time)){
   f.warn=w.time+9
   stockCall(world,heads.find(h=>h.balk>w.time)||heads[0])
   world.msg('The lead '+heads[0].kind+' balks. Find firmer ice.','',p.id)
  }
 }
}
