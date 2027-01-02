import {legendary} from '../shared/legendParts.js'
import {loseHands,strikingPower,shareLoot,mess,handCall} from './shipHands.js'
import {shores} from '../shared/harbors.js'
import {customs} from './customs.js'
import {frozen,quarter} from './warrants.js'
import {ashore} from './expedition.js'
import {watchArrest} from './justice.js'
import {pastChain,territory} from '../shared/justice.js'
import {earnFitting,chaseStep,chaseAction,useFitting,chaseHit,floatHit,lostChase} from './seaPrizes.js'
import {pirateMap} from './drift.js'
import {answer,battleLoss,battleTows,pullLine,castaways} from './clanWars.js'
import {runCargo,inspectCargo} from './running.js'
import {watchBay} from './bayWatch.js'
import {hoist,passes,betray} from './colours.js'
import {onJobShipKill} from './jobs.js'
import {tickBridges} from './wayfarers.js'
import {impact as pierce} from './combat.js'
import {flotilla,beaten,escortOrders,escortHelm,watchWork} from './convoy.js'
import {quarterPrice,learn,rank,talent,muster,officer} from '../shared/officers.js'
import {anchorEscort} from './flotilla.js'
import {bundle,regionTier} from '../shared/ladder.js'
import {articles} from '../shared/anchorages.js'
import {piratePass} from './encounters.js'
import {refuge,harbourPeace} from '../shared/encounters.js'
import {recoverCrew} from './kitOut.js'
import {stoppedByChain,checkedAtWarren,warren} from '../shared/sluice.js'
import {nearPost,gateEnds} from '../shared/rovers.js'
import {callAt,carryPost} from './seaPosts.js'
import {strikeBattery,train} from './harbourBattery.js'
import {silent} from '../shared/harbourBattery.js'
import {landOf,manages} from '../shared/stores.js'
import {store,hold as cargoHold,pack,move} from './goods.js'
import {guns,isGun} from '../shared/arms.js'
import {roomKeys} from '../shared/workshop.js'
import {alongsideKeys,alongsideTargets,alongsidePrice,maxAffordSupply,alongsideLine} from '../shared/alongside.js'
import {spare} from '../shared/routes.js'
import {merchant} from '../shared/afloat.js'
import {boatById,whereAt,craft,day as seaDay,quaysNear} from '../shared/traffic.js'
import {escapeTime} from '../shared/marine.js'
import {reportCrime} from './reputation.js'
import {hitsPier} from '../shared/pierStrike.js'
import {barriers,fend,bruise,touching} from '../shared/fending.js'
import {nearbyGrove} from '../shared/grove.js'
import {bearingIce,iceState} from '../shared/ice.js'
import {weatherAt} from '../shared/skies.js'
import {watches as heights} from './watch.js'
import {ballast,aloft,spotOf,guest} from '../shared/flight.js'
import {freezeIn,leaveFloe} from './ice.js'
import {holdFast} from './iceLock.js'
import {throughIce,slowed} from '../shared/iceHull.js'
import {seenBy} from './season.js'
import {fitsPier,floatable} from '../shared/flotilla.js'
import {lowerBattery,lineHit,screen} from './warden.js'
import {warrantOrders,invited,exposed,reinforce,callOut,challenged,smallFry,provoke,spared,resting,lookOver,giveUp,breakOff,turnAway,landed} from './rovers.js'
import {tickPatrols,patrolOrders,pirateShot,huntPrize,rivals,waitingForCrew} from './patrols.js'
import {ringFloor} from '../shared/greatBeasts.js'
import {rankOf} from '../shared/orders.js'
import {visitingBenches,powderLearned,rebuild,yardBill,alloyNote,yardCity} from '../shared/shipTrades.js'
import {returnFittings} from './shipRooms.js'
import {shoalShot} from './deep.js'
import {awake as bloodAwake} from '../shared/greatBeasts.js'
import {guardBoom,ramBoom,fortHit,batteries} from './islandFort.js'
import {tickCoves,watchOrders,ring,taken} from './anchorages.js'
import {offerPrize,paroleOfficer,keepable,cutRune,sailPrize,register,commissionError,commission,prizeHull,vacant,westSlip,slipFor,untangle,moored,shipsOf,outside} from './flotilla.js'
import {steerTraffic,pilotCourse} from './rightOfWay.js'
import {swept} from '../shared/ram.js'
import {abandon,seaShot,tickWrecks,trafficNear,damageBoat} from './marine.js'
import {boatless,noShip} from '../shared/start.js'
import {release,takeStation,soundAhead,stations,pace,deckhand} from './stations.js'
import {shipLocal,safeAboard} from '../shared/cabins.js'
import {dutyOf} from '../shared/stations.js'
import {deckId,form,trainedGun} from '../shared/hullDeck.js'
import {toShip,toWorld} from '../shared/galleyDeck.js'
import {shipDeckId} from '../shared/deckFall.js'
import {marinePlaces} from '../shared/deckPeople.js'
import {crewKey} from '../shared/shipLife.js'
import {layDown} from './loot.js'
import {standOn} from './decks.js'
import {holdLimit,shipLoad,fits,burden} from '../shared/goods.js'
import {hitBy,wounded} from './together.js'
import {fleetPayFrom} from './banking.js'
import {give as credit,pay as debit,reward as award,exchange,captain,prize as splitPrize} from './goods.js'
import {emptyGoods} from './goods.js'
import {crowns} from '../shared/purse.js'
import {fitWatch,repairRate,maxWaypoints,sinkingTime,hulls,ammo,special,missing,priceOf,boardable,boardCheck,flagship,grapple,clashTime,crossing,beach,bearing,clamp,damp,defaults,design,direction,drive,estimate,fittings,knownKey,loadTime,maxDock,nearest,offset,orders,draught,channel,plot,burst,loft,volley,pi,range,sailing,specs,supply,tiedToPort,travelCredit,traverse,vessel,warpMax,wrap,beamOf} from '../shared/navy.js'
import {distanceKm,isPort} from '../shared/harbors.js'
import {harbours,harbour,mooring,isOwn,dockTarget,pierside} from '../shared/harbours.js'
import {inTurn} from './fairway.js'
import {castOff,comeIn,pose,free,canvasOf} from '../shared/pilotage.js'
import {gangway,atWheel,boardPoint} from '../shared/gangway.js'
import {crewDeck} from '../shared/crewDeck.js'
import {tickMagpies,minded,keepStation,run,spill,wing} from './magpies.js'
import {shotAt,struckGalley} from './galleys.js'
import {struckRaid} from './raids.js'
import {open as openChest,waitingAtRail} from './boarders.js'
import {hands,aboard,canTakeHelm,helmsman,give,wheel,signOff,leaveDeck,allAboard,mayTake,takeOut} from './mates.js'

const dt=.1
export const portOf=(world,id)=>world.atlas.ports.find(p=>p.id===id)||harbour(world.w.province,id)
// Every place a ship can be tied up: the towns on the chart, and those of one's own.
export const havens=world=>[...world.atlas.ports,...harbours(world.w.province)]
export const haven=(world,q)=>nearest(q,havens(world))
// What happens to a ship is news to everybody who sails in her.
const msg=(w,s,text,sound='')=>{w.msg(text,sound,s.id);if(s.id>0)for(const p of w.active.values())if(p.mate===s.id)w.msg(text,sound,p.id)}
const point=p=>Number.isFinite(p?.x)&&Number.isFinite(p.z)&&Math.abs(p.x)<100000&&Math.abs(p.z)<100000
// A ship whose people have all gone up to look at the lake is left alone.
// A ship whose captain has gone over the enemy's rail is still in the fight.
const combatants=w=>[...new Set([...w.active.values()].filter(p=>(!p.travel||p.travel.deck?.hull||(p.travel.swim||p.travel.fall)&&p.ship?.board&&range(p.travel,p.ship)<90)&&!p.soar).map(p=>p.ship))].filter(s=>s?.active&&s.hp>0)
// Look before taking the order as well as before each long stride.
function passageBlock(w,s){
 if(nearPost(s,210))return 'Get 210 m clear of the floating stop.'
 for(const o of w.active.values())if(o.ship!==s&&o.ship?.active&&range(s,o.ship)<160)return 'Leave 160 m between ships.'
 if(w.w.province&&w.atlas.source&&trafficNear(w,s).some(q=>range(s,q)<150))return 'Leave 150 m to passing boats.'
}
const danger=(w,s,r=300)=>w.w.fleet.enemies.some(e=>e.hp>0&&!e.quiet&&!e.struck&&(e.pie===undefined||e.roused)&&range(e,s)<r)
const closePort=(w,s)=>haven(w,s)
function fx(world,s,kind,data={}){
 const f=world.w.fleet
 f.events.push({n:++f.seq,t:world.w.time,id:s.id,kind,x:s.x,z:s.z,...data})
 if(f.events.length>60)f.events.shift()
}
// Old prizes and starting escorts could exist only in Ships. Check every
// captain, including passengers, but never count the unpaid auction sloop.
export function restoreShipyards({people,w}){
 const ws=w.workshop,v=w.province
 function checkRack(o){
  if(ws.blackPowder||!o)return
  if(Object.keys(o.rack||{}).some(k=>isGun(k)&&o.rack[k])||o.spares?.some(q=>isGun(q.key)))ws.blackPowder=true
  for(const key of roomKeys)for(const f of o[key]||[])checkRack(f)
 }
 for(const p of Object.values(people)){
  const owner=p.own||p.ship
  if(owner)owner.owned??=[]
  for(const s of [owner,...p.ships||[]]){
   if(!s)continue
   if(owner&&hulls[s.hull]?.cost&&!owner.owned.includes(s.hull))owner.owned.push(s.hull)
   if(s.powder||Object.values(s.plans||{}).some(d=>d?.powder))ws.blackPowder=true
   checkRack(s)
  }
  checkRack(p)
  for(const f of p.packedFittings||[])checkRack(f)
  for(const k in guns)if(p.gear?.[k]||p.reservedGear?.[k])ws.blackPowder=true
  if(owner){
   const held=[...owner.owned,...Object.keys(owner.plans||{})]
   if(!p.shipless)held.push(owner.hull)
   const tier=1+Math.max(1,...held.map(id=>hulls[id]?.tier||0))
   p.yardNotice='Ships and plans kept.'+(tier<=7?' Tier '+tier+' at '+yardCity(tier)+'.':'')
  }
 }
 for(const o of [...v.builds,...Object.values(v.hearths||{}),...Object.values(v.trunks||{})])checkRack(o)
 if(ws.blackPowder)ws.known.locks=true
}
export function initNavy(world,chart){
 world.atlas=chart
 world.helms=new Map()
 world.returning=new Map()
 const f=world.w.fleet??={seq:0,enemies:[],shots:[],wrecks:[],events:[]}
 f.mines??=[]
 // Old plans named a paint pot. Keep the nearest yard's colours on every
 // stored hull, including a prize or a wreck still visible on the lake.
 const old={dawn:'human',ox:'human',night:'dwarf',fog:'elf',flame:'orc',crow:'orc'}
 // Older working boats shared one book of designs. Preserve the actual
 // ships separately even when two now use the same lines.
 const key=k=>k==='launch'||k==='alligator'?'tug':k
 function restore(s){
  if(!s?.hull&&!s?.fit)return
  if(s.hull)s.hull=key(s.hull)
  s.fit={...defaults,...s.fit}
  if(Object.hasOwn(old,s.fit.paint))s.fit.paint=hulls[s.hull]?.steam?'dwarf':old[s.fit.paint]
  if(s.plans?.heron)s.plans.heron.hullVersion??=1
  for(const plan of Object.values(s.plans||{}))restore(plan)
 }
 function keep(s,was){
  s.hullVersion=1
  if(hulls[s.hull].tier>=5)s.powder=true
  // The new watch may be larger. Keep the number of missing hands, so a
  // fully crewed launch does not wake up with four of eighteen at work.
  const before={heron:10,scow:8,barge:8,gunscow:18,crown:28,launch:4,tug:8,alligator:6}[was]
  if(before&&s.crew>0)s.crew=Math.min(specs(s).hands,s.crew+hulls[s.hull].hands-before)
  s.oldSpeed={swift:17,mackinaw:19.5,trader:15.6,schooner:25,launch:20.6,brig:19}[was]||hulls[s.hull].speed
  if(was==='launch'||was==='alligator'){
   s.oldTurn=was==='launch'?53:40
   s.oldDraft=was==='launch'?.65:.7
  }
 }
 for(const p of Object.values(world.people||{})){
  for(const s of [p.ship,p.own,...p.ships||[]]){
   if(!s)continue
   const was=s.hull
   restore(s)
   // Move the whole saved fleet before anyone signs in. An occupied deck
   // keeps its local feet and heading, even down in the hold.
   if(s.hull==='crown'&&!s.active&&!s.waiting&&!s.pilotage&&!s.eta){
    const port=portOf(world,s.port)
    if(port){westSlip(world,s,port);reberth(world,p,s,port,true)}
   }
   if(s.hullVersion||!was)continue
   keep(s,was)
   // Two different working boats in a pre-fleet book may now share a
   // design. Give each its own berth before normalising the plan keys.
   if(s===(p.own||p.ship)&&!p.ships)register(world,p,{was,key,keep})
   if(s.owned)s.owned=[...new Set(s.owned.map(key))]
   if(s.plans)s.plans=Object.fromEntries(Object.entries(s.plans).map(([k,v])=>[key(k),v]))
   const h=specs(s)
   if(s.hp>0)s.hp+=Math.max(0,h.hp-(s.rating||s.hp))
   s.rating=h.hp
   if(!p.shipless)p.newKeels=true
  }
 }
 for(const e of f.foundering||[])restore(e)
 for(const e of f.enemies){restore(e);e.western??=e.x< -20000;e.fouled??=0;reinforce(e)}
}
function reberth(world,p,s,port,restore=false){
 const q=s===p.ship&&p.travel,old={x:s.x,z:s.z,yaw:s.yaw}
 let at=lie(world,port,s)
 if(restore){
  // Another saved hull may already occupy the new water. Use the same
  // outside mooring as a ship displaced from a full yard.
  const neighbours=[]
  for(const [,o] of shipsOf(world))if(o!==s&&!o.eta&&(!o.active||o.anchor)&&range(o,at)<65)neighbours.push({...specs(o),x:o.x,z:o.z,yaw:o.yaw})
  const blocked=touching(barriers(world.atlas,at,35,world.w.province.builds,neighbours),at,specs(s),at.yaw)
  if((blocked||!fitsPier(world.atlas,port,s))&&outside(world,s,port))at={x:s.x,z:s.z,yaw:s.yaw}
 }
 if(q?.aboard||q?.gang){
  const yaw=at.yaw-old.yaw,feet=offset({...at,yaw},q.x-old.x,q.z-old.z)
  Object.assign(q,feet,{yaw:q.yaw+yaw})
 }
 Object.assign(s,at)
 if(q?.gang){
  const g=gangway(world.atlas,world.w.province,s)
  if(g&&!g.foot)p.travel=boardPoint(g)
 }
}
export function joinNavy(world,p){
 const back=world.returning.get(p.id)
 if(back){
  world.returning.delete(p.id)
  if(resumeCrew(world,p,back))return
 }
 const home=world.atlas.ports[0]
 // A lake that stopped while somebody was aboard a friend's ship.
 if(p.own){leaveDeck(world,p);p.ship=p.own;delete p.own;delete p.mate;if(!p.travel)p.atYard=true}
 p.ship??=vessel(p.id,home)
 p.ship.goods??=emptyGoods()
 register(world,p)
 const s=p.ship
 delete s.davits
 if(powderLearned(world.w.workshop))s.powder=true
 s.rating??=specs(s).hp
 s.ready.stern??=0;s.shroud??=0;s.fouled??=0
 if(!portOf(world,s.port)){
  // The pier she lay at may have been taken up in the meantime.
  if(isOwn(s.port)&&!s.active)pullUp(world,s,haven(world,s));else{const own=isOwn(s.port);s.port=home.id;if(!own)s.known=[home.id]}
 }
 if(s.known.some(isOwn))s.known=s.known.filter(k=>!isOwn(k)||portOf(world,k))
 if(s.stations)for(const id of Object.values(s.stations))release(s,id)
 s.breath??=1;s.burst=false;s.wheel=s.asked=0
 // Nobody is shot at while the page is still opening.
 world.helms.set(s.id,{helm:0,until:0,calm:world.w.time+20})
 untangle(world,p)
 if(!s.active&&!s.eta&&!s.waiting){const at=portOf(world,s.port);if(at){westSlip(world,s,at);reberth(world,p,s,at)}}
}
function still(s,keepHeight=false){
 if(!keepHeight){delete s.lift;delete s.ballast;delete s.mast}
 if(s.stations)for(const id of Object.values(s.stations))release(s,id)
 delete s.approach;delete s.pilotage;delete s.departureWatch
 Object.assign(s,{aground:false,poled:0,passage:false,warp:1,burst:false,breath:1,anchor:true,oars:0,sail:0,turn:0,heel:0,speed:0,sway:0,rudder:0,canvas:0,pilot:false,board:null})
}
// Only a broken line reserves a place. Keep the guest's own ship in
// the save and the position on this particular hull in the live lake.
function keepPlace(world,p,across){
 const s=p.ship,crew=hands(world,s).filter(q=>q!==p),seat=world.helms.get(p.id)?.deck
 if(!p.mate&&!crew.length&&!seat&&![...world.returning.values()].some(o=>o.s===s))return false
 const spot=p.travel?shipLocal(s,p.travel):seat
 world.returning.set(p.id,{s,uid:s.uid,until:Date.now()+310000,spot,job:dutyOf(s,p.id),across})
 release(s,p.id)
 if(s.asked===p.id)s.asked=0
 if(s.active&&helmsman(world,s)===p.id){
  const relief=crew.find(o=>canTakeHelm(o)&&!world.helms.get(o.id)?.paused)
  if(relief)give(world,s,relief)
  else{s.wheel=0;hold(s)}
 }
 if(p.mate){
  p.ship=p.own;delete p.own;delete p.mate
  if(!p.travel||p.travel.aboard||p.travel.gang){p.travel=null;p.atYard=true}
 }
 world.helms.delete(p.id)
 return true
}
function resumeCrew(world,p,{s,uid,until,spot,job,across}){
 if(s.uid!==uid||captain(world,s)?.ship!==s)return false
 if((Date.now()>until||s.hp<=0||s.lost)&&!(s.id===p.id&&hands(world,s).length))return false
 if(s.id!==p.id)Object.assign(p,{own:p.ship,ship:s,mate:s.id})
 // Never initialise or calm a ship that somebody else is still sailing.
 world.helms.set(p.id,{helm:0,until:0})
 if(p.travel&&!p.travel.aboard&&!p.travel.gang)return true
 p.travel=null;p.atYard=!s.active;p.district=''
 if(across&&s.board){
  const e=world.w.fleet.enemies.find(o=>o.id===s.board.enemy&&o.hp>0&&deckId(o)===across.deck.id)
  if(e){
   p.travel=across;standOn(p,e);s.board.foot=true
   p.walkAt=world.w.time;p.walkCredit=1
   return true
  }
 }
 const at=spot&&safeAboard(s,spot)
 if(!s.active){
  if(at){
   p.travel={...offset(s,at.x,at.z),y:at.y,yaw:s.yaw+at.yaw,pitch:0,steps:0,aboard:true}
   p.atYard=false;p.walkAt=world.w.time;p.walkCredit=1
  }
 }else{
  if(at&&s.id===p.id&&!s.wheel)s.wheel=-1
  const q=deckhand(world,p)
  if(q&&at){
   Object.assign(q,{x:at.x,y:at.y,z:at.z,yaw:at.yaw})
   if(job&&!s.stations?.[job]){
    s.stations??={};s.stations[job]=p.id
    q.post=spot.post
   }
  }
 }
 return true
}
export function leaveNavy(world,p,lost=false){
 if(!p.ship)return
 for(const s of p.ships||[])if(s.escort){anchorEscort(s);s.board=null}
 leaveFloe(world,p)
 const across=p.travel?.deck?.hull&&p.travel
 if(across||p.travel?.floatPost)p.travel=null
 if(lost&&keepPlace(world,p,across))return
 if(!p.mate)settle(world,p.ship)
 release(p.ship,p.id)
 if(p.mate)signOff(world,p)
 else for(const q of hands(world,p.ship))if(q!==p){signOff(world,q);world.msg(p.name+' has gone ashore for the night. You have your own ship','canvas',q.id)}
 world.helms.delete(p.id)
 // Stop horizontal travel on sign-out. Only a landing brings a packet down.
 still(p.ship,true)
}

