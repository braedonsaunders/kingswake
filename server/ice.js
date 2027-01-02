import {legendary} from '../shared/legendParts.js'
import {rigOf} from '../shared/iceFleet.js'
import {winterFleet,deckThaw} from './icebound.js'
import {landRig} from './iceRig.js'
import {towPlace,towing} from '../shared/iceRig.js'
import {reserveAt} from '../shared/reserves.js'
import {shipsOf} from './flotilla.js'
import {weatherAt} from '../shared/skies.js'
import {exchange} from './goods.js'
import {barrowAt,winterOf,stallAt,fairOpen,onSheet,winterWild} from '../shared/winter.js'
import {channelGap,bearingIce,iceMargin,iceClock,iceState,iceHeight} from '../shared/ice.js'
import {dayOfYear,seasonAt} from '../shared/season.js'
import {district} from '../shared/streets.js'
import {plot,hulls} from '../shared/navy.js'
import {townAt,walkable} from '../shared/lakeside.js'
import {fitsOnLand,travelSeat} from '../shared/transport.js'
import {seenBy} from './season.js'

export function ashore(world,o,vehicle){
 const chart=world.atlas,land=world.w.province
 for(let r=2;r<9000;r+=Math.max(3,r*.13)){
  for(let j=0;j<48;j++){
   const a=j*Math.PI/24,x=o.x+r*Math.sin(a),z=o.z+r*Math.cos(a)
   const y=chart.height(x,z)
   if(y<.24||y>14||chart.water(x,z))continue
   const q={x,y,z,yaw:o.yaw}
   if(vehicle){
    if(rigOf(o)){
     if(reserveAt(x,z))continue
     if(o.hut){
      // Face the lake. Both the folded floor and the skiff need dry ground.
      q.yaw=-a
      const load=towPlace({...q,kind:o.kind,articulation:0})
      if(chart.water(load.x,load.z)||reserveAt(load.x,load.z)||Math.abs(chart.height(load.x,load.z)-y)>.26)continue
      if(!fitsOnLand(chart,land,{...o,...load},load,true))continue
     }
    }
    if(Object.values(land.vehicles).some(v=>v.id!==o.id&&Math.hypot(v.x-x,v.z-z)<5.6))continue
    if(fitsOnLand(chart,land,{...o,...q},q,true))return q
   }else if(walkable(chart,q,x,z,land)&&!q.swim&&q.y>=.18)return q
  }
 }
 return district(chart.source||chart,chart.nearest(o.x,o.z)).spawn
}
export function safeThaw(world,p,joining=false,why='The ice melted. You are safely ashore.'){
 const chart=world.atlas,q=p.travel
 // Whoever is looking round from the air has left a body standing there.
 if(p.soar||deckThaw(world,p))return
 if(!q||p.flight||q.ride||q.swim||q.row||q.deck||q.aboard||q.rung||q.cave||q.y>.19){delete p.onIce;return}
 if(bearingIce(chart,q.x,q.z)){p.onIce=true;return}
 if(!p.onIce)return
 delete p.onIce
 if(!chart.water(q.x,q.z)||chart.height(q.x,q.z)>-.12)return
 const crack=world.w.province.fracture
 if(crack&&Math.hypot(q.x-crack.x,q.z-crack.z)<crack.r){
  q.z=crack.z+crack.r+1
  p.onIce=true
  world.emit({type:'expedition',only:p.id,travel:q,district:'',atYard:false})
  return
 }
 // Walking off the edge of a cut is allowed. Return an absent player,
 // or someone still standing exactly where the spring thaw reached them.
 if(!joining&&(!p.lastFloe||Math.hypot(q.x-p.lastFloe.x,q.z-p.lastFloe.z)>.2))return
 p.travel={...ashore(world,q),steps:0,pitch:0}
 p.district=townAt(chart,p.travel.x,p.travel.z)?.port.id||''
 world.emit({type:'expedition',only:p.id,travel:p.travel,district:p.district,atYard:false})
 world.msg(why,'',p.id)
}
function settle(world,v){
 const chart=world.atlas
 if(rigOf(v)){
  if(v.hauled||v.lifting||v.carrier)return
  const h=towing(v)?towPlace(v):v.hut
  if(!bearingIce(chart,v.x,v.z)||h&&!bearingIce(chart,h.x,h.z))landRig(world,v,ashore(world,v,true))
  return
 }
 // A driver's springs lift her a little, which is not leaving the ice.
 if(v.y<=iceHeight+(v.onIce||v.v?.5:0)&&bearingIce(chart,v.x,v.z)){v.onIce=true;if(!v.v)v.y=iceHeight;return}
 if(!v.onIce)return
 delete v.onIce
 if(!chart.water(v.x,v.z)){v.y=chart.height(v.x,v.z);return}
 Object.assign(v,ashore(world,v,true),{turn:0,v:0})
 for(const p of world.active.values())if(p.travel?.ride===v.id){
  p.travel=travelSeat(v,p.travel.passenger)
  world.emit({type:'expedition',only:p.id,travel:p.travel,district:'',atYard:false})
  world.emit({type:'transport',op:'back',only:p.id,id:v.id,why:'thaw',at:{x:v.x,y:v.y,z:v.z,yaw:v.yaw}})
 }
}
export const settleRide=(world,p)=>{const v=world.w.province.vehicles[p.travel?.ride];if(v)settle(world,v)}
export function checkIce(world){
 const chart=world.atlas,w=world.w,previous=iceState(chart),old=previous?.level
 const ice=iceClock(chart,w,plot),shown=[...world.active.values()].some(p=>p.preview)
 if(!ice&&!previous&&!world.checkThaw&&!shown&&!w.province.icebound)return
 const changed=old!==ice?.level
 if(!changed&&world.lastIce===Math.floor(w.time))return
 world.lastIce=Math.floor(w.time)
 const v=w.province
 winterFleet(world)
 // Pick the wreck once for this freeze, clear of any ship already
 // wintering there. A hired tow must not move it under somebody's feet.
 const winter=winterOf(w),site=barrowAt(w,chart,(x,z)=>{
  if(v.barrow&&(v.barrow.winter??winter)===winter)return v.barrow.x!==x||v.barrow.z!==z
  if(world.wintering)for(const [,s] of shipsOf(world))if(s.winterCamp&&Math.hypot(s.x-x,s.z-z)<80)return true
  return false
 })
 if(site)v.barrow={...site,winter}
 else delete v.barrow
 if(v.breathing?.length)v.breathing=v.breathing.filter(h=>(site||h.ember)&&h.until>w.time&&winterWild(chart,v,h.x,h.z,2))
 const c=v.fracture
 if(c&&(!site||c.until<=w.time))delete v.fracture
 if(v.floes?.length)for(const f of [...v.floes]){
  const s=world.active.get(f.id)?.ship
  if(!s?.active||!s.boundUntil)v.floes=v.floes.filter(o=>o!==f)
  else if(f.until<=w.time||!winterWild(chart,v,f.x,f.z,45))release(world,s)
 }
 if(v.banks?.length)v.banks=v.banks.filter(b=>b.until>w.time&&seasonAt(w).snow>.5&&winterWild(chart,v,b.x,b.z,4)&&firm(chart,b))
 // One more look after the last preview has ended.
 world.checkThaw=shown
 for(const v of Object.values(w.province.vehicles)){
  // A horse or a cart stands on the ice that its owner sees.
  const owner=shown&&world.active.get(v.owner)
  if(owner?.preview)seenBy(world,owner,()=>settle(world,v))
  else settle(world,v)
 }
 const day=dayOfYear(w),warning=ice&&(day>=129&&day<145?'The lake is freezing. Use the open shipping channels.':day>28&&day<48?'The ice is melting. If you’re on it, head for shore.':'')
 for(const p of world.active.values()){
  const q=p.travel
  if(q&&v.fracture&&w.time>=c.at&&Math.hypot(q.x-c.x,q.z-c.z)<c.r&&!q.swim&&Math.abs(q.y-iceHeight)<.02&&!q.ride&&!q.aboard&&!q.row&&!q.deck&&!p.preview&&!world.still.has(p.id)){
   Object.assign(q,{swim:true,depth:0,y:-.59})
   world.emit({type:'expedition',only:p.id,travel:q,district:'',atYard:false})
  }
  seenBy(world,p,()=>safeThaw(world,p))
  if(p.onIce)p.lastFloe={x:p.travel.x,z:p.travel.z}
  else delete p.lastFloe
  if(p.preview)continue
  if(warning&&warning!==p.iceWarning)world.msg(warning,'',p.id)
  if(warning)p.iceWarning=warning
  else delete p.iceWarning
 }
}

