import {edges,gap} from '../shared/reach.js'

// A movement report tells us which instant the walker saw. It cannot
// choose the position of either combatant or extend the reach of a weapon.
const views=new WeakMap(),starts=new WeakMap()
export function sawFight(q,time,now){
 if(Number.isFinite(time)&&time>=now-.7&&time<=now+.1)views.set(q,{at:now,seen:Math.min(now,time)})
}
function onFloor(e,p){
 return e.deck&&e.deck.id===p.deck?.id?e.deck:e
}
export function announce(e,p,now){
 const q=onFloor(e,p),view=views.get(p)
 starts.set(e,{x:q.x,y:q.y,z:q.z,at:now,target:p.id})
 // Include time for the tell to go out and the parry to come back. A
 // slow line can lengthen a quick return cut, never shorten a warning.
 if(view&&now-view.at<.5){
  e.duration=Math.max(e.duration,Math.min(.84,.36+view.at-view.seen))
  e.wind=now+e.duration
 }
}
// Measured from the feet to the tip on the third-person rig. A return
// cut crosses the chest with a more bent elbow.
export function bladeLength(e,move=e.move){
 if(move==='knife')return edges.knife
 const length=e.kind==='captain'?1.78:e.kind==='vanguard'?1.62:1.55
 return length-(move==='return'?.12:0)
}
export function bladeNear(e,p,now){
 const reach=bladeLength(e)+.5
 const a=onFloor(e,p),b=onFloor(p,e)
 const near=q=>gap(q,b)<=reach
 if(!near(a))return false
 // The attacker stands through the wind-up. The defender can still see
 // those feet while the server has already stepped forward into a thrust.
 const start=starts.get(e),view=views.get(p)
 if(!start||start.target!==p.id||now-start.at>2)return true
 if(view&&now-view.at<.5&&view.seen<start.at-.1)return false
 return near(start)
}
