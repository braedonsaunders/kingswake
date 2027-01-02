import {maxStamina} from '../shared/growth.js'
import {teams} from '../shared/warAnimals.js'
import {saddleAction,comeToHand} from './saddle.js'
import {temper} from '../shared/saddle.js'
import {hoist,workYard} from './iceHoist.js'
import {towing} from '../shared/iceRig.js'
import {rigOf,rigLimit} from '../shared/iceFleet.js'
import {fitRig,checkRunner,looseSwivel,tendForge,workRunners,overhaul} from './iceRig.js'
import {crossesGate} from '../shared/roads.js'
import {byId} from '../shared/wayfarers.js'
import {ours} from '../shared/clans.js'
import {stockAt,clamp,vehicle,closeTo,travelSeat,spare,driverOf,ahead,fitsOnLand} from '../shared/transport.js'
import {restockYards,clearWalkers} from './dealers.js'
import {bearingIce} from '../shared/ice.js'
import {rolled} from './ram.js'
import {townAt,walkable} from '../shared/lakeside.js'
import {holdTool} from '../shared/kit.js'
// Whoever drives works out on their own machine how she goes (shared/driving.js).
// Nobody is put back for a rail or a hedge the two of them saw differently.
const top={wagon:29,horse:16,buggy:13,carriage:12},meters=new WeakMap()
const n3=v=>Math.round(v*1e3)/1e3,n2=v=>Math.round(v*100)/100
function ration(world,p,v){
 const now=world.standing?performance.now()*.001:world.w.time,m=meters.get(p)
 const rig=rigOf(v),rate=1.5*(rig?Math.max(rigLimit(v,world.w.time,towing(v)),Math.abs(v.v)):top[v.kind])
 const reserve=rig?.engine?rate*1.5:rate*60
 const left=m?.id===v.id?Math.min(reserve,m.left+Math.max(0,now-m.at)*rate):Math.min(reserve,rate+4)
 return {left,dt:m?.id===v.id?Math.min(1,Math.max(0,now-m.at)):.08,spend(d){meters.set(p,{id:v.id,at:now,left:left-d,tick:world.w.time})}}
}
const put=(world,p,v,why)=>world.emit({type:'transport',op:'back',only:p.id,id:v.id,why,at:{x:v.x,y:v.y,z:v.z,yaw:v.yaw}})
function move(world,p,v,a){
 if(![a.x,a.y,a.z,a.yaw,a.v].every(Number.isFinite))return
 const m=ration(world,p,v),d=Math.hypot(a.x-v.x,a.z-v.z),chart=world.atlas
 if(d>m.left+.2)return put(world,p,v,'speed')
 if(crossesGate(v,a,world.w))return put(world,p,v,'way')
 // Whoever is in the way steps aside. In a corner, where they cannot, she stops.
 if((d>.004||a.yaw!==v.yaw)&&!clearWalkers(world,v,{...v,x:a.x,y:a.y,z:a.z,yaw:a.yaw}))return put(world,p,v,'way')
 if(rigOf(v)&&checkRunner(world,v,a,d,put,p)!==true)return
 m.spend(d)
 if(v.care&&v.owner===p.id&&d>.01){
  const before=temper(v)
  v.together=Math.min(800,(v.together||0)+Math.min(d,2.8))
  if(before!==temper(v))world.msg(v.name+'  ·  '+temper(v),'horse',p.id)
 }
 const num=(k,lo,hi)=>Number.isFinite(a[k])?n3(clamp(a[k],lo,hi)):0
 const from={x:v.x,z:v.z};Object.assign(v,{x:n3(a.x),y:n3(clamp(a.y,-3,480)),z:n3(a.z),yaw:n3(Math.atan2(Math.sin(a.yaw),Math.cos(a.yaw))),v:n2(clamp(a.v,-12,64)),turn:num('turn',-4,4),steer:num('steer',-1,1),pitch:num('pitch',-1,1),roll:num('roll',-1,1)})
 if(v.kind==='wagon'){
  v.throttle=num('throttle',0,1);v.skid=num('skid',0,1);v.locked=a.locked===true
 }
 rolled(world,p,v,from)
 if(v.y<=.6&&bearingIce(chart,v.x,v.z))v.onIce=true;else delete v.onIce
 Object.assign(p.travel,travelSeat(v));p.district=townAt(chart,v.x,v.z)?.port.id||''
 for(const rider of world.active.values()){
  const seat=rider.travel
  if(seat?.ride!==v.id||!seat.passenger)continue
  Object.assign(seat,travelSeat(v,seat.passenger));rider.district=p.district
 }
}
const pose=(world,p)=>world.emit({type:'expedition',only:p.id,travel:p.travel,district:p.district,atYard:false})
const alert=(world,p,text)=>world.msg(text,'',p.id)
function leave(world,p,v){
 const q=p.travel,land=world.w.province
 for(const d of [1.53,2.2,3])for(const a of [1,-1,2,-2,3]){
  const to=ahead({...v,yaw:v.yaw+a*Math.PI/2},d),at={x:v.x,y:v.y,z:v.z,yaw:v.yaw,pitch:0,steps:q.steps}
  let valid=true
  for(let j=1;j<=12;j++)if(!walkable(world.atlas,at,v.x+(to.x-v.x)*j/12,v.z+(to.z-v.z)*j/12,land)){valid=false;break}
  if(!valid||at.swim)continue
  meters.delete(p);p.travel=at;if(!q.passenger)v.v=v.turn=0
  p.district=townAt(world.atlas,at.x,at.z)?.port.id||''
  pose(world,p);return true
 }
 alert(world,p,'No room to get off. Move into the open.')
}
export function transportAction(world,p,a){
 if(a.op==='hoist'||a.op==='lower')return hoist(world,p,a)
 const q=p.travel,w=world.w,land=w.province
 if(!q||q.row||q.aboard||q.deck||q.rung||q.gang||p.flight||p.soar||p.down||p.hp<=0)return
 const list=land.vehicles??={}
 if(q.ride){
  const v=list[q.ride]||world.traffic?.get(q.ride)?.v
  if(a.op==='swivel'&&v&&ours(v.owner,p))return looseSwivel(world,p,v,a)
  if(q.passenger){
   if(a.op==='stop'&&v)return leave(world,p,v)
   // Over into the empty seat in front, if it is theirs to drive.
   if(a.op==='reins'&&v&&list[q.ride]&&ours(v.owner,p)&&!driverOf(v,world.active.values())){
    v.v=v.turn=0;p.travel=travelSeat(v);meters.delete(p);pose(world,p)
   }
   return
  }
  // Whoever has left the clan on the way can still climb down.
  if(!v||a.op!=='stop'&&!ours(v.owner,p))return
  if(a.op==='stop'){
   if(Math.abs(v.v)>1.7)return alert(world,p,'Brake before getting off.')
   return leave(world,p,v)
  }
  if(a.op==='stoke'||a.op==='arm')return tendForge(world,p,v,a.op)
  if(a.op==='move')return move(world,p,v,a)
  return
 }
 if(q.depth>.2)return
 if(['nameHorse','brushHorse','feedHorse','callHorse'].includes(a.op))return saddleAction(world,p,a)
 if(['launch','hitch','bolt'].includes(a.op))return fitRig(world,p,a)
 const wet=q.swim||q.wade>.3
 let v=Number.isSafeInteger(a.id)&&list[a.id]
 if(a.op==='overhaul')return overhaul(world,p,v)
 if(v?.lifting||v?.carrier)return
 if(v?.hauled)return alert(world,p,'Set her down again from Workshop on the ice.')
 if(a.op==='passenger'){
  if(byId.get(a.id)?.role==='carrier'){
   v=world.traffic?.get(a.id)?.v
   if(!v?.stop)return alert(world,p,'Wait for a scheduled stop.')
  }
  if(!v||wet||ours(v.owner,p)&&!driverOf(v,world.active.values())||!closeTo(q,v))return
  const seat=spare(v,world.active.values())
  if(!seat)return alert(world,p,'No free seat or still moving.')
  holdTool(p,'hands');p.guard=p.aim=false
  p.travel=travelSeat(v,seat);pose(world,p);return
 }
 if(a.op!=='take')return
 if(v){
  if(v.roadside&&!v.owner&&!wet&&closeTo(q,v)){
   v.owner=p.id;delete v.roadside
  }
  if(!ours(v.owner,p)||driverOf(v,world.active.values())||!closeTo(q,v)||wet)return
 }else{
  const item=stockAt(w,q,5.2).find(o=>o.id===a.id&&o.find)
  if(!item)return alert(world,p,'This one is no longer here.')
  if(wet)return
  v=vehicle(w.serial+1,item.kind,p.id,item)
  Object.assign(v,{name:item.name,...(item.look?{look:item.look}:{})})
  if(!closeTo(q,v)||!fitsOnLand(world.atlas,land,{...v,id:item.id},v,true))return alert(world,p,'The way is blocked.')
  list[++w.serial]=v
  const pen=land.encounters?.['den-horses']
  if(pen?.horses?.includes(item))pen.horses.splice(pen.horses.indexOf(item),1)
  else (land.sold??={})[item.id]=w.time+1800
 }
 if(v.coming){delete v.coming;v.v=v.turn=0}
 holdTool(p,'hands');p.guard=p.aim=false
 p.travel=travelSeat(v);meters.delete(p);pose(world,p)
}
export function parkRide(world,p){
 const v=world.w.province.vehicles?.[p.travel?.ride]||world.traffic?.get(p.travel?.ride)?.v
 if(v){if(!p.travel.passenger)v.v=v.turn=0;meters.delete(p);leave(world,p,v)}
}
// Whoever falls silent at the reins stands still for everybody else.
export function tickTransport(world){
 restockYards(world)
 const land=world.w.province
 for(const id in land.vehicles){
  const v=land.vehicles[id]
  if(v.coming)comeToHand(world,v)
  if(v.lifting)workYard(world,v)
  if(v.landing&&world.active.has(v.owner)){world.msg(v.landing,'page',v.owner);delete v.landing}
 }
 for(const p of world.active.values()){
  const v=land.vehicles?.[p.travel?.ride]
  if(!v||driverOf(v,world.active.values())!==p)continue
  if(v.bond&&p.id===v.owner&&!(v.cried>world.w.time-14)&&!world.still.has(p.id)){
   const after=o=>o.target===p.id&&o.hp>0&&!o.calm&&!o.surrendered&&!o.fled&&Math.hypot(o.x-v.x,o.z-v.z)<60
   if(land.enemies.some(after)||Object.values(land.tracks).some(after)){
    v.cried=world.w.time
    world.msg(teams[v.bond].name+' calls a warning.',v.bond==='raven'?'raven':'eagle',p.id)
   }
  }
  if(rigOf(v))workRunners(world,p,v)
  if(v.restored>world.w.time)p.stamina=Math.min(maxStamina(p),p.stamina+.3)
  if((v.v||v.turn)&&!(world.w.time-(meters.get(p)?.tick??-9)<1.3))v.v=v.turn=0
 }
}
