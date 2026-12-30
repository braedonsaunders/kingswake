import {crossesGate} from '../shared/roads.js'
import {byId} from '../shared/wayfarers.js'
import {ours} from '../shared/clans.js'
import {moor,restFloats,tied,water,boiler,perLog,lowSteam,steamLeft} from '../shared/floatplane.js'
import {trunkOf} from '../shared/trunks.js'
import {advanceLesson,lessonReward} from '../shared/planeLesson.js'
import {stockAt,clamp,vehicle,closeTo,travelSeat,spare,driverOf,ahead,fitsOnLand} from '../shared/transport.js'
import {restockYards,clearWalkers} from './dealers.js'
import {give,pay} from './goods.js'
import {bearingIce} from '../shared/ice.js'
import {rolled} from './ram.js'
import {townAt,walkable,pierLanding} from '../shared/lakeside.js'
import {holdTool} from '../shared/kit.js'
// Whoever drives works out on their own machine how she goes (shared/driving.js,
// shared/flying.js) and says so a dozen times a second. That is where she is:
// nobody is put back for a rail or a hedge the two of them saw differently.
const top={car:29,horse:16,buggy:13,carriage:12,plane:62},meters=new WeakMap()
const n3=v=>Math.round(v*1e3)/1e3,n2=v=>Math.round(v*100)/100
function ration(world,p,v){
 const now=world.standing?performance.now()*.001:world.w.time,m=meters.get(p),rate=top[v.kind]*1.5
 const left=m?.id===v.id?Math.min(rate*60,m.left+Math.max(0,now-m.at)*rate):rate+4
 return {left,dt:m?.id===v.id?Math.min(1,Math.max(0,now-m.at)):.08,spend(d){meters.set(p,{id:v.id,at:now,left:left-d,tick:world.w.time})}}
}
const put=(world,p,v,why)=>world.emit({type:'transport',op:'back',only:p.id,id:v.id,why,at:{x:v.x,y:v.y,z:v.z,yaw:v.yaw}})
function finishLesson(world,p,{done=false,skipped=false}={}){
 const l=p.planeLesson;if(!l)return false
 delete world.w.province.vehicles?.[l.ride]
 delete p.planeLesson;meters.delete(p)
 p.travel={x:l.back.x,y:l.back.y,z:l.back.z,yaw:l.back.yaw,pitch:0,steps:0}
 p.district=townAt(world.atlas,p.travel.x,p.travel.z)?.port.id||''
 const reward=done&&!p.planeLessonDone?lessonReward:0
 if(reward){p.planeLessonDone=true;give(p,{gold:reward})}
 else if(done)p.planeLessonDone=true
 pose(world,p)
 world.emit({type:'dealer',only:p.id,at:l.at,op:'lesson-end',done,skipped,reward})
 return true
}
function move(world,p,v,a){
 if(![a.x,a.y,a.z,a.yaw,a.v].every(Number.isFinite))return
 const m=ration(world,p,v),d=Math.hypot(a.x-v.x,a.z-v.z),chart=world.atlas
 if(d>m.left+.2)return put(world,p,v,'speed')
 if(crossesGate(v,a,world.w.time))return put(world,p,v,'way')
 // Whoever is in the way steps aside. In a corner, where they cannot, she stops.
 if((d>.004||a.yaw!==v.yaw)&&!clearWalkers(world,v,{...v,x:a.x,y:a.y,z:a.z,yaw:a.yaw,air:v.kind==='plane'&&a.air===true}))return put(world,p,v,'way')
 m.spend(d)
 const num=(k,lo,hi)=>Number.isFinite(a[k])?n3(clamp(a[k],lo,hi)):0
 const was=v.air,prevYaw=v.yaw,from={x:v.x,z:v.z};Object.assign(v,{x:n3(a.x),y:n3(clamp(a.y,-3,480)),z:n3(a.z),yaw:n3(Math.atan2(Math.sin(a.yaw),Math.cos(a.yaw))),v:n2(clamp(a.v,-12,64)),turn:num('turn',-4,4),steer:num('steer',-1,1),pitch:num('pitch',-1,1),roll:num('roll',-1,1)})
 if(v.kind==='car'){
  v.throttle=num('throttle',0,1);v.skid=num('skid',0,1);v.locked=a.locked===true
 }
 rolled(world,p,v,from)
 if(v.y<=.6&&bearingIce(chart,v.x,v.z))v.onIce=true;else delete v.onIce
 if(v.kind==='plane'){
  v.bank=v.roll;delete v.roll;v.vy=num('vy',-60,30);v.throttle=v.hp>0&&v.fuel>0?num('throttle',0,1):0;v.air=a.air===true&&v.y>-.2
  if(v.air&&!was)v.lastWater=water({...v,onIce:v.onIce});if(!v.air)delete v.lastWater
  const had=v.fuel;v.fuel=n2(Math.max(0,v.fuel-v.throttle*m.dt))
  if(p.planeLesson?.ride!==v.id){
   if(had>=lowSteam&&v.fuel<lowSteam)world.msg('Boiler low. About '+steamLeft(v)+' of steam left.','valve',p.id)
   else if(had>0&&!v.fuel)world.msg('The boiler is empty.'+(v.air?' Gliding down.':''),'valve',p.id)
  }
  const harm=Number.isFinite(a.harm)?Math.round(clamp(a.harm,0,85)):0
  if(harm){v.hp=Math.max(0,v.hp-harm);world.msg('Impact. Floatplane condition '+v.hp+'%. Land and stop to repair.','hull-hit',p.id)}
  if(p.planeLesson?.ride===v.id){
   if(v.fuel<boiler/2)v.fuel=boiler
   if(v.hp<30)v.hp=40
   if(advanceLesson(p.planeLesson,v,prevYaw))world.emit({type:'dealer',only:p.id,at:p.planeLesson.at,op:'lesson',step:p.planeLesson.step})
  }
 }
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
 if(v.kind==='plane'){
  if(p.planeLesson?.ride===v.id){
   if(p.planeLesson.step===3&&tied(v))p.planeLesson.step=4
   return finishLesson(world,p,{done:p.planeLesson.step>=4,skipped:p.planeLesson.step<4})
  }
  moor(v);restFloats(world.atlas,v)
  const town=townAt(world.atlas,v.x,v.z)
  const at={x:v.x,y:-.59,z:v.z,swim:true,steps:0,pitch:0,yaw:v.yaw}
  // Prefer standing on the ice, including at a channel lip with
  // one float over water. Never drop a pilot underneath the sheet.
  if(v.onIce)for(const [aft,offset] of [[2.26,2.1],[2.26,-2.1],[0,1.91],[0,-1.91],[0,0]]){
   const to=ahead(v,-aft,offset),foot={...at,y:v.y,swim:false}
   if(walkable(world.atlas,foot,to.x,to.z,land)&&!foot.swim){
    Object.assign(at,foot,{yaw:Math.atan2(v.x-to.x,to.z-v.z)})
    break
   }
  }
  // Try the edge of a pier on either side before climbing down a float.
  for(let i=0;at.swim&&i<8;i++){
   const yaw=v.yaw+i*Math.PI/4
   const spot={...at,...ahead({...v,yaw},1.68),yaw}
   if(world.atlas.height(spot.x,spot.z)>-.26)continue
   const to=pierLanding(town,spot,land,world.atlas)
   if(to){Object.assign(at,to,{swim:false,yaw});break}
  }
  if(at.swim)for(const offset of [1.91,-1.91,1.55,-1.55]){
   const to=ahead(v,0,offset)
   if(walkable(world.atlas,at,to.x,to.z,land))break
  }
  p.travel=at;p.district=town?.port.id||''
  meters.delete(p);pose(world,p);return true
 }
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
 const q=p.travel,w=world.w,land=w.province
 if(!q||q.row||q.aboard||q.deck||q.rung||q.gang||p.flight||p.soar||p.down||p.hp<=0)return
 if(a.op==='lesson-skip'&&p.planeLesson)return finishLesson(world,p,{skipped:true})
 const list=land.vehicles??={}
 if(q.ride){
  const v=list[q.ride]||world.traffic?.get(q.ride)?.v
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
  if(v.kind==='plane'&&a.op==='service'){
   if(v.lesson)return alert(world,p,'Trainer boiler and floats are kept full.')
   if(v.hp<100&&tied(v)){
    if(!pay(p,{wood:2,ore:1}))return alert(world,p,'Repair needs 2 timber and 1 iron.')
    v.hp=100;return world.msg('Floatplane repaired.','hammer',p.id)
   }
   // The fire can be fed from the seat, out of the locker first.
   const want=Math.ceil((boiler-v.fuel)/perLog-.1),locker=trunkOf(land,v)?.goods;let n=0
   if(want<1)return alert(world,p,'The boiler is full.')
   while(n<want){if(locker?.wood>0)locker.wood--;else if(!pay(p,{wood:1}))break;n++}
   if(!n)return alert(world,p,'You need timber for the boiler.')
   v.fuel=n2(Math.min(boiler,v.fuel+n*perLog))
   return world.msg('Boiler fed with '+n+' timber. '+steamLeft(v)+' of steam.','valve',p.id)
  }
  if(a.op==='stop'){
   if(v.kind==='plane'&&!tied(v))return alert(world,p,'Land on water or ice and stop first.')
   if(Math.abs(v.v)>1.7)return alert(world,p,'Brake before getting off.')
   return leave(world,p,v)
  }
  if(a.op==='move')return move(world,p,v,a)
  return
 }
 if(q.depth>.2)return
 const wet=q.swim||q.wade>.3
 let v=Number.isSafeInteger(a.id)&&list[a.id]
 if(a.op==='passenger'){
  if(byId.get(a.id)?.role==='mail'){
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
  if(!ours(v.owner,p)||driverOf(v,world.active.values())||!closeTo(q,v)||(v.kind==='plane'?!tied(v):wet))return
 }else{
  const item=stockAt(w,q,5.2).find(o=>o.id===a.id&&o.find)
  if(!item)return alert(world,p,'This one is no longer here.')
  if(wet&&item.kind!=='plane')return
  v=vehicle(w.serial+1,item.kind,p.id,item)
  Object.assign(v,{name:item.name,...(item.look?{look:item.look}:{})})
  if(!closeTo(q,v)||(v.kind==='plane'?!world.atlas.water(v.x,v.z):!fitsOnLand(world.atlas,land,{...v,id:item.id},v,true)))return alert(world,p,'The way is blocked.')
  list[++w.serial]=v
  const pen=land.encounters?.['den-horses']
  if(pen?.horses?.includes(item))pen.horses.splice(pen.horses.indexOf(item),1)
  else (land.sold??={})[item.id]=w.time+1800
 }
 holdTool(p,'hands');p.guard=p.aim=false
 p.travel=travelSeat(v);meters.delete(p);pose(world,p)
}
export function parkRide(world,p){
 if(p.planeLesson){finishLesson(world,p,{skipped:true});return}
 const v=world.w.province.vehicles?.[p.travel?.ride]||world.traffic?.get(p.travel?.ride)?.v
 if(v){if(!p.travel.passenger)v.v=v.turn=0;meters.delete(p);leave(world,p,v)}
}
// Whoever falls silent at the reins stands still for everybody else.
export function tickTransport(world){
 restockYards(world)
 const land=world.w.province
 for(const p of world.active.values()){
  const v=land.vehicles?.[p.travel?.ride]
  if(!v||driverOf(v,world.active.values())!==p)continue
  if((v.v||v.turn)&&!(world.w.time-(meters.get(p)?.tick??-9)<1.3))v.v=v.turn=0
 }
}
