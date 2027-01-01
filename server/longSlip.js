import {aimGrove} from '../shared/grove.js'
import {distance} from '../shared/rules.js'
import {slipOf} from '../shared/skiffs.js'
import {patternTarget,hasPrint} from '../shared/slipPatterns.js'
import {deckId} from '../shared/hullDeck.js'
import {hulls,windAt} from '../shared/navy.js'
import {isNight} from '../shared/talk.js'
import {passage,sundayAt,deckY,pine,punt,winch,sling,ironFace,patterns} from '../shared/longSlip.js'
import {diveBed,portFinds} from '../shared/dives.js'
import {beside} from './together.js'

const onFoot=q=>q&&!q.swim&&!q.row&&!q.deck&&!q.ride&&!q.aboard
export const atRig=(q,which)=>onFoot(q)&&Math.abs(q.y+1.2)<.45&&distance(q,which)<=which.r
const callouts=new WeakMap()
export function inviteHand(world,p,id){
 if(!atRig(p.travel,winch))return
 const t=world.w.time
 let last=callouts.get(p)
 if(!last)callouts.set(p,last=new WeakMap())
 for(const o of beside(world,p,45)){
  if(last.get(o)>t)continue
  last.set(o,t+5)
  world.emit({type:'job',op:'sling',only:o.id,id,by:p.id,name:p.name,until:t+6})
 }
}
export function signalHand(world,p,other){
 world.msg(other.name+' set the sling. Drive the peg on your side of the keel.','page',p.id)
 world.msg('Sling fast. '+p.name+' can drive the peg at the west joint.','page',other.id)
}
export function yardWork(world,p,step){
 const q=p.travel,v=world.w.province
 if(!onFoot(q))return 'Step out onto the boards first.'
 if(step.floor!=null&&Math.abs(q.y-step.floor)>.55)return step.floor<0?'Go down the steps inside the dock.':'Go up the staging first.'
 if(step.onSunday&&Math.abs(q.y-deckY-sundayAt(world.w.time,world.w).y)>.45)return 'Take the high gallery over the stern. Go west for the outside berth.'
 if(step.launchControl)return launchWork(world.w,p,step.launchControl)
 if(step.pattern){
  if(v.felled?.[pine.id])return
  if(Math.sin(q.yaw)>-.72||aimGrove(world.atlas.source||world.atlas,q,v.felled)?.id!==pine.id)
   return 'Stand east of the white pine and look west at its trunk.'
 }
 if(step.launch){
  const id=step.launch
  if(v.damageAtSea?.['r'+id]?.sunk!=null)return 'The yard is bringing her back up. Try again in two minutes.'
  if([...world.active.values()].some(o=>o.travel?.row===id))return 'Another crew has the oars. Wait for them to step out.'
  const {x,z,yaw}=slipOf(world.atlas,id)
  ;(v.skiffs??={})[id]={x,z,yaw,y:0,at:world.w.time,v:0,l:0,r:0,...(id===punt&&{bilge:88})}
 }
}
const chest=portFinds.find(o=>o.id==='drift')
export function yardReach(world,p,step){
 const q=p.travel,v=world.w.province
 if(!q)return false
 if(step.skiff&&(!q.row||!v.skiffs?.[q.row]||distance(q,v.skiffs[q.row])>3))return false
 if(step.split&&!v.felled?.[ironFace.id])return false
 if(step.row){
  const boat=v.skiffs?.[step.row]
  if(!boat||q.row!==step.row||distance(q,boat)>3.2||step.bail&&boat.bilge)return false
 }
 if(step.foot&&!onFoot(q)||step.floor!=null&&Math.abs(q.y-step.floor)>.44)return false
 if(step.surface&&(!q.swim||q.depth>.18))return false
 if(step.lamp&&p.tool!=='lantern'||step.inside&&(!onFoot(q)||q.y>2))return false
 if(step.fell&&!v.felled?.[pine.id])return false
 // The empty ring is a valid source after any crew has lifted the dues.
 // A buried chest must not require digging up another player's fill.
 if(step.dues&&!world.w.salvage?.drift&&diveBed(world.atlas,chest)!=null)return false
 return true
}
export {winch,sling}

