import {commitCut,changeLine,caught,pattern,finish,clinch,wearGuard,glance,shotFactor} from './duel.js'
import {loadPenalty} from '../shared/armour.js'
import {practice,endPractice,teach,practiceGuard} from './practice.js'
import {raise,awaitingGuard} from './sword.js'
import {duelRules as r,canGuard,zones,zoneOf,offhand} from '../shared/duel.js'
import {detect,observed} from './concealment.js'
import {maxStamina,perk,hardy,reel,rally} from '../shared/growth.js'
import {forceOf,cutCount,edgeTree} from '../shared/fighting.js'
import {opponent,landed,defended,shotHit} from './fighting.js'
import {mark as companyTarget} from './clanWars.js'
import {bearingIce,iceHeight} from '../shared/ice.js'
import {musterPoint} from '../shared/clanWars.js'
import {crossWire,sheltered} from './tideWork.js'
import {coolCut,feedStone} from './stitches.js'
import {summitWind} from '../shared/grove.js'
import {launchSpell,spellBystander,spellHit,enemyCast,spellStop} from './magic.js'
import {flight} from '../shared/spells.js'
import {powerAt,regionTier,enemyPower} from '../shared/ladder.js'
import {refuge} from '../shared/encounters.js'
import {challengeAt} from './encounters.js'
import {siteBlocked,sitesNear,toLocal,toWorld} from '../shared/sites.js'
import {routePoints} from '../shared/settle/kit.js'
import {keepWatch} from './watch.js'
import {announce,bladeLength,bladeNear,lunge} from './blade.js'
import {boatTargets,swimAshore} from './getaway.js'
import {enlist,taken,passage,reoccupy} from './factions.js'
import {factionAt} from '../shared/factions.js'
import {warnSpell} from './citizens.js'
import {roadTargets,hitRoad,fright} from './wayfarers.js'
import {obstacle} from '../shared/cover.js'
import {incoming} from '../shared/exchange.js'
import {ropeWalk} from '../shared/lakeside.js'
import {slopeLesson} from '../shared/digging.js'
import {DAY} from '../shared/skies.js'
import {nightWatch,armCaptain,damageAgainst} from '../shared/heavy.js'
import {isNight as afterDark} from '../shared/talk.js'
import {remember,cameraRay,targetsAt} from './shotPose.js'
import {volley,tally} from '../shared/shot.js'
import {meet,timber,withdraw,inArc} from './sword.js'
import {footman,gentle,regroup,wolfSlip,meets,answer,bite,bladeShare,giveGround,readsMaul} from './footwork.js'
import {inFight,unseen} from './relief.js'
import {reaction,recoil,interrupt} from './reactions.js'
import {ballImpact} from '../shared/ballImpact.js'
import {eyes,posture,stature} from '../shared/posture.js'
import {contactHeight,edgeOf,gap} from '../shared/reach.js'
import {boatTrace,damageBoat} from './marine.js'
import {blow,away} from '../shared/fling.js'
import {under} from '../shared/bodies.js'
import {benefit} from '../shared/meals.js'
import {soak,damageShare,steady,breathing,dodgeShare} from '../shared/armour.js'
import {melee,isThrown,arms,arrows,edgeFactor,bowLike,campBlade} from '../shared/weapons.js'
import {obscured,placeField,onFire,landingHeight} from './field.js'
import {afflict} from './conditions.js'
import {interruptEating} from './kit.js'
import {breakFree} from './justice.js'
import {guarded} from '../shared/medicine.js'
import {dens,awake} from '../shared/greatBeasts.js'
import {cutsPainter} from './longCarry.js'
import {cutSilk} from './hollows.js'
import {decoy} from './borrowedStep.js'
import {hideDamage} from './greatBeasts.js'
import {teams} from '../shared/warAnimals.js'
import {hitAnimal,scatter,survey,tickHunt,leaveHunt,spring} from './hunt.js'
import {animalSpec,bodyHeight} from '../shared/hunt.js'
import {guns,isGun,bayonet,rounds,spare,loadTime} from '../shared/arms.js'
import {blows,choice,windUp} from '../shared/combat.js'
import {cylinder,arc,bowVelocity,looseArrow,bowRange,campObstacle,campPoint,costs,fighters,focusTime,gravity,shelter} from '../shared/combat.js'
import {campTask,coverSpots} from '../shared/campLife.js'
import {waypoint} from '../shared/bell.js'
import {outlawTick,ignite,cutRope,alarm,checkMorale,freePrisoner,spikeGun,tripChute} from './outlaws.js'
import {tickCaveEnemy} from './caves.js'
import {camps,marches,byRoad} from '../shared/marches.js'
import {distance,inside,structureCollision} from '../shared/rules.js'
import {unwalled} from '../shared/galleyDeck.js'
import {toShip as onPrize} from '../shared/galleyDeck.js'
import {hullPlan,deckLoads,shipOfDeck,loadHit} from '../shared/hullDeck.js'

// marches.js sets up the area with initCombat, sends sword and bow attacks and
// {type:'combat', move:'bash'|'dodge'|'attack'} here, and calls tickCombat once
// per 100 ms. Poses carry guard and aim. Dodge uses signed right and fwd
// inputs. Only enemies tagged wild belong to the encounter AI.
const {sin,cos,atan2,hypot,abs,min,max,PI}=Math
const emit=(game,kind,fields)=>game.emit({type:'combat',kind,...fields})
const point=(a,up=0)=>({x:a.x,y:a.y+up*eyes(a)/1.67,z:a.z})
const bearing=(a,b)=>atan2(a.x-b.x,a.z-b.z)
const dot=(a,b,angle)=>((a.x-b.x)*sin(angle)+(a.z-b.z)*cos(angle))/max(.001,distance(a,b))
const crew=game=>[...game.active.values()]
// Nobody strikes at somebody who is already lying down.
const standing=game=>crew(game).filter(p=>!p.down&&!game.away?.(p))
// Those an enemy on the ground can come after.
const exposed=(game,players)=>game.below?.size?players.filter(p=>!game.below.has(p.id)):players