// Where she lies in port, and where she is once the lines are off.
const lie=(world,port,s)=>{const {x,z,yaw}=mooring(port,s,world.atlas);return {x,z,yaw}}
// The helmsman steps away from the wheel. Everyone else stays where they
// stood, even down in the hold, as the deck changes to lake coordinates.
function onDeck(world,s,receipt,crew){
 const g=world.atlas.source&&gangway(world.atlas,world.w.province,s);if(!g)return
 for(const [p,spot] of crew){
  if(p.travel||p.flight||p.soar||p.hp<=0)continue
  const {at}=crewDeck(s.hull).posts.find(o=>o.job==='wheel'),q={...offset(s,at.x,at.z),y:at.y,aboard:true}
  const to=g.foot||g.distant
  const place=spot?{...offset(s,spot.x,spot.z),y:spot.y,yaw:s.yaw+spot.yaw}:
   {...(atWheel(g,q)?q:g.deck),yaw:to?bearing(g.helm,to):s.yaw}
  p.travel={...place,aboard:true,pitch:-.05,steps:0}
  p.atYard=false;p.district='';p.guard=p.aim=false;p.walkAt=world.w.time;p.walkCredit=1.5
  world.emit({type:'expedition',only:p.id,travel:p.travel,district:'',atYard:false,docked:s.port,receipt:p.id===s.id?receipt:undefined})
 }
 return true
}
const coming=o=>(o.ship?'The '+o.ship.name:'Another boat')+' is in the way. Try again in a moment.'
const giving=o=>o.ship?'The '+o.ship.name+' is making way for you':'Waiting for another boat to pass'
// Her own hands take her off a pier and bring her back to one. While they are at
// it she is where the plan says she is, and nobody else steers.
function piloted(world,s,time=world.w.time){
 const plan=s.pilotage,q=pose(plan,time),far=Math.hypot(q.x-s.x,q.z-s.z)
 s.canvas=canvasOf(plan,time,q)
 Object.assign(s,{x:q.x,z:q.z,yaw:q.yaw,speed:q.speed,sway:q.sway,turn:q.turn,heel:0,rudder:clamp(q.turn*3,-1,1),aground:false});if(plan.kind==='off')s.total+=far
 if(!q.done)return
 delete s.pilotage
 if(plan.kind==='off'){
  s.sail=plan.still?0:2;s.anchor=false;s.turn=0
  // Another captain may change course after the hands let go.
  if(!plan.still)s.departureWatch=world.w.time+120
  // Plot from the actual end of the cast-off, after clearing the pier.
  const dest=s.bill&&portOf(world,s.bill.to)
  if(dest&&!s.route.length){
   const legs=plot(world.atlas,s,dest)
   if(legs.length&&legs.length<=maxWaypoints)s.route=legs.map(({x,z})=>({x,z}))
   else msg(world,s,'Freight for '+dest.name+'. Move into deeper water to plot a course.')
  }
  return
 }
 const port=portOf(world,plan.port)
 // Somebody took the pier up while she was on her way in.
 if(!port){hold(s);return}
 const crew=hands(world,s).map(p=>[p,deckhand(world,p)])
 const receipt=berth(world,s,port,crew)
 s.wheel=s.asked=0
 if(!onDeck(world,s,receipt,crew)&&receipt)world.msg(receipt,'coin',s.id)
}
// All of it at once, for whoever is leaving and for the tests.
export function settle(world,s){if(s?.pilotage)piloted(world,s,1e12)}
// Somebody would rather do it themselves.
function takeWheel(world,s,a){
 const plan=s.pilotage,q=pose(plan,world.w.time)
 if(!free(plan,q)||!(a.op==='helm'?Math.abs(a.helm)>.3||a.oars:a.op==='canvas'))return false
 delete s.pilotage;Object.assign(s,{anchor:false,sail:plan.kind==='off'?plan.still?0:2:1})
 return true
}
// Bring a ship to a pier without a voyage, a reward or a delivery.
export function pullUp(world,s,port){
 if(s.eta)return
 port=slipFor(world,s,port)||port
 westSlip(world,s,port)
 delete s.rented;delete s.waiting
 still(s)
 Object.assign(s,{...lie(world,port,s),port:port.id,active:false,board:null,route:[],rev:(s.rev||0)+1})
 if(!s.known.includes(port.id))s.known.push(port.id)
 supply(s)
}
// Or alongside another ship that is already out on the lake.
export function layBy(world,s,o){
 const others=combatants(world).filter(q=>q!==s)
 for(const [x,z] of [[42,6],[-42,6],[0,64],[62,20],[-62,20],[0,-80],[90,40],[-90,40]]){
  const q=offset(o,x,z)
  if([[0,0],[14,0],[-14,0],[0,18],[0,-18]].some(([a,b])=>{const e=offset({...q,yaw:o.yaw},a,b);return world.atlas.height(e.x,e.z)>-3})||others.some(e=>range(e,q)<24))continue
  still(s)
  Object.assign(s,{active:true,x:q.x,z:q.z,yaw:o.yaw,anchor:!!o.anchor,sail:o.sail||0,canvas:o.canvas||0,speed:o.anchor?0:Math.min(o.speed||0,8),
   ambush:(s.total||0)+peace(s),grace:world.w.time+10,route:[],board:null,hitAt:0,rev:(s.rev||0)+1})
  supply(s);return true
 }
 return false
}
// The freight belongs to the owner. A first call belongs to each sailor
// who made the crossing, even on a ship that knows the port already.
function firstCall(ship,port){
 if(ship.known.includes(port.id))return 0
 ship.known.push(port.id)
 return port.own?0:18
}
function berth(world,s,port,crew=[]){
 port=slipFor(world,s,port)||port
 const arrived=crew.map(([p])=>p).filter(p=>p.own&&aboard(p)&&p.hp>0)
 still(s)
 Object.assign(s,{...lie(world,port,s),port:port.id,active:false,route:[],rev:s.rev+1})
 supply(s)
 const notify=(p,n)=>world.msg((port.own?'Home  ·  ':n?'New port  ·  ':'Moored  ·  ')+port.name+(n?'  ·  +'+crowns(n)+' for your first call':'  ·  Ship restored'),n?'coin':'haul',p.id)
 for(const guest of arrived){
  const n=firstCall(guest.own,port)
  if(n)credit(guest,{gold:n})
  notify(guest,n)
 }
 let reward=firstCall(s,port)
 let receipt
 if(s.bill?.to===port.id){
  receipt='Freight delivered to '+port.name+' · '+crowns(s.bill.pay)+(reward?' + '+crowns(reward)+' first call = '+crowns(reward+s.bill.pay):'')
  reward+=s.bill.pay
  s.bill=null
 }
 const owner=captain(world,s);credit(owner,{gold:reward})
 handCall(world,s,port)
 if(port.id==='elm')customs(world,owner,s,true)
 delete s.search
 const restock=restockAlongside(world,owner,s,port)
 const locker=talent(s,'quartermaster',5),reserve=talent(s,'quartermaster',10)
 if(locker!=null)stow(s,locker?{grape:2}:{chain:2})
 if(reserve===0)stow(s,{hot:2})
 const spareKit=visitingBenches[port.id]&&rankOf(owner,'wakewrights')>=3
 if(reserve===1||spareKit)s.kits=Math.max(s.kits,specs(s).kits+Number(reserve===1)+Number(!!spareKit))
 if(reward||restock)learn(s,'quartermaster',4)
 if(receipt){
  if(restock)world.msg(restock.text,restock.cost?'coin':'cargo',owner.id)
  return receipt
 }
 notify(owner,reward)
 if(restock)world.msg(restock.text,restock.cost?'coin':'cargo',owner.id)
}
function rescue(world,s,lost){
 const port=portOf(world,s.port)||closePort(world,s)
 // Whoever has paid the ferryman once is never asked again.
 const paid=[...world.active.values()].some(p=>p.ship===s&&p.keeps?.includes('fare'))
 const cost=paid?0:Math.min(captain(world,s).gold,lost?8:4),freight=!!s.bill
 s.bill=null
 debit(captain(world,s),{gold:cost})
 const q=tallies.get(s),h=specs(s);tallies.delete(s)
 const bill=q&&{hull:Object.fromEntries(Object.entries(q.hull).map(([k,n])=>[k,Math.round(n)])),crew:q.crew,by:q.by,dealt:q.dealt,shots:q.shots,braced:q.braced,secs:Math.round(world.w.time-q.from),mine:{type:h.type,guns:h.guns,hp:h.hp,hands:h.hands}}
 berth(world,s,port)
 for(const p of hands(world,s)){
  const onDeck=!!(p.travel?.deck?.hull||p.travel?.aboard||p.travel?.gang||p.travel?.fall)
  if(p.travel&&!onDeck)continue
  if(lost)rescued.set(p,world.w.time)
  delete p.yardFrom;delete p.down;delete p.lifting
  p.travel=null;p.district='';p.atYard=true;p.guard=p.aim=false
  if(p.hp<=0)p.hp=55
  const c=world.helms.get(p.id);if(c)c.paused=false
  if(lost)world.emit({type:'foundered',only:p.id,ship:s.name,port:port.name,cost,free:paid,freight,bill})
  else if(onDeck)world.emit({type:'expedition',only:p.id,travel:null,district:'',atYard:true})
 }
 msg(world,s,(lost?'Salvaged to '+port.name:'Tow to '+port.name)+(freight?'  ·  Freight lost':'')+(cost?'  ·  −'+crowns(cost):paid?'  ·  The ferryman was paid long ago':''),'toll')
}
function yard(world,p,a){
 const s=p.ship
 const fail=text=>msg(world,s,text)
 if(boatless(world.active.get(s.id)||p))return fail(noShip)
 if(a.rev!==s.rev||s.eta)return
 if(s.waiting&&a.op!=='depart')return fail('Bring your ship to a pier first.')
 const port=portOf(world,a.port)
 if(a.op==='rune')return cutRune(world,p,a)
 if(a.op==='refit'){
  const d=estimate(s,a.design)
  if(!d)return
  const bill=a.rebuild?rebuild(s,d,p.goods):yardBill(s,d)
  if(!bill||a.rebuild&&p.ships.some(o=>o.hull===d.hull))return fail('That ship is already yours.')
  if(bill.gold>(p.fleetFund||p).gold)return fail(p.fleetFund?'Top up the fleet fund at a bank.':'Not enough coin')
  const error=commissionError(world,p,d);if(error)return fail(error)
  const missingAlloy=alloyNote(s,d,p.goods)
  if(missingAlloy)return fail(missingAlloy)
  const {hull,fit}=d,other=hull!==s.hull
  const load=other&&!a.rebuild?p.ships.find(o=>o.hull===hull):s
  if(load&&(holdLimit({...d,bill:load.bill})<shipLoad(load)||specs(d).cargo<(load.bill?.cargo||0)))return fail('Unload goods or release freight before reducing the hold.')
  if(!debit(fleetPayFrom(p),bill))return fail('Check the materials in your pack.')
  s.owned.push(...d.items)
  ;(s.plans??={})[s.hull]=design(s)
  if(a.rebuild){
   // Preserve her register, contents and livery. A design that has
   // been cut up for timber no longer buys another hull for free.
   const old=s.hull
   s.owned=s.owned.filter(k=>k!==old)
   for(const k of ['paint','prow','sail','crest'])fit[k]=s.fit[k]
   delete s.oldTurn;delete s.oldDraft;delete s.oldSpeed
   s.hull=hull;s.hullVersion=2;s.fit=fit
   const upgraded=specs(s)
   s.hp+=Math.max(0,upgraded.hp-s.rating);s.rating=upgraded.hp
   if(other)returnFittings(world,p,s,true)
  }else{
   if(other)commission(world,p,d)
   Object.assign(s,{name:d.name,hull,fit})
  }
  if(hulls[hull].oared)delete s.ensign
  const name=s.name
  if(powderLearned(world.w.workshop)||s.plans?.[hull]?.powder)s.powder=true
  if(!other)supply(s)
  else fitWatch(s)
  // A broader ship lies a little further off her own pier.
  const at=portOf(world,s.port);if(at){westSlip(world,s,at);reberth(world,p,s,at)}
  msg(world,s,name+' ready for sea',other?'launch':'build')
 }else if(a.op==='exchange'){
  const stock=p.goods
  if(stock.wood<8||stock.ore<2)return fail('Requires 8 timber and 2 iron ore')
  exchange(p,{wood:8,ore:2},{gold:10})
  msg(world,s,'Timber and iron delivered  ·  +'+crowns(10),'cargo')
 }else if(a.op==='shot'&&(a.kind==='all'||special.includes(a.kind))){
  if(!special.some(k=>(a.kind==='all'||a.kind===k)&&missing(s,k)))return fail('The lockers are full')
  const {cost,text}=buyShot(world,p,s,a.kind)
  if(!cost)return fail('Not enough coin')
  msg(world,s,text+'  ·  −'+crowns(cost),'cargo')
 }else if(a.op==='refill'){
  s.refill=!s.refill;p.refillBuy=s.refill;if(s.refill)p.autoRefill=true
 }else if(a.op==='autoRefill'){
  p.autoRefill=p.autoRefill===false
  if(!p.autoRefill){p.refillBuy=false;s.refill=false}
 }else if(a.op==='charter'&&port&&!s.bill&&port.id!==s.port){
  const h=specs(s)
  if(shipLoad(s))return fail('Unload your goods before taking a freight charter.')
  s.bill={from:s.port,to:port.id,cargo:h.cargo,pay:travelCredit(h,isPort(s.port)&&isPort(port.id)?distanceKm(s.port,port.id)*1000:range(s,port))}
  msg(world,s,'Freight sealed for '+port.name,'cargo')
 }else if(a.op==='release'&&s.bill){
  s.bill=null
 }else if(a.op==='depart'&&port&&s.known.includes(port.id)){
  if(world.w.province?.damageAtSea?.['m'+s.id]?.sunk!=null)return world.msg('Your ship is being salvaged. She will be ready in two minutes.','',p.id)
  const lock=tiedToPort(p)
  if(lock&&s.port!==port.id)return fail(lock+'  ·  Depart from your current port')
  if(!s.waiting&&port.own&&s.port!==port.id&&!vacant(world,s,port))return fail('Another ship lies in that slip.')
  still(s)
  // The very first time she is left lying still, so that it is their own hand that sets the sail.
  if(s.waiting){
   delete s.rented;delete s.waiting
   Object.assign(s,{active:true,anchor:false,ambush:s.total+peace(s),grace:world.w.time+26,hitAt:0,
    pilotage:{kind:'off',at:world.w.time,x:s.x,z:s.z,yaw:s.yaw,still:true,runs:[[2,1.8,0,0]]}})
   s.rev++;allAboard(world,s,port);return msg(world,s,'Anchor raised · '+s.name,'canvas')
  }
  const peers=combatants(world).filter(q=>q!==s),first=!s.total
  Object.assign(s,lie(world,port,s))
  // One's own first ship, still waiting off the end of the pier, is warped out of the way.
  const mine=new Set((p.ships||[]).filter(o=>o.waiting).map(o=>o.id)),others=moored(world,s,true).filter(o=>!mine.has(o.id))
  const {plan,first:foe,late}=inTurn(world,s,port,(wait,foul)=>castOff(world.atlas,port,s,world.w.time,{still:first,wait,foul,land:world.w.province,ships:others,taken:q=>peers.some(o=>range(o,q)<22)}))
  if(first&&plan)plan.still=true
  if(!plan){Object.assign(s,lie(world,port,s));return fail(coming(foe))}
  Object.assign(s,{port:port.id,active:true,x:plan.x,z:plan.z,yaw:plan.yaw,anchor:false,sail:0,canvas:0,
   speed:0,ambush:s.total+peace(s),grace:world.w.time+26,route:[],hitAt:0,pilotage:plan})
  if(s.rating!==specs(s).hp)supply(s)
  allAboard(world,s,port)
  msg(world,s,'Cast off  ·  '+s.name+(late?'  ·  '+giving(foe):''),'canvas')
 }else return
 s.rev++
}
// In to the pier. If another boat is in the way she lies still where she is and
// goes in by herself when the water is clear: nobody has to ask twice.
function bringIn(world,s,port,again=false){
 const ships=moored(world,s,true),land=world.w.province
 // The pilot can route around a loading ship. Waiting for it to move would never work.
 for(const o of quaysNear(world.atlas,port.x,port.z,250)){
  const d=land.damageAtSea?.['t'+o.id]
  if(d?.sunk==null&&!d?.seized&&!d?.plundered)ships.push({...o.quay,id:o.id})
 }
 const now=world.w.time,{plan,first,late,clearAt}=inTurn(world,s,port,(wait,foul)=>comeIn(world.atlas,port,s,now,{wait,foul,land,ships}))
 if(!plan){
  if(!first){delete s.turnIn;return msg(world,s,'No clear way in from here. Sail to open water in front of the pier and try again.')}
  hold(s);s.turnIn={port:port.id,next:now+2,clearAt:again?s.turnIn.clearAt:clearAt,until:again?s.turnIn.until:now+240}
  if(!again)msg(world,s,(first.ship?'The '+first.ship.name:'The packet boat')+' is in the way. Your ship waits here and docks by itself when the way is clear.','bell-ship')
  return
 }
 delete s.turnIn;hold(s);s.anchor=false;s.pilotage=plan;s.route=[];s.grace=Math.max(s.grace||0,now+20)
 msg(world,s,'Docking at '+port.name+(late?'  ·  '+giving(first):''),'bell-ship')
}
// Whoever takes the wheel, weighs the anchor or meets an enemy gives up the turn.
function awaitTurn(world,s){
 const q=s.turnIn,now=world.w.time,port=portOf(world,q.port)
 if(!port||!s.anchor||s.oars||s.sail||s.pilotage||danger(world,s,240)&&!sheltered(world,s))return delete s.turnIn
 if(now>q.until){delete s.turnIn;return msg(world,s,'Berth still blocked. Try docking again.')}
 if(now<q.next)return
 if(port.own&&!vacant(world,s,port)){delete s.turnIn;return msg(world,s,'Another ship took that pier.')}
 bringIn(world,s,port,true)
}
function hold(s){
 s.passage=false;s.anchor=true;s.oars=s.sail=0;s.pilot=false
}
// Replace the scheduled boat with a deck the captain can actually walk on.
// Only one crew can have the lines and the other side cannot be hailed again.
function seize(world,p,s,id){
 const {w,atlas}=world,now=w.time,o=boatById(atlas,id)
 if(!merchant(o)||s.aground||s.pilotage||s.hooks>now||p.hp<=0)return msg(world,s,'Cannot board this boat now.')
 const all=w.province.damageAtSea??={},key='t'+id,d=all[key]
 if(d?.seized||d?.plundered||d?.sunk!=null||d?.burn>now)return msg(world,s,'That ship is unavailable.')
 const q=Object.assign(whereAt(o,escapeTime(d,now)),w.province.yielding?.[id])
 if(q.winterCamp)return msg(world,s,'Walk up the plank from the ice.')
 if(range(q,s)>grapple)return msg(world,s,'Come within '+grapple+' m to board.')
 if(q.pier||Math.abs(s.speed)>4.7)return msg(world,s,q.pier?'Wait until the ship leaves the pier.':'Slow to 10 mph to board.')
 const c=craft[o.k],e=vessel(-++w.fleet.seq,{...q,people:portOf(world,o.a)?.people},o.k==='trader'?'trader':'scow')
 Object.assign(e,{name:c.name,active:true,home:o.a,merchant:key,crew:c.crew,rig:0,company:1,struck:true})
 if(d)e.hp=Math.max(1,Math.round(e.hp*(1-d.damage/d.max)))
 const state=all[key]??={damage:0,max:Math.round(18+c.L*3.8),type:o.k,name:c.name,crew:c.crew,side:1,hit:now-90}
 Object.assign(state,{seized:e.id,returns:now+seaDay})
 w.fleet.enemies.push(e)
 reportCrime(world,p,e,'piracy',9,2)
 board(world,s,e)
}
function board(world,s,chosen){
 const e=chosen||nearest(s,world.w.fleet.enemies.filter(e=>e.hp>0&&boardable(e)))
 const check=boardCheck(s,e,world.w.time)
 if(!check.ok)return msg(world,s,check.text)
 provoke(world,e,s.escort?world.active.get(s.escort).ship:s)
 if(e.haven&&e.watch&&e.quiet&&e.crew===1&&range(e,s)<36&&Math.abs(s.speed)<4){
  const p=world.active.get(s.id)
  if(p&&!p.deckhand&&!s.bill&&hands(world,s).length===1){
   if(sailPrize(world,p,e)){
    defeat(world,e,s,true,true)
    return msg(world,s,'You have the wheel. Your old ship is at anchor.','success')
   }
  }
 }
 if(e.haven)ring(world,e.haven)
 hold(s);hold(e)
 e.lock=s.id
 s.board={enemy:e.id,stage:0,side:Math.sin(bearing(s,e)-s.yaw)<0?-1:1,until:world.w.time+4,stance:Math.abs(e.id)%3,how:''}
 fx(world,s,'grapple',{ex:e.x,ez:e.z})
}
// God mode covers whatever is under your feet as well.
const charmed=(world,s)=>[...world.active.values()].some(p=>p.god&&p.ship===s)
// The hands go over, and the captain stays by the wheel and shouts. A third of
// them mind the ship.
function sendOver(world,s){
 const b=s.board,e=world.w.fleet.enemies.find(q=>q.id===b.enemy);if(!e)return
 Object.assign(b,{how:'marines',started:world.w.time,until:world.w.time+crossing+clashTime,sent:Math.max(1,Math.min(s.crew-1,Math.ceil(s.crew*.7))),foes:Math.max(1,e.crew),round:0,last:null})
 b.men=b.sent
}
function clash(world,s,choice){
 const b=s.board,e=world.w.fleet.enemies.find(q=>q.id===b.enemy)
 if(!e||e.hp<=0){s.board=null;return}
 const first=talent(s,'boarding',5),last=talent(s,'boarding',10)
 if(choice<0&&b.round===0&&first!=null)choice=first
 if(last===1&&b.stance===2&&choice<0)choice=2
 if(s.escort&&choice<0)choice=b.round%3===2?b.stance:b.round%3
 const right=choice===b.stance,steel=(s.order==='steel'?1.35:1)*(1+.03*rank(s,'boarding')),odds=clamp(b.men/Math.max(1,e.crew),.75,1.4)
 const took=Math.min(e.crew,Math.max(right?1:0,Math.round(b.foes*(right?.37:choice<0?.15:.09)*steel*odds*strikingPower(s))))
 let lost=charmed(world,s)?0:right?Number(e.crew-took>b.men):Math.max(1,Math.round(Math.min(b.men,e.crew)*(choice<0?.17:.27)/steel))
 if(last===0&&b.men-lost<=Math.floor(b.sent*.25))lost=Math.min(lost,Math.max(0,b.men-1))
 lost=loseHands(world,s,Math.min(lost,b.men,s.crew-1),true)
 learn(s,'boarding',right?12:4)
 if(lost)note(slate(world,s),'deck','crew',lost)
 e.crew-=took;if(e.men)e.men=Math.max(1,Math.ceil(e.men*e.crew/(e.crew+took||1)));b.men-=lost;b.round++
 {
  const side=Math.sign(toShip(e,s.x,s.z).x)||1,mp=marinePlaces(e.hull,side)
  if(mp.pairs.length){
   const drop=(us,count)=>{
    for(let i=0;i<Math.min(2,count);i++){
     const o=mp.pairs[(b.round+i)%mp.pairs.length],lx=o.x,lz=o.z+(us?-1:1)*mp.f*.62,W=toWorld(e,lx,lz)
     const a=(mp.f>0===us?Math.PI:0)-e.yaw
     layDown(world,{id:(us?'marine.':'defender.')+e.id+'.'+b.round+'.'+i,name:us?'Boarder':'Hand of '+e.name,kind:us?'settler':'raider',civilian:us,as:us?'sailor':'raider',x:W.x,y:o.y,z:W.z,angle:a,deck:{id:shipDeckId(e),hull:e.hull,x:lx,y:o.y,z:lz},wound:{x:Math.sin(a),z:Math.cos(a),side:i%2?1:-1,hard:true,part:'chest'}})
    }
   }
   if(took)drop(false,took);if(lost)drop(true,lost)
  }
 }
 b.last={choice,right,took,lost}
 fx(world,s,right?'grapple':'hit',{damage:0})
 if(!e.crew){
  if(e.ruse?.broken&&!e.headless){
   e.crew=1;e.men=0;b.how='';b.duel=e.skipper
   return msg(world,s,e.skipper+' holds the deck. Board to face the captain.','toll')
  }
  if(flagship(e)&&!e.headless){
   e.crew=5;e.men=4;b.how='';b.duel='Captain Urvek'
   return msg(world,s,'Urvek and four guards hold the deck. Board to face him.','toll')
  }
  b.clear=true
  // They bring the chest along with the ship.
  if(!e.chest)openChest(world,s.escort?world.active.get(s.escort).ship:s,e,null,true)
  const lost=Math.max(0,b.sent-b.men)
  s.board=null
  defeat(world,e,s,true,false,lost)
 }else if(b.men<=Math.floor(b.sent*.25)){
  // Enough. Whoever is left comes home over the lines, and the lines go.
  const lost=Math.max(0,b.sent-b.men)
  s.board=null;e.lock=0;e.anchor=false;s.hooks=world.w.time+9
  const handsNote=lost?lost+(lost===1?' hand lost':' hands lost')+' ('+s.crew+' left)':'no hands lost'
  msg(world,s,'Thrown back from '+e.name+'  ·  '+handsNote+'  ·  '+e.crew+' left aboard her, still afloat (9 s to re-grapple)','toll')
 }else{
  b.until=world.w.time+clashTime+1
  b.stance=(b.stance+1+Math.floor(world.w.time*3)%2)%3
 }
}
// Shot out of somebody else's locker, as much as there is room for.
function stow(s,add){
 const got=special.map(k=>[k,Math.min(missing(s,k),add[k]||0)]).filter(([,n])=>n>0)
 for(const [k,n] of got)s.mag[k]=(s.mag[k]||0)+n
 return got.map(([k,n])=>'+'+n+' '+ammo[k].name.toLowerCase()).join(', ')
}
// Coming alongside: top up food, lamp oil and ammo from own hold/stores,
// and only buy missing supplies or cannon shot when spending is explicitly allowed.
function restockAlongside(world,owner,s,port){
 if(!owner?.goods||owner.autoRefill===false)return null
 const buyOn=!!(owner.refillBuy??s.refill)
 const taken={},bought={}
 let fromHold=false,fromStores=false,cost=0
 const shipHold=s.goods&&cargoHold(s)
 const h=port?.own&&world.w.province?.holds?.find(x=>x.id===port.hold)
 const homeStore=h&&manages(h,owner)&&world.w.province.hearths?.[h.id]?store(world.w,h):null
 const ownerPack=pack(owner)
 const hasGun=Object.keys(guns).some(k=>owner.gear?.[k])
 for(const k of alongsideKeys){
  let need=Math.max(0,alongsideTargets[k]-(owner.goods[k]||0))
  need=Math.min(need,fits(owner,k,burden(owner).free))
  if(need>0&&shipHold){
   const n=Math.min(need,shipHold.goods[k]||0)
   if(n>0&&move(shipHold,ownerPack,{[k]:n})){taken[k]=(taken[k]||0)+n;need-=n;fromHold=true}
  }
  if(need>0&&homeStore){
   const avail=Math.max(0,(homeStore.goods[k]||0)-(homeStore.kept?.[k]||0))
   const n=Math.min(need,avail)
   if(n>0&&move(homeStore,ownerPack,{[k]:n})){taken[k]=(taken[k]||0)+n;need-=n;fromStores=true}
  }
  if(need>0&&buyOn&&!port?.own&&(k==='food'||k==='oil'||hasGun)){
   const n=maxAffordSupply(k,Math.min(need,fits(owner,k,burden(owner).free)),owner.gold||0)
   const price=quarterPrice(s,alongsidePrice(k,n))
   if(n>0&&price>0&&exchange(owner,{gold:price},{[k]:n})){bought[k]=(bought[k]||0)+n;cost+=price}
  }
 }
 const shot=buyOn&&buyShot(world,owner,s,'all')
 if(shot?.cost)cost+=shot.cost
 const text=alongsideLine({taken,bought,shotText:shot?.text||'',cost,fromHold,fromStores})
 return text?{text,cost,taken,bought,shot}:null
}
// One lot of a kind, or everything there is room and money for.
function buyShot(world,p,s,kind){
 let cost=0;const got={}
 for(const k of special)while((kind==='all'||kind===k)&&missing(s,k)){
  const n=Math.min(ammo[k].lot,missing(s,k)),price=priceOf(k,n,s)
  if((p.fleetFund||p).gold-cost<price)break
  cost+=price;s.mag[k]=(s.mag[k]||0)+n;got[k]=(got[k]||0)+n
  if(kind!=='all')break
 }
 if(cost){debit(fleetPayFrom(p),{gold:cost});learn(s,'quartermaster',cost)}
 return {cost,text:Object.entries(got).map(([k,n])=>'+'+n+' '+ammo[k].name.toLowerCase()).join(', ')}
}
// A sound prize stays on her own keel. Leave slack for the first turn
// alongside. At the first obstruction she drops anchor on the safe side.
function takeInTow(world,s,e){
 const p=world.active.get(s.id),o=p?.ships?.at(-1)
 if(!o||s.hawser||o.hull!==e.hull||range(s,e)>65||!floatable(world.atlas,e,specs(o)))return false
 Object.assign(o,{x:e.x,z:e.z,yaw:e.yaw,waiting:true,port:s.port})
 delete o.rented
 s.hawser=o.uid
 return true
}
function letGo(world,s){
 if(!s.hawser)return
 delete s.hawser
 msg(world,s,'Tow released. Your prize is at anchor.','anchor')
}
function clearTow(world,o,to,boat=false){
 const land=world.w.province,g=boat?{L:5,B:2}:specs(o)
 return !nearPost(to,g.L*.5+15)&&(boat?world.atlas.height(to.x,to.z)<-1:floatable(world.atlas,to,g))&&!bearingIce(world.atlas,to.x,to.z)&&
  !stoppedByChain(land,o,to,g)&&!hitsPier(world.atlas,o,to,g,to.yaw,o.yaw,land.builds,moored(world,o,true))
}
function towPrize(world,s,h){
 const p=world.active.get(s.id),o=p?.ships?.find(q=>q.uid===s.hawser),land=world.w.province
 if(!o||!o.waiting||o.eta||o.active||s.board||s.hp<=0||s.pilotage||s.tow||range(s,o)>90||land.damageAtSea?.['m'+o.id]?.sunk!=null)return letGo(world,s)
 for(const q of world.active.values())if(q.travel?.deck?.visitor===o.id)return letGo(world,s)
 const to=pullLine(s,o,(h.L+specs(o).L)*.5+22)
 if(!to)return
 if(!clearTow(world,o,to))return letGo(world,s)
 Object.assign(o,to)
}
function loot(world,s,id){
 const f=world.w.fleet,q=nearest(s,f.wrecks)
 if(!q||id!=null&&id!==q.id||range(s,q)>42)return msg(world,s,'Bring the wreck within 42 m')
 f.wrecks.splice(f.wrecks.indexOf(q),1)
 // The cask and crate come in on the same hook for everyone watching.
 // The splinters and upturned boat keep drifting after the claim.
 const drift=f.foundering?.find(p=>p.id===q.id&&p.x===q.x&&p.z===q.z)
 const hook={ship:s.id,at:world.w.time,x:s.x,y:specs(s).H,z:s.z}
 if(drift)drift.hook=hook
 else (f.hauls??=[]).push({id:q.id,x:q.x,z:q.z,sunk:q.sunk,hook})
 const tier=regionTier(q.x,q.z)
 award(world,captain(world,s),{gold:q.pay,wood:4,ore:2,...bundle(tier)});s.kits=Math.min(5,s.kits+1)
 const shot=q.shot&&stow(s,{[q.shot]:3})
 msg(world,s,'Salvaged  ·  +'+crowns(q.pay)+', tier '+tier+' parts & repair kit'+(shot?'  ·  '+shot:''),'coin')
}
export function clearToLower(world,s){
 return !danger(world,s,300)
}
export function canLand(world,p){
 const s=p.ship
 return !!s&&!s.ballast&&clearToLower(world,s)&&(s.lift?!!s.mast&&s.mast!=='storm'&&s.anchor:beach(world.atlas,s))
}
// The first time out belongs to the lake. After that a captain is somebody.
const peace=s=>(s.total||0)<4000?9000-(s.total||0):5000
const steering=new Set(['war','runCargo','pursue','snatch','unlock','fitting','ensign','ballast','helm','canvas','trim','anchor','passage','pilot','pole','seize','dock','tow','challenge','post','releasePrize'])
export function navyAction(world,p,a){
 const s=p.ship,now=world.w.time,c=world.helms.get(p.id)
 if(p.travel||!s||world.active.get(p.id)!==p||!c)return
 if(c.calm>now+3)c.calm=now+3
 // Session state belongs to the connected helmsman, never to a saved hull.
 if(a.op==='pause'){
  c.paused=!!(s.active&&a.value===true)
  // Whoever stops to read leaves the wheel to whoever is still on deck.
  const relief=c.paused&&helmsman(world,s)===p.id&&hands(world,s).find(q=>q!==p&&canTakeHelm(q)&&!world.helms.get(q.id)?.paused)
  if(relief)give(world,s,relief)
  else if(c.paused){c.helm=0;s.oars=0;c.burst=false}
  return
 }
 // The one who owns her decides what is done to her in port.
 if(!s.active){
  if(a.op!=='depart')return p.mate?undefined:yard(world,p,a)
  const lead=p.mate&&mayTake(world,p)
  if(p.mate&&!lead)return
  // Remember the moored deck before the pilot starts to move the ship.
  const crew=hands(world,s).filter(o=>o.travel?.aboard).map(o=>[o,shipLocal(s,o.travel)])
  yard(world,p,lead?{op:'depart',port:s.port,rev:a.rev}:a)
  if(!s.active)return
  if(lead)takeOut(world,p,lead)
  for(const [o,spot] of crew){
   const q=deckhand(world,o)
   if(q)Object.assign(q,spot)
  }
  return
 }
 if(c.paused)return
 // Not everybody wants to watch the whole of it.
 if(a.op==='under'&&s.lost&&now-s.lost>1.8&&helmsman(world,s)===p.id&&hands(world,s).length===1)return void(s.lost=now-goingDown-.1)
 if(s.hp<=0)return
 if(a.op==='wheel')return wheel(world,p)
 if(a.op==='prize'){
  if(p.id===s.id&&!p.mate&&!s.board&&p.hp>0&&!p.down&&s.prizeChoice?.serial===a.serial)settlePrize(world,p,a.choice)
  return
 }
 if(s.board){
  // While somebody is over there with a sword, nothing else happens.
  if(s.board.foot)return
  if(a.op==='marines'&&!s.board.clear&&!s.board.how){
   if(s.board.duel)return msg(world,s,'Board to face '+s.board.duel+'.')
   if(s.crew<2)return msg(world,s,'There is nobody to send  ·  You will have to go yourself')
   return sendOver(world,s)
  }
  if(a.op==='fight'&&s.board.how==='marines'&&[0,1,2].includes(a.choice)&&s.board.until-now<=clashTime&&!s.board.clear)clash(world,s,a.choice)
  else if(a.op==='cut'){const e=world.w.fleet.enemies.find(e=>e.id===s.board.enemy);if(e){e.lock=0;e.anchor=false}s.board=null;s.hooks=now+9;msg(world,s,'Cut loose  ·  The hooks want clearing before they are thrown again','anchor')}
  return
 }
 if(s.boundUntil>now&&steering.has(a.op))return
 if(steering.has(a.op)&&helmsman(world,s)!==p.id&&!(a.op==='trim'&&s.stations?.trim===p.id))return
 if(a.op==='fitting')return useFitting(world,p,a.key,fx)
 if(a.op==='pursue'||a.op==='snatch'||a.op==='unlock')return chaseAction(world,s,a,creditCrew)
 if(a.op==='runCargo')return runCargo(world,p,a.action)
 if(a.op==='war')return answer(world,p,a.id)
 if(a.op==='ensign')return hoist(world,p,a.flag)
 if(s.pilotage&&(helmsman(world,s)!==p.id||!takeWheel(world,s,a)))return
 if((s.ballast||s.lift)&&['dock','board','loot','passage','pilot','pole','tow','challenge','stern','post'].includes(a.op))return msg(world,s,'Land first.')
 if((s.ballast||s.mast)&&['helm','anchor','canvas'].includes(a.op))return
 if(s.aground){
  if(a.op==='pole'){if(!s.poled)s.poled=dt;return}
  if(['anchor','canvas','passage','pilot'].includes(a.op))return msg(world,s,'Aground. Back away or order the crew to pole off.')
 }
 switch(a.op){
  case 'ballast':
   if(!hulls[s.hull].airship||s.ballast||s.aground||s.board||s.hawser||s.turnIn||s.pilotage)return
   if(!s.anchor||Math.abs(s.speed)>.4)return msg(world,s,'Stop and anchor first.')
   return changeLift(world,s,false)
  case 'post':return callAt(world,p,a.id)
  case 'pace':return pace(world,p,a)
  case 'sound':return soundAhead(world,p)
  case 'station':return takeStation(world,p,a.job,a.post)
  case 'helm':
   if(!Number.isFinite(a.helm)||![-1,0,1].includes(a.oars))return
   c.helm=clamp(a.helm,-1,1);c.until=now+.6;c.burst=a.burst===true
   s.oars=a.oars
   if(s.oars){s.anchor=false;s.passage=false}
   if(s.oars||Math.abs(c.helm)>.08)s.pilot=false
   if(c.burst&&s.passage)s.passage=false
   break
  case 'canvas':
   if(![0,1,2,3].includes(a.sail))return
   s.sail=a.sail;s.anchor=false
   if(!a.sail){s.passage=false;s.pilot=false}
   break
  case 'trim':
   if(a.value===null||Number.isFinite(a.value))s.trim=a.value===null?null:clamp(a.value,-75,75)
   break
  case 'anchor':
   c.helm=0
   if(s.anchor)s.anchor=false
   else hold(s)
   msg(world,s,s.anchor?'Dropping anchor':'Weighing anchor','anchor')
   break
  case 'releasePrize':return letGo(world,s)
  case 'passage':
   if(s.hawser)return msg(world,s,'Release your tow before fast passage.')
   if(!s.passage&&(danger(world,s,245)&&!s.shroud||s.fire>0))return msg(world,s,'Break contact and quench fires first')
   if(!s.passage){
    const why=passageBlock(world,s)
    if(why)return msg(world,s,why)
   }
   s.passage=!s.passage
   if(s.passage){s.anchor=false;s.sail=3}
   msg(world,s,s.passage?'Fast passage  ·  Watch the shoals':'Normal time','canvas')
   break
  case 'route':
   // Anybody may work the chart, so long as nobody is steering by it.
   if(s.pilot&&helmsman(world,s)!==p.id)return
   if(!Array.isArray(a.route)||a.route.length>maxWaypoints||a.route.some(q=>!point(q)||!world.atlas.water(q.x,q.z)))return
   s.route=a.route.map(q=>({x:q.x,z:q.z}))
   s.pilot=false
   break
  case 'pilot':
   if(!s.route.length)return msg(world,s,'Plot a course on the chart first  ·  M')
   s.pilot=!s.pilot
   s.leg={x:s.x,z:s.z}
   if(s.pilot){
    const raising=s.anchor
    c.helm=0;s.oars=0;s.sail=3;s.anchor=false
    msg(world,s,raising?'Pilot engaged. Anchor raised.':'Pilot engaged.',raising?'anchor':'')
   }
   break
  case 'order':
   if(knownKey(orders,a.order))s.order=a.order
   break
  case 'ammo':
   if(knownKey(ammo,a.ammo))s.ammo=a.ammo
   break
  case 'stern':return stern(world,s)
  case 'fire':
   if(!['left','right','deck'].includes(a.bank)||a.target!=null&&!point(a.target))return
   fire(world,s,a.bank,a.target,p.id,false,a.challenge)
   break
  case 'repair':
   if(s.repair>0)return msg(world,s,'The carpenters are already at it  ·  '+Math.ceil(s.repair)+'s')
   if(s.hp>=specs(s).hp&&s.rig>=100&&!s.fire)return msg(world,s,'Nothing to mend  ·  Hull and rigging are sound')
   if(s.anchor&&Math.abs(s.speed)<.5){
    const v=world.w.province
    for(const b of v.builds)if(b.done&&b.kind==='slipway'&&range(b,s)<=45){
     const h=landOf(v,b)
     if(!manages(h,p))continue
     const d=v.hearths[h.id]
     if(spare(d,'wood')<2||!debit(store(world.w,h),{wood:2}))continue
     s.repair=7;s.fire=0
     return msg(world,s,'Repairing at the slipway · 2 timber from '+h.name,'build')
    }
   }
   if(!s.kits&&s.goods?.ribs&&debit(cargoHold(s),{ribs:1})){
    s.repair=10;s.fire=0
    return msg(world,s,'Carpenters fitting fresh ribs.','build')
   }
   if(!s.kits)return msg(world,s,'No repair kits left  ·  Dock for a fresh set, or salvage a beaten ship')
   s.kits--;s.repair=7
   msg(world,s,'Carpenters at work'+(s.fire>0?'  ·  Fire out':'')+'  ·  '+s.kits+(s.kits===1?' kit left':' kits left'),'build')
   s.fire=0
   break
  case 'brace':
   if(!s.brace)s.brace=9
   break
  case 'seize':return seize(world,p,s,a.id)
  case 'toll':{
   const e=world.w.fleet.enemies.find(o=>o.hunt==='toll'&&o.hp>0&&o.warned&&range(s,o)<370&&!boardable(o))
   if(!e||s.tollUntil>now||helmsman(world,s)!==p.id)return
   if(!debit(p,{gold:12}))return msg(world,s,'The toll is '+crowns(12)+'.')
   s.tollUntil=now+300
   return msg(world,s,'Toll paid. Five minutes to get through.','toll')
  }
  case 'board':return board(world,s,a.id!=null&&world.w.fleet.enemies.find(e=>e.id===a.id&&e.hp>0&&boardable(e)))
  case 'loot':return loot(world,s,a.id)
  case 'challenge':
   if(now<(s.challenge||0)||danger(world,s,550))return msg(world,s,'Finish the current hunt first')
   if(!sheltered(world,s)&&spawn(world,s,true))s.challenge=now+25
   else msg(world,s,'Seek open water for a duel')
   break
  case 'dock':{
   const dock=dockTarget(world.atlas,s,havens(world))
   if(!dock?.near)return msg(world,s,'Move within '+maxDock+' m of a berth or its chart marker.')
   if(a.port&&a.port!==dock.port.id)return msg(world,s,'The nearest berth changed. Try again.')
   let port=dock.port
   if(port.own){
    const options=harbours(world.w.province).filter(o=>o.hold===port.hold&&range(s,o)<420&&vacant(world,s,o)&&fitsPier(world.atlas,o,s))
    if(!options.length)return msg(world,s,harbours(world.w.province).some(o=>o.hold===port.hold&&fitsPier(world.atlas,o,s))?'Every pier here that fits this ship is taken. Anchor, or build another ship pier.':'No pier here fits this ship. Build another ship pier in deeper water.')
    // Her own slip, if nobody has taken it.
    port=options.find(o=>o.id===s.port)||nearest(s,options)
   }
   if(Math.abs(s.speed)>13)return msg(world,s,'Slow to 29 mph or less to dock.')
   if(danger(world,s,240)&&!sheltered(world,s))return msg(world,s,'Nobody will take your lines with that behind you  ·  Sink it, board it or lose it')
   westSlip(world,s,port)
   if(!port.own&&!pierside(world.atlas,port,s)&&!mooring(port,s,world.atlas).buoy)return msg(world,s,s.second&&port.id==='west'?'The free berth at '+port.name+' is too short for this ship. Drop anchor and row ashore.':'The pier at '+port.name+' is too short for this ship. Drop anchor and row ashore.')
   return bringIn(world,s,port)
  }
  case 'tow':return rescue(world,s,false)
 }
}