export function digBank(world,p){
 const {atlas:t,w}=world,q=p.travel,v=w.province
 if(!q||p.tool!=='shovel'||p.preview||p.down||p.hp<=0||q.swim||q.row||q.deck||q.aboard||q.rung||q.ride||q.cave||world.still.has(p.id))return
 if(seasonAt(w).snow<.64||!winterWild(t,v,q.x,q.z,4)||!firm(t,q)){
  return world.msg('Find deep snow on level ground or sound ice, clear of houses.','',p.id)
 }
 if(v.banks?.some(b=>Math.hypot(q.x-b.x,q.z-b.z)<5))return
 const {x,y,z,yaw}=q
 v.banks=(v.banks||[]).filter(b=>b.id!==p.id)
 v.banks.push({id:p.id,x,y,z,yaw,until:w.time+1200})
 world.msg('Out of the wind. Room for two.','dig',p.id)
}
function firm(t,q){
 for(let a=0;a<6.28;a+=.78){
  const x=q.x+2*Math.sin(a),z=q.z+2*Math.cos(a)
  if(t.water(x,z)?iceMargin(t,x,z)<.085||Math.abs(q.y-iceHeight)>.02:Math.abs(t.height(x,z)-q.y)>.4)return false
 }
 return true
}

export function winterTrade(world,p){
 const {w,atlas:t}=world,q=p.travel,o=q&&stallAt(q)
 if(!o||!onSheet(t,q)||p.preview||p.down||!fairOpen(t,w)||world.still.has(p.id))return
 world.msg(exchange(p,o.price,o.give)?'Done.':'Check your pack.','page',p.id)
}

