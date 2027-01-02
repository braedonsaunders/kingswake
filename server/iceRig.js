import {trunkOf,trunks} from '../shared/trunks.js'
import {pay,pack} from './goods.js'
import {rigOf,heatedHut,byTier,kitKey,rigLimit,underSteam,bunker,raiseSteam,worn} from '../shared/iceFleet.js'
import {ours} from '../shared/clans.js'
import {iceHeight,iceMargin} from '../shared/ice.js'
import {onSheet} from '../shared/winter.js'
import {reserveAt} from '../shared/reserves.js'
import {vehicle,ahead,driverOf,travelSeat} from '../shared/transport.js'
import {campError,insideHut,needsIce,setHut,towing,towPlace} from '../shared/iceRig.js'
import {crowded} from '../shared/bodies.js'
const {abs,hypot,min,max}=Math
const gap=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const crew=world=>world.active.values()
function makeHouse(w,v){
 const fixed=(kind,x,z)=>({kind,x,z,id:++w.serial,rev:0,r:0,fixed:true})
 const {hx,hz,core}=rigOf(v),span=core?1.5:hx
 return {hx,hz,heated:heatedHut(rigOf(v)),rig:v.kind,kind:'iceHut',id:++w.serial,owner:v.owner,done:true,span:hx-.09,x:0,z:0,y:iceHeight,bolted:false,
  furniture:[fixed('cot',-.81,.35),fixed('pot',.93*span/1.4-.17,-1.52*hz/1.8+.22),fixed('lamp',-.99*span/1.4,-1.32*hz/1.8),
   ...core?[fixed('cot',-3.77,.35),fixed('cot',3.77,.35),fixed('lamp',-2.35,-1.46),fixed('lamp',2.35,-1.46)]:[]]}
}
export function safeStart(world,v){
 const t=world.atlas,{half,width,hx,hz}=rigOf(v),beam=towing(v)?max(width,v.kind==='dread'?1.5:hx):width
 const length=2*half+(towing(v)?2*hz+1.35:0),n=Math.ceil(length/.75)
 for(let i=0;i<=n;i++)for(const r of [-beam,0,beam]){
  const a=ahead(v,half-length*i/n,r)
  if(reserveAt(a.x,a.z)||iceMargin(t,a.x,a.z)<.12)return false
 }
 if(crowded(world.w.province,v,v))return false
 for(const o of Object.values(world.w.province.vehicles)){
  if(o.id===v.id||o.carrier)continue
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
 if(v?.carrier||v?.lifting)return
 if(a.op==='launch'){
  const kind=v?.kind||byTier(a.tier),spec=rigOf({kind})
  if(!spec)return
  const key=kitKey(v?.tier||a.tier)
  if(v?(!v.hauled||v.owner!==p.id):!(kit?.[key]>0))return
  const at={...ahead(q,spec.half+1.3,spec.width+.8),y:iceHeight,yaw:q.yaw}
  const next={...vehicle(v?.id||w.serial+1,kind,p.id,at),tier:v?.tier||a.tier,onIce:true,articulation:0}
  if(!v&&spec.engine)next.fuel=0
  if(v?.hut)next.hut=v.hut
  if(!safeStart(world,next))return say('Leave clear, thick ice ahead and behind.')
  if(v){Object.assign(v,next);delete v.hauled;delete v.haulingUntil}
  else{land.vehicles[++w.serial]=next;kit[key]--}
  return say(spec.name+(spec.engine?' ready. Take the tiller in the cab.':' ready. Take the tiller beside the mast.'),'rope')
 }
 const r=rigOf(v)
 if(!r||v.hauled||!ours(v.owner,p)||v.haulingUntil>w.time)return
 if(abs(v.v)>.1||driverOf(v,crew(world)))return say('Leave the rig at rest first.')
 const h=v.hut,at=towPlace(v)
 if(gap(q,v)>r.half+2.7&&gap(q,at)>3.1)return say('Stand beside the tow pin.')
 if(a.op==='bolt'&&towing(v)){
  const error=campError(atlas,land,v,at)
  if(error)return say(error)
  for(const person of crew(world))if(insideHut({...h,...at,bolted:true},person.travel,.25))return say('Step clear of the canvas first.')
  setHut(h,at)
  return say('Bolts home. Enter from the south. Fish through the hatch.','build')
 }
 if(a.op!=='hitch')return
 if(!h){
  if(!(kit?.[r.hut]>0)||p.id!==v.owner)return say('Make a '+r.house.toLowerCase()+' at the crafting table first.')
  if(!safeStart(world,{...v,hut:{}}))return say('Leave seven metres of thick ice astern.')
  kit[r.hut]--;v.hut=makeHouse(w,v)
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
 const r=rigOf(v),t=world.atlas,now=world.w.time,tow=towing(v),limitSpeed=rigLimit(v,now,tow)
 // At the last coal, coast down from the last accepted speed. Never
 // snap back on the ice and never accelerate above the hand drive.
 const speed=max(limitSpeed,abs(v.v))
 if(v.hauled||v.rightAt>now||v.haulingUntil>now||abs(a.v)>speed+.1||d>speed*.48+.4||abs(a.y-iceHeight)>.01)return put(world,p,v,'ice')
 if(abs(a.v)>limitSpeed+.1&&abs(a.v)>=abs(v.v))return put(world,p,v,'ice')
 a.y=iceHeight
 const bend=max(-.72,min(.72,Number.isFinite(a.articulation)?a.articulation:0))
 const trailer=tow&&towPlace({...a,kind:v.kind,articulation:bend})
 const from=tow&&towPlace(v),limit=needsIce(tow,r)
 const n=max(1,Math.ceil(max(d,tow?gap(from,trailer):0)/1.1))
 for(let i=1;i<=n;i++){
  const f=i/n
  for(let j=0;j<=(tow?1:0);j++){
   const b=j?from:v,o=j?trailer:a,x=b.x+(o.x-b.x)*f,z=b.z+(o.z-b.z)*f
   // Check the centre as well as each shoe. A steering runner or one
   // side of the load can reach a lead ahead of the driver's seat.
   const yaw=b.yaw+Math.atan2(Math.sin(o.yaw-b.yaw),Math.cos(o.yaw-b.yaw))*f
   const s=Math.sin(yaw),c=Math.cos(yaw),off=j?(r.core?1.5:r.hx)-.34:r.blade,back=j?0:r.axle
   const margin=Math.min(iceMargin(t,x,z),
    iceMargin(t,x-s*back+c*off,z+c*back+s*off),
    iceMargin(t,x-s*back-c*off,z+c*back-s*off),
    j?1:iceMargin(t,x+s*(r.half-.48),z-c*(r.half-.48)))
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
 if(v.kind==='yacht'||v.kind==='cutter'){
  v.hike=max(-1,min(1,Number.isFinite(a.hike)?a.hike:0))
  if(abs(a.roll)>=.4){
   v.rightAt=now+4;v.v=v.turn=v.throttle=v.hike=v.roll=0;v.fall=Math.sign(a.roll)
   world.msg('Over she goes! Four seconds to right her.','ride-bump',p.id)
   return put(world,p,v,'ice')
  }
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
 const note='Thaw. Your '+rigOf(v).name+(h?' and furnished hut':'')+' came ashore near '+nearest.name+'. Marked on the chart.'
 v.landing=note
 for(const rider of crew(world))if(rider.travel?.ride===v.id){
  rider.travel=travelSeat(v,rider.travel.passenger)
  world.emit({type:'expedition',only:rider.id,travel:rider.travel,district:'',atYard:false})
  world.emit({type:'transport',op:'back',only:rider.id,id:v.id,why:'thaw',at})
 }
}

// Fire one pintle at a time. Each retains its own reload across seat changes.
export function looseSwivel(world,p,v,a){
 const {w}=world,r=rigOf(v),now=w.time,f=w.fleet
 if(!r?.mounts||v.hauled||v.rightAt>now||v.haulingUntil>now||!Number.isFinite(a.yaw)||p.preview)return
 const angle=Math.atan2(Math.sin(a.yaw-v.yaw),Math.cos(a.yaw-v.yaw))
 if(abs(angle)>1.31)return world.msg('Aim over the bow.','',p.id)
 const i=r.mounts.findIndex((_,i)=>!(v.reload?.[i]>now))
 if(i<0)return
 const [x,y,z]=r.mounts[i],at=ahead(v,-z,x)
 if(reserveAt(at.x,at.z))return
 const powder=v.kind==='steam'&&v.powder
 if(powder){
  if(!(p.goods.ammo>0))return world.msg('Bring powder and shot, or switch to bolts.','',p.id)
  p.goods.ammo--
 }
 const reach=powder?167:125,speed=powder?156:128
 ;(v.reload??=[])[i]=now+(powder?5:3.2)
 v.aim=angle
 f.shots.push({n:++f.seq,id:p.id,gunner:p.id,iceRig:v.id,bank:'deck',kind:powder?'round':'bolt',i,...at,y:v.y+y,
  yaw:v.yaw+angle,v:speed,age:0,life:reach/speed+.06,arc:powder?.65:.22,dmg:powder?16:9})
}

export function tendForge(world,p,v,op){
 if(!rigOf(v)?.engine||p.preview||v.haulingUntil>world.w.time)return
 const say=msg=>world.msg(msg,'valve',p.id)
 if(op==='arm'){
  if(v.kind!=='steam')return
  if(abs(v.v)>.1)return say('Stop to change the swivel.')
  v.powder=!v.powder
  return say(v.powder?'Powder swivel · uses one round':'Light swivel crossbow')
 }
 const now=world.w.time,old=v.fuel||0
 let space=bunker-old
 if(space<60)return say('The bunker is full.')
 const hold=rigHold(world,v)
 const take=(from,k,n,seconds)=>{
  const amount=min(n||0,Math.floor(space/seconds))
  if(amount>0&&pay(from,{[k]:amount}))space-=amount*seconds
 }
 // Empty the stern rack first. A loose log or a saved kiln charge
 // is still usable by hand, without unloading an entire pack.
 if(hold){
  take(hold,'forgeCoal',hold.goods.forgeCoal,180)
  take(hold,'wood',hold.goods.wood,60)
 }
 if(space===bunker-old){
  if(p.workshop?.forgeCoal>0&&space>=180){p.workshop.forgeCoal--;space-=180}
  else if(p.goods.forgeCoal>0&&space>=180)take(p,'forgeCoal',1,180)
  else if(p.goods.wood>0)take(p,'wood',1,60)
 }
 if(space===bunker-old)return say('Load timber or sledge charcoal in the stern rack.')
 if(!old)v.boilAt=now+raiseSteam
 v.fuel=bunker-space
 say('Bunker · '+Math.ceil(v.fuel/60)+' min'+(v.boilAt>now?' · Steam in '+Math.ceil(v.boilAt-now)+' s':''))
}

function rigHold(world,v){
 const trunk=trunkOf(world.w.province,v)
 return trunk&&{goods:trunk.goods,weighted:trunks[v.kind].weight}
}

// One tenth of a second per active server tick, irrespective of how
// many passengers or position packets arrived. No charge for absence.
const advance=n=>Math.min(3600,Math.round((n||0)*10+1)/10)
export function workRunners(world,p,v){
 if(abs(v.v)<.01||!v.onIce||v.hauled||v.carrier||v.lifting)return
 const due=worn(v)
 v.runnerUse=advance(v.runnerUse)
 if(rigOf(v).engine&&underSteam(v,world.w.time)){
  v.boilerUse=advance(v.boilerUse)
  v.fuel=max(0,Math.round(v.fuel*10-1)/10)
  if(!v.fuel)world.msg('Fire out. Hand drive will get you home.','valve',p.id)
  else if(v.fuel===60)world.msg('One minute of steam left.','valve',p.id)
 }
 if(!due&&worn(v))world.msg('Overhaul due. Stop beside the rig and open Workshop.','page',p.id)
}

export function overhaul(world,p,v){
 const r=rigOf(v),q=p.travel
 if(!r||!ours(v.owner,p)||v.carrier||v.lifting||p.preview||q.swim||gap(q,v)>r.half+2.7||abs(q.y-v.y)>2.4)return
 if(abs(v.v)>.05||driverOf(v,crew(world)))return world.msg('Stop and get off first.','',p.id)
 if(!v.runnerUse&&!v.boilerUse)return
 const hold=rigHold(world,v)
 if(!pay(hold?[hold,pack(p)]:p,{wood:1,ore:1}))return world.msg('Bring one timber and one iron.','',p.id)
 v.runnerUse=v.boilerUse=0
 world.msg(r.engine?'Runners dressed. Boiler cleaned.':'Runners dressed.','build',p.id)
}