// Only persistent results belong in the save. A guard edge, an arrow in
// flight, or an outstanding attack must never be inherited on reconnect.
export function initCombat(game){
  game.w.enemies=game.w.enemies.filter(e=>!e.shadow&&!e.trainer)
  delete game.w.sparring
  game.w.encounters??={}
  for(const c of camps)game.w.encounters[c.id]??={}
  // A reconnect must never take damage from a windup it couldn't see.
  for(const e of game.w.enemies){
    if(e.wild){
      if(e.kind==='archer'&&e.name==='Bowman')e.name=fighters.archer.name
      e.wind=0;e.target=0
      e.next=max(game.w.time+.85,e.next||0)
    }
  }
  game.ignite=onFire
  game.stun=stun
  game.hit=(...a)=>impact(game,...a)
  game.clearTo=(a,b)=>!obstacle(game,point(a,.48),point(b,.65))
  game.combat={stances:new Map(),contacts:[],shots:[],cuts:[],serial:0}
}
export function stance(game,p){
  const map=game.combat.stances
  p.stamina??=maxStamina(p)
  if(!map.has(p.id))map.set(p.id,{last:-10,guardAt:-10,ready:0,step:0,aimAt:null})
  const state=map.get(p.id),now=game.w.time
  if(p.stagger>now||p.disarmed>now){p.guard=p.aim=false}
  if(p.guard&&canGuard(p.tool)){
    if(!state.guard&&now>=state.ready){
      raise(p,state,now)
    }
    state.guard=true
  }else state.guard=false
  if(state.interrupted>now)p.aim=false
  if(!p.aim||!bowLike(p.tool)&&!isGun(p.tool))state.aimAt=null
  else state.aimAt??=now
  return state
}
const solid=(game,q)=>(game.buildsAt?.(q.x,q.z)||game.w.builds).some(b=>b.done&&(b.jetty||b.stage||abs(q.x-b.x)<20&&abs(q.z-b.z)<20)&&structureCollision(b,q,.09))
function bodyBlocked(game,q){
  return solid(game,q)||game.nodes.some(n=>abs(n.x-q.x)<1.45&&abs(n.y-q.y)<1.5&&
    !game.w.felled[n.id]&&distance(q,n)<(n.type==='pine'?.45:.88)*n.s)
}
// Sample construction and trunks along the actual line of fire. The ground
// ray uses the volumetric lattice, including player-cut tunnels and banks.
export function visible(game,a,b){
  // A player's own deck is a hand of cards. Only a ship's has a name.
  const A=point(a,a.beast?bodyHeight(a)*.77:1.41),B=point(b,b.beast?bodyHeight(b)*.77:1.19)
  if(a.deck?.id||b.deck?.id){
   if(a.deck?.id===b.deck?.id){
    const plan=a.deck.hull&&hullPlan(a.deck.hull,a.deck)
    if((plan?plan.unwalled:unwalled)(a.deck,b.deck))return true
    if(deckLoads(a.deck)&&abs(a.deck.y-b.deck.y)<=1.5)return false
   }
   return !obscured(game,a,b)&&!obstacle(game,A,B)&&!boatTrace(game.world,a,A,B)
  }
  return !obscured(game,a,b)&&!obstacle(game,A,B)
}
export function stun(e,now,duration){
  e.stun=now+duration
  if(e.beast)e.launch=e.running=0
  e.wind=0;e.follow=0
  e.guard=false
  e.next=e.stun+.22
  e.walk=0
}
// Wake a sleeping outlaw so they crouch out of the tent instead of snapping upright.
export function wake(e,now){
  if(e.act==='sleep'){
    e.wakeUntil=now+1.15
    e.act='wake'
    e.next=max(e.next||0,now+1.25)
  }else if(e.act&&e.act!=='wake')e.act=''
  e.lamp=false;e.load=false
}
// Whoever is hit wants to know by whom, and so does everybody at the fire.
function rouse(game,e,p){
  const now=game.w.time
  for(const o of game.w.enemies)if(o.group===e.group&&o.hp>0&&(o===e||distance(o,e)<17)){
    wake(o,now)
    o.sore=now+11;o.alert=now+11
    if(!o.target){o.target=p.id;o.next=max(o.next||0,now+(o===e?.5:.9))}
  }
}
// Hit twice in quick succession, anybody who wants to live gets a guard up,
// gives ground and then answers, rather than standing there for a third.
export function stung(e,now){
  const again=now-(e.stungAt??-9)<1.7
  e.stungAt=again?-9:now
  if(!again||!(e.hp>0)||e.beast)return
  e.covering=now+1
  riposte(e,now,.6)
}
// A blade stopped on a guard is an opening for whoever stopped it.
export const riposte=(e,now,soon)=>{e.next=max(now+.3,min(e.next??now,now+soon))}
// One of them at a time, and somebody new to it is given time to breathe.
export function impact(game,e,p,n,kind,at,force=0,gun,origin=p){
  if(e.submerged||e.trainer)return
  if(e.hp<=0)return
  // Only a guard close enough to step between them can take a blow.
  // A bash, a counter or a shot from behind gets past the shield.
  if(e.escort&&!e.yield&&!e.leaving&&kind!=='counter'&&kind!=='riposte'&&kind!=='ram'&&kind!=='smash'){
    const guard=game.w.enemies.find(o=>o.id===e.escort)
    if(guard&&guard.hp>0&&!(guard.stun>game.w.time||guard.open>game.w.time)&&distance(e,guard)<2.6&&dot(guard,p,guard.angle)>0){
      guard.braced=game.w.time+.19
      return impact(game,guard,p,n,kind,point(guard,1.15),force,gun,origin)
    }
  }
  if(e.casting&&n>0){delete e.casting;e.open=game.w.time+r.open}
  if(e.roadParty){
   const warning=at?.spell&&n>0&&warnSpell(game.world,game.world.active.get(p.id),e)
   if(warning)n=min(2,e.hp-1)
   const wound=reaction(e,p,at,n,kind,game.w.time,!!gun)
   if(gun)Object.assign(wound,ballImpact(e,origin,at,n,wound.part,gun))
   hitRoad(game.world,e,p,n,wound,kind,warning)
   emit(game,kind,{id:p.id,enemy:e.id,at,n,gun,wound,fatal:e.hp<=0})
   return
  }
  if(e.danger&&!e.surrendered&&!e.yield&&!e.leaving&&!e.fled){
    const head=kind==='head'||gun&&(at.part?at.part==='head':at.y-e.y>1.5*e.size)
    const gap=(gun||kind==='pierce')&&shotFactor(e,at)===r.joint||at.gap
    if(!gun&&p.tool==='maul'&&(kind==='heavy'||kind==='break'||kind==='cut'||kind==='counter')&&e.plate>0)e.plate=max(0,e.plate-r.hammerPlate)
    if(kind!=='ram'&&!gap)n=damageAgainst(e,n,dot(e,p,e.angle),head,game.w.time,kind,gun)
    if(!n){
      emit(game,'deflect',{id:p.id,enemy:e.id,at,gun})
      e.braced=game.w.time+.19
      if(gun&&e.danger==='marksman'&&!e.wind&&!e.shift)e.shift=game.w.time+.42
      if(!e.deck)rouse(game,e,p)
      return
    }
    if(head)stun(e,game.w.time,.85)
  }
  const wound=reaction(e,p,at,n,kind,game.w.time,!!gun)
  // A light cut does not turn aside a blow somebody has already begun.
  // Only a hand cut says how hard it was swung. Shots land as they always have.
  // A heavy one breaks a swing once. Somebody who has felt that sets their
  // feet, and the next few do not stop them either.
  const heavyHand=at.power&&footman(e)&&!e.danger,set=heavyHand&&e.steady>game.w.time
  if(heavyHand&&!set)e.steady=game.w.time+6
  const committed=e.wind&&(at.power===false||set)&&!wound.grave&&footman(e)
  const head=gun&&(e.danger?(at.part?at.part==='head':at.y-e.y>1.5*e.size):wound.part==='head')
  if(head&&distance(e,p)<9&&!e.beast&&!e.danger)n=max(154,n)
  if(gun&&!e.beast&&!e.contact){
    const now=game.w.time
    Object.assign(wound,ballImpact(e,origin,at,n,wound.part,gun))
    if(e.limpSide&&!(e.limp>now))delete e.limpSide
    if(!e.danger||head||e.open>now)recoil(e,wound,now)
    else{
      // A plate that stopped the ball returned above. Even a heavy
      // needs to recover his aim when a shot gets through.
      e.wound=wound
      if(wound.hard)stun(e,now,max((e.stun||0)-now,.14+.22*wound.ball))
    }
    if(wound.part==='leg'&&wound.hard){
      e.limp=max(e.limp||0,now+4+6*wound.ball)
      e.limpSide=wound.side
    }
    force*=wound.hard?.82:.25
  }else if(committed)e.wound=wound
  else if(!e.contact&&(!e.danger||head||e.open>game.w.time))recoil(e,wound,game.w.time)
  if(e.beast){
    if(teams[e.team]?.iron&&!(e.open>game.w.time)&&kind!=='smash'&&p.tool!=='maul')n=Math.max(1,Math.round(n*(kind==='pierce'?.34:.67)))
    if(kind==='pierce'&&bowLike(p.tool)&&!e.target&&!(e.flee>game.w.time)&&n>=35)n+=14
    if(at.mend&&e.den==='galebreaker'&&!e.pinned){
      e.pinned=true
      e.wind=e.launch=e.running=0
      e.open=e.next=game.w.time+3.8
      delete e.aim
      game.emit({type:'shoreHit',sound:'snap',at})
    }
    if(e.den&&!e.index)n=hideDamage(e,p,n,game.w.time,game,!gun&&!bowLike(p.tool)&&kind!=='pierce',at.mend?'mend':at.snout&&e.den==='longcarry'?'snout':at.spell||kind)
    if(!n&&(e.den==='borrower'||e.den==='longcarry'||e.den==='reddrummer'||e.den==='lasthatch'))return
    hitAnimal(game,e,p,n,p.tool==='knife'&&['cut','counter','heavy'].includes(kind))
    emit(game,kind,{id:p.id,enemy:e.id,beast:true,at,n,gun,head:head||undefined,wound,fatal:e.hp<=0})
    return
  }
  if(e.wild&&!e.deck&&p?.id&&!e.post)rouse(game,e,p)
  const {time}=game.w
  if(e.wild)wake(e,time)
  e.hitSide=sin(bearing(e,p)-e.angle)+(p.cutSide===-1?-.42:.42)
  if(e.wild){
    if(!e.wind)e.target=p.id
    if(e.post)e.sore=time+12
    e.alert=time+5
  }
  if(force&&e.wild){
    const d=max(.2,distance(p,e)),along=at.fling||wound.ball&&wound
    e.pushX=force*(along?along.x:(e.x-p.x)/d)
    e.pushZ=force*(along?along.z:(e.z-p.z)/d)
  }
  game.strike(e,p,n,kind)
  if(e.wild&&!gun&&(kind==='cut'||kind==='counter'))stung(e,time)
  if(e.danger&&!e.surrendered&&!e.yield&&!e.leaving&&!e.fled&&!e.lastStand&&e.hp>0&&e.hp<=e.full/3){
    e.lastStand=true;e.next=time+.65;e.follow=0
    let help=false
    for(const o of game.w.enemies)if(o.group===e.group&&o!==e&&o.hp>0&&!o.fled){
      help=true
      wake(o,time)
      o.target=p.id;o.alert=o.sore=time+12
    }
    game.msg(e.name+(help?' calls for help. Watch for a rush.':' is rushing you.'),'toll',p.id)
  }
  emit(game,kind,{id:p.id,enemy:e.id,at,n,gun,head:head||undefined,wound,fatal:e.hp<=0})
  if(e.hp<=0){
    // Seeing one of their own go down, the rest draw off and gather themselves.
    if(footman(e)&&e.group)for(const o of game.w.enemies)if(o!==e&&o.hp>0&&o.group===e.group&&footman(o)&&!o.danger&&!o.gentle&&distance(o,e)<9){
      giveGround(o,game.w.time,regroup)
      o.next=max(o.next||0,game.w.time+regroup)
    }
    if(e.danger&&nightWatch.some(c=>c.id===e.group)){
      game.w.encounters[e.group]={back:time+3*DAY}
      game.spoils({id:e.group,name:e.name,rank:3},p,{marks:42,goods:{ammo:5}})
    }
    const enc=e.group&&game.w.encounters?.[e.group]
    if(enc&&!e.beast){enc.losses=(enc.losses||0)+1;if(e.kind==='captain'||e.leader||e.command)enc.leaderDown=true}
    if(e.kind==='captain'){
      for(const ally of game.w.enemies){
        if(ally.hp>0&&ally.group===e.group)stun(ally,time,1.6)
      }
      game.msg(e.sailor?'Their captain is down  ·  The crew falter':e.deck?'Sergeant down  ·  The guards falter':'Captain down  ·  The bandits falter','toll')
    }
  }
}
// Somebody under the wheels. Whoever is hit once is out of the way of it for a
// moment, so that four wheels do not make four blows.
function trample(game,{p,ram:{ride,kind,way,speed,back}}){
  const now=game.w.time,book=game.combat.ridden??=new Map(),here=way.at(-1)
  for(const [k,t] of book)if(t<=now)book.delete(k)
  for(const e of opponents(game,p)){
    if(e.hp<=0||e.deck||e.boat||e.roadParty&&!e.foot||game.active.has(e.id)||abs(e.x-here.x)>12||abs(e.z-here.z)>12)continue
    const at=way.find(o=>abs(o.y-e.y)<1.5&&under(kind,o,e.x,e.z,.24));if(!at)continue
    const who=game.world?.watch?.contacts.get(e.id)?.t,key=who?.key??who?.id??e.id
    if(book.has(key))continue
    book.set(key,now+1.1)
    impact(game,e,p,blow(kind,speed),'ram',{x:e.x,y:e.y+.75,z:e.z,fling:{...away(at,back,e.x,e.z),v:speed,ride}},.3+.06*speed)
  }
}
function strike(game,cut){
  if(cut.ram)return trample(game,cut)
  const actor=game.world?.active?.get(cut.p.id)
  if(actor?.hushed)delete actor.hushed
  const {p,origin,step,bash,shove,pointed,power,weapon}=cut
  if(cut.cancelled||weapon&&p.tool!==weapon)return
  const arm=arms[weapon]
  const {w}=game
  if(game.active.get(p.id)!==p||game.away?.(p)||p.down||p.stagger>w.time||(pointed?!bayonet(p):!canGuard(p.tool))||p.hp<=0||!p.deck?.id&&distance(p,origin)>2.3)return
  if(caught(game,p,cut)){
    const state=stance(game,p)
    p.lastCuts=null;state.step=p.chain=0
    emit(game,'surface',{id:p.id,at:point(p,1.35),yaw:p.yaw,pitch:0,reach:1.1})
    game.msg('No room for the swing.','',p.id)
    return
  }
  if(!bash&&game.hunt&&cutSilk(game,p))return
  if(!bash&&game.world&&weapon!=='maul'&&weapon!=='hands'&&cutRope(game,p,edgeOf(weapon,p),visible))return
  // Swing a short fan out from the blade. There is some forgiveness beside
  // the hilt, but no locking onto foes behind the player or on another floor.
  const targets=[]
  let closing=false
  for(const e of opponents(game,p)){
    const d=distance(p,e),front=dot(p,e,-p.yaw)
    if(e.trainer&&e.trainer!==p.id||e.hp<=0||abs(p.y-e.y)>(e.den==='longcarry'?3.35:2.25)||front<(d<.85?-.28:step===2?.58:.44))continue
    const short=gap(p,e)-(bash?1.61:edgeOf(cut.hand||weapon,p))
    if(short>0&&(bash||e.den!=='longcarry'||!cutsPainter(e,p))){
      if(!bash&&short<1.35&&front>.84&&distance(origin,e)>d+.05)closing=true
      continue
    }
    // Do not sweep up a hare with a cut aimed at a swordsman.
    if(e.beast&&!e.target&&(front<.88||abs(p.pitch-atan2(e.y+contactHeight(e)*.9-p.y-1.61,d))>.48))continue
    if(weapon==='spear'&&front<.81)continue
    if(pointed&&front<.84)continue
    if(bash&&front<.56)continue
    if(!visible(game,p,e))continue
    const side=(e.x-p.x)*cos(p.yaw)+(e.z-p.z)*sin(p.yaw)
    targets.push({e,score:d-1.65*front-(weapon==='sword'&&!power?.38*side*(p.cutSide||1):0)})
  }
  // A captive beside a guard can be closer than the guard. Keep the
  // broad arc for the fight, but require a direct aim at a bystander.
  if(targets.length>1&&targets.some(({e})=>e.jobSpawn)){
    for(let i=targets.length-1;i>=0;i--){
      const {e}=targets[i]
      if(e.contact&&!game.world?.watch?.contacts.get(e.id)?.t.id&&dot(p,e,-p.yaw)<.965)targets.splice(i,1)
    }
  }
  // The last sample of a forward step may come in the next walk packet.
  // Allow one more tick, but repeat the entire range and visibility check.
  if(!targets.length&&closing&&!cut.waited){cut.waited=true;cut.at=w.time+.09;return}
  if(!targets.length&&(weapon!=='sword'||!perk(p,'narrowMiss'))){
    const s=stance(game,p)
    p.lastCuts=null
    if(weapon==='sword'){
      s.step=p.chain=0
      s.last=w.time
      game.cool.set(p.id,max(game.cool.get(p.id)||0,w.time+(power?.65:.44)))
    }
  }
  if(!targets.length&&game.world){
    if(!bash&&actor){
      const hint=slopeLesson(game.world.atlas,actor)
      if(hint)game.world.msg(hint,'',p.id)
    }
    emit(game,'surface',{id:p.id,at:point(p,1.48),yaw:p.yaw,pitch:min(-.17,p.pitch),reach:bash?1.6:edgeOf(weapon,p)})
  }
  targets.sort((a,b)=>a.score-b.score)
  if(!bash&&game.world)coolCut(game,p,targets[0]?.e,edgeOf(weapon,p),visible)
  const heavy=step===3
  const count=bash||cut.pair?1:cutCount(p,weapon,heavy)
  let struck=0
  for(const {e} of targets.slice(0,count)){
    const spar=e.spar===p.id,counter=(spar?e.exposed:e.open)>w.time
    const back=!spar&&dot(e,p,e.beast?-e.yaw:e.angle)<-.42,behind=weapon==='knife'&&back
    const tree=edgeTree(weapon),trained=opponent(game,p,e),attacking=!!e.wind
    const base=Math.round((pointed?27:cut.pair?arms[cut.hand].damage:weapon==='hands'?r.hands.damage:arm?.damage||(p.gear.steel?46:29))*edgeFactor(p,cut.hand||weapon)*(behind?2:1)*forceOf(p,tree||(weapon==='hands'?'unarmed':null)))
    const raw=base+(counter?(tree==='blade'&&perk(p,'bladePoint')||heavy&&tree==='hammer'&&perk(p,'maulPower')?base:18):power?19:heavy?10:0)
    let damage=bash?(shove?6:14):p.workshop?.edge>w.time?Math.round(raw*1.2):raw
    if(e.brokenUntil>w.time)damage=Math.ceil(damage*r.broken)
    if(cut.repeats>=2&&!counter)damage=Math.ceil(damage*r.glanceForce)
    if(e.trainer){
      if(cut.reply&&counter)endPractice(game,p,true)
      else emit(game,'deflect',{id:p.id,enemy:e.id,at:point(e,1.25)})
      continue
    }
    if(spar){
      sparHit(game,p,e,damage,bash?'shove':heavy||weapon==='maul'?'crush':weapon==='boardingaxe'||weapon==='waraxe'?'hook':cut.zone==='low'?'thrust':'cut',cut)
      continue
    }
    // Footmen read the blade. Captains in plate and beasts of the great
    // hunts hold the guard they chose.
    const foot=footman(e)&&!e.danger
    const at=point(e,e.beast?contactHeight(e):1.27)
    if(weapon==='sword'&&!e.beast){
      at.y=e.y+max(.57,min(1.61,1.34+sin(p.pitch||0)*1.58+(power?.16:0)))
      const offset=heavy?0:.26*(p.cutSide||1)
      at.x+=offset*cos(p.yaw);at.z+=offset*sin(p.yaw)
    }
    const hit=(n,kind,force)=>{
      const before=e.hp,s=stance(game,p)
      const effect=clinch(p,e,s,w.time,cut)||pattern(p,e,cut,w.time)
      // A finishing stroke on somebody whose guard is broken ends it.
      if(effect&&foot&&e.brokenUntil>w.time&&!e.boss)n=Math.max(n,e.hp)
      const gap=effect==='gap'
      if(gap)at.gap=true
      if(weapon==='hands')at.brawl=true
      impact(game,e,p,gap?Math.ceil(n*r.gap):n,gap?'counter':kind,at,force)
      if(e.hp===before)p.lastCuts=null
      if(effect&&e.hp<before&&!e.contact)finish(p,e,effect,w.time,stun)
      if(shove&&e.deck&&!e.boss&&!e.flagCaptain&&e.hp>0)e.shoved=true
      if(trained&&e.hp<before)landed(game,p,e,s,{...cut,attacking,back,counter,broken:kind==='break',second:++struck===2},stun)
    }
    // Take a wolf as it comes in, or after it has missed or been stopped.
    if(!bash&&e.kind==='wolf'&&!e.den&&e.target===p.id&&!e.wind&&!(e.open>w.time||e.stun>w.time)&&Math.random()<wolfSlip&&spring(game,e,p)){
      emit(game,'miss',{enemy:e.id,at:point(e,.6)});continue
    }
    if(bash){
      if(e.beast&&e.wind&&e.kind!=='wolf'){hit(damage,'smash');continue}
      stun(e,w.time,shove?.68:1.08)
      e.open=e.stun
      hit(damage,'smash',.84)
      continue
    }
    const held=e.guard&&!(e.covering>w.time)
    const guarding=!counter&&(foot?meets(e,p,cut,w.time,dot(e,p,e.angle)):e.guard&&!e.yield&&!e.surrendered&&!e.fled&&!e.leaving&&dot(e,p,e.angle)>.03)
    const matched=foot||!e.zone||e.zone===cut.zone
    const blocked=guarding&&matched&&!wearGuard(e,w.time,cut,true,stun)
    if(!guarding||!matched)wearGuard(e,w.time,cut,false,stun)
    if(guarding&&!matched&&!cut.changed&&cut.zone!=='low'&&weapon!=='maul')damage=Math.ceil(damage*r.glanceForce)
    // A man who has just had his head rung keeps his feet for a while.
    const steeled=!e.beast&&!e.boss&&(e.shaken>w.time||e.steady>w.time)
    if(blocked&&!steeled&&(power||!foot||held)&&(weapon==='boardingaxe'||weapon==='maul'||weapon==='waraxe')){
      e.shaken=w.time+5
      stun(e,w.time,weapon==='maul'?1.5:weapon==='waraxe'?.8:1.04)
      e.open=e.stun
      const through=Math.ceil((weapon==='maul'?damage:weapon==='waraxe'?Math.round(damage*.6):9)*bladeShare(p,e,counter))
      hit(through,'break',.26)
      continue
    }
    if(blocked&&weapon==='hands'&&heavy&&perk(p,'fistPalm')){stun(e,w.time,.85);e.open=e.stun}
    const bind=tree==='blade'&&step===2&&e.bleed?.until>w.time&&perk(p,'bladeBind')
    // Only a blow meant to break a guard goes through a footman's.
    if(blocked&&!(foot?power&&!steeled:heavy)&&!bind){
      const s=stance(game,p)
      p.lastCuts=null
      glance(p,s,w.time,r.glanceCost)
      emit(game,'deflect',{id:p.id,enemy:e.id,at,wood:e.kind==='vanguard'})
      e.braced=w.time+.19
      // Stopping a blade is being attacked all the same: the fire hears of it.
      if(e.wild&&!e.deck&&!e.post)rouse(game,e,p)
      if(foot)answer(e,cut.zone,w.time)
      else riposte(e,w.time,.45)
      continue
    }
    // One opening, one full blow: then they cover up and get out from under.
    if(counter&&!e.danger&&!e.den){
      e.open=0
      if(foot&&e.stun>w.time){e.stun=Math.min(e.stun,w.time+.3);e.next=w.time+1.9;giveGround(e,w.time,1.2)}
    }
    // A knife in the back finds nothing in its way.
    // The knife that follows is quick, and a great weight thrown at somebody
    // ready for it is half wasted. Both want the way open first.
    const unready=!foot||counter?1:cut.pair||power&&weapon!=='sword'?.65:weapon==='maul'?.75:1
    if(!behind)damage=Math.ceil(damage*bladeShare(p,e,counter)*unready)
    at.power=power
    if(!e.den&&weapon==='spear'&&(power||distance(p,e)>2.45)&&(e.wild||e.beast)&&!steeled){
      stun(e,w.time,power?1.24:.58);e.open=e.stun
      if(!e.beast)e.shaken=w.time+5
    }
    if(!e.den&&weapon==='maul'&&(e.wild||e.beast)&&(!e.wind||heavy)&&!steeled&&(e.beast||heavy||counter)){
      stun(e,w.time,heavy?1.36:.73);e.open=e.stun
      if(!e.beast)e.shaken=w.time+5
    }
    if(e.wild&&!arm&&weapon!=='hands'){
      if(heavy&&(!e.wind||power||!foot)&&(!e.plate||blocked)||!e.danger&&!e.wind&&e.kind!=='captain'&&e.kind!=='vanguard')stun(e,w.time,heavy?.66:.27)
    }
    const hp=e.hp
    hit(damage,counter?'counter':blocked?'break':heavy?'heavy':'cut',heavy?.41:.15)
    if(e.wild&&!e.contact&&e.hp<hp)feedStone(game,p,weapon)
  }
}
function fire(game,source,pos,v,life,damage,arrow,focused=false){
  const id=++game.combat.serial
  game.combat.shots.push({id,source,pos,v,life,damage,t:0,arrow,focused})
  emit(game,'arrow',{arrow,shot:id,id:source.id,pos,v,life,hostile:!!source.wild})
}
// Somebody else's arrow, sent to help: from a friend's rail, at whoever is
// giving them trouble.
export function cover(game,p,from,to,damage,boarding){
  const d=hypot(to.x-from.x,to.y-from.y,to.z-from.z),t=max(.12,d/27),lead=arc({x:0,y:0,z:0},{x:0,y:0,z:0},t).y
  const v={x:(to.x-from.x)/t,y:(to.y-from.y-lead)/t,z:(to.z-from.z)/t}
  // A clear target can still put a friend halfway along the flight.
  // Check the same swept arc as advance before the bowstring is loosed.
  if(boarding){
    let a=from
    for(let u=.1;u<t+.1;u+=.1){
      const b=arc(from,v,min(t,u))
      if(boarding.friends.some(q=>intercept(a,b,q)))return false
      a=b
    }
  }
  fire(game,{...from,id:p.id,ally:p.ally,coverGroup:boarding?.group,gear:{}},from,v,t+.5,damage)
  return true
}
function expend(p,state,now,cost){
  p.stamina=max(0,p.stamina-cost)
  state.rest=now+.74
}
function activeMove(game,p,state,a){
  const now=game.w.time
  const dodge=a.move==='dodge'
  if(!dodge&&(!canGuard(p.tool)||!p.guard||a.move==='bash'&&!perk(p,'roundGuard')))return
  if(dodge&&(p.y<-.28&&!p.cave||state.dodgeReady>now||state.bashUntil>now))return
  if(!dodge&&(state.bashReady>now||game.cool.get(p.id)>now))return
  const real=game.world?.active?.get(p.id),grabbed=dodge&&!!real?.justice?.grab
  const cost=costs[a.move]*(dodge?dodgeShare(p):1)
  if(grabbed&&p.stamina<cost)p.stamina=cost
  if(p.stamina<cost){
    if(!(state.warn>now)){
      game.msg('Recover stamina','',p.id)
      state.warn=now+1.5
    }
    return
  }
  if(dodge){
    if(!Number.isFinite(a.right)||!Number.isFinite(a.fwd)||abs(a.right)>2||abs(a.fwd)>2)return
    const len=hypot(a.right,a.fwd)
    const f=len>.12?a.fwd/len:-1,right=len>.12?a.right/len:0
    const x=sin(p.yaw)*f+cos(p.yaw)*right,z=-cos(p.yaw)*f+sin(p.yaw)*right
    // The burst uses the normal client collision solver. The server grants
    // only the first quarter second of evasion, never a new position.
    state.evadeUntil=now+.27
    state.dodgeReady=now+r.dodgeTime*(1+.42*loadPenalty(p))
    state.aimAt=null
    if(!perk(p,'looseWrist')){state.step=p.chain=0;p.lastCuts=null}
    game.combat.cuts=game.combat.cuts.filter(c=>c.p!==p)
    if(grabbed)breakFree(game.world,real)
    game.cool.set(p.id,max(game.cool.get(p.id)||0,now+.25))
    p.dodgeAt=now
    emit(game,'dodge',{id:p.id,x,z,r:right})
  }else{
    state.bashReady=now+2.3
    state.bashUntil=now+.44
    state.last=now
    state.step=p.chain=0
    game.cool.set(p.id,now+.49)
    game.combat.cuts.push({p,origin:point(p),at:now+.12,bash:true,weapon:p.tool,zone:'low',shove:a.move==='shove'})
    p.bashAt=now
    emit(game,'bash',{id:p.id})
  }
  expend(p,state,now,cost)
}
export function combatAction(game,p,a){
  if(!p||game.active.get(p.id)!==p||p.hp<=0||p.down)return
  const {w}=game,now=w.time
  const state=stance(game,p)
  if(game.away?.(p))return
  if(a.move==='practice')return practice(game,p,visible,a)
  if(p.practice&&!canGuard(p.tool))endPractice(game,p)
  if(p.disarmed>now&&a.move!=='dodge')return
  if(a.move==='escape'&&p.bound>now&&game.hunt)return cutSilk(game,p)
  if(a.move==='feint'&&!(p.stagger>now))return a.zone==null?withdraw(game,p,state,visible):changeLine(game,p,state,a.zone)
  if(a.move==='arrowKind'){
    if(!arrows.includes(a.k)||a.k!=='plain'&&!(p.goods[a.k]>0))return
    p.arrowKind=a.k
    return
  }
  if(a.move==='spar'&&!p.practice)return challenge(game,p,a.id)
  if(a.move==='free')return freePrisoner(game,p,a.camp)
  if(a.move==='spike')return spikeGun(game,p,a.camp)
  if(a.move==='chute')return tripChute(game,p,a.camp,impact)
  if(p.stagger>now&&!(a.type==='combat'&&a.move==='dodge'&&game.world?.active?.get(p.id)?.justice?.grab))return
  const power=a.move==='heavy',pointed=a.move==='bayonet'&&bayonet(p)
  if(a.type==='combat'){
    if(a.move==='dodge'||a.move==='bash'||a.move==='shove'){interruptEating(game.world,p,'act');return activeMove(game,p,state,a)}
    if(!power&&!pointed&&a.move!=='attack'&&a.move!=='pair'&&a.move!=='reload'&&a.move!=='throw')return
    interruptEating(game.world,p,'act')
  }
  if(game.cool.get(p.id)>now)return
  if(a.move==='pair'&&(!offhand(p)||!p.guard))return
  if(a.move==='throw'||isThrown(p.tool)){
    if(a.move!=='attack'&&a.move!=='throw'||!isThrown(p.tool)&&p.tool!=='spear'||!game.world)return
    return placeField(game,p,p.tool,{obstacle,opponents,intercept})
  }
  if(arms[p.tool]&&!p.gear[p.tool])return
  if(power&&!canGuard(p.tool))return
  if(isGun(p.tool)&&!pointed)return gunAction(game,p,state,a)
  if(a.move==='reload'||!pointed&&!bowLike(p.tool)&&!canGuard(p.tool))return
  if(state.interrupted>now&&bowLike(p.tool))return
  if(bowLike(p.tool)&&!p.gear[p.tool])return game.msg('Make a bow first  ·  C','',p.id)
  if(bowLike(p.tool)){
    const cross=p.tool==='crossbow',focused=state.aimAt!=null&&now-state.aimAt>=focusTime
    game.cool.set(p.id,now+(cross?arms.crossbow.delay:.64))
    state.aimAt=now
    if(game.loose?.(p,a.at))return game.emit({type:'swing',id:p.id,tool:p.tool,step:state.step})
    const lit=p.kindled>now
    if(lit)delete p.kindled
    const arrow=lit?'firearrow':arrows.includes(p.arrowKind)&&p.goods?.[p.arrowKind]>0?p.arrowKind:'plain'
    if(!lit&&arrow!=='plain'&&!--p.goods[arrow])p.arrowKind='plain'
    const {v,speed}=looseArrow(p,arrow,summitWind(game.w,game.t,p,now))
    const range=(cross?arms.crossbow.reach:bowRange)*(arrow==='hawkfeather'?1.6:1)
    fire(game,p,point(p,1.61),v,range/speed,Math.round((cross?focused?56:40:focused?35:21)*edgeFactor(p,p.tool)*(p.workshop?.edge>now?1.2:1)*forceOf(p,'marksman',true)),arrow,focused)
  }else{
    if(!commitCut(game,p,state,a,power,pointed,point(p)))return
    if(power&&p.tool==='maul')seenComing(game,p)
  }
  game.emit({type:'swing',id:p.id,tool:p.tool,step:state.step})
}
// Whoever on foot has seen this swing before does not stand and wait for it.
function seenComing(game,p){
 const now=game.w.time
 for(const e of game.w.enemies){
  if(!(e.hp>0)||e.target!==p.id||!footman(e)||e.danger||e.gentle||e.sailor||distance(e,p)>2.6)continue
  if(!readsMaul(e,p,now)||e.wind||e.brokenUntil>now||e.disarmed>now||e.yield||e.surrendered||e.fled)continue
  // Still reeling from the last one, all he can do is get out from under,
  // and he does not always manage it.
  const reeling=e.stun>now||e.open>now
  if(reeling&&Math.random()>=.7)continue
  if(reeling||Math.random()<.5){e.stun=e.open=0;giveGround(e,now,.8)}
  else{windUp(e,'cut',now);e.wind=now+(e.duration=.45);e.steady=now+1.2;announce(e,p,now)}
 }
}
// A body is a vertical cylinder swept against a segment each server tick.
// Test nearest contact first, even if multiple targets line up in one tick.
function intercept(a,b,target){
  if(target.swim&&target.bank)return cylinder(a,b,target,.41,.5,.08,1.06,target.angle)
  if(target.danger)return cylinder(a,b,target,.385*target.size*(target.width||1),.385*target.size*Math.sqrt(target.width||1),.08,1.9*target.size,0)
  if(!target.beast)return cylinder(a,b,target,.385,posture(target)===2?.93:.385,.08,posture(target)?stature(target):1.9,target.yaw||0)
  // Project into the animal's frame. A broadside and a head-on shot
  // should not present the same target. A standing bear exposes its chest.
  const {body:[r,l,height],head:[f,h,hr]}=animalSpec(target.kind),s=target.scale
  const up=target.kind==='bear'&&(target.warn||target.move==='maul'&&target.wind)
  const body=cylinder(a,b,target,(r+.045)*s,(up?.43:l)*s,height*.29*s,height*s*(up?1.52:1),target.yaw)
  const ahead=s*(up?.18:f),y=up?1.49:h
  const head=cylinder(a,b,{x:target.x+sin(target.yaw)*ahead,y:target.y,z:target.z-cos(target.yaw)*ahead},
    hr*s,hr*s,(y-hr)*s,(y+hr)*s,0)
  const first=head&&(!body||head.u<body.u)?{...head,snout:true}:body
  if(target.kind==='borrower'&&target.phase==='fly'){
    const fold=cylinder(a,b,target,2.17,.83,.66,1.14,target.yaw)
    return fold&&(!first||fold.u<first.u)?{...fold,mend:true}:first
  }
  if(target.kind!=='galebreaker'||target.pinned)return first
  // The middle finger carries the patch. Folded, it lies by the
  // shoulder. In a stoop it is a full arm's length beyond the wrist.
  const air=target.phase==='fly',side=air?3.67:1.72,front=air?0:.45
  const c=cos(target.yaw),u=sin(target.yaw)
  const at={x:target.x-c*side+u*front,y:target.y,z:target.z-u*side-c*front}
  const sail=cylinder(a,b,at,air?.82:.57,.73,air?.45:.81,air?3.12:2.69,target.yaw)
  return sail&&(!first||sail.u<first.u)?{...sail,mend:true}:first
}
// A held shot keeps its own damage and kind, never a client-supplied
// spell or target. Let walls and the wind take precedence over the catch.
function catchNote(game,q,shot,at){
  if(!q||!shot.source.wild||shot.gun||q.down)return false
  const p=game.world.active.get(q.id)
  if(!p||p.note||!awake(p,'holdnote',game.w.time))return false
  const {x,y,z}=shot.v
  p.note={arrow:shot.arrow,spell:shot.spell?.spell,damage:shot.damage,speed:hypot(x,y,z),life:shot.life,until:p.untilBlood}
  if(shot.spell)shot.spell.until=game.w.time
  emit(game,'stick',{shot:shot.id,at,ground:false})
  game.emit({type:'shoreHit',sound:'knock',at})
  return true
}
export function releaseNote(world,p){
  const q=p.travel,n=p.note,game=world.marches
  if(!q||!n||n.until<=world.w.time||q.aboard||q.deck||q.swim)return
  const pos=point(q,1.46),a=q.yaw,b=q.pitch,r=cos(b)*n.speed
  if(n.spell)launchSpell(game,q,n.spell,pos,{x:r*sin(a),z:-r*cos(a),y:n.speed*sin(b)},n.life,n.damage)
  else fire(game,q,pos,bowVelocity(a,b,n.speed),n.life,n.damage,n.arrow)
  delete p.note
  p.untilBlood=0
}
function advance(game,shot){
  const {w}=game,{life,source,pos,v,id}=shot
  if(!source.wild&&!source.ally&&(!game.active.has(source.id)||game.away?.(source)))return false
  const a=shot.spell?flight(shot.spell,shot.spell.start+shot.t):arc(pos,v,shot.t)
  shot.t=min(life,shot.t+.1)
  const b=shot.spell?flight(shot.spell,shot.spell.start+shot.t):arc(pos,v,shot.t)
  let hit=null,victim,turn
  // Cover from our rail belongs to this boarding fight. A friendly
  // contact entering the arc after release must never take the hit.
  const targets=source.coverGroup?game.w.enemies.filter(e=>e.group===source.coverGroup&&!e.surrendered):
    shot.spell?.spell==='light'?[]:source.wild?standing(game):opponents(game,source)
  for(const t of targets){
    if(shot.spread&&spellBystander(game,source,t))continue
    if(shot.spell&&(t.spar||!source.wild&&(game.active.has(t.id)||t.contact&&game.world.watch.contacts.get(t.id)?.t.friend)))continue
    if(t.hp<=0||source.wild&&!source.group?.startsWith?.('raid:')&&shelter(w,t))continue
    if(source.wild&&!shot.spell&&!shot.turned&&t.sideWind>w.time&&!t.swim&&!t.deck&&!t.row){
      const gust=cylinder(a,b,t,6,6,-4,6,0)
      if(gust&&(!turn||gust.u<turn.u))turn={...gust,by:t}
    }
    const q=intercept(a,b,t)
    if(q&&(!hit||q.u<hit.u)){hit=q;victim=t}
  }
  if(source.wild&&sheltered(game,a,hit||b)){
    if(shot.spell)shot.spell.until=w.time
    return false
  }
  const cargo=deckLoads(source.deck)
  if(cargo){
    const s=shipOfDeck(game.world.w.fleet,source.deck.id),end=hit||b
    if(s){
      const u=loadHit(cargo,{...onPrize(s,a.x,a.z),y:a.y},{...onPrize(s,end.x,end.z),y:end.y})
      if(u<=1){
        hit={x:a.x+u*(end.x-a.x),y:a.y+u*(end.y-a.y),z:a.z+u*(end.z-a.z),what:'w'}
        victim=null
      }
    }
  }
  if(shot.spell){
    const end=hit||b
    if(a.y>0&&end.y<=0){
      const k=a.y/(a.y-end.y),x=a.x+(end.x-a.x)*k,z=a.z+(end.z-a.z)*k
      if(game.t.water(x,z)){hit={x,y:0,z};victim=null}
    }
    const stop=spellStop(game,a,hit||b)
    if(!hit&&!stop&&shot.t<life)return true
    if(!stop&&catchNote(game,victim,shot,hit))return false
    if(!stop&&victim?.contact)emit(game,'stick',{shot:id,at:hit,ground:false})
    spellHit(game,shot,stop||hit||b,stop?null:victim,targets,defend)
    return false
  }
  // Change the course of the same shaft at the first edge of the wind.
  // Cover and a nearer hit still win. Never turn a spell or a friendly shot.
  if(turn&&(!hit||turn.u<=hit.u)&&!obstacle(game,a,turn)){
    const {x,y,z,by}=turn,d=hypot(x-by.x,z-by.z)||1
    const u=(x-by.x)/d,c=(z-by.z)/d,pos={x,y,z}
    const v={x:u*12-c*18,y:4,z:c*12+u*18}
    emit(game,'stick',{shot:id,at:pos,ground:false})
    Object.assign(shot,{pos,v,id:++game.combat.serial,t:0,life:.65,turned:true})
    emit(game,'arrow',{shot:shot.id,id:source.id,pos,v,life:shot.life,hostile:true})
    return true
  }
  const boat=!source.wild&&!source.ally&&!source.coverGroup&&boatTrace(game.world,source,a,hit||b)
  if(boat&&boat.s.key!==victim?.boat&&!obstacle(game,a,boat)){
    damageBoat(game.world,game.world.active.get(source.id),boat,shot.damage*.12,shot.arrow==='firearrow',shot.damage,true)
    emit(game,'stick',{shot:id,at:{x:boat.x,y:boat.y,z:boat.z},ground:true})
    return false
  }
  const stop=obstacle(game,a,hit||b)||(!victim&&hit)
  if(!hit&&!stop&&shot.t<life)return true
  if(!stop&&catchNote(game,victim,shot,hit))return false
  emit(game,'stick',{shot:id,at:stop||hit||b,ground:!!stop})
  if(shot.arrow==='firearrow'&&!source.deck&&!victim?.deck){
    const at=stop||hit||b,y=landingHeight(game,at)
    if(!stop&&hit&&victim?.kind==='quarrywarden')victim.dry=w.time+16
    if(y>0&&at.y-y<3)onFire(game,{...at,y},source.id)
  }
  if(!hit||stop)return false
  if(victim.spar===source.id)sparHit(game,source,victim,shot.damage*shotFactor(victim,hit,shot.arrow==='bodkin'),'arrow')
  else if(source.wild)defend(game,victim,source,shot.damage,'arrow',pos)
  else{
    const head=!victim.beast&&hit.y-victim.y>eyes(victim)*(victim.danger?victim.size:1)-.16&&shot.damage>21
    const armored=['vanguard','captain'].includes(victim.kind)
    const piercing=shot.arrow==='bodkin'||victim.bleed?.until>w.time&&perk(source,'shaftBreak')
    // A blade held up against a blade is no shield against what flies.
    if(!piercing&&victim.guard&&!(victim.parrying>w.time)&&dot(victim,pos,victim.angle)>0&&!head){
      emit(game,'deflect',{id:source.id,enemy:victim.id,at:hit})
      return false
    }
    const precise=head&&(!armored||shot.focused&&perk(source,'eyeSlot'))
    if(precise&&victim.wild)stun(victim,w.time,.52)
    if((shot.arrow==='broadhead'||shot.arrow==='hemlockarrow')&&(victim.beast||victim.wild))victim.bleed=shot.arrow==='broadhead'?{until:w.time+4.05,at:w.time+1,by:source.id}:{until:w.time+10.05,at:w.time+1,by:source.id,n:4}
    const far=distance(pos,hit)>=14,hp=victim.hp,trained=opponent(game,source,victim)
    impact(game,victim,source,Math.round(shot.damage*shotFactor(victim,hit,piercing))+(shot.arrow==='bodkin'&&(armored||victim.guard)?21:0)+(precise?23:0)+(far&&precise&&perk(source,'shaftFar')?shot.damage:0),precise?'head':'pierce',hit,.14)
    if(trained&&victim.hp<hp)shotHit(game,source,victim,hit,precise,far,stun)
  }
  return false
}
const damageKind=move=>move==='arrow'||move==='shot'?move:move==='crush'||move==='shove'?'blunt':move==='thrust'?'pierce':'cut'
function defend(game,p,e,damage,move,from=e,pending){
  const now=game.w.time,state=stance(game,p)
  if(game.away?.(p))return
  if(!pending&&now<state.evadeUntil){
    if(opponent(game,p,e))defended(game,p,e,state,move,'evade')
    emit(game,'evade',{id:p.id,enemy:e.id,at:point(p,1.1)})
    if(move!=='arrow'&&move!=='shot')e.open=now+.69
    return 'evade'
  }
  const front=pending?.front??dot(p,from,-p.yaw)
  if(!pending&&front>0&&move!=='shot'&&awaitingGuard(p,state,now)){
    game.combat.contacts.push({p,e,damage,move,from:point(from),front,time:now})
    return
  }
  const result=meet(p,state,now,move==='tines'?'hook':move,front,e,pending?.time),parry=result==='parry',block=result==='crack'
  if(e.trainer){
    if(result)emit(game,result,{id:p.id,enemy:e.id,at:point(p,1.32),from:point(from),move,master:state.master})
    return practiceGuard(game,p,e,result,state.master)
  }
  const armour=opponent(game,p,e)&&defended(game,p,e,state,move,result)
  const at=point(p,1.32)
  if(parry||result==='block'){
    emit(game,result,{id:p.id,enemy:e.id,at,blow:incoming(p,e,move,damage),from:point(from),move,master:state.master,zone:zoneOf(e),wood:timber(p,result)})
    if(parry&&move!=='arrow'){
      stun(e,now,1.22)
      e.open=e.stun
    }
    if((state.master||perk(p,'shieldReply'))&&parry&&move!=='arrow')impact(game,e,p,Math.ceil(r.answer*bladeShare(p,e,true)),'riposte',point(e,1.18),.22)
    return result
  }
  if(p.safe>game.w.time)return
  // Struck in the middle of your own swing: it lands deeper and stops you.
  const midSwing=!block&&footman(e)&&!e.gentle&&!e.sailor&&move!=='shot'&&move!=='arrow'&&(state.committed>now||now-state.last<.45)
  if(midSwing){damage*=1.7;p.stagger=max(p.stagger||0,now+.38*hardy(p));for(const c of game.combat.cuts)if(c.p===p&&!c.gun)c.cancelled=true}
  if(move==='crush'&&e.danger==='hammer'){reel(p,now,.9);p.stamina=0;p.guard=false}
  const stone=(e.beast||move==='arrow')&&awake(game.world?.active?.get(p.id),'stoneskin',now)
  const protection=1-soak(p,e.beast?'bite':damageKind(move))
  const pierce=dens[e.den]?.gift&&!e.index?(move==='crush'?.34:.18):e.danger==='blade'?(move==='thrust'?.75:e.lastStand?.52:.31):
    e.danger==='axe'?(move==='crush'||e.lastStand?.42:.2):
    e.danger==='marksman'?(move==='shot'?.75:e.lastStand?.6:0):0
  const share=(1-protection*(1-pierce))*(guarded(p,'pain')?.85:1)*(stone?.16:1)
  if(!block&&p.brokenUntil>now)damage*=r.broken
  if(!block&&move!=='shot'&&move!=='arrow'){
    const glancing=front>.1&&front<.6
    if(glancing)damage*=r.glanceForce
    if(glancing||move==='crush')glance(p,state,now,r.block)
  }
  const full=move==='shove'?6:damage,raw=full*damageShare(share),n=Math.ceil(full*damageShare(share*(block?.4:1)))
  // A clean bite lets her roll the vulnerable side away. A cracked
  // shield still checked the blow. The answering cast can always hit.
  if(!block&&e.target===p.id&&(dens[e.den]?.water||e.kind==='pineweaver'))e.rolled=now+1.6
  const wound=reaction(p,from,at,n,move,now,move==='shot')
  const braced=interrupt(game,p,wound)
  if(!braced&&!armour?.steady&&move==='shove'&&!steady(p))reel(p,now,.48)
  p.hp-=n;p.struck=now
  interruptEating(game.world,p,'hit')
  if(!block&&e.kind==='rattlesnake'&&move==='fang')afflict(game,p,'poison',22)
  p.fellBy=e.beast?'beast':move==='shot'?'shot':move==='arrow'?'arrow':'fight'
  if(!armour?.bound&&!block&&n>=(e.beast?15:19)&&(e.beast?e.kind==='wolf'||e.kind==='bear':['knife','cut','pair','thrust'].includes(move)))afflict(game,p,'bleeding',1)
  // One bandit archer in five dips the heads in water hemlock.
  if(!block&&move==='arrow'&&e.kind==='archer'&&!e.sailor&&e.id%5===2)afflict(game,p,'poison',34)
  emit(game,block?'crack':'hurt',{id:p.id,enemy:e.id,at,blow:incoming(p,e,move,block?Math.ceil(raw)-n:0),from:point(from),n,move,wound,fatal:p.hp<=0})
  if(p.hp<=0&&!game.fallen(p))game.rescue(p)
}

