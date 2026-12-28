import {makePerson} from './people.js'
import {dyed,dressed as wearHatOf} from './figures.js'
import {lookOf,lookKey} from '../shared/looks.js'
import {aboard,helmOf} from '../shared/crewmates.js'
// A player as others see them: a body and what it has on.
export function dressed(p,first){
 const l=lookOf(p,first),o=makePerson('player',bodyOf(l));paint(o,l);return o
}
export const bodyOf=l=>l.sex==='w'?'captain':'rover'
export function paint(o,l){
 o.sig=lookKey(l);o.hat?.removeFromParent();o.hat?.release?.();o.hat=l.hat?wearHatOf(o.group,bodyOf(l),l):(o.group.children[0].material=dyed(bodyOf(l),l),null)
 o.size=1+.07*(l.body?.tall||0);o.group.scale.setScalar(o.size)
}
export const same=(o,p,first)=>o.sig===lookKey(lookOf(p,first))
// The one who has been on this lake the longest.
export const eldest=(players,p)=>!players?.some(o=>o.id<p.id)
// Who is on the deck of a ship: one of them at the wheel, and the rest beside it.
export function ship(g,s){
 if(!(s.id>0)||!s.active)return null
 const all=(g.players||[]).filter(p=>p.ship?.id===s.id&&aboard(p)&&!p.soar);if(!all.length)return null
 const at=helmOf(g.players,s),steer=all.find(p=>p.id===at)||null
 return {steer,others:all.filter(p=>p!==steer),me:g.p.id,all:g.players}
}
