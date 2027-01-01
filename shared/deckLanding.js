import {fallStep} from './deckJump.js'
import {hullPlan} from './hullDeck.js'
import {ships,galleyAt} from './galleys.js'
import {toShip,free} from './galleyDeck.js'
import {nearbyGround,walkable} from './lakeside.js'

// Freeze the ships for one tick, not for the whole flight.
export function landings(chart,w,players,q){
 const list=[],v=w.province
 const add=(s,id,hull)=>{
  if(id!==q.fall?.from&&Math.hypot(q.x-s.x,q.z-s.z)<40)list.push({s,id,hull})
 }
 for(const {ship:s} of players)if(s?.active&&s.hp>0)add(s,'p:'+s.id,s.hull)
 if(chart.source)for(const line of ships){
  if(v.damageAtSea?.['s'+line.id]?.sunk!=null)continue
  add(galleyAt(chart,line,w.time,v.galley?.[line.id]),line.id)
 }
 return list
}
export function crossedDeck(list,q,top=q.y){
 let best
 for(const deck of list){
  const {s,hull}=deck,{x,z}=toShip(s,q.x,q.z)
  const floor=(hull?hullPlan(hull).free:free)(x,z,top)
  if(floor&&floor[0]<=(q.fall?top:top+.62)&&floor[0]>=q.y-(q.fall?0:.06)&&(!best||floor[0]>best.y))best={...deck,x,z,y:floor[0]}
 }
 return best
}

// Probe from the last height above the boards, never from underneath.
// A stride can clear the water between the ship and the landing entirely.
export function landFall(q,dt,chart,w,players){
 const f=q.fall,v=w.province,list=landings(chart,w,players,q)
 const n=Math.max(1,Math.ceil(dt*50))
 for(let i=0;i<n;i++){
  const top=q.y
  if(f.wings>w.time)f.vy=Math.max(-1.47,f.vy)
  fallStep(q,dt/n)
  if(f.vy>0)continue
  const deck=crossedDeck(list,q,top)
  const at={...q,y:top}
  if(!walkable(chart,at,q.x,q.z,v)){
   const y=nearbyGround(chart,at,q.x,q.z,v)
   at.swim=y<-.59;at.y=Math.max(-.59,y)
  }
  const ground=at.y<=top&&at.y>=q.y
  if(deck&&(!ground||deck.y>=at.y)){
   q.y=deck.y
   return deck
  }
  // A steep bank can appear above the old feet between probes. Never
  // keep falling below lake level when there is no reachable shore.
  if(!ground&&q.y<=-.59&&chart.water(q.x,q.z)){
   q.swim=true;q.y=-.59
   return {y:q.y}
  }
  if(ground){
   Object.assign(q,at)
   return {y:at.y}
  }
 }
}