function ground(game,x,z,level=Infinity){
  const q={x,y:max(game.t.height(x,z),ropeWalk(game.t,game.w,x,z,level)),z}
  return q.y>.08&&!campObstacle(game.w,q,game.t)&&!shelter(game.w,q)&&!bodyBlocked(game,q)?q:null
}
export function place(game,c,i){
  // Spread out around the yard/beach instead of clumping inside the fire/tent ring.
  const fortSpots=[[2.2,3.4],[4.8,-2.8],[-2.2,-4.6],[5.2,1.6],[1.4,-5.4],[3.6,4.8]]
  if(c.fort&&fortSpots[i]){
    const at=campPoint(c,...fortSpots[i]),q=ground(game,at.x,at.z)
    if(q&&game.w.enemies.every(e=>distance(q,e)>.96)&&crew(game).every(p=>distance(q,p)>1.45))return q
  }
  for(let j=0;j<48;j++){
    const a=i*1.95+j*2.35+.6,r=(c.fort?3.4:2.55)+(i%3)*.85+j*.16
    const q=ground(game,c.x+r*cos(a),c.z+r*sin(a))
    if(q&&game.w.enemies.every(e=>distance(q,e)>.96)&&crew(game).every(p=>distance(q,p)>1.45))return q
  }
}
// Shared deterministic daily camp routine for marches, hideouts, coves, and Fort Mortice.
export function campRoutine(game,e,c,count,round=0){
  const now=game.w.time
  const plan=campTask(c,e.index,count,now,e.task,round,e.squad)
  if(plan.act==='sleep'&&plan.bunk){
    const bed=campPoint(c,plan.bunk.u,plan.bunk.v)
    bed.y=game.t.height(bed.x,bed.z)
    const dBed=distance(e,bed)
    if(dBed<.65){
      e.x=bed.x;e.z=bed.z;e.y=bed.y;e.angle=plan.angle
      e.act='sleep';e.walk=0;e.lamp=false;e.load=false;e.bunk=plan.bunk
      return
    }
    const entry=campPoint(c,plan.bunk.eu,plan.bunk.ev)
    const dest=dBed<2.1||distance(e,entry)<.75?bed:entry
    e.act='walk';e.lamp=false;e.load=false
    approach(game,e,dest,plan.speed)
    return
  }
  // If coming out of a tent after sleeping, step out through the doorway crouched.
  if(e.act==='sleep'&&e.bunk){
    const entry=campPoint(c,e.bunk.eu,e.bunk.ev)
    e.act='wake';e.wakeUntil=now+1.1
    approach(game,e,entry,1.4)
    return
  }
  if(e.wakeUntil>now){
    if(e.bunk){
      const entry=campPoint(c,e.bunk.eu,e.bunk.ev)
      if(distance(e,entry)>.5)approach(game,e,entry,1.45)
    }
    return
  }
  e.bunk=null
  const dest=campPoint(c,plan.u,plan.v)
  e.lamp=plan.lamp
  e.load=plan.load
  if(distance(e,dest)>.48){
    e.act=plan.act==='carry'||plan.act==='water'||plan.act==='sentry'?plan.act:'walk'
    approach(game,e,dest,plan.speed)
  }else{
    e.act=plan.act
    e.walk=0
    e.angle=plan.angle+(plan.act==='sentry'?.45*sin(now*.7+e.index):0)
  }
}
function roadsAtNight(game,players){
  const {w}=game
  for(const c of nightWatch){
    const id=factionAt(c.x,c.z),near=players.find(p=>!p.deck&&distance(c,p)<112&&!passage(game.world,p,id))
    const e=w.enemies.find(o=>o.group===c.id)
    const state=w.encounters[c.id]??={}
    if(game.world?.w.factions?.[id]?.gone||!near||!afterDark(w.time)&&(!e||players.every(p=>distance(p,e)>65))){
      if(e)w.enemies.splice(w.enemies.indexOf(e),1)
      continue
    }
    if(!e&&!(state.back>w.time)&&players.every(p=>distance(p,c)>55)&&!refuge(game.world,c)&&challengeAt(game.world,near,c.id)){
      const q=place(game,c,0)
      if(!q)continue
      const man={...q,wild:true,id:++w.serial,group:c.id,index:0,name:c.name,walk:0,wind:0,beat:0,next:w.time+1,angle:0}
      man.faction=id;armCaptain(man,c.role);w.enemies.push(man)
    }
    if(e&&e.hp>0){
      e.sore=w.time+2
      fight(game,e,c,players.filter(p=>!passage(game.world,p,id)))
      if(!e.target&&!(e.stun>w.time)){
        const f=Math.sin(w.time*.2)
        approach(game,e,{x:c.x+c.dx*f,z:c.z+c.dz*f},2)
      }
    }
  }
}
function encountersTick(game,players){
  const {w}=game,now=w.time
  for(const c of marches){
    const state=w.encounters[c.id]??={}
    // A settlement built over an outpost takes precedence over its scenery
    // and cannot leave invulnerable fighters trapped inside a hearth hall.
    if(state.retired)continue
    if(state.cleared&&state.back<=now&&!players.some(p=>distance(p,c)<195)){
      reoccupy(game,c,state)
      continue
    }
    if((game.buildsAt?.(c.x,c.z)||w.builds).some(b=>b.done&&abs(c.x-b.x)<20&&abs(c.z-b.z)<20&&inside(b,c,2.5))){
      state.retired=true
      w.enemies=w.enemies.filter(e=>e.group!==c.id)
      continue
    }
    const nearest=players.reduce((a,b)=>distance(a,c)<distance(b,c)?a:b)
    const range=distance(c,nearest)
    if(!state.discovered&&range<14){
      state.discovered=true
      game.msg(c.name+'  ·  Bandit camp','toll')
    }
    if(!state.spawned&&!(state.retry>now)&&range<102&&!refuge(game.world,c)){
      // Put the camp in place before the canvas comes into view. A crew
      // arriving in the middle of a fight waits for a hidden entrance.
      const joining=inFight(game,c)
      if(joining&&range<53){state.retry=now+3;continue}
      const start=w.enemies.length,round=state.round||0
      for(const [i,kind] of c.members.entries()){
        const plan=campTask(c,i,c.members.length,now,null,round)
        let q
        if(plan.act==='sleep'&&plan.bunk){
          const b=campPoint(c,plan.bunk.u,plan.bunk.v)
          q={x:b.x,y:game.t.height(b.x,b.z),z:b.z}
        }else q=place(game,c,i)
        if(!q||joining&&!unseen(game,q))break
        const {name,hp}=fighters[kind]
        const e={...q,id:++w.serial,wild:true,kind,group:c.id,index:i,name,hp,full:hp,
          gun:fighters[kind].gun,angle:plan.act==='sleep'?plan.angle:c.facing+Math.PI,walk:0,wind:0,next:now+1+i*.32,beat:0}
        enlist(game.world,c,e)
        e.tier=regionTier(c.x,c.z)
        if(!e.danger)e.weapon=campBlade(kind,e.tier,i)
        e.full=e.hp=Math.round(e.hp*powerAt(e.tier))
        if(plan.act==='sleep'){e.act='sleep';e.bunk=plan.bunk}
        w.enemies.push(e)
      }
      let want=c.members.length
      if(c.dog&&w.enemies.length===start+want){
        const at=campPoint(c,...c.dog),dq=ground(game,at.x,at.z)
        if(dq){want++;w.enemies.push({...dq,id:++w.serial,wild:true,beast:true,scale:.8,kind:'wolf',group:c.id,index:c.members.length,name:'Yard dog',hp:42,full:42,angle:c.facing+Math.PI,yaw:-(c.facing+Math.PI),walk:0,wind:0,next:now+1,beat:0})}
      }
      if(w.enemies.length===start+want){state.spawned=true;state.sent=0}
      else{w.serial-=w.enemies.length-start;w.enemies.splice(start);state.retry=now+5}
    }
    if(!state.spawned)continue
    const groupCrew=w.enemies.filter(e=>e.group===c.id&&e.hp>0)
    if(!state.cleared){
      checkMorale(game,c,groupCrew,state,now)
      const foe=groupCrew.find(e=>e.target)?.target
      if(c.bell&&(state.due||foe)){
        const target=players.find(p=>p.id===foe)||players[0]
        if(target)alarm(game,c,state,groupCrew,target,outlawOps)
      }
    }
    if(!state.cleared&&!groupCrew.some(e=>!e.fled&&!e.surrendered)&&!state.due){
      state.cleared=true;state.still=now+2.6;state.back=now+3*DAY
      taken(game,c,nearest)
      game.msg(c.name+' cleared  ·  Recover supplies by the fire','success')
    }
    const taker=state.cleared&&!state.looted&&!(state.still>now)&&range<2.3&&players.find(p=>
      distance(p,c)<2.3&&abs(p.y-game.t.height(c.x,c.z))<2.4)
    if(taker){
      state.looted=true
      game.spoils(c,taker)
    }
  }
}
function move(game,e,dx,dz,avoid=true){
  if(e.slow>game.w.time){dx*=.41;dz*=.41}
  const d=hypot(dx,dz)
  if(d<.01)return false
  // Probe a fan of steps on either side. Keep the successful side for the
  // next step, so an obstacle doesn't make a pursuing swordsman oscillate.
  const side=e.side||1
  // Most of the other watch is at another camp. Reject those bodies
  // before probing the ground or taking the length of the next stride.
  let x,z
  const collides=o=>{
    if(o===e||!(o.hp>0)||abs(o.x-x)>=.77||abs(o.z-z)>=.77)return false
    const d2=(o.x-x)**2+(o.z-z)**2
    return d2<.77**2&&d2<(o.x-e.x)**2+(o.z-e.z)**2
  }
  stride:for(const offset of avoid?[0,.52,-.52,1,-1,1.49,-1.49,1.8,-1.8]:[0]){
    const a=side*offset
    x=e.x+dx*cos(a)-dz*sin(a);z=e.z+dz*cos(a)+dx*sin(a)
    if(game.w.enemies.some(collides))continue
    for(const p of game.active.values())if(collides(p))continue stride
    // A raid uses the same walking surface and furniture as the town.
    // The broad shelter radius around a cottage includes the yard.
    const yard=game.yard
    if(yard&&yard.people.some(collides))continue
    const foot=yard?.feet.at(x,z)
    const q=e.battle?bearingIce(game.t,x,z)&&{x,y:iceHeight,z}:foot?foot.ok&&{x,z,y:foot.y}:ground(game,x,z,e.y)
    if(!q||abs(q.y-e.y)>.47||(e.people||e.jobSpawn)&&siteBlocked(x,q.y,z,game.w.sites))continue
    if(offset)e.side=Math.sign(a)
    e.walk=min(1,d*3.6)
    Object.assign(e,q)
    return true
  }
  return false
}
// Once a guard meets a wall, follow the residents' way round to the door.
// Keep the turns off the wire and abandon them if the quarry moves away.
const detours=new WeakMap()
function guardTurn(game,e,dest,speed){
  let route=detours.get(e)
  if(route&&distance(dest,route.end)>1.5){detours.delete(e);route=null}
  if(!route){
    const rate=min(1,speed*.1/max(.01,distance(e,dest)))
    const x=e.x+(dest.x-e.x)*rate,z=e.z+(dest.z-e.z)*rate
    if(!siteBlocked(x,e.y,z,game.w.sites))return dest
    const site=sitesNear(x,z).find(s=>s.settle&&!s.gone&&hypot(x-s.x,z-s.z)<=s.r)
    if(!site)return dest
    const way=routePoints(site,toLocal(site,e.x,e.z),toLocal(site,dest.x,dest.z))
    if(way.length<3)return dest
    route={end:{x:dest.x,z:dest.z},turns:way.slice(1,-1).map(([x,z])=>toWorld(site,x,z))}
    detours.set(e,route)
  }
  while(route.turns.length&&distance(e,route.turns[0])<.32)route.turns.shift()
  if(route.turns.length)return route.turns[0]
  detours.delete(e)
  return dest
}
export function approach(game,e,dest,speed,turn=true){
  if(e.post)dest=waypoint(e,byRoad.get(e.group),dest)
  else if(e.jobSpawn)dest=guardTurn(game,e,dest,speed)
  const d=distance(e,dest)
  if(d<.17)return
  const rate=min(d,speed*.1)/d
  if(turn)e.angle=bearing(e,dest)
  move(game,e,(dest.x-e.x)*rate,(dest.z-e.z)*rate)
}
// React to a visible habit only between attacks. A parry or dodge during
// the wind-up cannot change the move that was already shown.
export function readGuard(e,p,d,now){
  if(e.kind==='mauler')return e.beat%3===2?'shove':'crush'
  if(e.lastStand&&e.beat%2===0)return e.danger==='blade'?'crush':'thrust'
  if(e.danger==='axe')return e.beat%3===0?'crush':p.guard||e.beat%2?'shove':'pair'
  if(e.danger==='marksman')return e.beat%3?'pair':'thrust'
  if(e.danger==='blade')return e.move==='return'||e.move==='shot'?'thrust':'pair'
  if(e.command==='gate')return d>2.1?'thrust':e.beat%3===1?'crush':'shove'
  if(e.command==='keep')return e.move==='shot'||d>2?'thrust':e.beat%2?'feint':'pair'
  const base=choice(e)
  if(!e.beat||e.adapt>now)return base
  if(p.guard&&melee(p.tool)&&e.guarded+.65<now&&d<2.4){
    if(e.kind==='duelist'||e.kind==='archer')return 'feint'
    return e.kind==='mauler'||e.kind==='captain'?'crush':'shove'
  }
  if(d>1.85&&(p.reload||p.stamina<costs.block)&&e.kind!=='mauler')return 'thrust'
  return base
}
// Somebody waiting for a turn circles for a while, then stands and watches.
const waits=(e,now)=>(now*.4+e.index*.37)%1>.4&&footman(e)
function planAttack(game,e,p,d,clear){
  if(e.disarmed>game.w.time)return
  if(!p.guard)e.guarded=null
  else e.guarded??=game.w.time
  const now=game.w.time,archer=e.kind==='archer',bow=archer&&d>3.75
  const shot=e.gun&&!e.lastStand&&d>4&&d<shotReach(e,now)&&!(e.gunReady>now)
  const second=e.follow>now&&d<2.28
  // Having stopped a blade, answer it while it is still out of the way.
  const answering=e.answers>now&&!shot&&!bow&&!second
  let move=shot?'shot':bow?'arrow':second?e.second:answering?(e.beat%3===2?'thrust':'cut'):readGuard(e,p,d,now)
  // A raider has to be practised before drawing a guard with a false line.
  if(move==='feint'&&(e.gentle||e.kind==='bandit'&&footman(e)&&(e.tier||1)<5))move='cut'
  const range=shot?shotReach(e,now):archer&&!bow?1.78:fighters[e.kind].reach
  // No blow is begun from further off than it can land, step and all.
  const reach=shot||bow?range:min(range+(move==='thrust'?.42:0),bladeLength(e,move)+.6+lunge(move))
  // Yield the next opening to a different attacker. A blocked or
  // stranded ally can only hold the turn for six simulation steps.
  const rhythm=game.combat.stances.get(p.id)||stance(game,p)
  const yieldTurn=!second&&!answering&&rhythm.previous===e.id&&now<rhythm.pause+.6
  // Two of a band may press at once, far enough apart on any one person that
  // a guard can meet both. The others circle and wait for a turn.
  const due=now+(answering?fighters[e.kind].tell:blows[move][0])
  let pressing=0,crowded=false
  const foot=footman(e),quick=!foot||e.gentle
  for(const a of game.w.enemies){
    if(a===e||!(a.hp>0))continue
    if(a.target!==p.id){if(a.wind&&foot&&!e.battle&&a.group===e.group)pressing++;continue}
    if(a.wind){pressing++;if(quick||abs(a.wind-due)<.4)crowded=true}
    else if(yieldTurn&&a.next<=now&&!(a.stun>now)&&distance(a,p)<3.7)crowded=true
   if(pressing>1||crowded)break
  }
  const occupied=pressing>1||crowded||Object.values(game.w.tracks||{}).some(o=>o.wind&&o.target===p.id)
  const ready=d<reach&&clear&&(bow||shot||abs(e.y-p.y)<1.9)
  if(ready&&e.next<=now&&!occupied&&(!(rhythm.pause>now)||second||answering||pressing)){
    e.follow=0
    if(!second&&!shot&&!bow&&move!==choice(e))e.adapt=now+4.5
    windUp(e,move,now)
    if(answering){delete e.answers;e.wind=now+(e.duration=fighters[e.kind].tell)}
    else if(e.gentle)e.wind=now+(e.duration*=gentle.slow)
    if(!shot&&!bow)announce(e,p,now)
    if(e.kind==='mauler'&&move==='crush'){e.duration+=.24;e.wind+=.24}
    if(second)e.beat--
    aimAt(e,p)
    return null
  }
  if(now<e.swung+.42)return null
  e.guard=(e.covering>now&&!(e.open>now))||(e.flagCaptain||e.kind==='vanguard'||e.kind==='duelist'||e.kind==='captain'&&e.beat%2||e.kind==='outrider'&&e.beat%3===2)&&clear&&d<6&&(e.flagCaptain||now>=e.next-.48)&&!(e.open>now)
  if(e.guard)e.zone=zones[(e.beat||0)%zones.length]
  return {reach,occupied,ranged:archer||e.kind==='musketeer'}
}
function aimAt(e,p){
  e.angle=bearing(e,p)
  e.aimX=p.x;e.aimY=p.y+1.04;e.aimZ=p.z
}
function release(game,e,p,stats){
  const now=game.w.time
  if(e.battle&&p.battle){
    e.wind=0;e.next=now+3.5;e.swung=now
    if(distance(e,p)<stats.reach+.3&&!p.guard)game.strike(p,{ally:true},now-game.world.w.fleet.battle.start>185?stats.damage:2)
    return
  }
  const rhythm=stance(game,p)
  // A seasoned solo fighter can face three watches at once. Leave time
  // to lower the shield and draw breath, even at the top fighting rank.
  const alone=e.squad&&!e.deck&&!Array.from(game.active.values()).some(o=>o!==p&&o.hp>0&&!o.down&&distance(o,p)<32)
  const recovery=alone?p.stamina<40?1.85:1.1:e.squad?.35:footman(e)&&!e.gentle&&!e.danger?.8:1.6
  rhythm.previous=e.id
  e.wind=0;e.next=now+blows[e.move][1]*(e.kind==='duelist'?.76:e.kind==='mauler'?1.22:1);e.swung=now
  if(e.lastStand)e.next=now+.73
  if(e.kind==='mauler'&&e.move==='crush'){e.open=now+1.15;e.next=now+1.83}
  if(e.danger==='blade'&&e.move==='thrust'){e.next=now+1.75;e.open=now+.94}
  if(e.move==='shot'){
    if(e.danger==='marksman'){e.shift=now+2.6;e.open=now+1.25}
    if(e.limp>now)e.aimX+=sin(e.id*17+e.beat)*.68
    e.gunReady=now+guns[e.gun].rest
    emit(game,'report',{id:e.id,at:point(e,1.46),gun:e.gun,yaw:-e.angle,pitch:0})
    rhythm.pause=now+(alone?recovery:.55)
    // A long shot bites less, and a step spoils it as it does a near one.
    const far=distance(e,p)
    if(far<shotReach(e,now)+4&&distance(p,{x:e.aimX,z:e.aimZ})<(e.limp>now?.28:.74)&&visible(game,e,p))defend(game,p,e,Math.round((e.danger==='marksman'?52:22)*(1-.35*max(0,far-18)/57)),'shot')
    return
  }
  rhythm.pause=now+(e.move==='arrow'&&!alone?.5:recovery)
  if(e.move==='arrow'){
    const origin=point(e,1.48),dx=e.aimX-e.x,dz=e.aimZ-e.z
    const t=max(.2,hypot(dx,dz)/17)
    fire(game,e,origin,{x:(dx+(e.limp>now?sin(e.beat)*.9:0))/t,y:(e.aimY-origin.y)/t+gravity*t*.5,z:dz/t},1.19,stats.damage*enemyPower(e.tier))
    return
  }
  const crush=e.move==='crush',stab=e.move==='thrust',knife=e.move==='knife'
  if((stab||knife)&&!e.deck){
    const step=knife?.4:.48
    move(game,e,-sin(e.angle)*step,-cos(e.angle)*step,false)
  }
  if(!bladeNear(e,p,now)||distance(p,e)>(knife?1.74:e.kind==='archer'?1.95:stats.reach+.23)||abs(e.y-p.y)>1.92||
    !inArc(e,p)||!visible(game,e,p)){
    emit(game,'miss',{enemy:e.id,at:point(e,1.35)})
    return
  }
  const damage=e.shadow?6:e.danger==='hammer'?47:e.danger==='axe'?45:e.danger==='blade'?32:e.danger==='marksman'?(e.lastStand?44:39):knife?8:stats.damage+(crush?10:0)
  defend(game,p,e,damage*bite(e)*enemyPower(e.tier),e.move)
  if(footman(e)&&!e.danger&&Math.min(100,(e.stamina??100)+max(0,now-(e.rest??now))*r.recovery)<45)giveGround(e,now,.9)
  if((e.command==='gate'||e.danger==='axe')&&e.move==='shove'&&e.target===p.id&&!(now<e.open)){
    e.follow=now+1.42;e.second=e.danger==='axe'?'cut':'crush';e.next=now+.42
  }
  // A cutthroat follows a successful cut with the off hand at close
  // quarters. Parrying, dodging or backing off breaks the sequence.
  if((e.kind==='bandit'&&e.move==='cut'||e.move==='pair')&&e.target===p.id&&!(now<e.open)){
    e.follow=now+1.05;e.second=e.move==='pair'?'return':'knife'
    e.next=now+.46
  }
}
// The same head for people with an errand of their own: c.still is somebody who
// goes on with it as soon as there is nobody to fight.
export function fight(game,e,c,players){
  const {w}=game,now=w.time,stats=fighters[e.kind]
  if(e.wild&&!e.jobSpawn){
    players=players.filter(p=>!refuge(game.world,p,!!p.row)&&(distance(p,e)>48||challengeAt(game.world,p,c.id,!!e.target||e.hp<e.full)))
    if(!players.length){e.target=e.wind=e.walk=0;return}
  }
  if(e.surrendered){e.act='surrender';e.target=e.wind=e.walk=0;return}
  if(e.fled){
    e.wind=0;e.target=0;e.act='';e.lamp=false;e.load=false
    approach(game,e,{x:e.x+(e.x-c.x||1)*3,z:e.z+(e.z-c.z||1)*3},4.4)
    if(distance(c,e)>56&&unseen(game,e))w.enemies=w.enemies.filter(o=>o!==e)
    return
  }
  if(e.beast){
    e.walk=0;e.yaw=-e.angle
    if(now<e.stun)return
    const p=players.find(q=>q.id===e.target&&q.hp>0&&!shelter(w,q)&&distance(q,c)<42)||players.find(q=>q.hp>0&&!shelter(w,q)&&distance(e,q)<12&&detect(e,q,now,()=>visible(game,e,q),{range:12}))
    if(!p){
      e.target=e.wind=0
      const at=c.dog?campPoint(c,...c.dog):c
      if(distance(e,at)>1.2)approach(game,e,at,1.6)
      else e.angle=c.facing+Math.PI+.4*sin(now+e.id)
      return
    }
    if(e.target!==p.id){
      e.target=p.id;e.alert=now+9
      for(const o of w.enemies)if(o.group===e.group&&!o.target&&!o.fled&&!o.surrendered&&distance(o,e)<22){
        wake(o,now);o.target=p.id;o.alert=o.sore=now+10
      }
      game.emit({type:'outlaw',camp:c.id,key:'dog',at:{x:e.x,y:e.y,z:e.z}})
    }
    const d=distance(e,p);e.angle=bearing(e,p)
    if(e.wind){
      if(now>=e.wind){e.wind=0;e.swung=now;e.next=now+1.7;if(d<1.67&&bladeNear(e,p,now)&&visible(game,e,p))defend(game,p,e,10,'knife')}
    }else if(d>1.34)approach(game,e,p,5)
    else if(now>e.next){e.move='knife';e.duration=.54;e.wind=now+.54;announce(e,p,now)}
    return
  }
  const campState=w.encounters?.[c.id]
  if(!e.post&&campState?.runner===e.id&&!campState.silent&&!campState.rang&&e.target)return
  // A guard just got up stays up while he gives ground.
  e.walk=0;e.guard=e.covering>now&&!(e.open>now||e.stun>now)
  const y=game.yard?.feet.at(e.x,e.z).y??max(game.t.height(e.x,e.z),ropeWalk(game.t,w,e.x,e.z,e.y))
  if(!game.yard&&(y<.05||shelter(w,e)||solid(game,e))){
    const q=place(game,c,e.index)
    if(q&&unseen(game,q))Object.assign(e,q)
    e.wind=0;e.next=now+2
    return
  }
  e.y=y
  if(now<e.stun)return
  if(e.kind==='mauler'&&e.move==='crush'&&now<e.swung+1.15&&e.open>now)return
  // Eyes on the other, feet going back, until the breath returns.
  const from=e.backoff>now&&!e.wind&&players.find(q=>q.id===e.target)
  if(from){
    e.angle=bearing(e,from)
    if(distance(e,from)<2.9)move(game,e,sin(e.angle)*.16,cos(e.angle)*.16,false)
    return
  }
  if(e.retreat>now&&e.wound){
    const {x,z}=e.wound;e.angle=atan2(-x,-z)
    move(game,e,x*.24,z*.24);return
  }
  if(!e.wind&&!e.post&&!e.danger&&!e.jobSpawn&&e.wild){
    const shade=decoy(game,e,14)
    if(shade&&distance(shade,c)<15&&visible(game,e,shade)){
      e.angle=bearing(e,shade);e.walk=0
      if(!shade.row&&distance(e,shade)>1.65)approach(game,e,shade,3.2)
      return
    }
  }
  // Somebody shot at from outside the camp doesn't lose the shooter for
  // being a long way from the fire: a shot can carry beyond it.
  const allowed=p=>p&&p.hp>0&&distance(p,c)<(e.post?94:e.sore>now?165:14)&&(game.yard||!shelter(w,p))
  let p=players.find(q=>q.id===e.target)
  if(!allowed(p)||now>e.alert){e.target=0;e.wind=0;p=null}
  if(e.limp>now&&p&&distance(e,p)<1.69&&!e.wind){
    e.angle=bearing(e,p);move(game,e,sin(e.angle)*.11,cos(e.angle)*.11);return
  }
  if(e.kind==='archer'){
    const close=!!p&&distance(e,p)<3.75
    if(close&&!e.close){if(e.move==='arrow')e.wind=0;e.next=min(now+.3,e.next)}
    e.close=close
  }
  if(e.wind&&p){
    // Commit the bearing BEFORE contact. A roll, a sidestep or a sprint out
    // of the arc works even after a captain starts his overhead blow.
    if(e.wind-now>blows[e.move][2])aimAt(e,p)
    if(now+1e-6>=e.wind)release(game,e,p,stats)
    return
  }
  let best=p?distance(e,p)-2:Infinity
  for(const other of players){
    const d=distance(e,other)
    if(e.post||other===p||d>=best||!allowed(other)||d>24)continue
    if(!detect(e,other,now,()=>visible(game,e,other),{range:e.danger==='marksman'?24:13.2}))continue
    best=d;p=other
  }
  if(!p){
    if(e.challenged&&now>(e.challengeUntil||0)+1.5){e.challenged=0;e.challengeUntil=0;if(e.act==='warn')e.act=''}
    if(e.post||c.still||c.role)return
    const count=c.members?.length||1,round=w.encounters?.[c.id]?.round||0
    if(distance(c,e)>7||players.some(o=>distance(c,o)<65))campRoutine(game,e,c,count,round)
    return
  }
  // Sentry warning challenge at the edge of march/cove camps before aggro.
  if(!e.post&&!e.target&&!e.danger&&distance(e,p)>=10&&!(p.gunAt>now-1.6)&&!(p.cutAt>now-.6)&&!w.enemies.some(o=>o.group===e.group&&o.target)){
    if(e.challenged!==p.id){
      e.challenged=p.id;e.challengeUntil=now+2.6;e.act='warn';e.angle=bearing(e,p)
      game.emit({type:'outlaw',camp:c.id,key:'challenge',at:{x:e.x,y:e.y,z:e.z}})
      return
    }
    if(now<e.challengeUntil){e.act='warn';e.angle=bearing(e,p);return}
  }
  if(e.act==='sleep'){wake(e,now)}
  if(e.wakeUntil>now){
    if(e.bunk){
      const entry=campPoint(c,e.bunk.eu,e.bunk.ev)
      if(distance(e,entry)>.4)approach(game,e,entry,1.6)
    }
    return
  }
  if(e.act){e.act='';e.bunk=null}
  e.lamp=false;e.load=false
  if(e.target!==p.id){
    e.target=p.id;e.next=max(e.next,now+.46)
    for(const ally of w.enemies){
      if(ally.group===e.group&&!ally.target&&distance(ally,e)<12){
        wake(ally,now)
        ally.alert=now+4;ally.target=p.id;ally.next=max(ally.next,now+1.14)
      }
    }
  }
  const d=distance(e,p),clear=visible(game,e,p)
  if(clear){e.alert=now+3;observed(e,p,1,'seen',d,now)}
  e.angle=bearing(e,p)
  if(enemyCast(game,e,p,d,clear))return
  if(e.shift>now&&d>2&&!e.lastStand){
    const side=e.beat%2?1:-1
    move(game,e,cos(e.angle)*side*.35+sin(e.angle)*.31,-sin(e.angle)*side*.35+cos(e.angle)*.31)
    return
  }
  // Ranged march/cove fighters step behind camp cover while reloading or under fire.
  const isRanged=!!e.gun||e.kind==='archer'
  if(!e.post&&isRanged&&!e.wind&&d>5&&(e.gunReady>now||p.aim&&(isGun(p.tool)||bowLike(p.tool)))){
    if(!(e.coverUntil>now)){
      const spots=coverSpots(c,p).filter(q=>distance(q,e)>1.5&&distance(q,e)<14&&ground(game,q.x,q.z))
      e.coverUntil=now+2.2;e.cover=spots.sort((a,b)=>distance(a,e)-distance(b,e))[0]||null
    }
    if(e.cover&&distance(e,e.cover)>.6){approach(game,e,e.cover,3.2);return}
  }
  const action=planAttack(game,e,p,d,clear)
  if(!action)return
  const {reach,occupied,ranged}=action
  if(!clear||!ranged&&d>reach-.42&&(!occupied||d>3.5)||ranged&&d>reach){
    const rate=e.lastStand?4.9:e.danger&&d>4?4.25:e.command==='keep'&&e.move==='shot'?4.6:stats.speed
    // Count those ahead of this fighter. Sorting the same flank for
    // every member of a company multiplied the work at the first clash.
    let slot=0
    if(!ranged&&clear&&d>2.5&&d<12&&!e.lastStand&&!e.gun&&!e.beast&&!e.fled&&!e.surrendered){
      for(const o of w.enemies){
        if(o===e||o.hp<=0||o.target!==p.id||o.fled||o.surrendered||o.beast||o.gun||o.kind==='archer')continue
        if(e.faction&&(o.kind==='vanguard')!==(e.kind==='vanguard')?o.kind==='vanguard':o.id<e.id)slot++
      }
    }
    if(slot>0){
      const side=slot%2?1:-1,a=bearing(e,p)+side*(.85+.25*(slot>>1))
      approach(game,e,{x:p.x+sin(a)*max(2.1,d*.6),z:p.z+cos(a)*max(2.1,d*.6)},rate*(e.limp>now?.56:1)*(e.guard?.7:1),false)
    }else{
      // Under fire in the open, nobody walks at a gun in a straight line.
      let to=p
      if(d>12&&e.sore>now&&!ranged){
        const a=bearing(e,p)+PI/2,out=sin(now*1.9+e.id)>0?5:-5
        to={x:p.x+sin(a)*out,y:p.y,z:p.z+cos(a)*out}
      }
      approach(game,e,to,rate*(e.limp>now?.56:1)*(e.guard?.7:1),false)
    }
  }else{
    // Flank the guard, or fall back to shooting distance after a knife cut.
    const orbit=e.index%2?1:-1
    const back=(ranged&&d<6.7&&d>1.85?1.9:d<(e.covering>now?2.3:occupied?2.9:1.48)?1.17:0)
    const across=(occupied?waits(e,game.w.time)?0:1.54:e.kind==='duelist'?1.65:e.kind==='mauler'?.27:.72)*orbit
    // Circling tries one step: a blocked place in the ring is simply waited in.
    move(game,e,(cos(e.angle)*across+sin(e.angle)*back)*.1,
      (-sin(e.angle)*across+cos(e.angle)*back)*.1,!!back||!occupied)
  }
}
// The same fight on a floor that is going somewhere. Whoever owns the deck
// knows the way round it; this only knows when to strike.
export function duel(game,e,p,{gap,same,chase,shift}){
  const {w}=game,now=w.time,stats=fighters[e.kind]
  if(e.kind==='mauler'&&e.move==='crush'&&now<e.swung+1.15&&e.open>now)return
  if(e.retreat>now&&e.wound){shift(.14*e.wound.x,.14*e.wound.z);return}
  if(e.backoff>now&&!e.wind){e.angle=bearing(e,p);if(gap<2.9)shift(sin(e.angle)*.16,cos(e.angle)*.16);return}
  if(e.target!==p.id){e.wind=0;e.target=p.id;e.next=max(e.next,now+.5)}
  if(e.wind){
    if(e.wind-now>blows[e.move][2])aimAt(e,p)
    if(now+1e-6>=e.wind){
      if(e.move==='thrust')shift(-sin(e.angle)*.48,-cos(e.angle)*.48)
      release(game,e,p,stats)
    }
    return
  }
  const clear=same&&visible(game,e,p)
  if(clear)e.angle=bearing(e,p)
  const action=planAttack(game,e,p,gap,clear)
  if(!action)return
  const {occupied,reach}=action
  if(!clear||gap>reach-.42&&(!occupied||gap>3.2))return chase(stats.speed*(e.limp>now?.56:1)*(e.guard?.7:1))
  const across=(occupied?waits(e,now)?0:1.3:.6)*(e.index%2?1:-1),back=gap<(occupied?2.4:1.3)?1.1:0
  shift((cos(e.angle)*across+sin(e.angle)*back)*.1,(-sin(e.angle)*across+cos(e.angle)*back)*.1)
}
export const outlawOps={ground,approach,fight,defend,place,campRoutine,wake,sight:(game,a,b,h)=>!obscured(game,a,b)&&!obstacle(game,point(a,1.55),{x:b.x,y:b.y+h,z:b.z})}
function onIce(game,e,players){
  const world=game.world,b=world.w.fleet.battle
  if(!b||e.stun>game.w.time)return
  const target=players.find(o=>{
    const p=world.active.get(o.id)
    return p?.travel&&companyTarget(world,b,e,p)
  })
  const rival=target||b.age>60&&game.w.enemies.find(o=>o.battle&&o.battle.side!==e.battle.side&&o.hp>0&&o.battle.slot===e.battle.slot)
  if(!rival)return approach(game,e,musterPoint(b,e.battle,b.age),2.4)
  duel(game,e,rival,{gap:distance(e,rival),same:true,
    chase:speed=>approach(game,e,rival,speed),shift:(x,z)=>move(game,e,x,z)})
}
export function tickCombat(game){
  const {w,combat}=game,everyone=standing(game),players=exposed(game,everyone)
  for(const p of game.active.values())if(p.reload&&(p.down||game.away?.(p)))p.reload=null
  if(!everyone.length){
    combat.contacts.length=combat.cuts.length=combat.shots.length=0
    if(game.hunt)for(const p of game.active.values())leaveHunt(game,p.id)
    for(const e of w.enemies)if(e.wind){e.wind=0;e.next=w.time+.7}
    return
  }
  for(const id of combat.stances.keys())if(!game.active.has(id))combat.stances.delete(id)
  for(const p of everyone){
    const state=stance(game,p)
    if(p.spar&&!partner(game,p))endSpar(game,p)
    if(p.challenge?.until<w.time)p.challenge=null
    advanceReload(game,p)
    if(!(state.rest>w.time))p.stamina=min(maxStamina(p),p.stamina+(state.guard?.4:2.3)*rally(p,w.time)*(p.fed>w.time?1.35:1)*breathing(p)*(benefit(p,'breath')?1.3:1))
  }
  for(let i=0;i<combat.contacts.length;){
    const c=combat.contacts[i],{p,e}=c
    if(game.active.get(p.id)===p&&!p.down&&p.hp>0&&e.hp>0){
      if(!p.guard&&w.time+.001<c.time+r.lag){i++;continue}
      if(c.spar)sparHit(game,e,p,c.damage,c.move,c.cut,c)
      else defend(game,p,e,c.damage,c.move,c.from,c)
    }
    combat.contacts.splice(i,1)
  }
  if(game.hunt)survey(game,players)
  for(const cut of combat.cuts)if(cut.at<=w.time)strike(game,cut)
  combat.cuts=combat.cuts.filter(c=>c.at>w.time)
  combat.shots=combat.shots.filter(s=>advance(game,s))
  if(game.hunt){
    for(const e of [...w.enemies,...Object.values(game.hunt.animals)]){
      if(!e.bleed||e.hp<=0)continue
      const p=everyone.find(p=>p.id===e.bleed.by)
      if(!p||w.time>e.bleed.until)delete e.bleed
      else if(e.bleed.at<=w.time){
        e.bleed.at+=1
        impact(game,e,p,e.bleed.n||5,'pierce',point(e,bodyHeight(e)*.72))
      }
    }
    tickHunt(game,players,{stance,visible,defend})
  }
  // Everybody is down a mine: nothing goes on up here on their account.
  if(!players.length){
    for(const e of w.enemies)if(e.wind){e.wind=0;e.next=w.time+.7}
    return remember(game)
  }
  keepWatch(game,players,{duel,approach,move})
  encountersTick(game,players)
  roadsAtNight(game,players)
  outlawTick(game,players,outlawOps)
  const wires=w.fields?.some(f=>f.spell==='run')
  for(const e of w.enemies){
    if(e.move==='feint'&&e.wind&&!e.fromZone&&e.wind-w.time<=(footman(e)?fighters[e.kind].tell:.35)){
      e.fromZone=zoneOf(e);e.zone='low';e.feintAt=w.time
    }
    if(e.trainer){if(e.hp>0)teach(game,e,visible,defend);continue}
    if(e.rooted>w.time){e.walk=0;continue}
    if(e.hp<=0||e.contact||e.flight||e.shadow)continue
    if(e.bank){swimAshore(game,e,approach);continue}
    if(e.deck){game.onDeck(e);continue}
    if(e.cave){tickCaveEnemy(game,e,players,{duel,visible});continue}
    if(hypot(e.pushX||0,e.pushZ||0)>.012){
      move(game,e,e.pushX*.58,e.pushZ*.58,false)
      e.pushX*=.42;e.pushZ*=.42
    }
    if(!e.wild||e.post)continue
    if(e.battle){onIce(game,e,players);continue}
    if(wires)crossWire(game,e)
    const c=byRoad.get(e.group)||e.testCamp||e.handler&&{...dens[e.handler],id:e.group,radius:32,facing:0}||(e.jobSpawn&&{id:e.group,x:e.jobSpawn.cx,z:e.jobSpawn.cz,radius:e.jobSpawn.r||36,facing:0})
    if(c&&(fighters[e.kind]||e.beast)&&(e.sore>game.w.time||players.some(p=>distance(p,c)<70)))fight(game,e,c,c.faction?players.filter(p=>!passage(game.world,p,e.faction||c.faction)):players)
  }
  remember(game)
}

