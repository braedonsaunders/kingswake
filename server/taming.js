// An encounter lasts until the two lose one another. No permanent pet or
// saved copy of a wild animal. A second walker can't claim the same animal.
import {posture} from '../shared/posture.js'
import {perk,learn} from '../shared/growth.js'
import {practice} from '../shared/life.js'
import {distance} from '../shared/rules.js'

const meetings=new WeakMap(),friends=new WeakMap(),met=new WeakSet()
function busy(q,now){
 const meeting=meetings.get(friends.get(q))
 return meeting&&now-meeting.last<=.35
}
function possible(q,e,pack){
 if(!perk(q,'openPalm'))return false
 if(e.kind==='hare'||e.kind==='fox')return true
 if(e.kind==='deer')return perk(q,'gentleStag')
 return e.kind==='wolf'&&perk(q,'wolfFriend')&&!pack.some(o=>o!==e&&o.kind==='wolf'&&o.hp>0&&distance(e,o)<20)
}
function gesture(game,e,q,refs){
 if(q.tool!=='hands'||posture(q)!==1||!(q.pitch<-.045)||game.hunt.feet.get(q.id)?.pace>.3)return false
 const d=distance(e,q)
 if(d>22||Math.cos(q.yaw-Math.atan2(e.x-q.x,q.z-e.z))<.975)return false
 return refs.visible(game,e,q)
}
export function tameAnimal(game,e,players,pack,refs,stride,hp){
 if(e.young||!['fox','hare','deer','wolf'].includes(e.kind))return false
 const now=game.w.time,old=meetings.get(e)
 // Avoid a second walk of the party unless somebody is offering a hand.
 if(!old&&!players.some(q=>q.tool==='hands'&&q.posture===1&&q.pitch<-.045))return false
 const alarm=e.hp<hp||e.target||e.wind||e.flee>now||e.hurt>now||
  players.some(p=>(p.gunAt>now-1.6||p.cutAt>now-.6)&&distance(e,p)<38)
 if(old&&(alarm||now-old.last>.35||!players.includes(old.q)||distance(e,old.q)>28||
   !e.tame&&!gesture(game,e,old.q,refs))){
  meetings.delete(e)
  if(friends.get(old.q)===e)friends.delete(old.q)
  delete e.tame
  return false
 }
 if(alarm)return false
 let m=old
 if(!m){
  const q=players.find(p=>!busy(p,now)&&gesture(game,e,p,refs)&&possible(p,e,pack))
  if(!q)return false
  m={q,start:now,last:now}
  meetings.set(e,m)
  friends.set(q,e)
 }
 const {q}=m
 m.last=now
 e.listen=now+.6;e.speed=0;e.yaw=Math.atan2(q.x-e.x,e.z-q.z)
 if(!e.tame&&now-m.start>=3){
  e.tame=q.id
  const p=game.world.active.get(q.id)
  if(!met.has(e))learn(game.world,p,'survival',practice.tame,'tame:'+e.id)
  met.add(e)
  game.msg('The '+e.kind+(perk(q,'shareTrail')?' will follow you.':' trusts you.'),'',q.id)
 }
 const d=distance(q,e)
 if(e.tame&&d>3&&perk(q,'shareTrail'))stride(game,e,e.yaw,Math.min(.5,(d-3)*.25))
 return true
}