// Quarterdeck tools have a separate crew and cooldown. A charge stays in
// the water after the laying vessel has turned away or left the fight.
function stern(w,s){
 const h=specs(s),f=w.w.fleet,now=w.w.time
 if(s.ready.stern>now||s.brace>7)return
 const origin=offset(s,0,h.L*.54),kind=s.fit.stern
 if(kind==='claw'){
  const target=nearest(s,f.enemies.filter(e=>e.hp>0&&range(e,s)<145&&Math.abs(wrap(bearing(s,e)-s.yaw))>2))
  if(!target)return msg(w,s,'Bring a pursuer within 145 m astern')
  provoke(w,target,s)
  target.fouled=10;target.rig=Math.max(0,target.rig-46)
  fx(w,s,'claw',{...origin,ex:target.x,ez:target.z,enemy:target.id})
  msg(w,s,'Hooks fast  ·  Their rudder is fouled')
 }else if(kind==='keg'){
  if(w.atlas.height(origin.x,origin.z)>=0)return
  f.mines.push({...origin,id:s.id,n:++f.seq,until:now+72,arm:now+1.6})
  msg(w,s,'Charge dropped  ·  Clears in 72 seconds','splash')
 }else{
  fx(w,s,'smoke',origin)
  s.shroud=10
  msg(w,s,'Smoke screen  ·  Hold fire to stay hidden','canvas')
 }
 s.ready.stern=now+h.stern.load
}
function mines(w,ships){
 const f=w.w.fleet,now=w.w.time
 f.mines=f.mines.filter(q=>{
  if(now>q.until)return false
  if(now<q.arm||!f.enemies.some(e=>e.hp>0&&range(e,q)<18))return true
  const attacker=ships.find(s=>s.id===q.id)
  fx(w,q,'burst')
  for(const e of f.enemies)if(e.hp>0&&range(e,q)<27)hit(w,e,attacker,83,'hot')
  return false
 })
}

