import {tickFlocks} from './flocks.js'
import {tickCompanions,companionAction} from './companions.js'
import {coinSave,readCoins} from './coinSave.js'
import {crowns} from '../shared/purse.js'
import {answer} from './clanWars.js'
import {joinManitou,tickManitou} from './manitou.js'
import {magicAction,tickMagic,joinMagic,leaveMagic} from './magic.js'
import {bowLike} from '../shared/weapons.js'
import {armedAtOars} from '../shared/waterMeetings.js'
import {restoreStanding} from './oldLake.js'
import {standings} from '../shared/regard.js'
import './solids.js'
import {testingAction} from './testing.js'
import {restoreCabins} from '../shared/cabins.js'
import {bridgeClock,bridgeStates} from '../shared/bridgePlan.js'
import {caveSafeSpot} from '../shared/caves/ground.js'
import {tickTraffic,traffic,saveTraffic,wayAction} from './wayfarers.js'
import {shopClock} from '../shared/shops.js'
import {checkIce,safeThaw,digBank,winterTrade} from './ice.js'
import {yearStartFor} from '../shared/season.js'
import {restoreVehicles} from './oldVehicles.js'
import {tickTransport,transportAction,parkRide} from './transport.js'
import {cabinAction} from './cabins.js'
import {resettle} from './resettle.js'
import {initDealers,dealerAction} from './dealers.js'
import {register,berths,fleetLog,fleetAction,underway} from './flotilla.js'
import {pilotOf} from './paddle.js'
import {pauseWarrant} from './reputation.js'
import {waypointAction,tickWaypoints} from './waypoint.js'
import {tickMeals,roast} from './meals.js'
import {takeField} from './field.js'
import {armedTool} from '../shared/arms.js'
import {livestockAction} from './livestock.js'
import {marketAction,tickMarkets} from './market.js'
import {pickHerb} from './medicine.js'
import {newPockets,goodsVersion,restoreAmmo,fillBalances,goodsAction,quay,syncStorage,materials,have,pay,pack,makeSupply,store,canBuild} from './goods.js'
import {hallAction} from './quayRooms.js'
import {greatAction} from './greatHalls.js'
import {farmAction,tidyFarms} from './farms.js'
import {admirerAction} from './admirer.js'
import {initAngling,joinAngling,leaveAngling,tickAngling,anglingAction} from './angling.js'
import {initMarches,leaveRoad,marchAction,tickMarches,carry} from './marches.js'
import {loadAtlas} from './atlas.js'
import {watchLake,winterOrder,breakers} from './iceLock.js'
import {initNavy,restoreShipyards,joinNavy,leaveNavy,tickNavy,navyAction} from './navy.js'
import {realmLand,townAt,inDig,stampGround} from '../shared/lakeside.js'
import {keepGround,groundVersion} from './newGround.js'
import {attend} from '../shared/attend.js'
import {soarAction,tickSoar} from './soar.js'
import {rejoin} from './rejoin.js'
import {mateAction} from './mates.js'
import {doingAction,tickDoing} from './doing.js'
import {sayAction,pointAction,signAction,tickCompany} from './company.js'
import {initBarter,barterAction,leaveBarter,tickBarter} from './barter.js'
import {restoreTiers,splitBoots,wardrobe} from './armourRack.js'
import {tidyLook} from '../shared/looks.js'
import {fallenAction,tickFallen,helpless} from './fallen.js'
import {expedition,workOutposts,shelterCrew,ashore} from './expedition.js'
import {resetCombat} from './combat.js'
import {kitOut} from './kitOut.js'
import {kitAction} from './kit.js'
import {diveAction} from './dives.js'
import {initJobs,joinJobs,leaveJobs,jobAction,tickJobs} from './jobs.js'
import {haulAction} from './haulage.js'
import {marbleAction} from './youngsters.js'
import {initPlaces,joinPlaces,tickPlaces,siteAction,spotBeast,tell} from './places.js'
import {tickDrift,takeBottle,treasureAction} from './drift.js'
import {initWaterMeetings,markNewPlayer,leaveWaterMeetings,waterMeetings,tickWaterMeetings,meetingAction} from './waterMeetings.js'
import {initRaces,tickRaces} from './races.js'
import {initArchery,tickArchery} from './archery.js'
import {initThieves,tickThieves,thiefAction} from './cutpurse.js'
import {skyAction,tickSkies} from './skies.js'
import {echoAction} from './echoes.js'
import {hailAction,tradeAction} from './afloat.js'
import {ferryAction} from './ferries.js'
import {bridge,tread,Y2} from '../shared/galleyDeck.js'
import {galleyAction,tickGalleys} from './galleys.js'
import {boardersAction,tickBoarders} from './boarders.js'
import {skiffAction,tickSkiffs} from './skiffs.js'
import {carryOnMovingSite,reconnectOnMovingSite,carrySkiffOnMovingSite,isTiedToMovingSite} from '../shared/movingSites.js'
import {spotOn,seats} from '../shared/skiffs.js'
import {caveAction,tickCaves} from './caves.js'
import {tickBody} from './body.js'
import {clanAction,kinfolk,roll} from './clans.js'
import {shopAction,tickShops} from './shops.js'
import {innAction} from './keepers.js'
import {jumpHeight} from './footsteps.js'
import {deckhand} from './stations.js'
import {built} from './townLife.js'
import {seasonAction,seenBy} from './season.js'
import {holdAction,tickHolds} from './holds.js'
import {keeping,farewell} from './homecoming.js'
import {landOf,onSurface} from '../shared/holds.js'
import {bloodAction,tickBlood} from './greatBeasts.js'
import {tuneAction,tickTunes} from './tunes.js'
import {tickFlights,flightAction} from './flight.js'
import {cardAction,tickCards} from './cards.js'
import {pardon} from './reputation.js'
import {justiceAction,justiceBlocked} from './justice.js'
import {initWorkshop,workshopAction} from './workshop.js'
import {joineryAction} from './joinery.js'
import {refit} from '../shared/joinery.js'
import {initKit,newItem} from '../shared/kit.js'
import {armour,isArmour} from '../shared/armour.js'
import {distance,plans,crafts,talents} from '../shared/rules.js'

