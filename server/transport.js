import {flyStep,moor,restFloats,tied} from '../shared/floatplane.js'
import {priceOf,stockAt,clamp,vehicle,closeTo,travelSeat,ahead,groundStep,fitsOnLand} from '../shared/transport.js'
import {pay} from './goods.js'
import {townAt,walkable,pierLanding} from '../shared/lakeside.js'
import {holdTool} from '../shared/kit.js'
const controls=new WeakMap()
const stopped={go:0,turn:0,brake:true}
const pose=(world,p)=>world.emit({type:'expedition',only:p.id,travel:p.travel,district:p.district,atYard:false})
const alert=(world,p,text)=>world.msg(text,'',p.id)
function leave(world,p,v){
 const q=p.travel,land=world.w.province
 if(v.kind==='plane'){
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
   const to=pierLanding(town,spot,land)
   if(to){Object.assign(at,to,{swim:false,yaw});break}
  }
  if(at.swim)for(const offset of [1.91,-1.91,1.55,-1.55]){
   const to=ahead(v,0,offset)
   if(walkable(world.atlas,at,to.x,to.z,land))break
  }
  p.travel=at;p.district=town?.port.id||''
  controls.delete(p);pose(world,p);return true
 }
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
  if(v.kind==='plane'&&a.op==='service'){
   if(!tied(v))return alert(world,p,'Land and stop first.')
   if(v.hp<100){
    if(!pay(p,{wood:2,ore:1}))return alert(world,p,'Repair needs 2 timber and 1 iron.')
    v.hp=100;return world.msg('Floatplane repaired.','hammer',p.id)
   }
   if(v.fuel>=239)return alert(world,p,'The boiler is full.')
   if(!pay(p,{wood:1}))return alert(world,p,'You need 1 timber for the boiler.')
   v.fuel=Math.min(240,v.fuel+90)
   return world.msg('Boiler fed. '+Math.ceil(v.fuel)+' seconds at full power.','valve',p.id)
  }
  if(a.op==='stop'){
   if(v.kind==='plane'&&!tied(v))return alert(world,p,'Land on water or ice and stop first.')
   if(Math.abs(v.v)>1.7)return alert(world,p,'Brake before getting off.')
   return leave(world,p,v)
  }
  if(a.op==='drive'&&Number.isFinite(a.go)&&Number.isFinite(a.turn))controls.set(p,{until:w.time+.55,climb:Number.isFinite(a.climb)?clamp(a.climb,-1,1):0,go:clamp(a.go,-1,1),turn:clamp(a.turn,-1,1),brake:a.brake===true,fast:a.fast===true})
  return
 }
 if(a.op!=='take'||q.depth>.2)return
 const wet=q.swim||q.wade>.3
 let v=Number.isSafeInteger(a.id)&&list[a.id]
 if(v){
  if(v.owner!==p.id||!closeTo(q,v)||(v.kind==='plane'?!tied(v):wet))return
 }else{
  const item=stockAt(w,q,3.75,world.atlas).find(o=>o.id===a.id)
  if(!item)return alert(world,p,'This one is no longer here.')
  if(wet&&item.kind!=='plane')return
  const cost=priceOf(item)
  v=vehicle(w.serial+1,item.kind,p.id,{...item,y:world.atlas.height(item.x,item.z)})
  if(!closeTo(q,v)||(v.kind==='plane'?!world.atlas.water(v.x,v.z):!fitsOnLand(world.atlas,land,v,v,true)))return alert(world,p,'The way is blocked.')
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
  if(v.kind==='plane'){
   const damage=flyStep(world.atlas,land,v,input,.1)
   if(damage)world.msg('Impact. Floatplane condition '+v.hp+'%. Land and stop to repair.','hull-hit',p.id)
  }else groundStep(world.atlas,land,v,input,.1)
  Object.assign(q,travelSeat(v))
  p.district=townAt(world.atlas,q.x,q.z)?.port.id||''
 }
}