// Raking fire spreads along the broadside. The windlass and mortar train
// independently. A range or target bearing is a request, never a hit report.
function fire(world,s,bank,target,gunner,lower=false,challenge){
 if(s.id<0&&s.x< -20000)s.western=true
 if(s.id>0&&powderLearned(world.w.workshop))s.powder=true
 const deck=bank==='deck',npc=s.id<0,h=specs(s),f=world.w.fleet,now=world.w.time
 if(h.oared)return
 if(!lower&&s.ready[bank]>now||s.brace>7||s.hp<=0)return
 let kind=lower?s.phase==='hot'?'hot':'round':deck?h.swivel?'grape':h.deck:s.ammo
 // Nobody stands at an empty locker in a fight. There is always round shot.
 if(!lower&&!deck&&kind!=='round'&&!s.mag[kind]){msg(world,s,'No '+ammo[kind].name.toLowerCase()+(kind==='hot'?'':' shot')+' left  ·  Round shot loaded');s.ammo=kind='round'}
 let aim=volley(s,bank,target,h)
 if(Math.abs(aim.angle)>traverse(bank)+.45)return
 if(f.holdFire?.host===s.id)delete f.holdFire
 if(!lower&&(!deck||h.swivel)&&kind!=='round')s.mag[kind]--
 s.passage=false
 if(challenge)callOut(world,s,challenge,target)
 if(!npc&&!s.escort){
  const e=nearest(aim.mid,f.enemies)
  if(e&&range(e,aim.mid)<42){
   betray(world,s,world.active.get(helmsman(world,s)??s.id))
   provoke(world,e,s)
  }
 }
 s.shroud=0;const own=world.helms.get(s.id);if(own)own.calm=0
 if(!lower)s.ready[bank]=now+loadTime(s,bank,h)*(npc?1.5:(gunner&&s.stations?.[bank]===gunner ? .75 : 1))
 const bolt=!lower&&(deck?kind==='bolt':h.shot.bow&&kind==='round')
 if(bolt)kind='bolt'
 if(!deck&&h.plant==='tug'&&kind==='round')kind='pot'
 // Quick shots lead a diving attacker. The ordinary swept projectile
 // still has to intersect it, and it can bank away before impact.
 const bird=bolt&&deck&&!npc&&world.w.province?.enemies?.find(e=>e.shadow?.key==='S:'+s.id&&e.hp>0&&range(e,aim.mid)<6)
 // Estimate the crossing once at release. A banking target can still dodge.
 let rise
 if(bird){
  const flight=bird.flight,t=Math.max(.15,range(trainedGun(s,h,bank,0,bird),bird)/aim.weapon.v)
  const step=(flight?.speed||0)*t
  aim=volley(s,bank,{x:bird.x-Math.sin(bird.angle)*step,z:bird.z-Math.cos(bird.angle)*step},h)
  rise=bird.y+1+(flight?.vy||0)*t
 }
 const skill=rank(s,'gunner')
 if(!npc)learn(s,'gunner',deck?1:3)
 const force=s.escort?.22:!npc?1:s.warrant?[0,.1,.14,.48,.54,.66,.75][s.stars]:s.hunt==='assize'?.2:s.hunt==='tongs'?.26:s.raidFit==='pack'?.42:s.hunt==='warden'&&s.post?.36:flagship(s)?.32:.53
 // The watch fires in turns. A whole battery of chain could take every
 // spar off a small boat in one volley, before the helm could answer.
 const mouths=s.warrant?aim.guns.slice(0,Math.max(1,s.stars-1)):aim.guns
 for(const {i,to} of mouths){
  const delay=deck&&h.swivel?0:i,port=i+Number(lower)*h.guns,jitter=Math.sin(f.seq*8.42+i*2.71)
  const spread=jitter*(1-skill*.06)*(s.escort?.035:npc?.04:deck?.002:kind==='grape'?.03:.007)
  const from=trainedGun(s,h,bank,port,to,spread)
  const d=range(from,to),v=aim.weapon.v,travel=Math.max(.15,d/v)
  f.shots.push({id:s.id,gunner,...s.escort&&{escort:s.escort},...s.raidFit&&{raid:s.hunt},n:++f.seq,bank,i:port,kind,...!deck&&h.shot.bow&&{bow:true},...!deck&&h.plant==='tug'&&{lob:true},...from,v,age:-delay*.075-(lower===2?1.4:0),life:travel+.06,
   ...delay?{end:to,spread}:null,
   ...bird?{rise}:null,...aim.weapon.piercing&&kind==='round'?{piercing:true}:null,arc:loft(!deck&&h.plant==='tug'?'pot':kind,d),dmg:lower?s.raidFit?7:34:aim.weapon.dmg*(deck||kind==='bolt'||kind==='pot'?1:ammo[kind].dmg)*force*(1+.018*skill)})
 }
 const side=Math.sin(aim.yaw-s.yaw)
 s.sway-=side*(deck?.16:.92);s.heel+=side*(deck?.025:.085)
 s.speed-=Math.cos(aim.yaw-s.yaw)*(deck?.18:.5)
}
// Remember people rather than hulls. A survivor may be back at the yard
// or serving the guns of the other ship by the time the captain strikes.
const contributors=new WeakMap(),rescued=new WeakMap()
function creditCrew(w,e,s){
 let log=contributors.get(e)
 if(!log)contributors.set(e,log=new Map())
 for(const p of w.active.values())if(p.ship===s&&(aboard(p)||p.travel?.deck?.hull))log.set(p.id,w.w.time)
}
function claimants(w,e,killer){
 creditCrew(w,e,killer)
 const list=[],log=contributors.get(e)
 for(const [id,at] of log){
  const p=w.active.get(id),s=p?.ship
  if(!s)continue
  if(s===killer||w.w.time-at<300&&(s.active&&range(s,e)<600||s.lost>=at||rescued.get(p)>=at))list.push(p)
 }
 return list.sort((a,b)=>Number(b.id===killer.id)-Number(a.id===killer.id)||a.id-b.id)
}
// An unanswered offer goes to the fleet when the captain weighs anchor.
// Independent escorts carry out this standing order on their own.
function settlePrize(world,p,choice){
 const s=p.ship,e=s.prizeChoice
 if(!e)return
 if(choice==='ask'){
  const word=paroleOfficer(p,e)
  if(word)for(const q of hands(world,s))if(q!==p)world.msg(word,'canvas',q.id)
  return
 }
 if(choice==='flag'){
  if(!e.canKeep||!keepable(p,e)||!s.anchor||s.tow||s.hawser||s.pilotage||s.winterCamp||s.bill||p.bale||
   range(s,e)>75||!floatable(world.atlas,e,specs(e))||hands(world,s).some(q=>q.travel||q.down||q.bale||q.hp<=0))
   return msg(world,s,'Keep her for the fleet. We cannot move everyone safely across here.')
  delete s.prizeChoice
  if(!sailPrize(world,p,e)){s.prizeChoice=e;return}
  for(const q of hands(world,s))deckhand(world,q)
  return msg(world,s,'All aboard '+s.name+'. Your old ship lies at anchor.','success')
 }
 if(choice!=='fleet'&&choice!=='cargo')return
 delete s.prizeChoice
 if(choice==='fleet'&&prizeHull(world,p,e)){
  const tow=e.raid&&takeInTow(world,s,e)
  return msg(world,s,e.name+(tow?' in tow. Anchor to release.':' added to your ships.'),'success')
 }
 award(world,p,{wood:6,ore:2,food:4})
 msg(world,s,'Cargo taken · 6 timber, 2 iron and 4 rations. The survivors keep '+e.name+'.','haul')
}
export function defeat(w,e,killer,prize=false,sailed=false,lost=0){
 const escort=killer?.escort
 if(escort)killer=w.active.get(escort)?.ship
 if(e.dead)return
 e.dead=true;e.hp=0
 const f=w.w.fleet,pay=7+specs(e).guns*3
 if(!prize&&!sailed){foundering(w,e);abandon(w,e)}
 if(!sailed)fx(w,e,prize?'prize':'sink',e.raidFit&&!e.ruse?{captain:e.post?'wing':e.hunt}:{})
 if(e.testing)return
 if(e.warrant)quarter(w,e,killer,prize||sailed)
 if(e.merchant){
  const d=w.w.province.damageAtSea?.[e.merchant]
  if(d){d.plundered=true;d.returns=w.w.time+seaDay}
  if(killer?.id>0){
   reportCrime(w,captain(w,killer),e,prize?'piracy':'sinking',prize?15:22,3)
   if(prize){
    const trader=e.hull==='trader'
    award(w,captain(w,killer),trader?{cloth:8,tools:3,food:4}:{wood:18,grain:10})
    const handsNote=lost?lost+(lost===1?' hand lost':' hands lost'):'no hands lost'
    msg(w,killer,(trader?'Cargo taken · 8 cloth, 3 tools and 4 rations':'Cargo taken · 18 timber and 10 grain')+'  ·  '+handsNote+'  ·  '+e.name+' left adrift','haul')
   }
  }
  return
 }
 // Every ship that hit her and is still about has a share of what she was worth.
 const crew=(e.raidFit||e.ruse)&&killer?.id>0?claimants(w,e,killer):null
 const others=!crew&&killer?.id>0?hitBy(e).map(id=>id!==killer.id&&w.active.get(id)?.ship).filter(s=>s?.id>0&&s!==killer&&s.active&&s.hp>0&&range(s,e)<600):[]
 // Keep the receipt for each hand. The captain can have a remainder
 // and two ships sharing a prize need not have the same crew size.
 const divide=n=>{
  const paid=new Map()
  if(crew?.length){
   const part=Math.floor(n/crew.length)
   crew.forEach((p,i)=>{
    const gold=part+Number(i<n%crew.length)
    if(credit(p,{gold}))paid.set(p,gold)
   })
   return paid
  }
  const part=Math.floor(n/(others.length+1))
  for(const s of others)splitPrize(w,s,part,paid)
  return splitPrize(w,killer,n-part*others.length,paid)
 }
 if(!e.post&&e.hunt&&killer?.id>0)earnFitting(w,e,crew||claimants(w,e,killer))
 if(e.battle)battleLoss(w,e,killer,prize)
 if(e.hunt)huntPrize(w,e,killer,divide,crew)
 if(e.haven)taken(w,e,killer)
 if(e.fat)spill(w,e,killer,prize)
 if(!prize)f.wrecks.push({...e.hunt&&!e.post&&{pattern:e.hunt},x:e.x,z:e.z,id:e.id,sunk:w.w.time,until:w.w.time+210,pay,shot:special[Math.abs(e.id)%special.length]})
 if(killer?.id>0){
  if(w.w.province&&!e.battle&&!e.warrant&&!e.patrol&&!e.contract&&(e.haven||e.hunt||e.company<rogues))pirateMap(w,captain(w,killer),e.hunt?.32:.14)
  if(e.contract)onJobShipKill(w,e,captain(w,killer),prize)
  killer.victories++;killer.prizes+=Number(prize)
  const reward=prize?pay*2+8:6
  const loot=reward+(prize?3:0),cut=shareLoot(w,killer,loot)
  const paid=divide(loot-cut)
  for(const ship of new Set([...others,...(crew||[]).map(p=>p.ship)]))if(ship!==killer)shareLoot(w,ship,0)
  for(const p of crew||[])if(p.id!==killer.id){
   const own=p.own||p.ship
   if(own!==killer)own.victories++
  }
  for(const s of others)s.victories++
  let trophy=cut?'  ·  '+crowns(cut)+' to the hands':''
  if(prize){
   const before=killer.crew
   killer.crew=Math.min(specs(killer).hands,killer.crew+3)
   const joined=killer.crew-before
   const shot=stow(killer,Object.fromEntries(special.map(k=>[k,(e.mag?.[k]||0)+1])));if(shot)trophy+='  ·  '+shot
   // An intact ship yields a working fitting. Repeated captures never
   // duplicate an owned part or charge again when it is installed.
   for(const slot of ['deck','battery','frame','rig','cloth']){
    const id=e.fit[slot],item=fittings[slot][id]
    if(!item?.cost||killer.owned.includes(id))continue
    killer.owned.push(id)
    killer.prizePart={slot,id,from:e.name}
    trophy='  ·  '+item.name+trophy
    break
   }
   const handsNote=(lost?lost+(lost===1?' hand lost':' hands lost'):'no hands lost')+(joined?', +'+joined+' joined ('+killer.crew+' aboard)':'')
   const owner=w.active.get(killer.id)
   const choose=!escort&&!sailed&&owner?.ship===killer&&!owner.mate
   if(choose){
    if(killer.prizeChoice)settlePrize(w,owner,'fleet')
    offerPrize(w,owner,e)
   }
   const kept=!choose&&!sailed&&prizeHull(w,owner,e.raidFit?{...e,raidFit:null}:e)
   let fate=choose?'  ·  Decide her fate in Orders':sailed?'  ·  sailed off as your ship':kept||'  ·  '+e.name+' stripped and scuttled'
   if(kept&&e.raidFit&&takeInTow(w,killer,e))fate='  ·  '+e.name+' in tow. Anchor to release.'
   trophy+='  ·  '+handsNote+fate
  }
  for(const [hand,gold] of paid){
   const aboard=hand.ship===killer
   const title=aboard?(prize?'Prize taken':'Ship sunk  ·  Close to salvage'):
    e.name+(prize?' taken':' sunk')+(crew?' together':' with '+(w.active.get(killer.id)?.name||killer.name))
   w.msg(title+'  ·  +'+crowns(gold)+(aboard?trophy:''),'success',hand.id)
  }
 }
}
// Who did what to her, for the reckoning afterwards. A quarter of an hour of
// quiet, or a new berth, and the slate is clean.
const tallies=new WeakMap()
function slate(w,s){
 const now=w.w.time;let q=tallies.get(s);if(!q||now-q.at>300)tallies.set(s,q={hull:{},crew:{},by:null,dealt:0,from:now,braced:0,shots:0});q.at=now;return q
}
const note=(q,k,part,n)=>{if(n>0)q[part][k]=(q[part][k]||0)+n}
// A ship is safe from every gun for as long as somebody is fighting on her deck.
const boarded=(w,v)=>{for(const p of w.active.values())if(p.ship?.board?.foot&&p.ship.board.enemy===v.id)return true}
// Keep the last ten strikes in ship coordinates. A late arrival sees
// the same broken planks even after the salvo has left the event queue.
function breach(v,x,z,ball,kind,n){
 if(!ball&&kind!=='rock'&&kind!=='ram'&&kind!=='pot')return
 if(kind==='grape'||kind==='chain'||kind==='bolt')return
 const h=hulls[v.hull],dx=x-v.x,dz=z-v.z,c=Math.cos(v.yaw),s=Math.sin(v.yaw)
 const side=dx*c+dz*s<0?-1:1,along=clamp(dz*c-dx*s,-h.L*.435,h.L*.435)
 const y=clamp(ball?.alt??(kind==='rock'?.22:h.H*.67),.11,h.H+.36)
 const r=clamp(.108+Math.sqrt(n)*.022,.15,.32)
 const holes=v.breaches??=[]
 if(holes.length===10)holes.shift()
 holes.push([side,+y.toFixed(2),+along.toFixed(2),+r.toFixed(2),Math.ceil(v.hp)])
}
function rigDamage(s,now){
 if(s.mastAt==null){
  if(s.hp<=s.rating*.26||s.rig<=20){
   s.mastAt=now
   // Further shots on the other tack must not reverse a falling mast.
   s.mastSide=s.breaches?.at(-1)?.[0]||(s.id%2?1:-1)
  }
 }else if(s.hp>s.rating*.38&&s.rig>36){delete s.mastAt;delete s.mastSide}
 if(s.breaches){
  while(s.breaches.length&&s.hp>=s.breaches.at(-1)[4])s.breaches.pop()
  if(!s.breaches.length)delete s.breaches
 }
 if(s.hp>=s.rating&&s.rig>=100)delete s.scorched
}
// Only Red Reeve and the Turncoat fly this rig. Patrols and guards
// can share their company number but have different orders.
const chainRaider=e=>e?.id<0&&!e.hunt&&!e.haven&&e.pie===undefined&&(e.company===1||e.company===4)
export function keelHit(world,s,e,n){
 if(s.hp>2)hit(world,s,null,Math.min(n,Math.floor(s.hp-1)),'ram',e.x,e.z,{alt:.18})
}
function hit(w,v,attacker,damage,kind,x=v.x,z=v.z,ball){
 if(attacker?.warrant&&v.id>0){
  if(v.id!==attacker.quarry||v.id!==attacker.warrant||boardable(v)||!hulls[v.hull].guns||frozen(w,v)||refuge(w,v,true))return
 }
 if(attacker?.escort){
  // Keep a prize afloat for her owner. Even four volleys cannot sink her.
  if(v.id>0||v.hp<=1||boardable(v)||v.lock||refuge(w,v,true))return
  if(kind==='pot'||kind==='hot')kind='round'
  damage=Math.min(Math.floor(v.hp-1),damage)
  if(!damage)return
  attacker=w.active.get(attacker.escort)?.ship
  if(!attacker)return
 }
 if(v.id<0&&boarded(w,v))return
 if(v.ruse&&chaseHit(w,v,attacker,kind,creditCrew))return
 if(v.hunt==='assize'&&!v.ruse&&attacker?.id>0&&!smallFry(attacker)&&!challenged(attacker))return
 // Harbour fire carries the visitor's id for credit, not consent to a duel.
 if(v.id<0&&attacker?.id>0&&kind!=='ram'&&!ball?.battery)provoke(w,v,attacker)
 const brace=v.brace>7||v.drumUntil>w.w.time?.38:1
 const line=flagship(v),closed=line&&v.hp>v.rating*.5
 // The smuggler ducks the opening bolts and braces like the toll crew.
 // Once the hull is cracked the hands have to come out to work the pumps.
 const duck=v.hunt==='toll'||v.smuggler
 const shelteredCrew=v.raidFit||duck||v.contract?.convoy
 const covered=duck?kind!=='grape'&&v.hp>v.rating*.5:shelteredCrew&&v.hp>v.rating*.24
 // The ram's iron nose turns aside a head-on shot. Sail past her
 // charge for a clear flank. On the flagship the weak spot is aft.
 const facing=attacker&&v.raidFit?Math.cos(bearing(v,attacker)-v.yaw):0
 const plated=v.raidFit==='ram'&&facing>.76||v.raidFit==='dread'&&facing>=-.9
 if(plated&&!ball?.piercing&&kind!=='chain'&&kind!=='grape'&&kind!=='ram')damage*=v.raidFit==='ram'?.16:v.rig>55?.4:.68
 if(v.raidFit==='dread'&&facing<-.9&&kind!=='chain')damage*=2.2
 if(line)damage=lineHit(v,kind,x,z,damage)
 if(v.id>0&&legendary(v,'hull')&&kind!=='grape'&&kind!=='chain')damage*=.8
 const n=Math.max(1,Math.round(damage*brace)),hands=v.crew
 if(v.haven||v.hunt){
  if(!closed&&!covered&&!plated&&n>=12&&v.crew>1){
   const lost=Math.min(v.crew-1,Math.ceil(n/35))
   v.crew-=lost;v.missing=(v.missing||0)+lost
   fx(w,v,'splash',{x,z})
   if(!v.overboard){
    const side=(x-v.x)*Math.cos(v.yaw)+(z-v.z)*Math.sin(v.yaw)>0?-1:1
    const lostAt=w.w.province.damageAtSea??={}
    lostAt['hand'+v.id]={...castaways(w.w,v),type:'hand',crew:1,x:v.x,z:v.z,yaw:v.yaw,B:specs(v).B,side,sunk:w.w.time,returns:w.w.time+90}
    v.overboard=true
   }
  }
  if(v.haven)ring(w,v.haven)
  if(v.raidFit&&!v.battle&&attacker?.id>0){
   const p=w.active.get(attacker.id),standing=p&&w.factionStanding?.(p,v.faction)
   if(standing?.ally||standing?.truce>w.w.time)w.factionEvent?.(p,v.faction,'strike')
  }
 }
 // The lookout sees the first splash. The hands brace for the rest
 // of the volley, on the same nine-second clock as a player.
 if(shelteredCrew&&!v.brace&&ball&&attacker?.id>0)v.brace=9
 const loc=toShip(v,x,z)
 v.hitSide=loc.x>=0?1:-1;v.hitZ=+loc.z.toFixed(2)
 breach(v,x,z,ball,kind,n)
 v.hp-=n;v.hitAt=w.w.time;v.passage=false
 if(v.id>0&&attacker?.id<0)landed(attacker,v,w.w.time)
 // Part of a hull hit can be recovered by bailing. No extra damage
 // for sailing alone and no unattended ship sinks from a leak.
 if(v.id>0)v.flood=Math.min(16,(v.flood||0)+n*.32)
 if(attacker){v.last=attacker.id;if(v.id<0)wounded(v,attacker.id)}
 if((v.raidFit||v.ruse||v.hunt==='gold'||v.hunt==='toll')&&attacker?.id>0)creditCrew(w,v,attacker)
 const rig=fittings.cloth[v.fit.cloth]?.damage??1
 // A pair of deck bows used to dismast even a fresh captain before
 // the first hooks landed. Chain still parts the stays in a few hits.
 const stays=v.id<0&&(v.raidFit==='cutter'||v.raidFit==='boarders')&&!v.post&&!v.ruse
 if(kind==='bolt'&&ball?.bank==='deck')v.rig=Math.max(0,v.rig-(stays?2:9)*rig*brace)
 if(kind==='chain')v.rig=Math.max(0,v.rig-(line?5:attacker?.warrant?2+attacker.stars*2:chainRaider(attacker)?18:33)*rig*brace)
 if(!closed&&(kind==='bolt'&&!covered&&!plated||kind==='grape'))loseHands(w,v,kind==='grape'?Math.ceil((line?1:3)*brace):1)
 const crewLost=Math.max(0,hands-v.crew)
 if(crewLost>0&&hulls[v.hull]){
  const f=form(v.hull),side=v.hitSide||1,dId=shipDeckId(v),outA=v.yaw+(side>0?Math.PI/2:-Math.PI/2)
  for(let i=0;i<Math.min(3,crewLost);i++){
   const lz=clamp((v.hitZ||0)+(i-.5)*1.3,-f.half*.75,f.half*.75),tZ=clamp(lz/f.half,-1,1)
   const lx=side*Math.max(.35,f.width(tZ)-.45),ly=f.sheer(tZ)+.04,W=toWorld(v,lx,lz)
   const key=crewKey(v,v.crew+i)
   layDown(w,{id:key,name:v.id<0?'Hand of '+v.name:'Deckhand',kind:v.id<0?'raider':'settler',civilian:v.id>0,as:v.id<0?'raider':'sailor',x:W.x,y:ly,z:W.z,angle:-v.yaw,deck:{id:dId,hull:v.hull,x:lx,y:ly,z:lz},wound:{x:Math.sin(outA),z:-Math.cos(outA),side:i%2?1:-1,blast:true,hard:true,ball:kind==='grape'?1:1.3,part:'chest'}})
  }
 }
 if(kind==='hot'||kind==='pot'){
  v.scorched=true
  if(!v.fire)v.embers=0
  if(kind==='hot'&&attacker&&flagship(attacker))v.embers=attacker.id
  v.fire=Math.max(v.fire,9*brace)
 }
 if(v.id>0){
  const q=slate(w,v);note(q,kind==='rock'||kind==='ram'?kind:ammo[kind]?'guns':'bow','hull',n);note(q,kind==='grape'?'grape':'shot','crew',hands-v.crew)
  if(attacker?.id<0){q.shots++;if(brace<1)q.braced++;q.by={name:attacker.name,type:specs(attacker).type,guns:specs(attacker).guns,crew:attacker.crew}}
 }else if(attacker?.id>0)slate(w,attacker).dealt+=n
 rigDamage(v,w.w.time)
 fx(w,v,'hit',{x,z,damage:n,kindOf:kind,...ball&&{y:+ball.alt.toFixed(2)}})
 if(v.hp<=0&&v.id<0)defeat(w,v,attacker)
}
// A ball may outlive the ship that fired it. Keep her last orders
// until it falls, including who was entitled to pass unharmed.
const firedBy=new WeakMap()
function ballistics(w,ships){
 const f=w.w.fleet
 const floats=f.shots.length&&f.enemies.filter(o=>o.ruse?.float)
 f.shots=f.shots.filter(b=>{
  const firer=ships.find(q=>q.id===b.id)||firedBy.get(b)||w.active.get(b.id)?.ship
  // An answering salvo can outlive its ship. Never let it turn into
  // an unclaimed kill or a shot at a town after a change of command.
  if(b.battle&&(!f.battle||b.rival>0&&!ships.some(s=>s.id===b.rival&&s.active&&s.hp>0&&!s.board&&!refuge(w,s,true))))return false
  if(b.iceRig&&!firer)return false
  if(b.escort&&firer?.escort!==b.escort)return false
  const old=b.age
  b.age+=dt
  if(b.age<0)return true
  if(old<=0){
   if(b.end){
    // The last gun can fire half a second after the first. Carry the
    // carriage forward with its deck while retaining the original aim.
    if(!firer||!firer.active&&firer.id>0||firer.hp<=0)return false
    Object.assign(b,trainedGun(firer,specs(firer),b.bank,b.i,b.end,b.spread))
    const d=range(b,b.end)
    b.life=Math.max(.15,d/b.v)+.06;b.arc=loft(b.lob?'pot':b.kind,d)
    delete b.end;delete b.spread
   }
   if(b.id<0&&firer)firedBy.set(b,firer)
   fx(w,b,'gun',{bank:b.bank,i:b.i,weapon:b.lob?'pot':b.bow?'bolt':b.kind,yaw:b.yaw,y:b.y})
  }
  const move=b.v*(b.age-Math.max(0,old)),count=Math.ceil(move/1.9)
  for(let i=0;i<count;i++){
   b.x+=Math.sin(b.yaw)*move/count;b.z-=Math.cos(b.yaw)*move/count
   const age=b.age-(1-(i+1)/count)*move/b.v
   const t=age/(b.life-.06)
   b.alt=b.y*(1-t)+4*b.arc*t*(1-t)+(b.rise||0)*t
   if(b.iceRig){
    const p=w.active.get(b.gunner)
    const e=w.w.province.enemies.find(e=>e.hp>0&&Math.abs(e.y+1-b.alt)<1.5&&range(e,b)<1.35)
    if(e&&p){pierce(w.marches,e,p,b.dmg,'pierce',{x:b.x,y:b.alt,z:b.z});return false}
   }
   if(b.kind==='bolt'&&b.id>0&&b.rise){
    const e=w.w.province.enemies.find(e=>e.hp>0&&e.shadow?.key==='S:'+b.id&&Math.abs(e.y+1-b.alt)<3&&range(e,b)<3)
    const p=w.active.get(b.gunner)||w.active.get(b.id)
    if(e&&p){pierce(w.marches,e,p,b.dmg*2,'pierce',{x:b.x,y:b.alt,z:b.z});return false}
    if(age>=b.life-.06)return false
    continue
   }
   if(b.y>30&&b.alt>Math.max(12,w.atlas.height(b.x,b.z)+12))continue
   if(floats.length&&b.id>0&&!b.battery&&floatHit(w,b,firer,floats)){fx(w,b,'burst');return false}
   if(!b.escort&&b.id>0&&!b.battery&&shoalShot(w,b)){fx(w,b,'splash',{kindOf:b.kind});return false}
   if(b.prey&&pirateShot(w,b)){fx(w,b,'hit',{id:0,damage:b.dmg,kindOf:b.kind,by:b.id});return false}
   if(!b.escort&&!b.battery&&b.id>0&&(fortHit(w,b)||strikeBattery(w,b))){fx(w,b,'impact',{material:'pier',hard:14});return false}
   if(!b.escort&&b.id>0&&seaShot(w,b)){fx(w,b,'hit',{id:0,damage:b.dmg,kindOf:b.kind,by:b.id});return false}
   if(!b.escort&&!b.battery&&b.id>0&&struckGalley(w,firer,b)){fx(w,b,'hit',{id:0,damage:b.dmg,kindOf:b.kind,by:b.id});return false}
   if(!b.escort&&b.id>0&&struckRaid(w,firer,b)){fx(w,b,'hit',{id:0,damage:b.dmg,kindOf:b.kind,by:b.id});return false}
   if(w.atlas.height(b.x,b.z)>(b.battery||b.kind==='pot'?Math.max(0,b.alt):0)){fx(w,b,'splash',{kindOf:b.kind,land:1});return false}
   if(!b.warning&&!b.prey&&b.kind!=='pot'){
    for(const v of ships){
     if(v.hp<=0||(b.rival?v.id!==b.rival:v.id*b.id>=0)||range(v,b)>(v.raidFit==='dread'?33:flagship(v)?29:21)||b.raid&&!exposed(w,b.raid,v)||(b.quarry?b.quarry!==v.id||!firer?.ruse||refuge(w,v,true):v.id>0&&!b.battle&&firer&&spared(w,firer,v)))continue
     if(b.rival&&firer?.faction&&v.faction&&!rivals(w,firer,v))continue
     const h=specs(v),a=bearing(v,b)-v.yaw,d=range(v,b)
     if(b.alt<h.H+2.4&&(d*Math.sin(a)/(h.B*.53+1.2))**2+(d*Math.cos(a)/(h.L*.52+1))**2<1){
      hit(w,v,firer,b.dmg,b.kind,b.x,b.z,b);return false
     }
    }
   }
   if(age>=b.life-.06){
    if(b.kind==='pot'){
     for(const v of ships)if(v.id*b.id<0&&v.hp>0&&range(v,b)<(b.radius||14)&&(!b.raid||exposed(w,b.raid,v))&&(b.quarry?b.quarry===v.id&&firer?.ruse&&!v.board&&!refuge(w,v,true):v.id<0||!firer||!spared(w,firer,v)))hit(w,v,firer,b.dmg,'pot')
     fx(w,b,'burst')
    }else{fx(w,b,'splash',{kindOf:b.kind});if(!b.iceRig&&!b.escort&&!b.battery&&b.id>0)shotAt(w,firer,b.x,b.z)}
    return false
   }
  }
  return true
 })
}

