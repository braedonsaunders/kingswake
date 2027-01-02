import {gameScope} from './gameScope.js'
import {setLotExclusions,lotIntersects} from './lots.js'
import {wardReserved} from './anchorWards.js'
import {reach} from './stores.js'
import {plans,size} from './rules.js'

// The plan is fixed at placement. A new door, paint, inventory or hold
// census mustn't drop the whole city's meshes. Earth pages can fill holes
// in an array whose length was announced on arrival.
const seen=new WeakMap(),page={}
export function lotClaims(v,earth,earthPage=false){
 const key=gameScope()??page,old=seen.get(key)
 const builds=v.builds,holds=v.holds||[]
 if(!earthPage&&old&&old.earth===earth&&old.count===earth.length&&
  builds.length===old.builds.length&&holds.length===old.holds.length&&
  builds.every((b,i)=>old.builds[i]===b.id)&&holds.every((h,i)=>old.holds[i]===h.id))return
 const circles=[]
 for(const b of builds)if(plans[b.kind])circles.push({x:b.x,z:b.z,r:60+Math.hypot(...size(b))/2})
 for(const h of holds)circles.push({x:h.x,z:h.z,r:60+reach})
 for(const e of earth)if(e&&!e.chamber)circles.push({x:e.x,z:e.z,r:e.r})
 setLotExclusions(circles)
 seen.set(key,{earth,count:earth.length,builds:builds.map(b=>b.id),holds:holds.map(h=>h.id)})
}

// Use the same outside edge in reverse for new works. Building a fire or
// starting a wall may never make somebody else's house disappear.
export function lotReserved(x,z,r,build=false,camp=false){
 const pad=r+(build?60:0)+(camp?reach:0)
 return lotIntersects(x,z,pad)||wardReserved(x,z,pad)
}
