import {gap} from '../shared/reach.js'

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
// From the feet to the tip of the weapon each figure is drawn with, at the
// moment of contact. Somebody dangerous carries a longer one. A return cut
// crosses the chest with a more bent elbow, a knife is in the other hand, and
// a shove is the shield and the shoulder behind it.
const drawn={mauler:1.47,captain:1.81,vanguard:1.66,archer:1.12},bossed={hammer:2.04,axe:1.73,marksman:1.78,blade:2.03}
export function bladeLength(e,move=e.move){
 if(move==='knife')return 1.12
 const length=bossed[e.danger]??drawn[e.kind]??1.6
 if(move==='shove')return e.danger==='hammer'?1.35:1
 // A maul comes back as long as it went.
 return length-(move==='return'&&e.kind!=='mauler'?.13:0)
}
// How far the feet carry a blow forward while it lands.
export const lunge=move=>move==='thrust'?.48:move==='knife'?.4:0
// A blow has to look as if it landed: a hand's width is all that is forgiven.
export const bladeSlack=.25
export function bladeNear(e,p,now){
 const reach=bladeLength(e)+bladeSlack
 const a=onFloor(e,p),b=onFloor(p,e)
 const near=q=>gap(q,b)<=reach
 if(!near(a))return false
 // The attacker stands through the wind-up. The defender can still see
 // those feet while the server has already stepped forward into a thrust.
 const start=starts.get(e),view=views.get(p)
 if(!start||start.target!==p.id||now-start.at>2)return true
 if(view&&now-view.at<.5&&view.seen<start.at-.1)return false
 // Where the blow set out from may be a lunge further off: the step is drawn.
 return gap(start,b)<=reach+lunge(e.move)
}
