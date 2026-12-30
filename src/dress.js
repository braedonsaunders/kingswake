import {makePerson} from './people.js'
import {dyed,dressed as wearHatOf} from './figures.js'
import {wearGlasses} from './glasses.js'
import {lookOf,lookKey,wardrobe,slotOf} from '../shared/looks.js'
import {armour,wornOf} from '../shared/armour.js'
import {aboard,helmOf} from '../shared/crewmates.js'
// What somebody has on once the armour is over it. Their own clothes stay on
// underneath wherever there is still something of them to see.
export function clad(l,p){
 const on=at=>{const k=wornOf(p,at);return k&&armour[k].show},head=on('head'),body=on('body'),hands=on('hands'),feet=on('feet')
 if(!head&&!body&&!hands&&!feet)return l
 const o={...l,wear:[...l.wear]},of=slot=>o.wear.find(n=>slotOf(n)===slot),off=n=>{o.wear=o.wear.filter(k=>k!==n)}
 if(body){
  const whole=of('whole'),shirt=wardrobe[body.wear].slot==='top';off(of('over'))
  // Nobody can get a leather jerkin on over a gown, or a coat of rings over a tailcoat.
  if(whole&&(shirt||wardrobe[whole].kind==='suit'||whole==='frockdress')){off(whole);o.wear.push(l.sex==='w'?'skirt':'trousers');if(!shirt)o.wear.push(l.sex==='w'?'blouse':'shirt')}
  if(shirt){off(of('top'));o.top=body.dye}else o.second=body.dye
  o.wear.push(body.wear)
 }
 if(feet){off(of('feet'));o.wear.push(feet.wear);if(feet.dye==null)delete o.fixed;else o.fixed=feet.dye}
 if(head)o.hat={name:head.hat,...(head.tint!=null?{tint:head.tint}:{})}
 if(hands)o.glove=hands.glove
 return o
}
const seen=(p,first)=>clad(lookOf(p,first),p)
// A player as others see them: a body and what it has on.
export function dressed(p,first){
 const l=seen(p,first),o=makePerson('player',bodyOf(l))
 const body=o.group.children[0]
 if(body.living)body.living.friend=true
 paint(o,l);return o
}
export const bodyOf=l=>l.sex==='w'?'captain':'rover'
export function paint(o,l){
 o.sig=lookKey(l);o.hat?.removeFromParent();o.hat?.release?.();o.glasses?.removeFromParent();o.glasses?.release?.()
 o.hat=l.hat?wearHatOf(o.group,bodyOf(l),l):(o.group.children[0].material=dyed(bodyOf(l),l),null)
 o.glasses=l.glasses?wearGlasses(o.group,l.glasses):null
 o.size=1+.07*(l.body?.tall||0);o.group.scale.setScalar(o.size)
}
export const same=(o,p,first)=>o.sig===lookKey(seen(p,first))
// The one who has been on this lake the longest.
export const eldest=(players,p)=>!players?.some(o=>o.id<p.id)
// Who is on the deck of a ship: one of them at the wheel, and the rest beside it.
export function ship(g,s){
 const fleet=g.w?.fleet?.enemies
 if(!(s.id>0)||!s.active)return {others:[],all:g.players,fleet,people:g.people,throng:g.towns?.throng,sound:g.sound,viewer:g.p,note:g.note}
 // Even an empty deck needs to know who is swimming alongside when
 // the first member of the crew comes over the rail.
 const all=(g.players||[]).filter(p=>p.ship?.id===s.id&&aboard(p)&&!p.soar)
 const at=helmOf(g.players,s),steer=all.find(p=>p.id===at&&!p.fishing?.rail)||null
 const others=all.filter(p=>p!==steer).map(p=>p.fishing?.rail?{...p,deckhand:p.fishing.rail}:p)
 return {steer,others,me:g.p.id,all:g.players,fleet,events:g.w?.fleet?.events,people:g.people,throng:g.towns?.throng,sound:g.sound,viewer:g.p,note:g.note}
}
