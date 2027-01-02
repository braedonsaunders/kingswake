import {pirateMap} from './drift.js'
import {struck} from './clanWars.js'
import {bundle,regionTier} from '../shared/ladder.js'
import {prizePiece} from './armourRack.js'
import {strikePassenger,dishonour} from './getaway.js'
import {initFactions,muster,factionEvent} from './factions.js'
import {caveById,caveMouthSpot} from '../shared/caves/index.js'
import {leaveLoot,tickLoot} from './loot.js'
import {tickField} from './field.js'
import {bolt,initHunt,leaveHunt,survey,tickHunt} from './hunt.js'
import {give as credit,pay,reward} from './goods.js'
import {initJustice,leaveJustice,prepareJustice,finishJustice,brandish,justiceEvent,bystanders} from './justice.js'
import {newItem} from '../shared/kit.js'
import {isGun,gunUpgradeInfo} from '../shared/arms.js'
import {holdTool} from '../shared/kit.js'
import {nearbyGrove} from '../shared/grove.js'
import {distance} from '../shared/rules.js'
import {initCombat,combatAction,resetCombat,tickCombat,letFly} from './combat.js'
import {rams} from './ram.js'
import {district} from '../shared/streets.js'
import {portOf} from './navy.js'
import {planks} from '../shared/harbours.js'
import {findBeach} from '../shared/expedition.js'
import {townAt,inDig} from '../shared/lakeside.js'
import {loose} from './archery.js'
import {guardTick,putOff} from './galleys.js'
import {boarderTick,thrownBack} from './boarders.js'
import {goDown} from './fallen.js'
import {stepOf} from '../shared/rooms.js'
import {holdAt,buildsOf,lodging} from '../shared/holds.js'
import {doorway} from '../shared/foundation.js'
import {onJobClearKill} from './jobs.js'
import {beside,wounded} from './together.js'
import {siteAt} from '../shared/sites.js'
import {furniture} from '../shared/workshop.js'

