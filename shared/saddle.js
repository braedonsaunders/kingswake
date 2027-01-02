import {frozenFields} from './season.js'
import {gate} from './pens.js'
import {managed} from './livestock.js'
import {sheltered} from './winterStock.js'
import {nearWarmFire} from './cookFire.js'

// The animal and the saddle keep the same id, even back at the livery.
export const saddleHorse=v=>v?.kind==='horse'&&!v.look?.mount
export const bond=v=>Math.min(100,(v.care||0)+Math.floor((v.together||0)/8))
export const earshot=v=>12+bond(v)*.9
export const temper=v=>bond(v)>=65?'Sure of you':bond(v)>=25?'Knows your step':bond(v)?'Learning your voice':'Getting acquainted'

// The byre has a roof. A flock's open shed needs the extra lee wall.
// Stand at the outside latch, leaving the animals their own space.
export function horseRack(w,p,v){
 return w.province.builds.find(b=>{
  if(!b.done||!(b.kind==='byre'||b.kind==='sheepfold')||!sheltered(b)||Math.abs(b.x-v.x)>11||Math.abs(b.z-v.z)>11)return false
  const q=gate(b)
  return Math.hypot(q.x-v.x,q.z-v.z)<4&&Math.abs(q.y-v.y)<2&&managed(w.province,p,b)
 })
}
export const warmStable=(w,p,v)=>!!horseRack(w,p,v)||nearWarmFire(w.province,v)
export function horsePace(w,v){
 if(!v?.owner||!saddleHorse(v)||!frozenFields(w))return 1
 return 1-(v.meal>w.time?0:.12)-(v.warm>w.time?0:.06)
}
export function horseMood(w,v){
 if(!frozenFields(w))return ''
 return !(v.meal>w.time)?'Hungry':v.warm>w.time?'Content':'Cold'
}