// Only a new lake needs the lesson. Every previous save keeps its yard rights.
const fresh=()=>({time:0,serial:0,workshop:{known:{},made:{},needsKeel:true}})
const skill=(p,k,v=1)=>{p.skills[k]+=v}
const known=(table,key)=>typeof key==='string'&&Object.hasOwn(table,key)
const initPlayer=(id,name)=>({id,name,shipless:true,firstWatch:3600,...newPockets(),hp:100,food:100,gear:{},perks:{},skills:{logging:0,mining:0,building:0,sailing:0,fighting:0},tool:'axe',guard:false})

// Before the Line changed ships a lake kept the same voyage under other names.
// Convert those records once, including people already in the water or on deck.
function restoreLine(saved){
 const {w,people}=saved,v=w.province??={builds:[],logs:{},felled:{},damage:{}}
 const old=v.steam||w.steam,refit=old||saved.steamTracks
 if(old)v.galley??=old
 delete v.steam;delete w.steam
 saved.galleyTracks??=saved.steamTracks
 delete saved.steamTracks
 const actor=k=>k.replace(/^steam\./,'galley.').replace(/^(galley\.[^.]+\.)captain$/,'$1master')
 for(const b of Object.values(v.galley||{}))if(b.lost)b.lost=b.lost.map(k=>k==='captain'?'master':k)
 for(const d of Object.values(v.damageAtSea||{}))if(d.type==='steamer')d.type='galley'
 for(const e of v.enemies||[])if(typeof e.group==='string'&&e.group.startsWith('steam:'))e.group='galley:'+e.group.slice(6)
 for(const e of v.bodies||[])if(typeof e.actor==='string'&&e.actor.startsWith('steam.'))e.actor=actor(e.actor)
 for(const table of [v.casualties,v.reactions])for(const k of Object.keys(table||{}))if(k.startsWith('steam.')){
  table[actor(k)]=table[k];delete table[k]
 }
 for(const p of Object.values(people||{})){
  for(const k of ['charge','last'])if(p.justice?.[k]==='steamer')p.justice[k]='galley'
  if(p.waypoint?.track==='steamer')p.waypoint.track='galley'
  if(p.keeps?.includes('whistle'))p.keeps=p.keeps.map(k=>k==='whistle'?'horn':k)
  const d=p.travel?.deck
  if(!refit||!d||d.hull||d.y!==Y2)continue
  if(v.galley?.[d.id]?.drive?.pilot===p.id||Math.abs(d.x)<1.5&&d.z>-9.7&&d.z<-6.9)Object.assign(d,bridge)
  else if(d.x>tread.x-tread.w-.42&&d.x<tread.x+tread.w+1.04&&Math.abs(d.z)<3.4)d.x=.35
 }
}

