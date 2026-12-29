import {district} from '../shared/streets.js'
import {around} from '../shared/traffic.js'
import {nearbyGrove} from '../shared/grove.js'
import {herds} from '../shared/wildlife.js'
import {survey} from './citizens.js'
import {prepareHolds} from './holds.js'

// These tables depend on geography. Fill them before starting the clock,
// without ticking a copy of the lake or advancing anybody's journey.
export function prepare(world){
 const {atlas,w,people}=world
 for(const port of atlas.ports){
  const {day}=survey(district(atlas,port),true)
  for(const {k} of day.who)day.at(k,w.time,w.shops)
 }
 prepareHolds(world)
 const west=atlas.ports.find(p=>p.id==='west')
 if(west)preparePlace(world,west)
 for(const p of Object.values(people).sort((a,b)=>(b.left?.at||0)-(a.left?.at||0)).slice(0,12)){
  const q=p.travel||p.ship
  if(q)preparePlace(world,q)
 }
}
export function preparePlace({atlas,w},q){
 around(atlas,w.time,q.x,q.z,860)
 herds(atlas,q.x,q.z,650)
 nearbyGrove(atlas.source,q.x,q.z,60)
}
