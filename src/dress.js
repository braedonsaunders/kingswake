import {makePerson} from './people.js'
import {dyed,present,wear} from './figures.js'
import {lookOf,lookKey} from '../shared/looks.js'
import {aboard,helmOf} from '../shared/crewmates.js'
// A player as others see them: a body and what it has on.
export function dressed(p,first){
 const l=lookOf(p,first),as=present(l.as),o=makePerson('player',as);o.sig=lookKey(l);paint(o,l,as);return o
}
export function paint(o,l,as=present(l.as)){
 const body=o.group.children[0],{as:_,deal,...cloth}=l
 if(deal!=null)wear(o,'player'+deal);else if(o.figure&&(Object.keys(cloth).length))body.material=dyed(as,cloth);else if(o.figure)body.material=dyed(as)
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