export function resetCombat(game,p){
  endPractice(game,p)
  for(const key of ['practice','zone','fromZone','feintAt','masterAt','finisher','finishAt','lastCuts','finishWind','finishedBy','finishedAt','pairAt','clinchAt','grappleAt','brokenUntil','knockedUntil','disarmed'])delete p[key]
  game.combat.contacts=game.combat.contacts.filter(c=>c.p.id!==p.id&&(!c.spar||c.e.id!==p.id))
  for(const e of game.w.enemies)if(e.wild&&e.target===p.id){
    e.wind=0;e.target=0
    e.next=max(game.w.time+.75,e.next||0)
  }
  p.stamina??=maxStamina(p)
  delete p.freeLight;delete p.freeHeavy
  delete p.bashAt;delete p.dodgeAt
  delete p.cutAt;delete p.chain;delete p.cutSide;delete p.replyAt;delete p.fakeAt
  p.reload=null;p.challenge=null;p.stagger=0;p.exposed=0
  if(p.spar)endSpar(game,p)
  p.aim=false
  p.guard=false
  game.combat.stances.delete(p.id)
  game.combat.cuts=game.combat.cuts.filter(c=>c.p.id!==p.id)
  game.combat.shots=game.combat.shots.filter(s=>s.source.id!==p.id)
}

