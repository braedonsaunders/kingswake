import {mountArmour} from './webgpu/armour.js'
import {makePerson} from './people.js'
import {dyed,dressed as wearHatOf} from './figures.js'
import {wearGlasses} from './glasses.js'
import {lookOf,lookKey,slotOf} from '../shared/looks.js'
import {aboard,helmOf} from '../shared/crewmates.js'
import {clad} from './armourFit.js'
export {clad,dressArmour} from './armourFit.js'
// Winter outerwear is a visual layer, never a free piece of armour.
function seen(p,first,winter){
 const l=clad(lookOf(p,first),p)
 if(!winter||p.worn?.body||p.worn?.cloak)return l
 const wear=l.wear.filter(k=>!['top','over','whole'].includes(slotOf(k)))
 if(!wear.some(k=>slotOf(k)==='legs'))wear.push('trousers')
 return {...l,wear:[...wear,'gambeson','cloak'],hat:l.hat||{name:'fur'},glove:l.glove||0x4c3424,second:l.second||0x51382a}
}
// A player as others see them: a body and what it has on.
export function dressed(p,first,shade,winter){
 const l=shade?lookOf(p,first):seen(p,first,winter),o=makePerson('player',bodyOf(l))
 const body=o.group.children[0]
 // A borrowed shadow has the player's outline, without separate solid gear.
 if(shade){
  body.material=shade(dyed(bodyOf(l),l))
  body.material.userData.borrowed=true
  body.renderOrder=3;body.castShadow=false
  return o
 }
 if(body.living)body.living.friend=true
 paint(o,l);return o
}
export const bodyOf=l=>l.sex==='w'?'captain':'rover'
export function paint(o,l){
 o.sig=lookKey(l);o.hat?.removeFromParent();o.hat?.release?.();o.glasses?.removeFromParent();o.glasses?.release?.()
 o.hat=l.hat&&!l.forgedHat?wearHatOf(o.group,bodyOf(l),l):(o.group.children[0].material=dyed(bodyOf(l),l),null)
 mountArmour(o,l)
 o.glasses=l.glasses?wearGlasses(o.group,l.glasses):null
 o.size=1+.07*(l.body?.tall||0);o.group.scale.setScalar(o.size)
}
export const same=(o,p,first,winter)=>o.sig===lookKey(seen(p,first,winter))
// The one who has been on this lake the longest.
export const eldest=(players,p)=>!players?.some(o=>o.id<p.id)
// Who is on the deck of a ship: one of them at the wheel, and the rest beside it.
export function ship(g,s){
 const fleet=g.w?.fleet?.enemies
 if(!(s.id>0)||!s.active)return {others:[],all:g.players,lake:g.w,fleet,people:g.people,throng:g.towns?.throng,population:g.population,game:g,sound:g.sound,viewer:g.p,note:g.note}
 // Even an empty deck needs to know who is swimming alongside when
 // the first member of the crew comes over the rail.
 const all=(g.players||[]).filter(p=>p.ship?.id===s.id&&aboard(p))
 const at=helmOf(g.players,s),captain=all.find(p=>p.id===at)
 // Keep the same figure when the captain goes to fish. The wheel and
 // the rail must never both have a copy of the captain.
 const angler=captain?.fishing?.rail?captain:null,away=!!captain?.soar
 const steer=angler||away?null:captain||null
 const others=all.filter(p=>p!==captain&&!p.soar).map(p=>p.fishing?.rail?{...p,deckhand:p.fishing.rail}:p)
 return {steer,angler,away,others,me:g.p.id,all:g.players,lake:g.w,fleet,events:g.w?.fleet?.events,people:g.people,throng:g.towns?.throng,population:g.population,game:g,sound:g.sound,viewer:g.p,note:g.note}
}