const stepTime=.1
export class World{
 constructor(saved,emit=()=>{},chart=loadAtlas()){
  saved=readCoins(saved)
  if(saved?.w)restoreLine(saved)
  this.w=saved?.w||fresh()
  this.w.yearStart??=yearStartFor(this.w.time)
  this.people=saved?.people||{}
  // The last of what was said, for whoever comes later.
  this.said=saved?.said||[]
  this.emit=emit
  this.openChests=new Map();this.active=new Map();this.still=new Set();this.cool=new Map();this.beats=0
  this.w.province??={builds:[],logs:{},felled:{},damage:{}}
  this.w.province.piles??=[]
  shopClock(this.w)
  this.w.province.vehicles??={}
  if(saved)restoreVehicles(this,chart)
  if(saved&&!saved.splitWind)for(const p of Object.values(this.people))if(p.gifts?.windcall){
   if(!p.gifts.hatchwing)p.keptWind=true
   if(p.ship?.fairWind>this.w.time)p.ship.turnWind=p.ship.fairWind
   p.windNotice=true
  }
  if(saved&&!saved.separateLegs)splitBoots(this.people,this.w.province)
  if(saved&&!saved.materialTiers)restoreTiers(this)
  if(saved){restoreAmmo(this);fillBalances(this.people,this.w.province)}
  refit(this.w.province.builds)
  initWorkshop(this);pardon(this);restoreStanding(this)
  this.earth=saved?.earth||[]
  kinfolk(this)
  const v=this.w.province
  keepGround(this,chart,saved)
  initNavy(this,realmLand(chart,this.earth,this.retained,this.laser,this.crags))
  this.deliveries=saved?.deliveries||{}
  for(const p of Object.values(this.people)){if(saved)restoreCabins(p);register(this,p)}
  if(saved&&!saved.shipyards)restoreShipyards(this)
  this.galleyTracks=saved?.galleyTracks||{}
  initMarches(this)
  resettle(this,saved)
  bridgeClock(this.w)
  this.checkThaw=true;checkIce(this)
  initAngling(this)
  initPlaces(this);initJobs(this);initDealers(this,saved)
  initRaces(this,saved?.ghosts);initArchery(this);initThieves(this);initBarter(this);initWaterMeetings(this)
 }
 // Tests want to hear about it when something breaks. A lake with people on it
 // is given a guard instead.
 safe(name,fn){return fn()}
 save(){
  saveTraffic(this);syncStorage(this,true)
  // A ship or a traveller may now be standing on a different survey.
  // Keep the ground already blended under any work they left behind.
  for(const p of Object.values(this.people)){
   stampGround(this.atlas,p.travel)
   for(const s of [p.own||p.ship,...p.ships||[]])stampGround(this.atlas,s)
  }
  return coinSave({ground:groundVersion,...this.kept(),version:goodsVersion,separateLegs:true,materialTiers:true,shipyards:true,splitWind:true,
   towns:this.towns,orderHouses:this.orderHouses,deliveries:this.deliveries,galleyTracks:this.galleyTracks,w:this.w,people:this.people,earth:this.earth,ghosts:this.ghosts,said:this.said})
 }
 // The rectangles where an older ground is still in force.
 kept(){return {...this.retained.length?{oldGround:this.retained}:{},...this.laser.length?{laserGround:this.laser}:{},...this.crags.length?{cragGround:this.crags}:{}}}
 add(key,name){
  const fresh=!Object.hasOwn(this.people,key)
  if(fresh){
   Object.defineProperty(this.people,key,{value:initPlayer(++this.w.serial,name),writable:true,enumerable:true,configurable:true});markNewPlayer(this,this.people[key])
  }
  const p=this.people[key]
  joinMagic(this,p,fresh)
  p.standing??=standings()
  // nearby(w,p) sees the same pier as the client, even between ticks. These
  // positions come from the current district and never belong in a save.
  Object.defineProperty(p,'goodsQuay',{configurable:true,enumerable:false,get:()=>quay(this,p)})
  Object.defineProperty(p,'soar',{configurable:true,writable:true,enumerable:false,value:false})
  initKit(p)
  joinNavy(this,p)
  joinAngling(this,p)
  joinPlaces(p);joinJobs(this,p,fresh);joinManitou(p)
  p.race=null;delete p.resting;delete p.down;delete p.lifting;delete p.doing;delete p.eating;delete p.ateInFight;delete p.ping;delete p.sign;if(p.ship&&!p.mate)p.ship.racing=false
  fleetLog(this,p,fresh)
  if(p.yardNotice){p.fleetNotice=(p.fleetNotice+' '+p.yardNotice).trim();delete p.yardNotice}
  if(p.iceNotice){p.fleetNotice=(p.fleetNotice+' Your ice plans are safe. See Workshop for the next yard.').trim();delete p.iceNotice}
  if(p.justice?.oldFine){
   p.fleetNotice=(p.fleetNotice+' Old fines kept. No stars added.').trim()
   delete p.justice.oldFine
  }
  this.active.set(p.id,p);this.still.delete(p.id)
  resetCombat(this.marches,p);p.name=name
  if(p.hp<=0)carry(this,p)
  if(p.travel?.cave){const safe=caveSafeSpot(this.atlas,p.travel,this.w.province);if(safe)p.travel=safe}
  if(p.travel?.rideSite?.id)reconnectOnMovingSite(p.travel,this.w.time,this.w.province.sites?.state)
  if(p.travel?.row&&isTiedToMovingSite(this.w.province.skiffs?.[p.travel.row])){
   const sk=this.w.province.skiffs[p.travel.row]
   carrySkiffOnMovingSite(sk,this.w.time,this.w.province.sites?.state)
   const at=spotOn(sk,seats[p.travel.seat||0].u,seats[p.travel.seat||0].v)
   Object.assign(p.travel,{x:at.x,z:at.z,y:(sk.y||0)-.5})
  }
  ashore(this,p,true)
  seenBy(this,p,()=>safeThaw(this,p,true))
  return p
 }
 remove(p,lost=false){leaveMagic(this,p);leaveBarter(this,p);parkRide(this,p);seenBy(this,p,()=>safeThaw(this,p));pauseWarrant(p);this.openChests.delete(p.id);farewell(this,p);leaveJobs(this,p);leaveAngling(this,p);leaveRoad(this,p);leaveNavy(this,p,lost);leaveWaterMeetings(this,p);this.active.delete(p.id);this.still.delete(p.id);this.cool.delete(p.id)}
 // What a person has seen and carries home is theirs. It travels on its own.
 tell(p){tell(this,p)}
 // Who lives in a town and what they are at is told once, when it changes.
 snap(){
  syncStorage(this)
  const v=this.w.province
  const holds=v.holds?.map(h=>({...h,stock:v.hearths[h.id].stock,rack:v.hearths[h.id].rack,lay:v.hearths[h.id].lay}))
  const w={...this.w,roadBook:undefined,roadTime:undefined,roadSide:undefined,lifts:{...bridgeStates(this.w)},traffic:traffic(this),meetings:waterMeetings(this),roll:roll(this),province:{...v,holds,...this.kept(),hearths:undefined,berths:berths(this),breakers:this.wintering?breakers(this):undefined}}
  const players=[...this.active.values()].map(({ventureDraws,wonders,oddDays,farms,places,sights,keeps,heard,tales,maps,beasts,cards,deck,beat,odd,ways,skies,echoes,echoed,omen,hailed,ships,nextHull,auction,own,left,quay,goodsQuay,ateInFight,fightAt,_pairHp,soar,...p})=>({...p,soar:!!soar,air:soar?.air,goodsQuay,jump:jumpHeight(this,p.travel),deckhand:deckhand(this,this.active.get(p.id)),chest:this.openChests.get(p.id)}))
  return {w,players}
 }
 msg(text,sound='',only=0){this.emit({type:'notice',text,sound,only})}
 // Whatever somebody does, they do it on the ice that they see.
 action(p,a){return seenBy(this,p,()=>this.act(p,a))}
 act(p,a){
  if(!p||this.active.get(p.id)!==p||typeof a?.type!=='string')return
  const {w}=this,fail=text=>this.msg(text,'',p.id)
  if(a.type==='testing')return testingAction(this,p,a)
  if(a.type==='say')return sayAction(this,p,a)
  if(a.type==='point')return pointAction(this,p,a)
  if(a.type==='waypoint')return waypointAction(this,p,a)
  if(a.type==='clan')return clanAction(this,p,a)
  if(a.type==='season')return seasonAction(this,p,a)
  if(a.type==='prefs'){
   if(typeof a.autoRefill==='boolean'){p.autoRefill=a.autoRefill;if(!p.autoRefill){p.refillBuy=false;if(p.ship&&!p.mate)p.ship.refill=false}}
   if(typeof a.refillBuy==='boolean'){p.refillBuy=a.refillBuy;if(p.refillBuy)p.autoRefill=true;if(p.ship&&!p.mate)p.ship.refill=p.refillBuy}
   return
  }
  if(a.type==='wardrobe')return wardrobe(p,a)
  if(p.soar&&a.type==='soar')return soarAction(this,p,a)
  if(p.soar&&!['still','sign','look'].includes(a.type))return
  // The people with names are wherever the hour and the weather have sent them.
  const near=p.travel&&townAt(this.atlas,p.travel.x,p.travel.z);if(near)attend(near,w.time,'',w.province?.justice)
  if(a.type==='cards')return cardAction(this,p,a)
  // From a seat you can still reach your pack and the trunk behind you.
  if(!p.soar&&p.travel?.ride&&!(a.type==='soar'&&a.op==='up')&&!['transport','magic','still','look','goods','belt','pack','use','wear','site'].includes(a.type))return
  if(flightAction(this,p,a))return
  if(a.type==='justice')return justiceAction(this,p,a)
  if(justiceBlocked(this,p,a))return
  if(a.type==='fallen')return fallenAction(this,p,a)
  if(p.down&&p.travel&&a.type==='expedition'&&a.op==='move'){for(const k of ['yaw','pitch'])if(Number.isFinite(a[k]))p.travel[k]=a[k];return}
  if(helpless(p,a))return
  if(pilotOf(this,p)&&!(a.type==='galley'&&['steer','release','horn'].includes(a.op)||a.type==='expedition'&&a.op==='move'))return
  if(a.type==='winter')return winterOrder(this,p,a)
  if(a.type==='cabin')return cabinAction(this,p,a)
  if(a.type==='transport')return transportAction(this,p,a)
  if(a.type==='meeting')return meetingAction(this,p,a)
  if(a.type==='wayfarer')return wayAction(this,p,a)
  if(a.type==='dealer')return dealerAction(this,p,a)
  if(a.type==='doing')return doingAction(this,p,a)
  if(a.type==='sign')return signAction(this,p,a)
  if(a.type==='look'){const l=tidyLook(a);if(l)p.look=l;return}
  if(a.type==='treasure')return treasureAction(this,p,a)
  if(a.type==='bottle')return takeBottle(this,p,a.id)
  if(a.type==='dive')return diveAction(this,p,a)
  if(a.type==='war'&&this.w.fleet?.battle?.ice)return answer(this,p,a.id)
  if(a.type==='job')return jobAction(this,p,a)
  if(a.type==='haul')return haulAction(this,p,a)
  if(a.type==='site')return siteAction(this,p,a)
  if(a.type==='marble')return marbleAction(this,p,a)
  if(a.type==='fan')return admirerAction(this,p,a)
  if(a.type==='thief')return thiefAction(this,p,a)
  if(a.type==='rejoin')return rejoin(this,p,a)
  if(a.type==='mate')return mateAction(this,p,a)
  if(a.type==='soar')return soarAction(this,p,a)
  // Somebody has opened a book. The lake holds its breath once everybody has.
  if(a.type==='still'){if(a.value===true)p.reload=null;a.value===true?this.still.add(p.id):this.still.delete(p.id);return}
  if(p.soar)return
  if(a.type==='spot')return spotBeast(this,p,a)
  if(a.type==='sky')return skyAction(this,p,a)
  if(a.type==='echo')return echoAction(this,p,a)
  if(a.type==='hail')return hailAction(this,p,a)
  if(a.type==='ferry')return ferryAction(this,p,a)
  if(a.type==='galley')return galleyAction(this,p,a)
  if(a.type==='fleet')return fleetAction(this,p,a,()=>expedition(this,p,{op:'board',rev:p.ship.rev}))
  if(a.type==='boarders')return boardersAction(this,p,a)
  if(a.type==='skiff')return skiffAction(this,p,a)
  if(a.type==='cave')return caveAction(this,p,a)
  if(a.type==='shop')return shopAction(this,p,a)
  if(a.type==='inn')return innAction(this,p,a)
  if(a.type==='hall')return hallAction(this,p,a)
  if(a.type==='great')return greatAction(this,p,a)
  if(a.type==='farm')return farmAction(this,p,a)
  if(a.type==='swap')return tradeAction(this,p,a)
  if(a.type==='barter')return barterAction(this,p,a)
  if(a.type==='hold')return holdAction(this,p,a)
  if(a.type==='snow')return a.trade?winterTrade(this,p):digBank(this,p)
  if(a.type==='magic')return magicAction(this,p,a)
  if(a.type==='blood')return bloodAction(this,p,a)
  if(a.type==='tune')return tuneAction(this,p)
  if(a.type==='market')return marketAction(this,p,a)
  if(a.type==='companion')return companionAction(this,p,a)
  if(a.type==='livestock')return livestockAction(this,p,a)
  if(a.type==='kitOut')return kitOut(this,p,a)
  if(a.type==='goods')return goodsAction(this,p,a)
  if(a.type==='workshop')return workshopAction(this,p,a)
  if(a.type==='joinery')return joineryAction(this,p,a)
  if(a.type==='angling')return anglingAction(this,p,a)
  if(a.type==='field'&&a.op==='take')return takeField(this,p,a.id)
  if(p.travel?.rung&&(a.type==='combat'||a.op==='attack'))return
  if(a.type==='combat'&&p.travel)return marchAction(this,p,a)
  if(a.type==='expedition'||a.type==='navy'&&a.op==='depart'){
   if(a.type==='navy')a={op:'cast',rev:a.rev}
   if(a.op==='attack'&&p.travel?.row&&!p.travel.seat&&!((bowLike(p.tool)||p.tool==='sword')&&armedAtOars(this.w,p)))return
   if(a.op==='attack'&&p.travel&&armedTool(p.tool))return marchAction(this,p,{type:'attack',at:a.at})
   const result=expedition(this,p,a)
   if(!p.travel)leaveRoad(this,p)
   return result
  }
  if(a.type==='navy'&&!p.travel)return navyAction(this,p,a)
  if(a.type==='roast')return roast(this,p,a)
  if(a.type==='pick')return pickHerb(this,p,a)
  if(['belt','pack','use','wear'].includes(a.type))return kitAction(this,p,a)
  if(!p.travel)return
  if(a.type==='craft'){
   const k=a.kind
   if(!known(crafts,k)||p.gear[k]||k==='order'&&p.gear.steel)return
   const forge=w.province.builds.some(b=>b.done&&b.kind==='smithy'&&distance(b,p.travel)<30)
   if(['steel','coat','order','glass'].includes(k)&&!forge)return fail('Build a forge first')
   if(k==='steel'&&p.skills.mining<3)return fail('Reach mining rank 3')
   if(k==='drill'&&!forge&&p.skills.mining<3)return fail('Reach mining rank 3 or build a forge')
   if(!have(materials(w,p),crafts[k].cost))return fail('Insufficient supplies')
   if(k==='meal'){
    if(!makeSupply(w,p,crafts[k].cost,{trailbread:1}))return fail('Make room in your pack first.')
    newItem(p,'trailbread')
   }else{
    pay(materials(w,p),crafts[k].cost)
    p.gear[k==='order'?'steel':k]=true;if(isArmour(k)){p.worn??={};p.worn[armour[k].at]??=k};if(k!=='skiff')newItem(p,k);skill(p,'building')
   }
   this.msg(crafts[k].name+'  ·  '+p.name,k==='steel'||k==='order'?'steel':k==='meal'?'food':'build')
  }else if(a.type==='talent'){
   if(!known(talents,a.key)||p.perks[a.key])return
   const [name,,skill,rank]=talents[a.key]
   if(p.skills[skill]<rank)return fail('More practice required')
   p.perks[a.key]=true;this.msg('Learned  ·  '+name,'success',p.id)
  }
 }
 work(b,helper,settler,quiet){
  if(b.done)return false
  const {w}=this,cost=b.cost||plans[b.kind].cost
  const needs=Object.keys(cost).filter(k=>(b.paid[k]||0)<cost[k])
  const surface=onSurface(b),town=surface&&landOf(w.province,b)
  const worker=helper||this.active.get(b.owner)
  const q=worker?.travel
  const present=q&&distance(q,b)<46&&(surface?!inDig(this.atlas,q):inDig(this.atlas,q)&&Math.abs(q.y-b.mine)<3.2)
  if(!surface&&(!present||settler))return false
  if(helper&&!canBuild(w,helper,b))return false
  const from=present&&canBuild(w,worker,b)?(surface?materials(w,worker,b):[pack(worker)]):town?[store(w,town)]:[]
  const k=needs.find(k=>have(from,{[k]:1}))
  b.short=k?'':needs[0]
  if(!k)return false
  pay(from,{[k]:1});b.paid[k]=(b.paid[k]||0)+1;b.count++
  if(b.count===b.total){
   b.done=true
   const owner=Object.values(this.people).find(p=>p.id===b.owner)
   if(owner)skill(owner,'building',2)
   if(helper&&helper!==owner)skill(helper,'building')
   shelterCrew(this,b)
   const home=town
   if(home)built(this,home,b,owner,helper,settler)
   if(!quiet)this.msg(plans[b.kind].name+(home?' finished in '+home.name:' raised near '+this.atlas.nearest(b.x,b.z).name),'success')
  }
  return true
 }
 tick(){
  const {w}=this
  // A standing lake goes on when they have all gone to bed.
  this.alone=!!this.standing&&!this.active.size;keeping(this)
  // Nobody may stop the clock on a ship that is already going down.
  const going=[...this.active.values()].some(p=>p.ship?.active&&p.ship.hp<=0)
  if(!this.alone&&(!this.active.size||!going&&[...this.active.keys()].every(id=>this.still.has(id))))return syncStorage(this)
  if(this.active.size===1&&!going){
   const p=this.active.values().next().value
   if(p.ship?.active&&!p.travel&&this.helms.get(p.id)?.paused)return syncStorage(this)
  }
  w.time=Math.round((w.time+stepTime)*10)/10
  for(const p of this.active.values())if(p.winterMail){
   this.msg(p.winterMail.shift(),'anchor',p.id)
   if(!p.winterMail.length)delete p.winterMail
  }
  for(const p of this.active.values())if(p.newCoin){
   delete p.newCoin
   this.msg('Your money is now counted in silver and copper. One crown is '+crowns(1)+'. Your balance is unchanged.','coin',p.id)
  }
  for(const p of this.active.values())if(p.tierNotice||p.willNotice){
   const note=p.tierNotice
    ?p.willNotice?'Your gear now has tiers. Gifts use Will. You kept every piece at full strength.'
     :'Your gear now has tiers. You kept every piece, at least as strong as before.'
    :'Your gifts now draw on Will. You kept what you had.'
   delete p.tierNotice;delete p.willNotice
   this.msg(note,'page',p.id)
  }
  checkIce(this)
  watchLake(this)
  this.safe('shops',()=>tickShops(this))
  if(!(++this.beats%10))this.safe('farms',()=>tidyFarms(this))
  for(const p of this.active.values()){const rid=p.travel?.rideSite?.id;if(rid){const ox=p.travel.x,oz=p.travel.z;if(carryOnMovingSite(p.travel,w.time,w.province.sites?.state)&&p.doing?.track?.site===rid){p.doing.x+=p.travel.x-ox;p.doing.z+=p.travel.z-oz}}}
  for(const part of [tickSoar,tickTransport,tickTraffic,underway,tickNavy,tickMarkets,workOutposts,tickHolds,tickGalleys,tickBoarders,tickMarches,tickBlood,tickMagic,tickAngling,tickFlights,tickCards,tickPlaces,tickManitou,tickJobs,tickDrift,tickWaterMeetings,tickRaces,tickArchery,tickThieves,tickSkies,tickTunes,tickFallen,tickDoing,tickCompany,tickBarter,tickSkiffs,tickCaves,tickBody,tickMeals,tickWaypoints,tickCompanions,tickFlocks])this.safe(part.name,()=>part(this))
  syncStorage(this)
 }
}