// Gear, injuries, timing and progression belong to the person. The pose is
// where they stand on the lake, and that is what collides and takes hits.
const linked=['id','look','name','belt','zone','fromZone','feintAt','pairAt','masterAt','lastCuts','finishWind','finishedBy','finishedAt','finishAt','finisher','practice','clinchAt','grappleAt','disarmed','brokenUntil','knockedUntil','hp','guard','aim','tool','gear','condition','arrowKind','guards','growth','stamina','keeps','bashAt','cutAt','cutSide','fakeAt','replyAt','dodgeAt','chain','workshop','loaded','reload','gunAt','shot','thrustAt','spar','challenge','stagger','exposed','heavyAt','worn','chill','ills','dishes','fed','tune','tuneEnd','goods','down','fellBy']
function avatar(p){
 const q=p.travel
 if(!Object.hasOwn(q,'growth')){
  for(const k of linked)Object.defineProperty(q,k,{get:()=>p[k],set:value=>{p[k]=value},configurable:true})
 }
 return q
}
export function initMarches(world){
 const {w,atlas}=world,v=w.province
 v.enemies??=[]
 Object.defineProperties(v,{
  time:{get:()=>w.time,configurable:true},
  serial:{get:()=>w.serial,set:value=>{w.serial=value},configurable:true},
 })
 const area=world.marches={
  world,w:v,t:atlas,nodes:[],active:new Map(),cool:world.cool,
  frighten:(e,f)=>bolt(e,f,w.time),
  load:q=>pay(world.active.get(q.id),{ammo:1}),
  away:q=>world.still.has(q.id)||!world.active.has(q.id),
  loose:(q,at)=>!q.deck&&loose(world,q,at),onDeck:e=>e.deck.hull?boarderTick(world,e):guardTick(world,e),
  emit:msg=>{
   const event=justiceEvent(world,msg)
   if(event)world.emit({...event,shore:true})
  },
  msg:(text,sound,id)=>{
   if(id)return world.msg(text,sound,id)
   for(const hero of area.active.values())world.msg(text,sound,hero.id)
  },
  strike(e,q,n,kind){
   if(e.contact||e.hp<=0||!(n>0))return
   if(e.passenger)return strikePassenger(world,q,e,n,kind)
   if(kind!=='ram'&&(e.yield||e.surrendered))dishonour(world,q,e)
   if(kind!=='ram'&&e.battle&&!q.ally)struck(world,e,world.active.get(q.id))
   if(e.working){delete e.working;e.spent=true}
   if(e.faction&&!q.ally&&q.id&&!e.group?.startsWith?.('raid:'))factionEvent(world,q,e.faction,'strike')
   e.hp-=n;e.flash=w.time+.18;if(!q.ally)wounded(e,q.id)
   // Some of them know when they have had enough.
   if(e.boss&&!e.yield&&!e.leaving&&e.hp<=0){e.hp=1;e.yield=true;e.guard=false;e.wind=0;e.act='surrender'}
   if(e.hp<=0&&!e.testing){
    if(e.battle&&w.fleet.battle)w.fleet.battle.roster[e.battle.index].lost=true
    if(e.handler)w.province.taken[e.group]=w.time+2400
    if(e.flight||e.shadow)e.y=atlas.water(e.x,e.z)?-.01:atlas.height(e.x,e.z)
    leaveLoot(world,e,e.taken?{[e.taken]:1}:undefined)
    onJobClearKill(world,q,e)
   }
  },
  // One thing to be told, for everybody who was there.
  spoils(c,who,haul){
   const p=world.active.get(who.id),marks=haul?.marks??6+c.rank*3,goods=haul?.goods||c.reward
   if(c.members?.includes('corsair')||c.kind==='wreck'||c.sloop)pirateMap(world,p,.32)
   if(c.faction)factionEvent(world,p,c.faction,'payroll',c.id)
   reward(world,p,{...bundle(regionTier(c.x,c.z)),...goods,gold:(goods.gold||0)+marks})
   if(haul?.weapon){
    const k=haul.weapon,tier=Math.max(regionTier(c.x,c.z),+p.gear[k]||0),gunInfo=isGun(k)?gunUpgradeInfo(p,k,tier,100):null
    p.gear[k]=tier;(p.condition??={})[k]=100;newItem(p,k)
    if(gunInfo){const bi=p.belt?.indexOf(k)??-1;if(bi>=0){gunInfo.onBelt=true;gunInfo.slot=bi}world.emit({type:'gunFind',only:p.id,...gunInfo})}
   }
   if(c.id?.startsWith('den-')&&haul)prizePiece(world,p,'ranger','Recovered',regionTier(c.x,c.z))
   const trophy=haul?.trophy||c.trophy
   if(trophy&&furniture[trophy]){
    p.stores[trophy]=(p.stores[trophy]||0)+1
    world.msg('Trophy taken  ·  '+furniture[trophy].name+' placed in your stores','treasure',p.id)
   }
   // Whoever stood beside them is paid the same crowns. There is one of the rest.
   const with_=c.x===undefined?beside(world,p):beside(world,p,60,c)
   for(const o of with_)credit(o,{gold:marks})
   for(const q of world.active.values())if(q===p||with_.includes(q)||q.travel&&distance(q.travel,c)<60)world.emit({type:'spoils',only:q.id,camp:c.id,haul:q===p?haul:undefined,marks:q===p||with_.includes(q)?marks:0,...(q!==p&&{by:p.name})})
  },
  fallen:q=>goDown(world,world.active.get(q.id)),
  rescue:q=>carry(world,world.active.get(q.id))
 }
 initHunt(area)
 initCombat(area)
 initFactions(world)
 initJustice(world)
}
// The ferryman takes whoever fell back to the nearest safe pier.
export function carry(world,p){
 if(!p)return
 if(p.hp<=0)world.onDeath?.(p)
 const {atlas}=world,q=p.travel
 p.ills={};delete p.heal
 if(!q){p.hp=75;p.food=70;return}
 if(!q.deck&&p.ship?.boundUntil>world.w.time&&distance(p.ship,q)<50){
  resetCombat(world.marches,p)
  p.travel=null;p.hp=75;p.food=70;p.guard=false;p.safe=world.w.time+8
  const cause=p.fellBy||'fight';p.fellBy=null
  return world.emit({type:'expedition',only:p.id,travel:null,district:'',atYard:false,sailed:p.ship,fell:'the ship',cause})
 }
 if(q.deck)return q.deck.hull?thrownBack(world,p):putOff(world,p)
 if(q.cave){const c=caveById.get(q.cave);if(c){const at=caveMouthSpot(c,atlas);resetCombat(world.marches,p);Object.assign(q,at,{pitch:0,swim:false,pool:0,depth:0,steps:0,cave:"",cart:null});delete q.wade;p.hp=75;p.food=70;holdTool(p,"hands");p.safe=world.w.time+8;const cause=p.fellBy||"fight";p.fellBy=null;world.emit({type:"expedition",only:p.id,travel:q,district:p.district,atYard:false,fell:c.name,cause});return}}
 const bed=ownBed(world,q);if(bed)return comeRound(world,p,bed)
 const port=portOf(world,p.ship.port)||atlas.nearest(q.x,q.z)
 const beach=p.ship.active&&findBeach(atlas,p.ship)
 const point=beach||(port.own?planks(port):district(atlas.source,port).spawn)
 resetCombat(world.marches,p)
 Object.assign(q,point,{pitch:0,swim:false,depth:0,steps:0})
 p.hp=75;p.food=70;holdTool(p,'hands');p.safe=world.w.time+8
 const town=townAt(atlas,point.x,point.z)
 p.district=town?.port.id||''
 // An anchored ship may be a day's sail from her last port.
 const fell=beach?holdAt(world.w.province,point.x,point.z)?.name||town?.port.name||'the landing':port.name
 const cause=p.fellBy||'fight';p.fellBy=null
 world.emit({type:'expedition',only:p.id,travel:q,district:p.district,atYard:false,fell,cause})
}
// In a town of one's own there are people to do the carrying: in by the door of
// whichever house is furthest from the trouble.
function ownBed(world,q){
 const {w,atlas}=world,v=w.province,h=holdAt(v,q.x,q.z);if(!h||!v.hearths?.[h.id]?.folk.length)return null
 const foes=v.enemies.filter(e=>e.hp>0&&!e.calm&&distance(e,h)<130),far=b=>foes.reduce((n,e)=>Math.min(n,distance(e,b)),1e3)-distance(b,h)*.2
 const home=buildsOf(v,h,atlas).filter(lodging).sort((a,b)=>far(b)-far(a))[0]
 const at=home?stepOf(home)||doorway(home,1.1):{x:h.x+2.4,z:h.z+2.4}
 return {name:h.name,x:at.x,z:at.z,y:atlas.height(at.x,at.z),yaw:Math.atan2(h.x-at.x,at.z-h.z)}
}
function comeRound(world,p,at){
 const q=p.travel;resetCombat(world.marches,p)
 Object.assign(q,{x:at.x,y:at.y,z:at.z,yaw:at.yaw,pitch:0,swim:false,depth:0,steps:0});p.hp=60;p.food=Math.max(p.food,50);p.safe=q.safe=world.w.time+5;p.district='';holdTool(p,'hands')
 const cause=p.fellBy||'fight';p.fellBy=null
 world.emit({type:'expedition',only:p.id,travel:q,district:'',atYard:false,fell:at.name,cause})
}
export function leaveRoad(world,p){
 const area=world.marches
 if(!area?.active.has(p.id))return
 leaveJustice(world,p)
 area.active.delete(p.id);area.steps?.delete(p.id);area.below?.delete(p.id)
 leaveHunt(area,p.id)
 resetCombat(area,p)
}
// Whoever is down a mine fights with whatever is down there with them. Nobody on
// the ground above knows they are there.
function sound(world,area,p){
 const below=area.below??=new Set()
 if(!inDig(world.atlas,p.travel,1.9))below.delete(p.id)
 else if(!below.has(p.id)){below.add(p.id);leaveHunt(area,p.id)}
}
export function marchAction(world,p,a){
 if(!p.travel||p.travel.swim||p.hp<=0)return
 const area=world.marches,q=avatar(p)
 area.active.set(p.id,q);sound(world,area,p)
 const {combat}=area,cuts=combat.cuts.length,shots=combat.shots.length
 combatAction(area,q,a)
 const fired=combat.cuts.length>cuts&&!!combat.cuts.at(-1)?.gun
 if(combat.cuts.length>cuts||combat.shots.length>shots){
  if(!p.practice&&!p.spar&&p.tool!=='hands')brandish(world,p,combat.shots.length>shots||fired)
  if(fired){
   const site=siteAt(p.travel.x,p.travel.z,45)
   if(site?.settle){
    const st=(world.w.province.sites??={found:{},open:{},state:{}}).state
    st[site.id+'.shot']=Math.round(world.w.time)
   }
   // The ball has left the barrel. Where it went is settled now, and not when
   // the lake next draws breath, or whoever fired would see it land late.
   area.buildsAt=neighbourhood(area.w.builds)
   try{bystanders(world,p,()=>letFly(area))}finally{area.buildsAt=null}
  }
 }
}
// One broad phase for all the animal steps, camp sites and short
// sight lines in this turn. Rebuild after construction, even if only
// one piece changed, so nothing can walk through a newly raised wall.
function neighbourhood(builds){
 if(builds.length<60)return
 const cells=new Map(),empty=[]
 for(const b of builds){
  const r=36+(b.jetty||0)+(b.stage?40:0)
  for(let x=Math.floor((b.x-r)/128);x<=Math.floor((b.x+r)/128);x++)
   for(let z=Math.floor((b.z-r)/128);z<=Math.floor((b.z+r)/128);z++){
    const k=x*1024+z
    let list=cells.get(k)
    if(!list)cells.set(k,list=[])
    list.push(b)
   }
 }
 return (x,z)=>cells.get(Math.floor(x/128)*1024+Math.floor(z/128))||empty
}
export function tickMarches(world){
 muster(world)
 tickLoot(world)
 const area=world.marches,{w}=area
 for(const p of world.active.values()){
  if(p.travel&&!p.flight&&!p.soar){
   sound(world,area,p)
   const q=avatar(p),last=(area.steps??=new Map()).get(p.id)
   if(last&&distance(q,last)>.05)q.moving=w.time
   area.steps.set(p.id,{x:q.x,z:q.z});area.active.set(p.id,q)
  }
  else leaveRoad(world,p)
 }
 tickField(area)
 rams(world,area)
 prepareJustice(world)
 if(!area.active.size){
  if(world.active.size){survey(area,[]);tickHunt(area,[],{})}
  return finishJustice(world)
 }
 // Only a small neighbourhood can intercept a shot in one simulation
 // tick. Reuse stem samples while the party is in the same grid cells.
 // A rider crossing a cell leaves the trees in every other region alone.
 const cells=area.cells??=new Map()
 let changed=false
 for(const id of cells.keys())if(!area.active.has(id)){cells.delete(id);changed=true}
 for(const [id,q] of area.active){
  const x=Math.floor(q.x/10),z=Math.floor(q.z/10),old=cells.get(id)
  if(old?.x===x&&old.z===z)continue
  const nodes=nearbyGrove(area.t.source,q.x,q.z,49).map(n=>n.type==='tree'?{...n,type:'pine'}:n)
  cells.set(id,{x,z,nodes});changed=true
 }
 if(changed){
  const nodes=new Map()
  for(const {nodes:list} of cells.values())for(const n of list)nodes.set(n.id,n)
  area.nodes=[...nodes.values()]
 }
 area.buildsAt=neighbourhood(w.builds)
 try{tickCombat(area)}finally{
  area.buildsAt=null
  w.enemies=w.enemies.filter(e=>!e.contact&&e.hp>0)
 }
 finishJustice(world)
 // Make a free stroke available to local input even at zero breath.
 // The stance on the server spends it exactly once.
 for(const id of area.active.keys()){
  const p=world.active.get(id),s=area.combat.stances.get(id)
  if(!p||!s)continue
  if(s.freeLight||p.freeLight)p.freeLight=s.freeLight>world.w.time?s.freeLight:0
  if(s.freeHeavy||p.freeHeavy)p.freeHeavy=s.freeHeavy>world.w.time?s.freeHeavy:0
 }
}