// Each company has preferred water, a fighting distance and a distinct
// fitting worth taking aboard. The first hunt is the balanced lake saker.
const companies=[
 {name:'Ash Jackal',paint:'orc',rig:'lug',deck:'pot',battery:'saker',shot:'hot',distance:103},
 {name:'Red Reeve',paint:'orc',rig:'square',deck:'bolt',battery:'saker',shot:'chain',distance:69},
 {name:'Gallows Knot',paint:'orc',rig:'lateen',deck:'bolt',battery:'drake',shot:'grape',distance:47,ram:true},
 {name:'Dust & Iron',paint:'elf',rig:'square',deck:'falcon',battery:'basilisk',shot:'round',distance:134},
 {name:'The Turncoat',paint:'dwarf',rig:'lateen',deck:'falcon',battery:'saker',shot:'chain',distance:85},
 // The ship the Thripp Line sends after whoever has been rude to a galley.
 {name:'The Long Account',paint:'human',rig:'square',deck:'falcon',battery:'saker',shot:'chain',distance:74}
],rogues=5
// Water to turn in, and a clear way across: nobody lies in wait in a marsh.
export function roomy(chart,q,s){
 for(let a=0;a<8;a++)if(chart.height(q.x+Math.sin(a*pi/4)*45,q.z+Math.cos(a*pi/4)*45)>-2)return false
 const n=Math.ceil(range(q,s)/14)
 for(let i=1;i<n-1;i++)if(chart.height(q.x+(s.x-q.x)*i/n,q.z+(s.z-q.z)*i/n)>-1.2)return false
 return true
}
export const chase=(world,s)=>danger(world,s,550)||sheltered(world,s)?false:spawn(world,s,false,rogues)
export function spawn(w,s,force=false,who,testHull,contract,watch){
 if(!force&&(s.outsailed?.next>w.w.time||who===undefined&&s.pursuit?.next>w.w.time))return false
 const f=w.w.fleet
 // Nobody goes hunting on a frozen lake.
 if(f.enemies.filter(e=>!e.haven&&!e.hunt).length>=9||seenBy(w,w.active.get(helmsman(w,s)),()=>iceState(w.atlas)?.level>.3))return
 const serial=++f.seq
 for(let i=0;i<24;i++){
  const side=watch?.i%2?-1:1
  const arc=!watch?0:watch.level<3?Math.PI+watch.i*.78:watch.level===3?[0,-1.4,1.4][watch.i]:[0,-.48,.48,-1.9,1.9][watch.i]
  const yaw=s.yaw+(watch?arc+side*i*.31:(i%2?-1:1)*(.65+i*.23))
  const q=offset({...s,yaw},0,contract?.ambush?-130:force?-210:watch?.level>=3?-225:-340)
  if(watch&&(f.enemies.some(e=>range(q,e)<82)||bearingIce(w.atlas,q.x,q.z))||refuge(w,q,true)||w.atlas.height(q.x,q.z)>-3||combatants(w).some(p=>range(p,q)<100)||!roomy(w.atlas,q,s))continue
  const smuggler=!force&&who===undefined&&s.hull==='swift'
  const classIndex=smuggler?0:Math.min(3,Math.floor(s.victories/2)+(specs(s).guns>=5?1:0))
  const e=vessel(-serial,q,contract?.hull||testHull||[['swift','mackinaw'],['heron','scow'],['trader','gunscow'],['brig','schooner']][classIndex][serial%4===3?1:0])
  // Never the one that was sunk a minute ago.
  // A planned ambush uses the long guns of Dust & Iron. The patrol
  // knows the bearing and comes to the fight loaded and undamaged.
  e.company=contract?.ambush?3:who??serial%rogues
  if(!contract?.ambush&&who===undefined&&companies[e.company].name===f.last)e.company=(e.company+1)%rogues
  const captain=companies[e.company]
  Object.assign(e.fit,{paint:captain.paint,crest:'star',rig:captain.rig,battery:captain.battery,
   deck:classIndex>1&&captain.deck==='bolt'?'falcon':captain.deck,frame:captain.ram?'beak':'cedar'})
  if(contract){
   e.contract=contract;e.name=contract.name
   if(contract.convoy){
    e.fit.cloth='hemp'
    muster(e).gunner=officer('Watch gunner','elf',captain.name)
    learn(e,'gunner',100)
   }
  }
  else if(testHull&&!watch){e.testing=s.id;e.name=hulls[testHull].name}
  else if(!watch)f.last=e.name=captain.name
  e.yaw=wrap(yaw+pi+.52);e.sail=2;e.anchor=false;e.speed=3;e.canvas=.7;e.order='steel'
  e.ready.left=e.ready.right=e.ready.deck=w.w.time+(contract?.ambush?1:6)
  if(!contract?.ambush)e.hp=Math.round(e.hp*.85)
  f.enemies.push(e)
  if(watch)return e
  if(force||who!==undefined)provoke(w,e,s)
  else if(smallFry(s)){
   e.quiet=true
   if(smuggler){
    e.name='The Tea Thief';e.smuggler=true;e.ready.deck=w.w.time
    msg(w,s,'The Tea Thief · Smuggler ahead. Fire to fight or sail past.','bell')
   }
   return true
  }
  if(testHull)return e
  if(who===undefined&&!force){
   const [name,line]=articles[e.company]
   e.skipper=name
   if(e.company<2)e.terms=w.w.time+10
   msg(w,s,name+' of '+e.name+' · '+line,'toll')
   return true
  }
  msg(w,s,who===undefined?'Hostile colours  ·  '+e.name:'A ship in the Line’s colours  ·  '+e.name+' would like a word','toll')
  return true
 }
}
// Lines across: the prize is hauled in until the two lie side by side.
function haulIn(w,s,e){
 const a=specs(s),b=specs(e),to=offset(s,s.board.side*((beamOf(a)+beamOf(b))*.5+1.6),0),d=range(e,to),k=Math.min(1,dt*Math.min(16,3+d*.45)/Math.max(d,.01))
 if(w.atlas.height(e.x+(to.x-e.x)*k,e.z+(to.z-e.z)*k)<-.6){e.x+=(to.x-e.x)*k;e.z+=(to.z-e.z)*k}
 const turn=wrap(s.yaw-e.yaw),near=Math.abs(turn)>pi/2?wrap(turn+pi):turn
 e.yaw=wrap(e.yaw+clamp(near,-.7*dt,.7*dt));e.speed=e.sway=e.turn=0
}
// A town looks after whoever is coming in. Its guns speak to anybody who is
// hunting within reach of the pier, and nobody argues with a harbour.
const shelter=harbourPeace
const inHarbour=(w,s)=>{
 const port=closePort(w,s)
 return port&&range(s,port)<=shelter
}
export function sheltered(w,s){
 const port=closePort(w,s);if(!port||range(s,port)>shelter)return null
 return !port.own||w.w.province.builds.some(b=>b.done&&b.kind==='watchtower'&&Math.hypot(b.x-port.x,b.z-port.z)<170)?port:null
}
function harbourGuns(w,players){
 const f=w.w.fleet,now=w.w.time
 for(const s of players){
  if(!s.active||s.hp<=0||s.racing||s.board?.foot)continue
  const port=sheltered(w,s),p=w.active.get(s.id),j=p?.justice
  if(!w.alone&&j?.level>=2&&hulls[s.hull].guns&&pastChain(p)&&!frozen(w,s)&&j.towns?.[j.port]?.fine&&now>j.grace&&['piracy','sinking','killing'].includes(j.charge)){
   if(port&&!port.own&&(j.level===6||j.towns[port.id]?.fine)&&!(j.battery>now)&&!s.pilotage){
    const gun=train(w,port,s)
    if(!gun)continue
    j.battery=now+6
    const d=range(gun,s),v=118,to=offset(s,Math.sin(f.seq*5.3)*3,-s.speed*d/v)
    msg(w,s,port.name+' is firing on your ship. Leave the harbour or settle your fine.','toll')
    f.shots.push({id:-1000000000,n:++f.seq,bank:'deck',i:0,kind:'round',...gun,
     yaw:bearing(gun,to),v,age:0,life:range(gun,to)/v+.06,arc:loft('round',d),dmg:9})
   }
  }
  if(!port||silent(f.batteries?.[port.id],now))continue
  const e=nearest(port,f.enemies.filter(e=>!e.warrant&&e.hp>0&&!e.struck&&!e.lock&&!boardable(e)&&(e.pie===undefined||e.roused)&&range(e,port)<620));if(!e)continue
  if(!e.shy)msg(w,s,(port.own?'Your tower':'The harbour guns of '+port.name)+' '+(port.own?'opens':'open')+' up  ·  '+e.name+' turns away','success')
  e.shy=now+16;e.from={x:port.x,z:port.z};e.aimAt=0
  if(now<(e.warned||0))continue
  e.warned=now+3.6
  const tower=port.own&&w.w.province.builds.find(b=>b.done&&b.kind==='watchtower'&&range(port,b)<170)
  const from=tower?{x:tower.x,z:tower.z,y:w.atlas.height(tower.x,tower.z)+5,battery:true}:train(w,port,e)
  if(!from)continue
  const d=range(from,e),jitter=Math.sin(f.seq*5.3),v=118
  const to=offset(e,jitter*15,-e.speed*d/v)
  f.shots.push({id:s.id,n:++f.seq,bank:'deck',i:0,kind:'round',...from,yaw:bearing(from,to),v,age:0,life:range(from,to)/v+.06,arc:loft('round',d),dmg:9})
 }
}
// A bow driven into another hull cannot turn under sail. Back clear
// on the sweeps, then hold one tack until there is room for a new pass.
const opening=new WeakMap()
function standOff(w,e,s,d,rel,h,shoal){
 if(d>70&&!opening.has(e))return
 const now=w.w.time,clear=(h.L+specs(s).L)*.5+4
 let leg=opening.get(e)
 if(leg&&(leg.id!==s.id||leg.until<=now||d>clear+42)){opening.delete(e);leg=null}
 if(!leg&&d<clear&&(e.ramAt>now-3||Math.abs(e.speed)<4||d<clear*.75)){
  leg={id:s.id,side:rel>0?1:-1,back:Math.abs(rel)<1.4,until:now+20}
  opening.set(e,leg)
 }
 if(!leg)return
 const aft=offset(e,0,h.L)
 if(d>=clear+7||w.atlas.height(aft.x,aft.z)>=-draught(h))leg.back=false
 const astern=leg.back
 e.oars=astern?-1:1;e.sail=astern?0:2;e.tactic=astern?'Backing clear':'Opening the range'
 if(astern||e.speed<-.45)return 0
 if(!shoal)return wrap(rel-leg.side*2.35)
}
function skipper(w,e,targets){
 const fields=w.w.province?.fields
 if(fields?.length)targets=targets.filter(s=>!fields.some(f=>f.mist&&f.until>w.w.time&&Math.hypot(s.x-f.x,s.z-f.z)<f.mist))
 const held=e.lock&&targets.find(p=>p.board?.enemy===e.id);if(held)return haulIn(w,held,e)
 if(e.ruse&&chaseStep(w,e,step,hit))return
 if(e.battle)return
 if(e.decoy?.until>w.w.time&&!e.iced&&!e.lock&&!boardable(e)){
  e.tactic='Answering the pennant';e.sail=2;e.aimAt=0
  step(w,e,specs(e),clamp(wrap(bearing(e,e.decoy)-e.yaw)*2,-1,1))
  return
 }
 if(e.retreat>w.w.time)targets=[]
 if(e.merchant){e.hp=0;return}
 if(e.warrant&&!e.lock&&!boardable(e)){
  const wanted=warrantOrders(w,e,targets,step)
  if(wanted)return engage(w,e,wanted,false)
  return
 }
 if(!e.lock&&!boardable(e)&&targets.some(s=>s.ensign))targets=targets.filter(s=>
  !s.ensign||!s.active||invited(w,e,s)||!passes(w,e,w.active.get(helmsman(w,s)??s.id)))
 for(const s of targets){
  const q=s.pursuit,t=w.w.time
  if(q?.id===e.id&&q.start+120<=t&&q.last+45>=t&&!(q.fighting>t-30)&&!boardable(e))return breakOff(w,e,s,step)
 }
 if(!e.haven&&!e.fat&&!e.lock&&!e.iced){
  const key=e.hunt||e.name,time=w.w.time
  if(targets.some(s=>s.outsailed?.[key]>time)&&!boardable(e)){
   const gone=nearest(e,targets.filter(s=>s.outsailed?.[key]>time))
   targets=targets.filter(s=>!(s.outsailed?.[key]>time))
   if(e.pickOver>time&&!targets.some(s=>range(e,s)<720)){
    e.tactic='Picking over the wreck';e.sail=e.oars=0
    return step(w,e,specs(e),0)
   }
   // A patrol turns clear, then resumes its route. A lone raider
   // keeps sailing away until she is over the horizon.
   const clear=gone.outsailed[key]>time+690&&range(e,gone)<460
   if((clear||!e.hunt&&e.pie===undefined)&&!targets.some(s=>range(e,s)<720))return turnAway(w,e,gone,step)
  }
 }
 if(targets.some(s=>resting(w,e,s))){
  const willing=targets.filter(s=>!resting(w,e,s))
  if(!e.hunt&&!e.haven&&e.pie===undefined&&!willing.some(s=>range(e,s)<720))return turnAway(w,e,nearest(e,targets),step)
  targets=willing
 }
 if((e.smuggler||targets.some(s=>smallFry(s)))&&!boardable(e)){
  let passing,near=720
  const willing=targets.filter(s=>{
   if(!spared(w,e,s))return true
   const d=range(e,s)
   if(d<near&&!s.shroud&&!s.pilotage&&!s.board&&!s.racing){passing=s;near=d}
   return false
  })
  if(passing&&!willing.some(s=>range(s,e)<600)){
   // The Magpies still post their lookouts. They can see a trader
   // without having leave to fire at her.
   if(e.pie!==undefined&&e.fat)minded(w,e,passing)
   if(lookOver(w,e,passing,step))return
  }
  targets=willing
 }
 if(e.hunt){
  if(e.lock)e.lock=0
  targets=patrolOrders(w,e,targets,step,e.raidFit?inHarbour:sheltered)
  if(!targets.length)return
 }
 if(e.haven){
  if(e.lock)e.lock=0
  targets=watchOrders(w,e,targets,step)
  if(!targets.length)return
 }
 const s=nearest(e,targets.filter(p=>p.active&&!p.shroud&&!p.racing&&!(w.helms.get(p.id)?.calm>w.w.time))),now=w.w.time
 if(!s&&e.pie!==undefined&&!e.lock&&!boardable(e))return step(w,e,specs(e),keepStation(w,e))
 if(!s){
  e.aimAt=0;e.sail=1;e.tactic=targets.some(p=>p.shroud)?'Lost in smoke':targets.some(p=>p.racing)?'Watching the race':'Keeping her distance'
  step(w,e,specs(e),.3)
  return
 }
 if(e.terms){
  if(now<e.terms&&!e.hitAt&&!e.lock){
   e.aimAt=0;e.sail=1;e.quiet=true
   if(!s.sail&&range(e,s)<600){
    msg(w,s,e.skipper+' · “Keep her. I know that patch on the sail.”','toll')
    delete e.terms
    e.passed=s.id
   }
   return step(w,e,specs(e),0)
  }
  delete e.terms
 }
 if(e.passed&&!e.hitAt&&!e.lock)return turnAway(w,e,s,step)
 if(e.lock){e.lock=0;e.anchor=false}
 // Beaten is beaten. The sails come down, she loses her way, and she waits.
 if(boardable(e)){
  opening.delete(e)
  if(!e.struck){e.struck=true;e.aimAt=e.hookAt=0;msg(w,s,e.name+' is dead in the water  ·  Come alongside and board her','success')}
  Object.assign(e,{sail:0,oars:0,anchor:false,tactic:'Dead in the water'})
  e.speed*=1-.5*dt;return step(w,e,specs(e),0)
 }
 e.struck=false
 const pie=e.pie!==undefined
 if(pie&&!minded(w,e,s))return step(w,e,specs(e),keepStation(w,e))
 engage(w,e,s,pie)
}
// The same captain takes a broadside, opens the range and waits their
// turn to fire. A friendly captain has a separate volley clock and no ram.
function engage(w,e,s,pie,ships){
 const now=w.w.time,friend=!!e.escort
 const d=range(s,e),a=bearing(e,s),rel=wrap(a-e.yaw),sign=rel>0?1:-1
 if(!friend&&!e.fat&&!e.raidFit&&!(e.shy>now)){
  if(!e.warrant&&giveUp(w,e,s,d,step))return
  e.quiet=false
 }
 const preference=talent(e,'gunner',5)
 // An armed trader still fights at the range of her warship hull.
 const hull=hulls[e.hull]
 const captain=friend?{distance:hull.role==='war'||hull.kind==='war'?85:122,shot:preference==null?'round':preference?'grape':'chain'}:flagship(e)?e.phase==='rig'?{distance:169,shot:'chain'}:{distance:94,shot:'round'}:e.hunt==='warden'?{distance:144,shot:'round'}:e.raidFit==='dread'?{distance:177,shot:'round'}:e.raidFit?{distance:e.hunt==='gate'?191:96,shot:e.post===1?'chain':(e.hunt==='gate'||e.second)&&!e.post?'hot':'round'}:e.hunt==='toll'?{distance:161,shot:'chain'}:e.hunt==='queen'?(s.rig>60?{distance:137,shot:'chain'}:companies[2]):pie?wing:companies[e.company]||companies[1],broad=d<captain.distance+81
 const charge=captain.ram&&!s.board?.foot&&d<127&&Math.abs(rel)<.59&&e.rig>40&&now>(e.ramAt||0)+8
 let turn=broad&&!charge?rel-sign*(pi/2+clamp((captain.distance-d)*.011,-1.1,.8)):rel
 const escort=e.hunt==='warden'&&e.post&&screen(w,e,s,turn)
 if(escort){
  if(escort.raid)hit(w,s,e,92,'boarders')
  turn=escort.turn
 }
 const ahead=offset(e,0,-34-Math.abs(e.speed)*2.4),shoalAhead=w.atlas.height(ahead.x,ahead.z)>-1.5
 if(shoalAhead)turn=sign*2
 if(!escort)e.sail=!broad||charge||d>captain.distance+34?3:d<captain.distance-6?1:2
 e.oars=e.warrant&&hulls[e.hull].oared?1:0
 if(!escort)e.tactic=charge?'Ramming  ·  B to brace':broad?captain.distance>110?'Keeping range':'Turning guns':'Closing'
 if(flagship(e)){
  e.tactic=e.phase==='rig'?'Cut her rigging':e.phase==='guns'?'Break the upper guns':'Use grape'
  if(e.phase!=='rig'){
   e.sail=e.rig<=45?0:1
   if(!e.sail)turn=rel-sign*pi/2
  }
 }
 // The one with everything in her makes for home, and only shoots at what follows.
 if(e.fat){turn=run(w,e);e.sail=3;e.tactic='Running for it'}
 const shy=e.shy>now;if(shy){turn=wrap(bearing(e.from,e)-e.yaw);if(shoalAhead)turn=sign*2;e.sail=3;e.tactic='Turning from the harbour guns'}
 // A closer ship can take over the chase between aim and release.
 // Give that helmsman a full warning before firing across the new bow.
 if(e.aimAt&&e.aimFor!==s.id)e.aimAt=0
 if(!shy&&!e.fat)e.chasing=s.id
 const h=specs(e)
 if(!escort&&!shy&&!e.fat&&!s.board&&!flagship(e)){
  const away=standOff(w,e,s,d,rel,h,shoalAhead)
  if(away!=null)turn=away
 }
 if(friend){
  const pilot=escortHelm(w,e,h,e.yaw+turn,h.speed,ships)
  step(w,e,h,pilot.helm,pilot)
  if(talent(e,'gunner',10)!==1&&ships.some(q=>q!==e&&q.id>0&&range(e,q)<d&&Math.abs(wrap(bearing(e,q)-a))*range(e,q)<hulls[q.hull].B+3))return
 }else step(w,e,h,clamp(turn*2.5,-1,1)*(flagship(e)&&e.rig<=45?.19:1))
 // They will not fire into two hulls lashed together, with their own people on one.
 if(shy||s.board?.foot){e.aimAt=e.lowerAt=0;return}
 if(flagship(e)){
  lowerBattery(w,e,s,fire)
  if(e.phase==='hot'){e.aimAt=0;return}
 }
 if(e.raidFit==='dread'&&e.second)lowerBattery(w,e,s,(world,ship,bank,mark)=>{
  fire(world,ship,bank,mark,null,1)
  fire(world,ship,bank,mark,null,2)
 })
 if(e.warrant&&(!h.guns||!hulls[s.hull].guns||boardable(s)||d>165)){e.aimAt=0;return}
 if(d>330||!broad&&d>h.gun.reach){e.aimAt=0;return}
 const bank=sign<0?'left':'right'
 for(const side of [bank,'deck']){
  const gun=side==='deck'?h.gun:h.shot
  let kind=e.warrant&&e.stars===6&&e.wing!==2?'round':captain.shot
  if(!e.mag[kind]||kind==='chain'&&s.rig<55||kind==='hot'&&s.fire||gun.reach*ammo[kind].reach<d)kind='round'
  // At anchor a sloop can keep firing the bow mount from 190 m.
  // Answer at the same range once the helm has chosen to fight.
  const reach=side==='deck'&&e.smuggler?gun.reach:Math.min(gun.reach,e.raidFit==='pack'&&side==='deck'?252:captain.distance+58)
  if(e.ready[side]>now||d>reach||side==='deck'&&e.ready[bank]-now>loadTime(e,bank)*1.5-2)continue
  if(side!=='deck'&&Math.abs(wrap(a-direction(e,side)))>.48)continue
  if(!e.aimAt){
   // They take it in turns, so that there is always a moment to brace and a moment to answer.
   if(e.warrant){
    const j=w.active.get(e.warrant)?.justice
    if(!j||j.volley>now)break
    j.volley=now+5.8-e.stars*.65
   }
   const clock=friend?'answers':'volley'
   if((w[clock]||0)>now&&w[clock]<now+5)break
   w[clock]=now+(s.victories<4?2.3:s.victories<10?1.6:s.victories<20?1.1:.7)
   e.aimAt=now+1.25;e.aimFor=s.id;e.aimBank=side;e.aimShot=side==='deck'?gun.name:ammo[kind].name
   break
  }
  if(e.aimAt<=now&&e.aimBank===side){
   if(side!=='deck')e.ammo=kind
   fire(w,e,side,offset(s,0,-s.speed*d/gun.v*(.83+.017*rank(e,'gunner'))))
   e.aimAt=0
  }
 }
 if(e.aimAt&&now>e.aimAt+1)e.aimAt=0
}
// How hard she sits on the bottom. Nothing or less, and she floats.
function shoal(world,q,h,yaw){
 const chart=world.atlas,v=world.w.province
 let k=Math.max(chart.height(q.x,q.z),ringFloor(q.x,q.z,v))+draught(h)
 for(const d of [-.45,.42]){const a=offset({...q,yaw},0,d*h.L);k=Math.max(k,chart.height(a.x,a.z)+Math.min(.17,draught(h)),ringFloor(a.x,a.z,v))}
 return k
}
const grounded=(world,q,h,yaw)=>shoal(world,q,h,yaw)>0
// Little water under her and reeds along her sides: she drags long before she
// sticks, and the bigger the hull the sooner it is felt.
export function shallows(chart,s,h){
 const deep=-chart.height(s.x,s.z),need=draught(h)
 return deep>=need?1e9:need<=.34?2.6:2.6+7*clamp((deep-.34)/(need-.34),0,1)
}
// Poles translate the hull into deeper water without turning or setting sail.
function poleOff(w,s,h){
 const a=w.atlas
 let best=-Infinity,to=null
 for(let i=0;i<24;i++){
  const yaw=i*pi/12,u=Math.sin(yaw),v=-Math.cos(yaw),q={x:s.x+.24*u,z:s.z+.24*v}
  if(grounded(w,q,h,s.yaw)||hitsPier(a,s,q,h,s.yaw,s.yaw,w.w.province?.builds))continue
  let score=0
  for(const d of [1,3,7,12])for(const k of [-.45,0,.42]){
   const p=offset(s,0,k*h.L)
   score+=Math.min(5,-a.height(p.x+u*d,p.z+v*d))/Math.sqrt(d)
  }
  if(score>best){best=score;to=q}
 }
 if(to){s.x=to.x;s.z=to.z;s.poled+=dt}
 if(!to||s.poled>=4){s.poled=0;s.aground=false;hold(s);msg(w,s,'At anchor. Set sail when ready.')}
}
// Look along the actual track, including leeway. Leave enough room to
// slow at four metres per second per second before the bow gets there.
function lookout(w,s,h){
 const v=Math.hypot(s.speed,s.sway),reach=6+v*v/8,chart=w.atlas,need=draught(h)
 const others=[...new Set([...w.active.values()].map(o=>o.ship).concat(w.w.fleet.enemies))].filter(o=>o&&o!==s&&o.hp>0&&(o.active||o.id<0)).map(o=>({...specs(o),...o}))
 if(chart.source&&w.w.province)others.push(...trafficNear(w,s))
 const shore=barriers(chart,s,reach+h.L,w.w.province?.builds,moored(w,s),s)
 guardBoom(w,s,shore)
 const boats=barriers({},s,reach+h.L,null,others)
 const along=v?s.speed/v:1,side=v?s.sway/v:0
 for(let d=1;d<=reach;d++){
  const at=offset(s,side*d,-along*d)
  let why=touching(boats,at,h,s.yaw)?'another boat':touching(shore,at,h,s.yaw)?'the pier':null
  for(const x of [0,-.3,.3]){
   const bow=offset({...at,yaw:s.yaw},x*h.B,-Math.sign(along)*h.L*(x?.41:.5))
   const y=chart.height(bow.x,bow.z)
   if(y>-need){why=y>0?'land':'shallow water';break}
   if(bearingIce(chart,bow.x,bow.z)){why='ice';break}
  }
  if(!why)continue
  if(d<=5){
   hold(s);s.speed=s.sway=s.turn=0
   msg(w,s,'Stopped before '+why+'.','anchor')
  }else{
   const k=Math.min(1,Math.sqrt(8*(d-5))/v)
   s.speed*=k;s.sway*=k
  }
  return
 }
}
const cruising=190
function changeLift(world,s,storm){
 const now=world.w.time
 let to=cruising,mast
 if(storm||s.lift&&!s.mast){
  const id=['westair','roundair','eastair'].find(id=>range(s,spotOf(id,guest))<32)
  const ridge=heights.find(q=>range(s,q)<26)
  if(ridge){
   mast=ridge.id
   to=Math.max(world.atlas.height(ridge.x,ridge.z),world.atlas.height(s.x,s.z))+18
  }else if(id){
   mast=id
   to=Math.max(spotOf(id,guest).y,world.atlas.height(s.x,s.z))+5
  }else if(!grounded(world,s,specs(s),s.yaw)&&world.atlas.water(s.x,s.z)){
   to=0
  }else if(storm){
   mast='storm'
   to=Math.max(0,world.atlas.height(s.x,s.z))+24
  }else return msg(world,s,'Land on deep water, by a balloon mast or over a Krell roost.')
 }else if(weatherAt(now,s.x,s.z).storm>.5)return msg(world,s,'Wait for the storm to pass.')
 hold(s);s.speed=s.turn=s.sway=0;s.warp=1
 s.ballast=ballast(s,now,to,mast);delete s.mast
 msg(world,s,storm?'Storm. Taking on ballast.':to===cruising?'Let go the lines.':'Taking on ballast.')
}
function step(w,s,h,helm,pilot){
 const ai=s.id<0||!!pilot,now=w.w.time,chart=w.atlas,stuck=!ai&&s.aground
 if(s.spindle?.until>now&&!s.anchor&&!s.lift&&range(s,s.spindle)<85){
  helm=s.spindle.side;s.sway+=.42*helm
 }else if(s.spindle)delete s.spindle
 if(s.snaredUntil>now)s.speed*=.82
 if(h.airship&&(s.ballast||s.lift)){
  if(!s.mast&&(!s.ballast||s.ballast.b.y===cruising)&&weatherAt(now,s.x,s.z).storm>.5)changeLift(w,s,true)
  if(s.ballast){
   const q=aloft(s.ballast,now-s.ballast.at)
   s.lift=q.y
   if(q.done){
    s.mast=s.ballast.mast;delete s.ballast
    msg(w,s,s.mast==='storm'?'Stormbound.':s.mast?'Made fast at the mast.':s.lift?'At height.':'Afloat.')
   }
   return
  }
  if(s.mast)return
  const q=drive(s,h,sailing(s,now,h),helm,dt)
  if(Math.abs(q.x)>45000||Math.abs(q.z)>18000||chart.height(q.x,q.z)>s.lift-28){
   hold(s);s.speed=s.sway=0;return
  }
  s.total+=range(s,q);Object.assign(s,q)
  return
 }
 if(stuck){
  if(!s.oars){
   s.heel=damp(s.heel,s.poled?0:Math.sign(s.heel||1)*.12,3,dt)
   if(s.poled)poleOff(w,s,h)
   return
  }
  s.aground=false
 }
 const flow=sailing(s,now,h)
 let error=0,yieldTo
 if(s.pilot&&s.route.length){
  while(s.route.length){
   const next=s.route[0],last=s.route.length===1,d=range(s,next)
   if(d>66)break
   // Berths have a large mooring circle. At a beach, finish closer to
   // the chosen anchorage so the landing party can reach dry ground.
   const nearPier=last&&range(next,closePort(w,next))<2
   // Stay on this leg until the shortcut into the next is clear.
   if(d>=(last?(nearPier?36:16):clamp(s.speed*2,7,36)))break
   if(!last&&d>3){
    const to=s.route[1],k=Math.min(1,80/Math.max(1,range(next,to)))
    if(!channel(chart,s,{x:next.x+(to.x-next.x)*k,z:next.z+(to.z-next.z)*k},draught(h)))break
   }
   s.leg=s.route.shift()
  }
  if(!s.route.length){
   const dock=dockTarget(chart,s,havens(w))
   hold(s);msg(w,s,dock?.near?dock.port.name+' pier · '+Math.round(dock.distance)+' m · Anchor down':'On station  ·  Anchor down','anchor')
  }else{
   const drift=flow.steam?0:Math.atan2(.5*Math.sin(flow.rel)*s.canvas,Math.max(s.speed,2))
   // Correct cross-track drift long before the end of an open-water
   // leg. A degree of error over 15 km can put a hull on the next island.
   const dest=s.route[0],leg=s.leg||s,d=Math.max(1,range(leg,dest))
   const ahead=clamp(25+Math.abs(s.speed)*6,25,155)
   const k=clamp(((s.x-leg.x)*(dest.x-leg.x)+(s.z-leg.z)*(dest.z-leg.z))/(d*d)+ahead/d,0,1)
   const look={x:leg.x+(dest.x-leg.x)*k,z:leg.z+(dest.z-leg.z)*k}
   const course=bearing(s,look)
   // Read the last collision sweep. Looking up traffic here as well
   // would cache its position before the other helmsmen had moved.
   const watch=tracks.get(s)
   if(watch?.traffic&&now-watch.at<dt*1.5)yieldTo=pilotCourse(chart,s,h,course,watch.traffic,draught(h))
   error=wrap(course+(yieldTo?.turn||0)-s.yaw-drift)
   helm=clamp(error*2.35-.62*s.turn,-1,1)
  }
 }
 if(!ai&&s.passage&&(danger(w,s,245)&&!s.shroud||s.fire||s.anchor)){
  s.passage=false;msg(w,s,'Fast passage ended')
 }
 // Take way off only on a closing course. Turning away or ordering
 // a burst lets the captain carry on past a prize without boarding.
 if(!ai){
  const prize=!s.board&&!s.burst&&nearest(s,w.w.fleet.enemies.filter(e=>!e.lock&&range(s,e)<180&&boardable(e)&&Math.abs(wrap(bearing(s,e)-s.yaw))<1.08))
  if(prize){
   s.passage=false;s.approach=prize.id
   s.speed=Math.min(s.speed,Math.max(2,(range(s,prize)-grapple)*.17+2))
  }else if(s.approach)delete s.approach
 }
 const warp=s.passage?warpMax:1
 let limit=warp
 const blocked=s.passage&&passageBlock(w,s)
 if(blocked){
  s.passage=false;s.warp=limit=1
  msg(w,s,'Fast passage ended. '+blocked)
 }
 if(s.passage){
  // Compress distance only. Steering, weapons and the rest of the world stay
  // in real time. Shorten the stride before a turn, shoal or final waypoint.
  const turn=s.pilot?Math.abs(error)+Math.abs(s.turn)*.6:Math.abs(helm)
  limit=Math.min(limit,1+31*Math.exp(-turn*9))
  if(s.pilot){
   const left=range(s,s.route[0])
   // Give the last approach actual braking time, even under fast passage.
   limit=Math.min(limit,s.route.length===1?Math.max(1,(left-52)/28):1+left/22)
  }
  for(let d=20;d<440;d+=15){
   const q=offset(s,0,-d)
   if(chart.height(q.x,q.z)>-draught(h)-.6){limit=Math.min(limit,Math.max(1,(d-48)/14));break}
  }
 }
 s.warp=Math.min(limit,damp(s.warp,warp,1.3,dt))
 const priorYaw=s.yaw,priorSpeed=s.speed
 const next=drive(s,h,flow,helm,dt),most=shallows(chart,s,h)
 if(Math.abs(s.speed)>most)s.speed=Math.sign(s.speed)*damp(Math.abs(s.speed),most,1.6,dt)
 // Turn under reduced canvas before making way. When leaving a tight
 // cove the pilot can turn in place on the sweeps, even facing inland.
 if(s.pilot){
  const angle=Math.abs(error),d=range(s,s.route[0]),tight=chart.height(s.x,s.z)>-draught(h)-2
  const pace=Math.min(1,Math.max(0,1.15-angle*(tight?7:1.5)),d/55+.16)
  // Handing over at speed cannot erase the ship's momentum. Brake into
  // a turn, using the previous tick so full sail cannot fight the brake.
  const limit=Math.min(flow.top*pace,yieldTo?.limit??Infinity,s.route.length===1?2+.16*Math.max(0,d-32):Infinity)
  s.speed=Math.min(s.speed,Math.max(limit,priorSpeed-dt*(3+.6*Math.max(0,priorSpeed-limit))))
  Object.assign(next,offset(s,s.sway*dt*pace,-s.speed*dt))
 }
 if(s.departureWatch&&(s.departureWatch<=now||Math.abs(helm)>.08||s.oars||s.anchor||s.pilot||s.passage||s.sail!==2))delete s.departureWatch
 if(!ai&&(s.wheel===-1||s.departureWatch)&&!s.anchor){
  lookout(w,s,h)
  Object.assign(next,offset(s,s.sway*dt,-s.speed*dt))
 }
 if(pilot){
  s.warp=pilot.warp
  s.speed=clamp(s.speed,0,pilot.limit)
  Object.assign(next,offset(s,0,-s.speed*dt))
 }
 const dx=(next.x-s.x)*s.warp,dz=(next.z-s.z)*s.warp
 const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/(ai?1.8:.42))),shore=barriers(chart,s,h.L/2+3+Math.hypot(dx,dz),w.w.province?.builds,moored(w,s))
 guardBoom(w,s,shore)
 if(pilot){
  const near=pilot.traffic.filter(o=>range(s,o)<(h.L+o.L)/2+5+Math.hypot(dx,dz))
  if(near.length)shore.push(...barriers({},s,h.L/2+5+Math.hypot(dx,dz),null,near))
  const probe={...offset(s,0,-s.speed*.28),yaw:s.yaw}
  if(touching(shore,probe,h,s.yaw,.5)||!floatable(chart,probe,h)||chart.height(next.x,next.z)>-draught(h)){
   s.speed=s.turn=s.sway=0;s.yaw=priorYaw;s.tactic='Waiting for room'
   return
  }
 }
 if(!ai&&chart.source?.fast){
  for(const o of nearbyGrove(chart.source,s.x,s.z,h.L/2+4+Math.hypot(dx,dz))){
   if(o.type==='rock'&&!w.w.province?.felled?.[o.id])shore.push({x:o.x,z:o.z,w:o.radius,d:o.radius,a:0,round:true,material:'rock'})
  }
 }
 // The way she came on is the way off: backing is allowed wherever it is no
 // shallower than here, and rowing on only where it is deeper.
 const rising=q=>shoal(w,q,h,s.yaw)<=shoal(w,s,h,priorYaw)+(s.oars<0?1e-6:-1e-6)
 for(let i=0;i<n;i++){
  const q={x:s.x+dx/n,z:s.z+dz/n}
  if(pilot&&(shore.length&&touching(shore,q,h,s.yaw,.25)||n>1&&!floatable(chart,{...q,yaw:s.yaw},h))){
   s.speed=s.turn=s.sway=0;s.yaw=priorYaw;s.tactic='Waiting for room'
   return
  }
  // Thin ice slows her, sound ice stops her, and the way back stays free.
  const ice=!s.pale&&!(s.cutUntil>now)&&throughIce(chart,h,{x:s.x,z:s.z,yaw:priorYaw},{x:q.x,z:q.z,yaw:s.yaw})
  if(ice){
   const hard=Math.hypot(s.speed,s.sway);if(ice.stop&&hard>.8)impact(w,s,hard,'ice',q.x,q.z)
   q.x=ice.x;q.z=ice.z;s.yaw=ice.yaw;s.speed=slowed(s.speed,ice.top,dt);s.sway*=.8;s.passage=false;s.warp=1
   if(ice.stop){
    if(pilot){s.yaw=priorYaw;s.speed=0;s.tactic='Waiting for ice';return}
    if(ai){s.yaw=wrap(priorYaw+1.8);s.speed*=.1;return}
    s.turn*=.7
    if((s.iceNotice||0)<now){
     msg(w,s,s.pilot?'Pilot stopped at the edge of the ice. Follow the open track.':'Solid ice. Stop, then hold S or pull the left stick back to reverse.')
     s.iceNotice=now+35
    }
    if(s.pilot)hold(s)
    s.x=q.x;s.z=q.z
    break
   }
  }
  if(!ai&&q.x>warren.x-h.L&&s.x<=warren.x&&checkedAtWarren(w.active.get(helmsman(w,s))||w.active.get(s.id),s,q,h)){
   // Lay the sails down and back water on the sweeps. Keep the helm
   // free so even a deep ship can come round in the narrow channel.
   s.passage=s.pilot=false;s.sail=s.oars=s.canvas=0;s.warp=1;s.turn=0
   s.speed=-2*Math.sin(s.yaw);s.sway=-2*Math.cos(s.yaw)
   break
  }
  if(stoppedByChain(w.w.province,s,q,h)){hold(s);s.speed=s.sway=0;break}
  // Along a pier or a moored ship she leans, turns off and slides on. The
  // sails stay up and nobody lets go of an anchor.
  const at={x:q.x,z:q.z,yaw:s.yaw,speed:s.speed,sway:s.sway,turn:s.turn},met=shore.length&&fend(shore,at,h)
  if(met){
   // The chart's deep-water mark can be beyond a floating market.
   // End the course at the last clear position once the berth is in
   // reach, before applying the next step into the timbers.
   if(!ai&&s.pilot&&!met.ship&&(met.material==='raft'||met.material==='pier')){
    const dock=dockTarget(chart,s,havens(w)),goal=s.route.at(-1)
    if(dock?.near&&goal&&range(goal,dock.port)<2){
     hold(s);s.speed=s.sway=s.turn=0;s.yaw=priorYaw;s.route.length=0
     msg(w,s,dock.port.name+' pier · '+Math.round(dock.distance)+' m · Anchor down','anchor')
     break
    }
   }
   if(met.material==='boom')ramBoom(w,s,met.hard)
   impact(w,s,met.hard,met.material,met.x,met.z)
   // Exposed teeth split planks even at rowing speed. A gentle brush
   // or backing clear does no harm.
   const spikes=met.material==='spikes',hurt=bruise(met.hard*(spikes?1.65:1))
   if(met.ship&&met.hard>.06&&!ai){
    const boat=trafficNear(w,s).find(b=>b.type==='moored'&&b.id===met.ship)
    if(boat)bumpBoat(w,s,boat,met,met.hard,hurt)
   }
   if(hurt&&now>=(s.bump||0)){hit(w,s,null,hurt,'rock',met.x,met.z);s.bump=now+2;if(!ai)msg(w,s,met.ship?'Struck a moored ship.':spikes?'Vesk stakes. Steer between the white tips.':met.material==='boom'?'Struck the boom.':met.material==='rock'?'Struck rock.':met.material==='raft'?'Struck timber.':'Struck the pier.','hull')}
   else if(!ai&&(s.pilot||Math.abs(at.speed)<.35&&(s.sail||s.oars>0))&&now>(s.nudge||0)){msg(w,s,'Something is in the way. Hold S or pull the left stick back to reverse.');s.nudge=now+9}
   if(s.pilot)hold(s)
   q.x=at.x;q.z=at.z;s.yaw=at.yaw;s.speed=at.speed;s.sway=at.sway;s.turn=at.turn
   if(grounded(w,q,h,s.yaw)&&!(s.oars&&rising(q))){s.speed=s.sway=s.turn=0;break}
   s.x=q.x;s.z=q.z;s.aground=false;if(!ai)s.total+=Math.hypot(dx,dz)/n
   break
  }
  // Recheck the actual track too, including old courses, bearings,
  // drift, and a ship that moved while the chart was open.
  if(s.pilot&&(chart.height(q.x,q.z)>-draught(h)||grounded(w,q,h,s.yaw))){
   hold(s);s.speed=s.sway=0;s.yaw=priorYaw
   msg(w,s,'Pilot stopped before shallow water. Plot a new course.','anchor')
   break
  }
  if(!ai&&s.oars&&grounded(w,q,h,s.yaw)&&grounded(w,s,h,priorYaw)&&(stuck||s.oars<0)){
   if(rising(q)){s.x=q.x;s.z=q.z;s.speed=clamp(s.speed,-2.4,2.4);continue}
   // Hard on. The poles come out, and the oars go on helping.
   if(stuck){Object.assign(s,{yaw:priorYaw,speed:0,sway:0,turn:0,aground:true,warp:1});poleOff(w,s,h);return}
  }
  if(grounded(w,q,h,s.yaw)){
   const speed=Math.hypot(s.speed,s.sway),bow=offset(s,0,-Math.sign(s.speed)*h.L*.45)
   impact(w,s,speed,Math.max(chart.height(q.x,q.z),chart.height(bow.x,bow.z))>0?'rock':'sand',bow.x,bow.z)
   if(speed>3&&now>=(s.bump||0)){
    hit(w,s,null,Math.min(20,speed*1.05),'rock',bow.x,bow.z);s.bump=now+3
   }
   if(ai){s.yaw=wrap(priorYaw+1.8);s.speed*=.1;return}
   if(s.pilot||s.passage)msg(w,s,'Shoals ahead · Pilot stopped')
   hold(s)
   Object.assign(s,{yaw:priorYaw,heel:Math.sign(s.turn||s.heel||1)*.21,speed:0,sway:0,turn:0,rudder:0,canvas:0,aground:true,poled:0,warp:1})
   return
  }
  s.aground=false
  s.x=q.x;s.z=q.z
  if(!ai)s.total+=Math.hypot(dx,dz)/n
 }
}
function upkeep(w,s,ships){
 const h=specs(s)
 watchWork(w,s,h,dt)
 s.brace=Math.max(0,s.brace-dt)
 if(s.shroud)s.shroud=Math.max(0,s.shroud-dt)
 if(s.fouled)s.fouled=Math.max(0,s.fouled-dt)
 if(s.fire>0&&s.tideKnot&&!(s.nextTears>w.w.time)){
  s.fire=s.embers=0;s.nextTears=w.w.time+90
  msg(w,s,'Silver Tears · The figurehead quenched the fire.','splash')
 }
 if(s.fire>0){
  // Hot iron keeps burning until the carpenters get to it or we break off.
  if(s.embers&&(s.order==='pump'||s.board||!w.w.fleet.enemies.some(e=>e.id===s.embers&&e.hp>0&&!boardable(e)&&range(s,e)<245)))s.embers=0
  if(!s.embers)s.fire=Math.max(0,s.fire-(s.order==='pump'?3:1)*dt)
  s.hp-=dt*1.8;if(s.id>0)note(slate(w,s),'fire','hull',dt*1.8)
 }
 if(s.repair>0){
  const work=Math.min(s.repair,dt*repairRate(s,h)*(s.stations?.mend?2:1))
  s.repair=Math.max(0,s.repair-work)
  s.hp=Math.min(h.hp,s.hp+h.hp*.05*work)
  s.rig=Math.min(100,s.rig+6*work)
 }else if(s.order==='pump'){
  const hand=s.id>0&&s.rune&&rankOf(w.active.get(s.id),'wakewrights')>=5
  if(hand||w.w.time-(s.hitAt||0)>6){
   s.hp=Math.min(h.hp,s.hp+(hand?1.5:.75)*dt*repairRate(s,h))
   s.rig=Math.min(100,s.rig+dt*repairRate(s,h))
  }
 }
 rigDamage(s,w.w.time)
 if(s.hp<=0&&s.id<0)defeat(w,s,ships.find(q=>q.id===s.last))
}
// Resolve once per pair. An anchored hull takes the blow on her cable.
// Never move a boarding deck out from under people or dislodge a berthed ship.
const contacts=new WeakMap(),bumps=new WeakMap(),tracks=new WeakMap()
function impact(w,s,hard,material,x=s.x,z=s.z){
 if(!(hard>.06))return
 const now=w.w.time,last=bumps.get(s)
 if(last&&now-last.at<.55&&hard<last.hard+2)return
 bumps.set(s,{at:now,hard})
 fx(w,s,'impact',{x,z,hard,material})
}
const poseBefore=s=>({x:s.x,z:s.z,yaw:s.yaw})
const civilian=v=>({L:v.L,B:v.B,mass:v.type==='galley'?400:Math.max(2,v.L*v.B*.33)})

