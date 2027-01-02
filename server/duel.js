import {reel,hardy} from '../shared/growth.js'
import {heavyPiece,wornOf} from '../shared/armour.js'
import {duelRules as r,offhand,tempo,strokeCost,predictFinish,feintWindow,canSwitch,zones} from '../shared/duel.js'
import {arms,twoHands} from '../shared/weapons.js'
import {stature} from '../shared/posture.js'
import {impactTime,swingTime} from '../shared/reach.js'
import {grappleChance} from '../shared/fighting.js'
import {headroom,clearsRail} from '../shared/deckJump.js'
import {unwalled} from '../shared/galleyDeck.js'
import {hullPlan} from '../shared/hullDeck.js'
import {obstacle} from '../shared/cover.js'
const {min,max,sin,cos,hypot}=Math

export function commitCut(game,p,s,a,power,pointed,origin){
 const now=game.w.time,k=p.tool,hand=offhand(p),pair=a.move==='pair'
 if(pair&&(!hand||!p.guard))return
 const arm=pair?r.pair:k==='hands'?r.hands:arms[k]
 const reply=s.riposte>now&&!power&&!pointed
 const zone=pointed?'low':zones.includes(a.zone)?a.zone:a.side===-1?'left':a.side===1?'right':s.lastZone==='right'?'left':'right'
 const fast=!reply&&now-s.last<r.chain&&now<=s.recover+r.repeatGrace
 const repeats=fast&&s.lastZone===zone?min(r.repeatMax,(s.repeats||0)+1):0
 const cost=strokeCost(p,power,pair,reply,now,repeats,s)
 if(p.stamina<cost){
  if(repeats>1){reel(p,now,r.breakTime);p.brokenUntil=now+r.open;s.step=p.chain=0}
  return
 }
 delete s[power?'freeHeavy':'freeLight']
 p.stamina-=cost;s.rest=now+r.rest
 s.riposte=0;s.repeats=repeats;s.lastZone=zone
 s.step=p.chain=reply?1:power?3:pointed?1:now-s.last<=r.chain?s.step%3+1:1
 p.zone=zone
 if(pair)p.pairAt=now
 p.cutSide=zone==='left'?-1:zone==='right'?1:s.step===2?-1:1
 if(reply)p.replyAt=now
 if(power)p.heavyAt=now
 if(pointed||zone==='low'){p.thrustAt=now;p.reload=null}
 const pace=tempo(p,pair)
 const wait=(arm?(power?arm.power:arm.delay):power?.91:pointed?.71:.37)*pace
 const contact=reply?r.replyTime:(pair?r.pair.contact:k==='hands'?power?r.hands.heavy:r.hands.contact:impactTime(k,power))*pace
 p.finishWind=predictFinish(p,zone,pair,now+contact)
 s.last=p.cutAt=now
 s.committed=now+(power?contact+.1:min(.32,wait))
 // Account for the full visible stroke when detecting an immediate
 // repeat, even when the server accepts the next packet a little early.
 s.recover=now+(arm?wait:swingTime(k,power)*pace)
 game.cool.set(p.id,now+wait)
 game.combat.cuts.push({p,weapon:k,step:s.step,pointed,power,origin,at:now+contact,reply,zone,pair,hand:pair?hand:null,repeats})
 return true
}

export function changeLine(game,p,state,zone){
 const now=game.w.time
 if(!zones.includes(zone)||p.stamina<r.feintCost)return
 const c=game.combat.cuts.find(c=>c.p===p&&!c.cancelled&&!c.bash&&!c.gun&&!c.reply&&!c.pointed&&c.weapon===p.tool)
 if(!c||c.changed||zone===c.zone||c.at<=now||c.at-now>feintWindow(p)+.001)return
 if(!canSwitch(p,c.at-now))return
 p.stamina-=r.feintCost
 p.fromZone=c.zone;p.feintAt=now;c.changed=true
 c.zone=p.zone=state.lastZone=zone
 p.finishWind=predictFinish(p,zone,c.pair,c.at)
 if(zone==='left'||zone==='right')p.cutSide=zone==='left'?-1:1
}

// Counters and thrusts need little side clearance. A long sweep has to
// clear both the start of its arc and the path of the working end.
export function caught(game,p,c){
 if(!twoHands(c.weapon)||c.reply||c.bash)return false
 const d=p.deck,up=c.zone==='top',thrust=c.zone==='low'||c.weapon==='spear'
 const yaw=d?d.yaw:p.yaw,side=c.zone==='left'?-1:1
 const cross=thrust||up?0:1.45*side,fwd=thrust?-1.35:up?-.56:.39
 const x=sin(yaw)*fwd+cos(yaw)*cross,z=-cos(yaw)*fwd+sin(yaw)*cross
 if(d){
  const clear=d.hull?hullPlan(d.hull,d).unwalled:unwalled
  if(up&&headroom(d.hull,d)<.65)return true
  return !clear(d,{...d,x:d.x+x,z:d.z+z})||clearsRail(d,4*x,4*z,1.1)
 }
 const a={x:p.x,y:p.y+1.18,z:p.z}
 return !!obstacle(game,a,{x:p.x+x,y:p.y+(up?2.62:1.24),z:p.z+z})
}

