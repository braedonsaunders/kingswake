// Marks move with the work. The book, the lookout and the helmsman read
// the same bearing, including after the cutter or Ada has been taken.
import {shipLoad,holdLimit} from './goods.js'
import {offset,range} from './navy.js'
import {form} from './hullDeck.js'
import {havenById} from './anchorages.js'
import {courseOf,huntById,patrolAt} from './patrols.js'
import {isNight} from './talk.js'
import {posture} from './posture.js'
import {fogAt} from './fog.js'
import {weatherAt} from './skies.js'

export const bay='haven-lampblack'
export const piling=havenById.get(bay).berths[0]
const run=huntById.get('night')
export function lee(w){
 const e=w?.fleet?.enemies?.find(o=>o.haven===bay&&!o.post&&o.watch&&o.hp>0&&range(o,piling)<4)
 const s=e||piling,h=form(e?.hull||'mackinaw')
 return {s,h,rope:offset(s,h.beam+1.08,h.half*.78),stern:offset(s,0,h.half+1.8),empty:!e}
}
export function nightBoat(w,time){
 const fleet=w?.fleet
 return fleet?.enemies&&!fleet.hunts?.night?.lost?.[0]?courseOf(fleet,run,time):patrolAt(run,time)
}
export function trickTarget(entry,at,time,w){
 const {record:r,step}=entry,k=step.trick
 let point=at,radius=step.r,name=step.label
 if(k==='stern'||k==='rope'||k==='lace'){
  const l=lee(w)
  if(r?.cut){
   point=offset(piling,15,-34);radius=3;name='Dive for the cut sail under the red float'
  }else{
   point=k==='stern'?l.stern:l.rope
   if(k==='lace'&&r?.grip)point=r.grip
  }
 }else if(k==='wake'){
  point=offset(nightBoat(w,time),0,205)
 }else if(k==='shutter')point=r?.hail||at
 else if(k==='quay'&&r?.impound){
  point={x:-2028,z:-8924};radius=28;name='Stop alongside the seizure float for the buyer’s duplicate'
 }
 return {...at,x:point.x,z:point.z,r:radius,name,kind:'reach'}
}
// Each pass lingers on the return. A splash turns the glass towards the
// rope early. The warm strip on the water follows this angle too.
export function beam(w,r){
 const time=w.time,{s,h,empty}=lee(w)
 const from=offset(s,h.beam*.82,-1)
 const searching=r?.heard>time
 const angle=-s.yaw+(searching?.08:1.35+1.53*Math.cos(time*.57))
 return {...from,y:h.floorY+1.3,angle,searching,lit:!empty&&!w.province?.encounters?.[bay]?.cleared}
}
export const turning=t=>t%8>5.4
export const pause=t=>t%7>4.2
export function sight(w,r,q){
 const lamp=beam(w,r),dx=q.x-lamp.x,dz=q.z-lamp.z,d=Math.hypot(dx,dz)
 if(!lamp.lit||d>25||q.depth>.44||q.rung&&q.y<.16)return false
 const across=Math.abs(dx*Math.cos(lamp.angle)-dz*Math.sin(lamp.angle))
 return across<1.5+.25*d&&dx*Math.sin(lamp.angle)+dz*Math.cos(lamp.angle)>0
}
export function inspection(w,s){
 const {time}=w,fog=fogAt(time,s.x,s.z).inside,rain=weatherAt(time,s.x,s.z).rain
 const quiet=Math.abs(s.speed)<2.4
 const dark=isNight(time),conceal=Math.max(fog,rain*.5,dark?.35:0)
 const room=holdLimit(s)-shipLoad(s)
 return {quiet,room,covered:quiet&&(fog>.4||rain>.65||dark&&s.unlit),conceal}
}
export function instruction(k,q,w,r){
 const low=posture(q),t=w.time
 switch(k){
  case 'nets':return low?'Keep still. Watch the bird.':'Crouch behind the nets'
  case 'corks':case 'tags':return turning(t)?'He turns! Stay still.':low?'Keep low. Move now.':'Down! The corks will rattle.'
  case 'stern':case 'rope':case 'lace':
   if(r.cut)return 'Red float · Dive below the broken line'
   if(!beam(w,r).lit&&k==='stern')return 'Empty berth · Dive under the mooring'
   if(sight(w,r,q))return q.rung?'Slide down into shadow!':'Dive! Get below the beam'
   if(k==='stern')return 'Swim under the stern · Dive to hide'
   if(!q.rung)return 'Dip under · Surface at the rope to take hold'
   if(q.y<.16)return sight(w,r,{...q,y:1})?'Hidden · Wait for shadow':'Climb halfway while the light is away'
   return q.y<.6?'A little higher':'Hold still · Unlace the sail'
  case 'wheel':return pause(t)?'Hold the grapple · The wheel is still':'Work the winch · Keep the line taut'
  case 'wake':return isNight(t)?'Follow astern · Stay beyond 115 m':'Follow the wake after dusk'
  case 'shutter':return 'Ease below 5 mph to shutter the light'
  case 'quay':
   if(r.impound)return 'Stop at the seizure float'
   if(r.paid)return 'Pass bought · Slow below 5 mph'
   if(r.warn)return 'Hailed · Ease below 5 mph, break away or answer in Quests'
   return r.stowed?'Tray hidden · Ease below 5 mph':'Loose tray · Open Quests to stow or answer the watch'
  case 'hat':return 'Bareheaded · Duck beneath the pole'
 }
}
