import {priceOf,stockAt,clamp,vehicle,closeTo,travelSeat,ahead,groundStep,fitsOnLand} from '../shared/transport.js'
import {pay} from './goods.js'
import {townAt,walkable} from '../shared/lakeside.js'
import {holdTool} from '../shared/kit.js'
const controls=new WeakMap()
const stopped={go:0,turn:0,brake:true}
const pose=(world,p)=>world.emit({type:'expedition',only:p.id,travel:p.travel,district:p.district,atYard:false})
const alert=(world,p,text)=>world.msg(text,'',p.id)
function leave(world,p,v){
 const q=p.travel,land=world.w.province
 for(const d of [1.53,2.2,3])for(const a of [1,-1,2,-2,3]){
  const to=ahead({...v,yaw:v.yaw+a*Math.PI/2},d),at={x:v.x,y:v.y,z:v.z,yaw:v.yaw,pitch:0,steps:q.steps}
  let valid=true
  for(let j=1;j<=12;j++)if(!walkable(world.atlas,at,v.x+(to.x-v.x)*j/12,v.z+(to.z-v.z)*j/12,land)){valid=false;break}
  if(!valid||at.swim)continue
  controls.delete(p);p.travel=at;v.v=v.turn=0
  p.district=townAt(world.atlas,at.x,at.z)?.port.id||''
  pose(world,p);return true
 }
 alert(world,p,'No room to get off. Move into the open.')
}
export function transportAction(world,p,a){
 const q=p.travel,w=world.w,land=w.province
 if(!q||q.row||q.aboard||q.deck||q.rung||q.gang||p.flight||p.soar||p.down||p.hp<=0)return
 const list=land.vehicles??={}
 if(q.ride){
  const v=list[q.ride]
  if(!v||v.owner!==p.id)return
  if(a.op==='stop'){
   if(Math.abs(v.v)>1.7)return alert(world,p,'Brake before getting off.')
   return leave(world,p,v)
  }
  if(a.op==='drive'&&Number.isFinite(a.go)&&Number.isFinite(a.turn))controls.set(p,{until:w.time+.55,go:clamp(a.go,-1,1),turn:clamp(a.turn,-1,1),brake:a.brake===true,fast:a.fast===true})
  return
 }
 if(a.op!=='take'||q.swim||q.wade>.3)return
 let v=Number.isSafeInteger(a.id)&&list[a.id]
 if(v){
  if(v.owner!==p.id||!closeTo(q,v))return
 }else{
  const item=stockAt(w,q,3.75).find(o=>o.id===a.id)
  if(!item)return alert(world,p,'This one is no longer here.')
  const cost=priceOf(item)
  v=vehicle(w.serial+1,item.kind,p.id,{...item,y:world.atlas.height(item.x,item.z)})
  if(!closeTo(q,v)||!fitsOnLand(world.atlas,land,v,v,true))return alert(world,p,'The way is blocked.')
  if(cost&&!pay(p,{gold:cost}))return alert(world,p,'You need '+cost+' crowns.')
  list[++w.serial]=v
  ;(land.sold??={})[item.id]=w.time+1800
 }
 holdTool(p,'hands');p.guard=p.aim=false
 p.travel=travelSeat(v);controls.delete(p);pose(world,p)
}
export function parkRide(world,p){
 const v=world.w.province.vehicles?.[p.travel?.ride]
 if(v){v.v=v.turn=0;controls.delete(p);leave(world,p,v)}
}
export function tickTransport(world){
 const land=world.w.province
 for(const p of world.active.values()){
  const q=p.travel,v=land.vehicles?.[q?.ride]
  if(!v||v.owner!==p.id)continue
  const c=controls.get(p),input=c?.until>world.w.time&&!p.down?c:stopped
  groundStep(world.atlas,land,v,input,.1)
  Object.assign(q,travelSeat(v))
  p.district=townAt(world.atlas,q.x,q.z)?.port.id||''
 }
}