// Only landed blows on the same target count. Resolve once per swing,
// even on sweeps. Resting, changing target or changing weapon starts over.
export function pattern(p,e,c,now){
 if(c.counted||!c.zone)return
 c.counted=true
 if(c.bash){p.lastCuts=null;return}
 const h=p.lastCuts
 const same=h&&h.id===e.id&&h.weapon===c.weapon&&h.at+r.chain>=now
 const effect=same&&predictFinish(p,c.zone,c.pair,now)
 const line={zone:c.zone,pair:c.pair}
 p.lastCuts={id:e.id,weapon:c.weapon,at:now,lines:same?[h.lines.at(-1),line]:[line]}
 return effect
}
export function finish(p,e,effect,t,stun,spar=false){
 p.lastCuts=null
 e.finishedBy=effect;e.finishedAt=t
 p.finisher=effect;p.finishAt=t
 if(e.hp<=0)return
 const duration=effect==='down'?r.down:effect==='disarm'?r.disarm:.54
 if(effect==='disarm')e.disarmed=t+duration
 if(effect==='down')e.knockedUntil=t+duration
 if(spar){
  reel(e,t,duration);e.exposed=t+r.open;e.guard=false
 }else if(!e.den&&!e.danger){
  stun(e,t,duration);e.open=e.stun
 }
 if(effect==='knockback'){
  const d=max(.1,hypot(e.x-p.x,e.z-p.z))
  e.pushX=r.knockback*(e.x-p.x)/d;e.pushZ=r.knockback*(e.z-p.z)/d
 }
}

// Recovery is evaluated on contact, so a distant camp costs no ticks.
export function wearGuard(e,t,c,blocked,stun){
 if(e.den||e.beast||e.contact||!e.wild)return
 const axe=c.weapon==='waraxe'||c.weapon==='boardingaxe'
 // A fist or the knife in the off hand hardly shifts a guard, and a hammer or
 // an axe wears one down hardest when a heavy blow is what it meets. Named
 // captains stand as they always have.
 const drain=e.boss?c.weapon==='maul'?r.maul:blocked&&axe?r.crush:blocked?c.power?r.crush:r.block:r.glanceCost:
  (blocked?c.power?c.weapon==='maul'?r.maul:r.crush:r.block:r.glanceCost)*(c.weapon==='hands'?.35:c.pair?.5:1)
 const left=min(100,(e.stamina??100)+max(0,t-(e.rest??t))*r.recovery)
 e.stamina=max(0,left-drain);e.rest=t+r.rest
 if(!e.stamina){
  if(e.brokenUntil>t)return
  e.brokenUntil=t+r.open
  // Once is a lesson. They come out of it with their wits and their breath.
  if(!e.boss)e.stamina=100
  stun(e,t,r.breakTime)
  e.open=e.brokenUntil
  return true
 }
}
export function glance(p,s,t,amount){
 p.stamina=max(0,p.stamina-amount*hardy(p));s.rest=t+r.rest*hardy(p)
 if(!p.stamina&&!(p.brokenUntil>t)){
  reel(p,t,r.breakTime);p.guard=false;p.brokenUntil=t+r.open;s.step=p.chain=0
 }
}
export function clinch(p,e,s,t,cut){
 if(p.tool!=='hands'||e.beast||e.danger||e.contact)return
 if(cut.shove){
  s.held=e.id;p.clinchAt=t
 }else if(cut.power&&s.held===e.id&&p.clinchAt+r.open>=t){
  delete s.held;p.grappleAt=t
  // The throw goes to the stronger. A weak one often squirms out of it.
  if(Math.random()<grappleChance(p))return 'down'
 }
}

// Work on the first point of intersection, before a projectile is
// collected or the body moves. Measure against the wearer's height.
export function shotFactor(e,at,piercing=false){
 if(e.beast||e.boat)return 1
 const height=e.danger?1.9*e.size:stature(e),y=(at.y-e.y)/height
 const plate=e.plate>0||e.kind==='vanguard'||e.kind==='captain'||e.worn&&heavyPiece(wornOf(e,'body'))
 if(plate&&(y>.785&&y<.842||y>.268&&y<.314))return r.joint
 if(at.part==='head'||y>.84)return 1
 if(at.part==='arm'||at.part==='leg'||y<.46)return r.limb
 return plate&&!piercing?r.plate:1
}
