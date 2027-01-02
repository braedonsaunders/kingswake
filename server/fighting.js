import {learn,perk,maxStamina} from '../shared/growth.js'
import {edgeTree,gripTree,fightRates as rate} from '../shared/fighting.js'
import {heavyPiece,wornOf,bodyPlaces} from '../shared/armour.js'
import {costs,replyWindow} from '../shared/combat.js'
import {will} from '../shared/will.js'
import {passage} from './factions.js'

const {max,min}=Math
export const wind=(p,n)=>{p.stamina=min(maxStamina(p),p.stamina+n)}
export const spark=(p,n)=>{const w=will(p);p.will=min(w.max,w.now+n)}
// Decide before the wound. A captain can surrender on the same blow.
export function opponent(game,p,e){
 return !!(p?.growth&&game.world&&!p.ally&&e?.hp>0&&(e.wild||e.beast)&&!e.contact&&!e.roadParty&&!e.passenger&&!e.spar&&
  !e.friend&&!e.ally&&!e.calm&&!e.surrendered&&!e.yield&&!e.fled&&!e.leaving&&!e.placeAnimal&&!e.tame&&!e.team&&!e.testing&&
  !(e.faction&&passage(game.world,game.world.active.get(p.id),e.faction)))
}
function train(game,p,e,tree,n){
 const who=game.world.active.get(p.id)
 if(!who?.growth||who.growth!==p.growth)return
 // A new phase asks the hunter to learn a different attack.
 const phase=e.den&&!e.index?':'+(e.stage||0):''
 learn(game.world,who,tree,n,'fight:'+e.id+phase)
}
export function open(e,t,d=1.3){
 if(e.den&&!e.index)return
 e.open=max(e.open||0,t+d)
 e.guard=false
}
export function bleed(p,e,t,d=3,n=3,burn=false){
 if(e.den&&!e.index||e.bleed?.until>t&&(e.bleed.n||5)>n)return
 e.bleed={at:e.bleed?.at>t?e.bleed.at:t+1,by:p.id,until:t+d+.05,n,burn}
}
const slow=(e,t)=>{e.slow=max(e.slow||0,t+2.5)}
export const spoil=(e,t)=>{e.limp=max(e.limp||0,t+4)}
export function interruptFoe(e,t,stun){
 if(!e.den&&!e.danger&&!(e.stun>t))stun(e,t,.62)
}
export function landed(game,p,e,state,cut,stun){
 const {step,pair,counter,attacking,back,broken,bash,zone}=cut,t=game.w.time
 const k=cut.hand||cut.weapon
 const low=zone==='low',high=zone==='top'
 const heavy=step===3,tree=gripTree(k),edge=edgeTree(k),has=id=>perk(p,id)
 const killed=e.hp<=0,effort=(heavy?rate.heavy:rate.light)+(killed?rate.finish:0)
 if(bash){
  if(has('shieldEdge'))bleed(p,e,t)
  if(has('shieldKnee'))slow(e,t)
  return // An unopposed shove never trains defence.
 }
 if(tree)train(game,p,e,tree,effort)
 if(edge)train(game,p,e,edge,effort)
 if(pair)train(game,p,e,'dualWield',effort)
 if(tree==='oneHanded'){
  if(step===2&&has('shortRest'))state.rest=t
  if(counter&&has('drawBreath'))wind(p,costs.dodge)
  if(heavy&&has('backBeat'))state.dodgeReady=t
  if(counter&&has('steadyWrist'))state.brace=t+2
 }else if(tree==='twoHanded'){
  if(heavy&&has('longBreath'))state.rest=t
  if(heavy&&attacking&&has('plantFeet'))state.brace=t+2
  if(cut.second&&has('fullTurn'))wind(p,costs.dodge)
  if(killed&&has('haulBack'))state.dodgeReady=t
  if(killed&&has('secondWindCut'))p.stamina=maxStamina(p)
 }
 // Fists have no tree. The work of it counts a little towards the legs and back.
 if(k==='hands')train(game,p,e,'athletics',effort*.35)
 if(attacking&&has('bobWeave'))state.dodgeReady=t
 if(counter&&has('shakeItOff'))wind(p,maxStamina(p)/2)
 if(pair){
  if(e.bleed?.until>t&&has('twinHeel'))slow(e,t)
  if(has('crossEdge'))bleed(p,e,t)
  if(attacking&&has('twinTurn'))spoil(e,t)
  if(has('twinSlip'))state.dodgeReady=t
  if(has('twinBreath'))wind(p,costs.light)
  if(has('twinAnswer'))state.riposte=t+replyWindow
  if(has('twinDance'))state.freeLight=t+2
 }
 if(edge==='blade'){
  if(counter&&has('bladeBlood'))bleed(p,e,t)
  if(low&&has('bladeLeg'))slow(e,t)
  if(high&&has('bladeHand')||heavy&&has('bladeTurn'))spoil(e,t)
  if(heavy&&e.bleed?.until>t&&has('bladeSalt'))e.bleed.until=max(e.bleed.until,t+6)
 }else if(edge==='axe'){
  if(broken&&has('axeSplinter'))bleed(p,e,t)
  if(back&&has('axeHook'))slow(e,t)
  if(step===1&&has('axeBow'))spoil(e,t)
  if(low&&has('axeToe'))open(e,t)
  if(high&&has('axeSplit'))bleed(p,e,t)
  if(heavy&&has('axeBite'))bleed(p,e,t,6)
  if(!heavy&&attacking&&has('axeHalt'))interruptFoe(e,t,stun)
 }else if(edge==='hammer'){
  if(heavy&&has('maulDent'))open(e,t)
  if(!heavy&&has('maulShock')||broken&&has('maulSet'))spoil(e,t)
  if(low&&has('maulAnkle')||counter&&has('maulPin'))slow(e,t)
  if(counter&&has('maulRattle'))open(e,t,2.4)
 }
}
export function shotHit(game,p,e,at,head,far,stun){
 const t=game.w.time
 if(at.y-e.y<.8&&perk(p,'shaftLeg'))slow(e,t)
 if(at.y-e.y>=.8&&perk(p,'shaftArm'))spoil(e,t)
 if(!far&&perk(p,'shaftBleed'))bleed(p,e,t)
 if(head&&perk(p,'shaftOpen'))open(e,t)
 if(far&&perk(p,'shaftCatch'))wind(p,costs.dodge)
 if(!far&&e.wind&&perk(p,'shaftShock'))interruptFoe(e,t,stun)
 if(e.hp<=0&&perk(p,'shaftDraw'))game.combat.stances.get(p.id).dodgeReady=t
 train(game,p,e,'marksman',rate.shot+(e.hp<=0?rate.finish:0))
}
export function defended(game,p,e,s,move,result){
 const t=game.w.time,crack=result==='crack',evade=result==='evade',arrow=move==='arrow',shot=move==='shot'
 if(result&&!evade){
  train(game,p,e,'block',rate.guard)
  if(crack&&perk(p,'shieldSlip'))s.dodgeReady=t
  if(gripTree(p.tool)==='twoHanded'){
   if(result==='parry'&&move==='thrust'&&perk(p,'highGuard'))s.freeHeavy=t+3
   if(result==='block'&&perk(p,'lowGuard')){game.cool.set(p.id,t);s.recover=t}
  }
 }
 const coat=wornOf(p,'body')||bodyPlaces.map(at=>wornOf(p,at)).find(Boolean)
 if(!coat)return
 const heavy=heavyPiece(coat)
 train(game,p,e,heavy?'heavyArmor':'lightArmor',rate.armour)
 if(!heavy){
  if(!result&&p.sprintUntil>t&&perk(p,'lightFall'))s.dodgeReady=t
  if(!evade)return
  if(move==='cut'&&perk(p,'lightStep'))wind(p,costs.dodge)
  if(arrow&&perk(p,'lightDuck'))s.dodgeReady=t
  if(!arrow&&!shot&&perk(p,'lightSpin'))s.riposte=t+replyWindow
  if(perk(p,'lightCold'))p.chill=0
  if(p.wade>.1&&perk(p,'lightWake'))e.splashedUntil=t+5
  if(p.ills&&perk(p,'lightBind'))delete p.ills.bleeding
  if(shot&&perk(p,'lightSpark'))spark(game.world.active.get(p.id),15)
  if(move==='thrust'&&perk(p,'lightSlip'))s.freeLight=t+2
  if(move==='crush'&&perk(p,'lightDust'))spoil(e,t)
 }else if(crack||!result){
  if(arrow&&perk(p,'plateArrow'))wind(p,costs.light)
  if(shot&&perk(p,'plateShock'))spark(game.world.active.get(p.id),12)
  if(e.beast&&perk(p,'plateClaw'))slow(e,t)
  if(crack&&perk(p,'plateRing'))open(e,t)
  if(shot&&perk(p,'plateStep'))s.dodgeReady=t
  if(move==='thrust'&&perk(p,'plateThrust'))s.riposte=t+replyWindow
  if(crack&&perk(p,'plateAnswer'))s.freeHeavy=t+2
  return {steady:move==='shove'&&perk(p,'plateStand'),bound:perk(p,e.beast?'plateBite':'plateBind')}
 }
}
