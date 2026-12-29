import {reverse} from '../shared/swing.js'

// Someone may start across after the latch is lifted. Keep only moving
// closers on watch, and discard the watch if the door gets replaced.
export function guardDoor(world,motion,check){
 (world.closers??=new Map()).set(motion,check)
}
export function guardDoors(world,now=Date.now()){
 if(!world.closers?.size)return
 for(const [motion,check] of world.closers){
  if(check(()=>reverse(false,motion,now))||now>=motion.at+motion.ms)world.closers.delete(motion)
 }
}
