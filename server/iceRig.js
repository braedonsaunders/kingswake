import {ours} from '../shared/clans.js'
import {iceHeight,iceMargin} from '../shared/ice.js'
import {onSheet} from '../shared/winter.js'
import {reserveAt} from '../shared/reserves.js'
import {vehicle,ahead,driverOf,travelSeat} from '../shared/transport.js'
import {campError,insideHut,needsIce,rigSpeed,setHut,towing,towPlace} from '../shared/iceRig.js'
import {crowded} from '../shared/bodies.js'
const {abs,hypot,min,max}=Math
const gap=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const crew=world=>world.active.values()
function makeHouse(w,v){
 const fixed=(kind,x,z)=>({kind,x,z,id:++w.serial,rev:0,r:0,fixed:true})
 return {kind:'iceHut',id:++w.serial,owner:v.owner,done:true,span:1.31,x:0,z:0,y:iceHeight,bolted:false,
  furniture:[fixed('cot',-.81,.35),fixed('pot',.76,-1.3),fixed('lamp',-.99,-1.32)]}
}
function safeStart(world,v){
 const t=world.atlas
 for(const d of towing(v)?[1.8,0,-1.8,-3.2,-4.9,-6.75]:[1.8,0,-1.8])for(const r of [-1.4,0,1.4]){
  const a=ahead(v,d,r)
  if(reserveAt(a.x,a.z)||iceMargin(t,a.x,a.z)<.12)return false
 }
 if(crowded(world.w.province,v,v))return false
 for(const o of Object.values(world.w.province.vehicles)){
  if(o.id===v.id)continue
  if(gap(v,o)<4||towing(v)&&gap(towPlace(v),o)<4)return false
  if(o.hut){
   const b=towing(o)?towPlace(o):o.hut
   if(gap(v,b)<4.5||towing(v)&&gap(towPlace(v),b)<5)return false
  }
 }
 return true
}
export function fitRig(world,p,a){
 const {w,atlas}=world,q=p.travel,land=w.province,kit=p.workshop
 const say=(msg,sound='')=>world.msg(msg,sound,p.id)
 if(!q||q.ride||p.preview||p.fishing||p.resting||p.down||!onSheet(atlas,q)||reserveAt(q.x,q.z))return say('Stand on open, firm ice.')
 const v=Number.isSafeInteger(a.id)&&land.vehicles[a.id]
 if(a.op==='launch'){
  if(!v&&![1,2,3].includes(a.tier))return
  const key='runner'+a.tier
  if(v?(v.kind!=='runner'||!v.hauled||v.owner!==p.id):!(kit?.[key]>0))return
  const at={...ahead(q,3.1,1.7),y:iceHeight,yaw:q.yaw}
  const next={...vehicle(v?.id||w.serial+1,'runner',p.id,at),tier:v?.tier||a.tier,onIce:true,articulation:0}
  if(v?.hut)next.hut=v.hut
  if(!safeStart(world,next))return say('Leave clear, thick ice ahead and behind.')
  if(v){Object.assign(v,next);delete v.hauled;delete v.haulingUntil}
  else{land.vehicles[++w.serial]=next;kit[key]--}
  return say('Skiff ready. Take the tiller beside the mast.','rope')
 }
 if(!v||v.kind!=='runner'||v.hauled||!ours(v.owner,p)||v.haulingUntil>w.time)return
 if(abs(v.v)>.1||driverOf(v,crew(world)))return say('Leave the skiff at rest first.')
 const h=v.hut,at=towPlace(v)
 if(gap(q,v)>4.5&&gap(q,at)>3.1)return say('Stand beside the tow pin.')
 if(a.op==='bolt'&&towing(v)){
  const error=campError(atlas,land,v,at)
  if(error)return say(error)
  for(const person of crew(world))if(insideHut({...at,bolted:true},person.travel,.25))return say('Step clear of the canvas first.')
  setHut(h,at)
  return say('Bolts home. Enter from the south. Fish through the hatch.','build')
 }
 if(a.op!=='hitch')return
 if(!h){
  if(!(kit?.plainHut>0)||p.id!==v.owner)return say('Make a plain hut at the crafting table first.')
  if(!safeStart(world,{...v,hut:{}}))return say('Leave seven metres of thick ice astern.')
  kit.plainHut--;v.hut=makeHouse(w,v)
 }else{
  if(!h.bolted)return
  if(gap(at,h)>2.7)return say('Back up until the tow pin reaches the hut.')
  for(const person of crew(world))if(insideHut(h,person.travel,.14))return say('Someone is still inside.')
  if(!safeStart(world,{...v,hut:{}}))return say('Find thicker ice for the runners.')
  setHut(h,null)
 }
 v.articulation=0
 say('Hut hitched. Stop and use Workshop to bolt it down.','rope')
}
// The driver predicts the glide. The server sweeps the entire reported step,
// including the trailer. Reject crossings before any passenger seat advances.
export function checkRunner(world,v,a,d,put,p){
 const t=world.atlas,now=world.w.time,tow=towing(v),speed=rigSpeed(v.tier,tow)
 if(v.hauled||v.haulingUntil>now||abs(a.v)>speed+.1||d>speed*.48+.4||abs(a.y-iceHeight)>.01)return put(world,p,v,'ice')
 a.y=iceHeight
 const bend=max(-.72,min(.72,Number.isFinite(a.articulation)?a.articulation:0))
 const trailer=tow&&towPlace({...a,articulation:bend})
 const from=tow&&towPlace(v),limit=needsIce(tow)
 const n=max(1,Math.ceil(max(d,tow?gap(from,trailer):0)/1.1))
 for(let i=1;i<=n;i++){
  const f=i/n
  for(let j=0;j<=(tow?1:0);j++){
   const b=j?from:v,o=j?trailer:a,x=b.x+(o.x-b.x)*f,z=b.z+(o.z-b.z)*f
   // Check the centre as well as each shoe. A steering runner or one
   // side of the load can reach a lead ahead of the driver's seat.
   const yaw=b.yaw+Math.atan2(Math.sin(o.yaw-b.yaw),Math.cos(o.yaw-b.yaw))*f
   const s=Math.sin(yaw),c=Math.cos(yaw),off=j?1.06:.833,back=j?0:.72
   const margin=Math.min(iceMargin(t,x,z),
    iceMargin(t,x-s*back+c*off,z+c*back+s*off),
    iceMargin(t,x-s*back-c*off,z+c*back-s*off),
    j?1:iceMargin(t,x+s*1.32,z-c*1.32))
   if(margin>=limit)continue
   if(margin===-2)return put(world,p,v,'shore')
   v.haulingUntil=now+15;v.v=v.turn=v.throttle=0
   for(const rider of crew(world))if(rider.travel?.ride===v.id){
    rider.wet=66
    world.msg('Through the ice! Hauling out · 15 seconds','plunge',rider.id)
   }
   return put(world,p,v,'ice')
  }
 }
 for(const other of Object.values(world.w.province.vehicles)){
  if(!other.hut?.bolted)continue
  if(tow&&gap(trailer,other.hut)<4.35&&gap(trailer,other.hut)<gap(from,other.hut))return put(world,p,v,'way')
  if(gap(a,other.hut)<3.7&&gap(a,other.hut)<gap(v,other.hut))return put(world,p,v,'way')
 }
 v.articulation=bend;v.throttle=max(0,min(1,Number.isFinite(a.throttle)?a.throttle:0))
 return true
}
export function landRig(world,v,at){
 const h=v.hut
 if(h)setHut(h,null)
 Object.assign(v,at,{v:0,turn:0,roll:0,pitch:0,articulation:0,throttle:0,steer:0,hauled:true})
 delete v.onIce
 const nearest=world.atlas.nearest(v.x,v.z)
 const note='Thaw. Your Runner Skiff'+(h?' and furnished hut':'')+' came ashore near '+nearest.name+'. Marked on the chart.'
 v.landing=note
 for(const rider of crew(world))if(rider.travel?.ride===v.id){
  rider.travel=travelSeat(v,rider.travel.passenger)
  world.emit({type:'expedition',only:rider.id,travel:rider.travel,district:'',atYard:false})
  world.emit({type:'transport',op:'back',only:rider.id,id:v.id,why:'thaw',at})
 }
}