// A ship can come back on another day with somebody else's master.
// Keep the impression with the sailor, not with the captain or the mount.
export function takePrint(p,id){
 const card=p.jobs?.orders?.wakewrights
 if(!card||!patterns[id])return
 ;(card.prints??={})[id]=true
}
export function traceAt(world,p,entry){
 const {step,record}=entry,id=step.trace,w=world.w,s=p.ship,q=p.travel
 if(hasPrint(p,id))return true
 const at=patternTarget(step,w.time,w)
 if(at.wreck)return !!(q?.swim||q?.row||!q&&s?.active)&&distance(q||s,at)<=at.r
 const e=w.fleet.enemies.find(o=>o.id===at.ship&&o.hunt===id&&!o.post&&o.hp>0)
 if(!e||!s?.active||s.lift||s.hp<=0)return false
 if((step.station==='yoke'||step.station==='shear')&&!q&&w.time>record.t+60){
  record.s--;record.t=w.time;p.jobs.rev++
  world.msg(id==='warden'?'The lighter slipped its tow. Go back for it.':'Pincer cleared the net. Draw her across again.','',p.id)
  return false
 }
 if(step.station==='board'){
  if(w.time<=record.t+30&&q?.deck?.id===deckId(e)&&Math.abs(q.deck.z)<6)return true
  // Missing the first rewind leaves the chain running again. Cross it
  // again to earn a fresh interval, or beat the ship outright.
  if(w.time>record.t+30&&!q&&!s.board){
   record.s--;record.t=w.time;p.jobs.rev++
   world.msg('The chain is taut. Cross the slack end again or take the prize.','',p.id)
  }
  return false
 }
 if(q||distance(s,at)>at.r)return false
 if(id==='night'&&!isNight(w.time))return false
 if(step.station==='trail'){
  if(Math.abs(s.speed)<=1)return false
  if(id==='tongs'){
   const wing=w.fleet.enemies.find(o=>o.hunt===id&&o.post===1&&o.hp>0)
   if(wing)wing.fouled=Math.max(wing.fouled||0,12)
  }
  return true
 }
 if(step.station==='shear')return Math.abs(s.speed)>1&&distance(s,e)<32
 if(step.station==='yoke')return Math.abs(s.speed)<4&&distance(s,e)<43&&distance(s,at)<17
 if(step.station==='wash')return s.order==='pump'&&distance(s,e)<36
 return Math.abs(s.speed)>.3&&distance(s,e)<=hulls[e.hull].L/2+28
}

// The first hand to work each control moves it for everybody. The
// journal still requires each crew to visit the station. An abandoned
// launch comes alongside under its own steam and can be repeated.
function launchWork(w,p,key){
 const state=w.province.sites.state,t=w.time,pose=sundayAt(t,w)
 const hands=p.jobs.done['sunday.boom']?.e==='gang'
 let run=state[passage]
 if(key==='gate'){
  if(!pose.out)state[passage]={outside:pose.moored,gate:t,hands}
  return
 }
 if(!pose.out){
  const gate=run?.off==null&&run?.gate>t-45?run.gate:t
  run=state[passage]={outside:pose.moored,gate,off:t,hands}
  if(key!=='off')return 'The crew is taking her back out. Try the control again beyond the sill.'
 }
 if(key==='off'||key==='home'&&run.home!=null)return
 if(!pose.ready)return 'Hold on until the stern clears the gate or the ship comes alongside.'
 const order=['helm','bed','raise','patch','home']
 const i=order.indexOf(key)
 // A returning member can resume a missed lift at the same control.
 // Restore previous settings in order, without moving a live helm.
 for(const prior of order.slice(0,i+1)){
  if(run[prior]!=null)continue
  if(prior==='helm'){
   const wind=windAt(t).yaw
   run.angle=wind+(wind>0?-1:1)*Math.PI/2
  }
  if(prior==='bed'&&t-run.helm<5)return 'Let her come across the wind.'
  if(prior==='raise'&&t-run.bed<4)return 'Wait for both ends of the bed to sink.'
  if(prior==='patch'&&t-run.raise<6)return 'Watch the white rib. Give Kee another turn.'
  run[prior]=t
 }
}