// Only a reciprocal invitation makes a friend a target. Practice has its own
// score, so it cannot wound somebody for real or hand out loot and experience.
const partner=(game,p)=>{
 const q=game.active.get(p.spar)
 return q?.spar===p.id&&q.hp>0&&!q.down&&!game.away?.(q)&&distance(q,p)<40?q:null
}
function opponents(game,p){
 if(p.practice)return game.w.enemies.filter(e=>e.trainer===p.id)
 const q=partner(game,p)
 const targets=p.ally||!game.hunt?game.w.enemies:game.w.enemies.concat(Object.values(game.hunt.animals))
 const road=p.ally?[]:game.world?.traffic?.size?roadTargets(game.world,p):[]
 if(!p.ally&&game.world)road.push(...boatTargets(game.world,p))
 return road.length?targets.concat(road,q?[q]:[]):q?[...targets,q]:targets
}
function challenge(game,p,id){
 if(p.spar)return endSpar(game,p)
 const q=game.active.get(id),now=game.w.time
 if(!q||p===q||q.spar||q.down||q.hp<=0||distance(p,q)>12||!visible(game,p,q))return game.msg('Stand within 12 m of your friend.','',p.id)
 if(p.challenge?.id!==q.id||p.challenge.until<now){
  q.challenge={id:p.id,until:now+30}
  game.msg(p.name+' invites you to spar. Accept in the pause menu.','',q.id)
  return game.msg('Invitation sent to '+q.name+'.','',p.id)
 }
 for(const [a,b] of [[p,q],[q,p]]){
  a.challenge=null;a.spar=b.id
  stance(game,a).score=100
  game.msg('Sparring with '+b.name+'. End the bout in the pause menu.','',a.id)
 }
}
function endSpar(game,p,winner){
 const q=game.active.get(p.spar)
 for(const a of [p,q])if(a&&(a===p||a.spar===p.id)){
  a.spar=null;a.exposed=a.stagger=0
  game.msg(winner?winner+' won the bout.':'Sparring ended.','',a.id)
 }
}
function sparHit(game,p,q,n,move,cut,pending){
 if(partner(game,p)!==q)return
 const now=game.w.time,s=stance(game,q),at=point(q,1.3),from=point(p)
 const tell=(kind,n=0,wound)=>emit(game,kind,{id:q.id,enemy:p.id,at,from,n,move,wound,master:kind==='parry'&&s.master,wood:timber(q,kind)})
 if(!pending&&now<s.evadeUntil)return tell('evade')
 const front=pending?.front??dot(q,p,-q.yaw)
 if(!pending&&front>0&&move!=='shot'&&awaitingGuard(q,s,now)){
  game.combat.contacts.push({p:q,e:p,damage:n,move,cut,front,time:now,spar:true})
  return
 }
 const counter=q.exposed>now
 if(q.brokenUntil>now)n*=r.broken
 const result=!counter&&meet(q,s,now,move,front,cut||p,pending?.time),guard=result==='crack'
 if(result==='parry'||result==='block'){
  if(cut)p.lastCuts=null
  if(result==='parry'&&move!=='arrow'){reel(p,now,.75);p.exposed=now+r.open}
  if(s.master&&result==='parry'){
   const attacker=stance(game,p)
   attacker.score-=r.answer
   emit(game,'riposte',{id:q.id,enemy:p.id,at:point(p,1.18),n:r.answer})
   if(attacker.score<=0)endSpar(game,q,q.name)
  }
  tell(result);return emit(game,'deflect',{id:p.id,enemy:q.id,at,wood:timber(q,result)})
 }
 const hard=move==='crush'||move==='shove'||move==='hook'&&guard
 if(move==='hook'&&guard||move==='shove'&&!steady(q)){reel(q,now,.65);q.exposed=now+1.08}
 else q.exposed=0
 if(cut){
  const a=stance(game,p),effect=clinch(p,q,a,now,cut)||pattern(p,q,cut,now)
  if(effect)finish(p,q,effect,now,stun,true)
  if(effect==='gap')n*=r.gap
  if(!guard)glance(q,s,now,cut.weapon==='maul'?r.maul:r.glanceCost)
 }
 n=Math.ceil(n*damageShare(soak(q,damageKind(move))*(guard?.4:1)))
 s.score-=n
 const wound=reaction(q,p,at,n,move,now,move==='shot')
 interrupt(game,q,wound)
 tell(guard?'crack':'hurt',n,wound)
 emit(game,counter?'counter':hard?'heavy':move==='shot'||move==='arrow'?'pierce':'cut',{id:p.id,enemy:q.id,at,n})
 for(const a of [p,q])game.msg(q.name+' · '+max(0,s.score)+' / 100','',a.id)
 if(s.score<=0)endSpar(game,p,p.name)
}
export function advanceReload(game,p){
 const now=game.w.time,r=p.reload
 // Loading is a consequence of holding the gun. No single packet has to survive.
 const k=p.tool
 if(!isGun(k)||game.combat.stances.get(p.id)?.interrupted>now||!p.gear?.[k]||p.swim||p.row||p.ride||p.rung||p.stagger>now||p.sprintUntil>now||!spare(p)||rounds(p,k)>=guns[k].holds){
  if(r)p.reload=null
  return
 }
 if(!r||r.k!==k||!(r.start<=now&&r.end>r.start&&r.end-r.start<=loadTime(k)+.001)){
  // Only an empty gun fills itself. One with rounds left waits to be asked.
  if(rounds(p,k))p.reload=null
  else startLoading(game,p,k,now)
  return
 }
 if(r.end<=now)seat(game,p)
}
// A round goes in when the hand has finished with it, and is paid for then.
function seat(game,p){
 const {k}=p.reload,have=rounds(p,k),want=guns[k].holds-have
 let n=0
 while(n<want&&game.load(p))n++
 p.reload=null
 if(!n)return
 p.loaded={...p.loaded,[k]:have+n}
}
function startLoading(game,p,k,now){
 if(!spare(p))return game.msg('Carry Ammo to reload.','',p.id)
 p.reload={k,start:now,end:now+loadTime(k)}
}
// Settles whatever has just been fired.
export function letFly(game){
 const {combat}=game,due=combat.cuts.filter(c=>c.gun)
 if(!due.length)return
 combat.cuts=combat.cuts.filter(c=>!c.gun)
 for(const shot of due)discharge(game,shot)
}
function gunAction(game,p,state,a){
 const k=p.tool,g=guns[k],now=game.w.time,have=rounds(p,k)
 // Whoever fired has shown the shot already, and waits to hear that it was counted.
 if(a.move==='attack'&&Number.isSafeInteger(a.shot))p.shot=a.shot
 if(state.interrupted>now||!p.gear[k]||p.swim||p.row||p.ride||p.rung)return
 if(a.move==='reload'){
  if(!p.reload&&have<g.holds)startLoading(game,p,k,now)
  return
 }
 if(!have){if(!p.reload)startLoading(game,p,k,now);return}
 // With a round in the barrel the rest can wait.
 p.reload=null
 p.loaded={...p.loaded,[k]:have-1}
 p.gunAt=now
 // A little less than it takes, since no two messages travel equally fast.
 game.cool.set(p.id,now+g.delay*.7)
 const ray=cameraRay(p,a.sight,now)
 const steady=!!p.aim&&(!!ray||state.aimAt!=null&&now-state.aimAt>.16)
 // letFly() lets it go at once, when the people of a town have been put in its way.
 game.combat.cuts.push({p,gun:k,at:now,origin:point(p,1.61),yaw:p.yaw,pitch:p.pitch,...ray,steady,seed:Number.isSafeInteger(a.seed)?a.seed:Math.floor(Math.random()*2**31)})
}
// Nobody armed sleeps through a shot close by, or stands about while a ball
// goes past his ear: a miss is answered like a hit.
function heard(game,p,origin,yaw){
 if(p.ally)return
 const now=game.w.time
 for(const e of game.w.enemies){
  if(!e.wild||e.hp<=0||e.beast||e.post||e.deck||e.contact)continue
  const x=e.x-origin.x,z=e.z-origin.z,d=hypot(x,z),along=x*sin(yaw)-z*cos(yaw)
  if(d>45&&!(along>0&&d<150&&abs(x*cos(yaw)+z*sin(yaw))<4))continue
  wake(e,now);e.sore=e.alert=now+11
  if(!e.target){e.target=p.id;e.next=max(e.next||0,now+.7)}
 }
}
// How far off a long gun answers: further once its owner has been shot at.
const shotReach=(e,now)=>e.sore>now?min(75,guns[e.gun].range+20):e.danger==='marksman'?28:18
// One ray for every pellet, and each stops at the first thing it meets. Pellets
// that land on the same body count as one hit.
function discharge(game,shot){
 const {p,gun,origin,yaw,pitch,steady,seed}=shot,sighted=!!shot.poses
 if(game.active.get(p.id)!==p||game.away?.(p)||p.down)return
 const g=guns[gun],hits=new Map(),hitBoats=new Map(),skill=!!benefit(p,'aim')
 fright(game.world,origin)
 heard(game,p,origin,yaw)
 if(game.hunt)scatter(game,origin,52)
 const balls=volley(game,{gun,origin,yaw,pitch,steady,seed,skill,sighted},targetsAt(game,opponents(game,p),shot),
  {loose:intercept,boatAt:to=>boatTrace(game.world,p,origin,to)})
 for(const {wall,boat,e,hit} of balls){
  if(wall)ignite(game,p,wall,impact,defend)
  // Harbour boats have a key but no deck id. A shooter ashore has no id to match either.
  if(boat&&(p.deck?.id==null||p.deck.id!==boat.s.id)&&!(boat.s.type==='moored'&&p.aboard&&p.ship?.id===boat.s.id)){
   const previous=hitBoats.get(boat.s.key)
   hitBoats.set(boat.s.key,{boat,n:(previous?.n||0)+g.damage*.21*edgeFactor(p,gun)})
  }
  if(!e)continue
  const prev=hits.get(e),head=hit.part?hit.part==='head':e.beast?hit.snout:hit.y-e.y>1.5*(e.danger?e.size:e.spar?stature(e)/1.9:1)
  hits.set(e,{hit:prev?.head?prev.hit:hit,head:head||prev?.head,n:(prev?.n||0)+g.damage*shotFactor(e,hit)*edgeFactor(p,gun)*(1-g.fall*hit.u)*(head?1.6:1)})
 }
 emit(game,'report',{gun,id:p.id,at:origin,yaw,pitch,seed,steady,skill,sighted,...tally(balls)})
 for(const [e,{hit,n,head}] of hits){
  const worth=Math.round(n*forceOf(p,'marksman',true))
  if(e.spar===p.id){sparHit(game,p,e,worth,'shot');continue}
  if(e.wild&&!e.danger&&!dens[e.den]?.gift&&(e.beast||e.contact))stun(e,game.w.time,head?.85:.54)
  const hp=e.hp,trained=opponent(game,p,e)
  impact(game,e,p,worth,'pierce',hit,.2+.5*min(1,worth/100),gun,origin)
  if(trained&&e.hp<hp)shotHit(game,p,e,hit,head,distance(origin,hit)>=14,stun)
 }
 // A pellet through the planks may sink her. Settle wounds before the survivors swim.
 for(const {boat,n} of hitBoats.values())damageBoat(game.world,game.world.active.get(p.id),boat,n,false,n/.21)
}