// Keep scrapes out of the gunfire ledger. Otherwise the next shot looks
// like a second hit and nobody reports it. A long rub is only one blow.
const knocks=new WeakMap()
function bumpBoat(w,s,v,at,hard,damage){
 const p=w.active.get(s.id),now=w.w.time
 if(!p||w.alone||v.of===p.id)return
 let log=knocks.get(s)
 if(!log)knocks.set(s,log=new Map())
 const prev=log.get(v.key)
 if(prev&&now-prev.touch<.5){prev.touch=now;return}
 if(prev&&now-prev.at<2.5)return
 for(const [key,o] of log)if(now-o.touch>60)log.delete(key)
 const hits=prev?.hits.filter(t=>now-t<=60)||[]
 if(damage&&Math.abs(s.speed)>2)hits.push(now)
 log.set(v.key,{at:now,touch:now,hits})
 // A square hit at forty knots is faster than a Tern under full sail.
 if(damage&&(s.speed>=20&&hard>=20||hits.length>=3||v.type==='raider')){
  damageBoat(w,p,{s:v,ram:true,x:at.x,z:at.z},damage)
 }else msg(w,s,'Mind your bow!')
}

export function contact(w,s,v,civil=false,from=s,was=v){
 if(s.lift||v.lift||s.battle&&civil)return
 if(s.hp<=0||v.hp<=0||v.pilotage||!civil&&(s.board?.enemy===v.id||v.board?.enemy===s.id))return
 // Check the swept boxes before working out a pair's mass and fittings.
 // Even the three-decker fits inside a thirty-two metre radius.
 if(!civil&&(Math.max(s.x,from.x)+64<Math.min(v.x,was.x)||Math.max(v.x,was.x)+64<Math.min(s.x,from.x)||
  Math.max(s.z,from.z)+64<Math.min(v.z,was.z)||Math.max(v.z,was.z)+64<Math.min(s.z,from.z)))return
 const h=specs(s),g=civil?civilian(v):specs(v)
 const c=swept(s,h,v,g,from,was)
 if(!c)return
 if(s.escort&&(civil||v.id>0)||v.escort&&s.id>0){
  const follower=s.escort?s:v
  Object.assign(follower,s.escort?from:was)
  follower.speed=follower.sway=follower.turn=0
  return
 }
 let along=0,otherAlong=0
 if(c.t<1){
  // Stop at the first touch, but let the hulls slide along the tangent.
  // Rewinding that part too pins a fast ship against a slower bow.
  if(!civil){
   along=(s.x-c.p.x)*c.nz-(s.z-c.p.z)*c.nx
   otherAlong=(v.x-c.q.x)*c.nz-(v.z-c.q.z)*c.nx
  }
  Object.assign(s,poseBefore(c.p))
  if(!civil)Object.assign(v,poseBefore(c.q))
 }
 const material=civil?v.type:'hull'
 impact(w,s,c.closing,material,c.x,c.z)
 if(civil&&v.type!=='wreck'&&c.closing>.06&&!s.board&&!s.lock)bumpBoat(w,s,v,c,c.prow?c.closing:0,c.b.damage)
 if(!civil&&v.id>0)impact(w,v,c.closing,'hull',c.x,c.z)
 const fixed=q=>q.anchor||q.board||q.lock||q.aground
 const anchor=fixed(s),other=civil||fixed(v)
 const react=(q,r,m,wall)=>{
  const breaks=civil&&g.mass<m.mass*.5&&c.b.damage>=18+v.L*3.8&&v.type!=='wreck'
  const scale=wall&&!breaks?1+m.mass/(q===s?g:h).mass:1
  // Leave a millimetre of daylight. Rounding two touching keels back
  // into each other can rewind both ships to the start of every tick.
  const d=clamp(r.shift*scale+Math.sign(r.shift)*.001,-1.65,1.65)
  const to={x:q.x+c.nx*d,z:q.z+c.nz*d},slide=q===s?along:otherAlong
  if(slide&&Math.abs(slide)<3){
   const end={x:to.x+c.nz*slide,z:to.z-c.nx*slide}
   if(!grounded(w,end,m,q.yaw)&&!stoppedByChain(w.w.province,q,end,m))Object.assign(to,end)
  }
  if(!(q.id>0&&w.active.get(q.id)?.ship===q&&checkedAtWarren(w.active.get(q.id),q,to,m))&&w.atlas.height(to.x,to.z)<-draught(m)&&!hitsPier(w.atlas,q,to,m,q.yaw,q.yaw,w.w.province?.builds)&&!bearingIce(w.atlas,to.x,to.z))Object.assign(q,to)
  q.speed+=r.dv*scale
  q.sway+=r.drift*scale
  q.turn=clamp(q.turn+r.turn,-.64,.64)
  q.heel=clamp(q.heel+r.heel,-.35,.35)
  q.passage=false;q.warp=1
 }
 if(!anchor)react(s,c.a,h,other)
 if(!other)react(v,c.b,g,anchor)
 if(s.battle||v.battle||civil&&v.type==='wreck'&&v.kind)return
 if(!civil&&(s.id<0&&v.id>0&&spared(w,s,v)||v.id<0&&s.id>0&&spared(w,v,s)))return
 if(s.raidFit&&v.id>0&&!exposed(w,s.hunt,v)||v.raidFit&&s.id>0&&!exposed(w,v.hunt,s))return
 if(!c.a.damage||w.alone||s.board||s.lock||v.board||v.lock)return
 let last=contacts.get(s)
 if(!last)contacts.set(s,last=new Map())
 const key=civil?v.key:v.id,now=w.w.time
 if(last.get(key)>now)return
 for(const [id,t] of last)if(t<=now)last.delete(id)
 last.set(key,now+2.5)
 const struck=(q,a,r)=>{
  if(charmed(w,q))return
  // A committed run can stove in a side, but a sound ship always
  // gets a chance to break away before the next pass.
  const surge=a?.id>0&&bloodAwake(w.active.get(a.id),'bloodcurrent',now)
  const charge=a?.raidFit==='ram'&&a.rush>now
  hit(w,q,a,charge?Math.min((q.rating||specs(q).hp)*.85,r.damage*4.5):r.damage*(surge?1.65:1),'ram',c.x,c.z)
  q.ramAt=now
 }
 struck(s,civil?null:v,c.a)
 if(!civil)struck(v,s,c.b)
}
// She does not vanish. She rolls, and goes, and they are all in the water.
export const goingDown=sinkingTime
// The fight and salvage ledger can finish immediately. Keep just enough
// of the hull to see it sink, even if somebody salvages the cargo first.
function foundering(world,s){
 const {id,hull,name,fit,x,z,yaw,rating,rig,canvas,fire,breaches,mastAt,mastSide,scorched,raidFit,colour,raidTrim,figurehead,post}=s
 const lost=world.w.time,f=world.w.fleet
 const list=f.foundering??=[]
 list.push({id,hull,name,fit:{...fit},x,z,yaw,rating,rig,canvas,fire,breaches,mastAt:mastAt??lost+2,mastSide,scorched,raidFit,colour,raidTrim,figurehead,post,lost})
}
function founder(world,now){
 let going=false
 for(const s of new Set([...world.active.values()].map(p=>p.ship))){
  if(s?.outfits)recoverCrew(s)
  if(s?.active&&charmed(world,s)){const h=specs(s);s.hp=h.hp;s.rig=100;s.fire=0;s.crew=h.hands}
  if(!s?.active||s.hp>0){if(s?.lost)s.lost=0;continue}
  going=true
  if(!s.lost){
   s.mastAt??=now+2
   // Take one prize and let her consort pass. The survivor can
   // still choose to turn back and fight over the wreck.
   const e=s.last<0&&now-s.hitAt<2&&world.w.fleet.enemies.find(o=>o.id===s.last)
   if(chainRaider(e)){
    e.quiet=true;e.aimAt=e.chasing=0;e.pickOver=now+12
    for(const p of world.active.values()){
     const q=p.ship
     if(!q?.active||range(q,s)>400)continue
     const book=q.outsailed??={}
     book[e.name]=now+480
     if(q!==s&&!p.travel)world.msg(e.name+' stops for the wreck. Keep sailing.','bell',p.id)
    }
   }
   lostChase(world,s)
   foundering(world,s);abandon(world,s)
   if(world.active.get(s.id)?.justice?.level){
    for(const q of world.w.fleet.enemies)if(q.quarry===s.id)q.withdraw=true
    world.active.get(s.id).justice.grace=now+180
   }
   s.lost=now;s.hp=0;hold(s);s.board=null;s.speed=s.sway=0;s.burst=false
   fx(world,s,'sink');msg(world,s,'She is going down','toll')
  }else if(now-s.lost>goingDown){s.lost=0;rescue(world,s,true)}
 }
 return going
}
function command(w,s,ships){
 const e=s.board&&w.w.fleet.enemies.find(o=>o.id===s.board.enemy&&o.hp>0)
 if(e&&s.signal==='Board'){
  if(s.board.until<w.w.time)clash(w,s,-1)
  return
 }
 if(e)e.lock=0
 s.board=null
 const move=escortOrders(w,s)
 if(!move)return
 if(move.id<0){
  if(s.signal!=='Board')return engage(w,s,move,false,ships)
  if(s.crew>1&&(!s.hooks||s.hooks<=w.w.time)){
   board(w,s,move)
   if(s.board){sendOver(w,s);s.tactic='Boarding'}
  }
  return
 }
 const {h}=move,pilot=escortHelm(w,s,h,move.course,move.speed,ships)
 step(w,s,h,pilot.helm,pilot)
}
export function tickNavy(world){
 if(world.w.province)tickBridges(world)
 if(world.returning?.size){
  const now=Date.now()
  for(const [id,o] of world.returning)if(now>o.until){
   // Do not reset a live crew under a returning owner.
   if(id===o.s.id&&hands(world,o.s).length)continue
   world.returning.delete(id)
  }
 }
 for(const p of world.active.values())if(p.newKeels){
  world.msg('Your ships have new hulls. Names, colours and cargo are safe.','',p.id)
  delete p.newKeels
 }
 watchBay(world,dt)
 tickWrecks(world)
 for(const p of world.active.values())if(p.travel?.floatPost)carryPost(world,p)
 const f=world.w.fleet,now=world.w.time
 if(f.hauls?.length&&now-f.hauls[0].hook.at>=2){
  f.hauls=f.hauls.filter(q=>now-q.hook.at<2)
  if(!f.hauls.length)delete f.hauls
 }
 if(f.foundering?.length&&now-f.foundering[0].lost>goingDown+48){
  f.foundering=f.foundering.filter(q=>now-q.lost<=goingDown+48||q.hook&&now-q.hook.at<2)
  if(!f.foundering.length)delete f.foundering
 }
 const going=founder(world,now),players=combatants(world)
 if(f.holdFire){
  const host=players.find(s=>s.id===f.holdFire.host)
  if(now>=f.holdFire.until||host&&!host.anchor&&host.speed>0&&f.enemies.some(e=>e.hp>0&&range(e,host)<120))delete f.holdFire
 }
 const escorts=flotilla(world,players)
 const before=new Map()
 for(const e of f.enemies)e.chasing=0
 for(const s of [...players,...escorts,...f.enemies])before.set(s,poseBefore(s))
 tickCoves(world)
 tickPatrols(world,players,spawn)
 if(f.battle?.visible)battleTows(world,(_,o,to,boat)=>clearTow(world,o,to,boat))
 for(const s of players){
  // A mate can still be sailing through customs while the owner's
  // connection is down. The search follows the hold and its owner.
  const p=captain(world,s)
  if(p?.ship!==s)continue
  if(s.pocket)inspectCargo(world,p)
  if(s.search||Math.abs(s.x-shores.elm.x)<380)customs(world,p,s)
 }
 batteries(world,players)
 tickMagpies(world,players)
 if(!players.length){
  if(world.w.province?.yielding||world.active.size)steerTraffic(world,[],dt)
  if(going)return
  if(f.enemies.length||f.events.length||f.shots.length){
   f.enemies=f.enemies.filter(e=>(e.haven||e.hunt||waitingAtRail(world,e))&&e.hp>0);f.shots=f.shots.filter(b=>b.iceRig||b.battery&&b.id>0||b.battle&&f.battle?.visible)
   f.events=f.events.filter(q=>q.t>now-.85&&(q.id>1e9||q.proof||f.battle?.visible||q.kind==='gun'&&q.bank==='deck'))
   if(f.shots.length)ballistics(world,f.shots.some(b=>b.iceRig)?f.enemies:f.enemies.filter(e=>e.battle))
  }
  f.wrecks=f.wrecks.filter(q=>q.until>now)
  f.mines=[]
  return
 }
 f.events=f.events.filter(q=>q.t>now-.85)
 f.wrecks=f.wrecks.filter(q=>q.until>now)
 // Between one thing and the next, somebody aboard can always find a bandage.
 if(Math.floor(now*2)!==Math.floor((now-dt)*2))for(const s of players)if(s.active&&now-(s.hitAt||-9)>5&&!s.fire)for(const p of hands(world,s))if(aboard(p)&&!p.travel&&p.hp>0&&p.hp<100)p.hp=Math.min(100,p.hp+2)
 for(const s of players){
  const c=world.helms.get(helmsman(world,s))||{helm:0,until:0},p=world.active.get(s.id)
  // A second player can join a paused voyage. Secure the unattended
  // ship on the first live tick without stopping the other crew's clock.
  if(c.paused&&!s.anchor&&!s.pilotage)hold(s)
  if(s.lostOars>now)s.oars=0
  if(c.until<now){c.helm=0;s.oars=0;c.burst=false}
  if(s.board&&!f.enemies.some(e=>e.id===s.board.enemy&&e.hp>0))s.board=null
  if(s.board?.how==='marines'&&!s.board.foot&&!s.board.clear&&s.board.until<now)clash(world,s,-1)
  if(!s.active)continue
  if(s.prizeChoice&&p?.ship===s&&(!s.anchor||s.board||range(s,s.prizeChoice)>75))settlePrize(world,p,'fleet')
  mess(world,p,s,dt)
  // The hands haul for as long as the key is down and their wind lasts.
  const able=c.burst&&s.sail>0&&!s.anchor&&!s.board&&!s.passage&&!(s.fouled>0)
  if(able&&(s.burst?s.breath>0:s.breath>burst.again)){
   if(!s.burst)fx(world,s,'haul')
   s.burst=true;s.breath=Math.max(0,s.breath-dt/(burst.spend*(s.order==='sheet'?1.35:1)))
  }else{s.burst=false;s.breath=Math.min(1,(s.breath??1)+dt/burst.rest)}
  if(s.turnIn)awaitTurn(world,s)
  if(s.pilotage){if(s.hawser)letGo(world,s);piloted(world,s);continue}
  if(s.winterCamp){holdFast(s);stations(world,s,specs(s),dt);continue}
  if((s.boundUntil||now%2400>=1000&&now%2400<1771)&&freezeIn(world,s,hands(world,s)))continue
  const old=s.total,h=specs(s)
  if(s.flood)s.flood=Math.min(s.flood,Math.max(0,h.hp-s.hp))
  stations(world,s,h,dt)
  seenBy(world,world.active.get(helmsman(world,s))||p,()=>step(world,s,h,c.helm))
  if(s.winch){
   const e=f.enemies.find(o=>o.id===s.winch.id)
   if(!e||e.lock||!boardable(e)||range(s,e)>150||s.winch.until<now||s.board||s.lift||refuge(world,e,true))delete s.winch
   else{
    const to=pullLine(s,e,(h.L+specs(e).L)*.5+4)
    if(to&&clearTow(world,e,to))Object.assign(e,to)
   }
  }
  if(s.hawser)towPrize(world,s,h)
  const far=Math.floor(s.total/500)-Math.floor(old/500)
  if(far)for(const q of hands(world,s))if(q.skills&&aboard(q))q.skills.sailing+=far
  if(!s.lift&&!s.ballast&&!f.enemies.some(e=>e.ruse?.hands?.includes(s.id)))piratePass(world,p,s,()=>!danger(world,s,550)&&range(s,closePort(world,s))>1100&&spawn(world,s))
 }
 f.enemies=f.enemies.filter(e=>e.hp>0&&(e.haven||e.hunt||waitingAtRail(world,e)||players.some(p=>range(p,e)<(e.struck||e.pie!==undefined?1800:720))))
 const afloat=players.filter(s=>!s.lift)
 for(const s of players)if(s.active&&s.lift)upkeep(world,s,players)
 harbourGuns(world,afloat)
 const ships=[...afloat.filter(q=>q.active),...escorts,...f.enemies]
 for(const s of escorts)command(world,s,ships)
 const exposed=afloat.filter(s=>!refuge(world,s,true))
 const line=escorts.length?[...afloat,...escorts]:afloat
 const fight=escorts.length?[...exposed,...escorts.filter(s=>!refuge(world,s,true)&&!s.limp)]:exposed
 for(const e of f.enemies){
  if(waitingAtRail(world,e))continue
  if(waitingForCrew(f,e)){
   e.speed=e.turn=e.sway=0
   // A guest can hail before the host. Pause the bell and the volley together.
   if(e.ruse&&!e.post){
    e.ruse.strike+=now-e.ruse.start
    e.ruse.start=now
   }
   if(e.hunt!=='toll')continue
  }
  skipper(world,e,e.lock?line:boardable(e)||e.shy>now?afloat:e.hunt||e.haven||e.pie!=null?exposed:fight)
 }
 steerTraffic(world,ships,dt)
 mines(world,ships)
 for(const s of ships)upkeep(world,s,ships)
 const colliders=new Set(ships)
 for(const p of world.active.values())if(p.ship?.active&&!p.ship.lift&&p.ship.anchor)colliders.add(p.ship)
 const fleet=[...colliders]
 for(let i=0;i<fleet.length;i++){
  const s=fleet[i]
  if(s.hp<=0||s.pilotage)continue
  for(let j=i+1;j<fleet.length;j++)contact(world,s,fleet[j],false,before.get(s),before.get(fleet[j]))
  if(!s.anchor&&!s.board&&!s.lock){
   const post=nearPost(s,145)
   if(post?.id==='boom'&&f.posts?.boom>now){
    for(const end of gateEnds)contact(world,s,end,true,before.get(s))
   }else if(post)contact(world,s,post,true,before.get(s))
  }
  if(s.id>0&&!s.board&&!s.tow&&(!s.anchor||Math.abs(s.speed)>.1)&&world.w.province&&world.atlas.source){
   const from=before.get(s)||s,reach=range(from,s)+60
   const traffic=trafficNear(world,s),list=traffic.filter(b=>b.type!=='moored'&&range(s,b)<reach&&world.w.province.damageAtSea?.[b.key]?.sunk==null)
   for(const q of f.wrecks)if(range(s,q)<reach)list.push({...q,key:'wreck'+q.id,type:'wreck',L:5,B:3,yaw:0,speed:0})
   const last=tracks.get(s),poses=new Map()
   tracks.set(s,{at:now,poses,traffic:s.pilot?traffic:null})
   for(const b of list){
    poses.set(b.key,poseBefore(b))
    const old=last&&now-last.at<dt*1.5&&last.poses.get(b.key)
    const was=old&&range(old,b)<5?old:{...offset(b,0,b.speed*dt),yaw:b.yaw}
    contact(world,s,b,true,from,was)
   }
  }
 }
 for(const s of fleet)if(s.winterCamp)holdFast(s)
 ballistics(world,ships)
 for(const s of escorts)beaten(world,s)
 for(const e of f.enemies)if(e.take){
  delete e.take
  const p=world.active.get(e.warrant),s=p?.ship
  if(!s?.active||s.id!==e.quarry||s.hp<=0||!p.justice?.level||e.hp<=0||boardable(e)||e.withdraw||range(s,e)>grapple)continue
  const port=territory(s)
  for(const q of f.enemies)if(q.warrant===p.id)q.withdraw=true
  // Arrest a wanted guest without requisitioning an innocent captain's ship.
  if(p.own&&s.id!==p.id){
   signOff(world,p,true)
   watchArrest(world,p,port)
   continue
  }
  pullUp(world,s,port)
  for(const q of hands(world,s)){
   if(q.travel&&!q.travel.deck?.hull)continue
   q.travel=null;q.atYard=false
   if(q===p)watchArrest(world,p,port)
   else{
    ashore(world,q)
    world.msg('The watch towed '+s.name+' to '+port.name+'.','bell',q.id)
   }
  }
 }
}
