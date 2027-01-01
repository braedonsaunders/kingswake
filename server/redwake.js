import {house,housePose,moorings} from '../shared/driftingHouse.js'
import {bearingIce} from '../shared/ice.js'
import {range} from '../shared/navy.js'

// A crossing belongs to the lake. Never move an occupied or visible deck,
// or take a moored punt along with it. Freeze the cable at its current angle.
export function tendHouse(world){
 const {w,atlas}=world,{time,province:v}=w,state=v.sites.state
 const from=housePose(time,state)
 if(bearingIce(atlas,from.x,from.z)){
  state.redFreeze??=time
  return
 }
 if(state.redFreeze!=null){
  state.redDelay=(state.redDelay||0)+time-state.redFreeze
  delete state.redFreeze
 }
 const flags=v.jobs?.changes
 const berth=flags?.['red.captain']?2:flags?.['red.funeral']?1:0
 if(berth<=(state.redBerth||0))return
 const to=moorings[berth]
 if(bearingIce(atlas,to.x,to.z))return
 for(const p of world.active.values()){
  const q=p.travel||p.ship
  if(q&&(q.rideSite?.id===house||range(q,from)<850||range(q,to)<850))return
 }
 if(Object.values(v.skiffs||{}).some(s=>s.tied?.site===house))return
 state.redBerth=berth
}
