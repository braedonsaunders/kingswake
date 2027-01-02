// How somebody on foot stands up to a blade: what they meet, what gets
// through their coat, and when they give ground. Great beasts, heavy
// captains' plate and the people of a town have their own rules.
import {fighters} from '../shared/combat.js'
import {rank} from '../shared/growth.js'
import {gripTree} from '../shared/fighting.js'

export const footman=e=>!!(e.wild&&!e.swim&&!e.beast&&!e.contact&&!e.den&&!e.trainer&&fighters[e.kind])
// Seconds a band holds off after losing one.
export const regroup=6
// How often a wolf on its guard is clear of a swing.
export const wolfSlip=.75
// Someone's very first fight. The foe is slow to guard, slow to strike,
// does not answer a block and comes on one at a time.
export const gentle={guard:.12,bite:.5,slow:1.35,coat:.7}

// Ship's people fight on a floor that will not hold still. They guard less,
// dress lighter and hit softer than anybody drilled ashore.
const deck={guard:.22,bite:.5,coat:.9}
const lesser=e=>e.gentle?gentle:e.sailor?deck:null
export const bite=e=>lesser(e)?.bite??1

// A guard is there to be met while somebody is neither striking, fresh from
// a stroke, thrown open nor out of breath.
export function meets(e,p,cut,now,facing,random=Math.random){
 if(!footman(e)||e.danger||e.yield||e.surrendered||e.fled||e.leaving)return false
 const repeated=e.met===cut.zone&&now-e.metAt<2.5
 e.met=cut.zone;e.metAt=now
 if(facing<=.03||e.stun>now||e.open>now||e.brokenUntil>now||e.disarmed>now||e.wind||e.swung+.4>now&&!(e.covering>now))return false
 const skill=(lesser(e)||fighters[e.kind]).guard
 // A changed line was read as the first one.
 if(cut.changed)return random()<skill*.4
 return repeated&&!e.gentle||e.guard&&(!e.zone||e.zone===cut.zone)||random()<skill
}
// The guard comes up on the line, and the answer follows while the blade
// that was stopped is still out of the way.
export function answer(e,zone,now){
 e.guard=true;e.zone=zone;e.parrying=e.covering=now+.7
 if(e.gentle)return
 e.answers=now+1.4
 e.next=Math.max(now+.12,Math.min(e.next??now,now+.18))
}
// How well each finds the gaps in a coat, beside a sword. A bare hand has no
// edge or metal to grow with, so practice does that work for it.
const heftOf={waraxe:{base:1.2,grow:.004,wolf:1.3},boardingaxe:{base:1.3,grow:.003,wolf:1.1},maul:{base:1.15,grow:.007,wolf:1.2},
 spear:{base:1.4,grow:.008,wolf:1.3},hands:{base:2,grow:.022,wolf:1.3}}
// Named captains keep the coat they have always had.
function heft(p,e){
 const h=!e.boss&&heftOf[p.tool]
 return h?h.base*(1+(rank(p,gripTree(p.tool))-1)*(h.grow||0))*(e.kind==='wolf'?h.wolf??1:1):1
}
// The share of a hand blow that tells. A riposte into an opening counts for
// more than a cut that merely finds a way past sleeve and collar. Gear and
// skill already grow faster than anybody's health, so the share does not.
// A wolf that has chosen you is all fur and movement.
export function bladeShare(p,e,opening){
 const coat=e.kind==='wolf'&&!e.den&&e.target===p.id?.18:!footman(e)?0:e.danger?e.sailor?1:.69:(lesser(e)||fighters[e.kind]).coat
 // Somebody who has given up has also given up covering.
 return !coat||e.surrendered||e.yield?1:Math.min(e.danger?4:1,heft(p,e)*(opening||e.danger?coat:coat*(lesser(e)?.65:fighters[e.kind]?.glance??.65)))
}
// A maul is slow to lift twice. Somebody who has just seen one great swing of
// it is ready for the next: out from under it, or in underneath while it is
// still going up.
export function readsMaul(e,p,now){
 const seen=e.lifter===p.id&&e.lifted>now
 e.lifter=p.id;e.lifted=now+4
 return seen
}
// Had the worst of an exchange: back out of reach and get their breath.
export function giveGround(e,now,time){
 e.backoff=now+time;e.parrying=e.covering=now+time+.3
}