// Only continuous time under way counts. Joining a crew, coming back from
// shore, pausing or taking refuge at anchor all cancel the warning.
const watches=new WeakMap()
export function freezeIn(world,s,crew){
 if(s.winterCamp)return true
 if(hulls[s.hull]?.breaker||legendary(s,'ram')||s.lift){if(s.boundUntil)release(world,s);return false}
 const {w,atlas:t}=world,now=w.time,v=w.province,day=dayOfYear(w),clock=now%2400
 if(s.boundUntil){
  if(s.boundUntil>now&&winterWild(t,v,s.x,s.z,45)){
   if(!v.floes?.some(f=>f.id===s.id))(v.floes??=[]).push({x:s.x,z:s.z,id:s.id,until:s.boundUntil})
   s.anchor=true;s.speed=s.sway=s.oars=s.sail=s.turn=0
   return true
  }
  release(world,s)
 }
 const watch=watches.get(s),winter=winterOf(w)
 if(day<133||day>=144||clock<1000||clock>1770||s.anchor||s.passage||s.board||s.hawser||s.fire||s.aground||s.turnIn||s.pilotage||
    !crew.length||crew.some(p=>p.preview||p.down||p.travel||p.froze===winter||world.still.has(p.id))){
  if(watch)watches.delete(s)
  return false
 }
 if(!watch||now<watch.last||now-watch.last>.4||crew.length!==watch.crew.length||crew.some(p=>!watch.crew.includes(p))){
  watches.set(s,{last:now,start:now,crew})
  return false
 }
 watch.last=now
 if(now-watch.start<90||now<(watch.check||0))return false
 watch.check=now+1
 const {x,z}=s
 if(!(iceState(t)?.level>.08)||t.height(x,z)>-5||channelGap(iceState(t),x,z)<55||iceMargin(t,x,z)>.01||
   !winterWild(t,v,x,z,45)||world.w.fleet.enemies.some(e=>Math.hypot(x-e.x,z-e.z)<620)){
  watch.warn=0;return false
 }
 if(!watch.warn){
  if(weatherAt(now+32,x,z).storm<.74)return false
  watch.warn=now
  for(const p of crew)world.msg('Grey wall ahead. Drop anchor or spend the night in slush.','collapse',p.id)
  return false
 }
 if(now-watch.warn<30)return false
 if(weatherAt(now,x,z).storm<.65){watch.warn=0;return false}
 watches.delete(s)
 s.boundUntil=now-clock+2650
 s.speed=s.sway=s.sail=s.oars=s.turn=0;s.anchor=true
 ;(v.floes??=[]).push({x,z,id:s.id,until:s.boundUntil})
 for(const p of crew){
  p.froze=winter
  world.msg('Frozen in till dawn. Warm aboard. Wolves on the ice.','wolf',p.id)
 }
 return true
}
export function leaveFloe(world,p){
 watches.delete(p.ship)
 if(!p.mate&&p.ship.freezeWatch)delete p.ship.freezeWatch.stay
 if(!p.mate&&!p.ship.winterCamp&&p.ship.boundUntil)release(world,p.ship)
}
function release(world,s){
 const {w}=world,v=w.province
 delete s.boundUntil
 s.cutUntil=w.time+100
 v.floes=v.floes?.filter(f=>f.id!==s.id)
 for(const p of world.active.values())if(p.ship===s){
  const q=p.travel
  if(q&&!q.ride&&!q.row&&!q.aboard&&Math.hypot(q.x-s.x,q.z-s.z)<36){
   p.travel=null;delete p.onIce
   world.emit({type:'expedition',only:p.id,travel:null,district:'',atYard:false,sailed:s})
  }
  world.msg('The floe has split. We can row clear.','slap',p.id)
 }
}
