import {crewDeck,inReach} from '../shared/crewDeck.js'
import {boatless,shipless,noShip} from '../shared/start.js'
import {roadThreat} from '../shared/marches.js'
import {resetCombat} from './combat.js'
import {leaveAngling} from './angling.js'
import {begin} from './expedition.js'
import {stopRace} from './races.js'
import {pullUp,layBy,haven,portOf} from './navy.js'
import {beside} from './rejoin.js'
import {aboard,canTakeHelm,friendly,wayUp} from '../shared/crewmates.js'
import {ours} from '../shared/clans.js'
import {gangway,boardPoint,pierPoint} from '../shared/gangway.js'
import {hullPlan} from '../shared/hullDeck.js'
import {shipLocal} from '../shared/cabins.js'
import {townAt} from '../shared/lakeside.js'
import {deckhand} from './stations.js'
import {leaveSkiff} from './skiffs.js'

// Two friends, one ship. Whoever signs on leaves their own hull at a pier and
// has the run of somebody else's. One of them steers and the rest work the
// guns, and the wheel changes hands as often as they like.
const {hypot}=Math
export const hands=(world,s)=>[...world.active.values()].filter(p=>p.ship===s)
export {aboard,canTakeHelm}
const nearest=(world,q)=>haven(world,q)
export const tell=(world,s,text,sound='')=>{for(const p of hands(world,s))world.msg(text,sound,p.id)}
export function helmsman(world,s){
 if(s.wheel===-1)return null
 const q=s.wheel&&world.active.get(s.wheel)
 return q&&q.ship===s&&aboard(q)?q.id:s.id
}
export function give(world,s,q){
 s.wheel=q.id===s.id?0:q.id;s.asked=0;s.oars=0
 for(const p of hands(world,s)){
  const c=world.helms.get(p.id);if(c)c.helm=0,c.burst=false
  world.msg(p===q?'You have the helm':q.name+' has the helm',p===q?'canvas':'',p.id)
 }
}
// One key: whoever has the wheel hands it over, whoever wants it asks. Nobody
// has to ask an empty deck.
export function wheel(world,p){
 const s=p.ship,at=helmsman(world,s),crew=hands(world,s).filter(q=>q!==p&&canTakeHelm(q))
 if(!s.active||!canTakeHelm(p))return
 if(s.wheel===-1){
  const pos=world.helms.get(p.id)?.deck
  if(!pos||!inReach(pos,crewDeck(s.hull).posts.find(o=>o.job==='wheel')))return world.msg('Walk to the wheel first.','',p.id)
 }
 if(at===p.id){
  const q=crew.find(q=>q.id===s.asked)||crew[0]
  return q?give(world,s,q):world.msg('Nobody else is aboard to take her','',p.id)
 }
 const q=world.active.get(at)
 if(!q||!canTakeHelm(q)||world.helms.get(at)?.paused)return give(world,s,p)
 // What belongs to one of a clan is driven by all of it.
 if(ours(s.id,p)){give(world,s,p);return world.msg(p.name+' takes the helm','bell',q.id)}
 if(s.asked===p.id)return
 s.asked=p.id
 world.msg(p.name+' asks for the helm','bell',q.id);world.msg('You ask '+q.name+' for the helm','',p.id)
}
const carry=(world,p)=>{
 leaveAngling(world,p);resetCombat(world.marches,p)
 Object.assign(p,{travel:null,district:'',atYard:true,guard:false})
 world.emit({type:'rejoin',only:p.id,where:p.ship.active?'sea':'yard',travel:null,district:'',atYard:true,ship:p.ship.id})
}
// Their own ship is put by, and they belong to hers. False if they may not.
function enlist(world,p,lead){
 const s=lead.ship,own=p.own||p.ship,now=world.w.time
 const no=text=>world.msg(text,'',p.id)
 if(boatless(lead))return no(noShip)
 if(p.flight||p.soar)return no('Come down first')
 if(own.board||p.ship.board||own.hitAt&&now-own.hitAt<20||p.travel&&roadThreat(world.w,p.travel))return no('Not in the middle of a fight')
 if(own.winterCamp)return no('Free your ship from the ice before signing on.')
 if(own.bill)return no('Deliver or release your cargo first')
 if(p.race)stopRace(world,p,'left')
 if(p.mate)signOff(world,p)
 for(const q of hands(world,own))if(q!==p)signOff(world,q)
 const out=own.active
 // Joining at sea must not put a spare boat across the captain's
 // approach, or count the destination as already visited.
 if(out&&!boatless(p))pullUp(world,own,portOf(world,own.port)||nearest(world,own))
 if(out&&!own.active)no(own.name+' is moored at '+(portOf(world,own.port)?.name||'the nearest pier'))
 Object.assign(p,{own,ship:s,mate:lead.id})
 tell(world,s,p.name+' sails with '+lead.name+' aboard '+s.name,'success')
 return true
}
export function signOn(world,p,a){
 const o=world.active.get(a.id),lead=o?.mate?world.active.get(o.mate):o
 if(!o||!lead||lead===p||o===p||p.hp<=0||p.mate===lead.id||!enlist(world,p,lead))return
 // A captain across the hooks is standing on the prize. Join the
 // home ship first, then use its boarding lines to cross normally.
 if(!lead.travel||lead.travel.deck?.hull&&lead.ship.active)return carry(world,p)
 // Both ashore: come and stand together, and go aboard in your own time.
 if(p.travel&&hypot(p.travel.x-lead.travel.x,p.travel.z-lead.travel.z)<180)return
 leaveAngling(world,p)
 Object.assign(p,{travel:beside(world,lead.travel),district:lead.district||'',atYard:false,guard:false})
 world.emit({type:'rejoin',only:p.id,where:'foot',travel:p.travel,district:p.district,atYard:false})
}
// Straight up the side of a clan friend's ship, without a word to anybody.
function climbAboard(world,p,a){
 const lead=world.active.get(a.id),q=p.travel
 if(!q||p.hp<=0||p.down||p.flight||p.resting||p.justice?.boards||!friendly(lead,p))return
 const s=lead.ship,from={...q}
 if(!wayUp(world.atlas,world.w.province,s,q))return world.msg('Move closer to the ship.','',p.id)
 if(!enlist(world,p,lead))return
 leaveSkiff(p)
 if(s.active){
  carry(world,p)
  // Over the rail nearest to where they were.
  const at=shipLocal(s,{...from,aboard:true}),spot=deckhand(world,p)
  if(spot)Object.assign(spot,hullPlan(s.hull).spots.reduce((b,o)=>hypot(o.x-at.x,o.z-at.z)<hypot(b.x-at.x,b.z-at.z)?o:b),{yaw:0})
  return
 }
 leaveAngling(world,p)
 const to=boardPoint(gangway(world.atlas,world.w.province,s))
 Object.assign(p,{travel:to,district:townAt(world.atlas,to.x,to.z)?.port.id||'',atYard:false,guard:false,aim:false,walkAt:world.w.time,walkCredit:2})
 delete p.yardFrom
 world.emit({type:'rejoin',only:p.id,where:'foot',travel:p.travel,district:p.district,atYard:false,ship:s.id})
}
// A position on the captain's deck does not belong to the guest's ship,
// which can be in another slip entirely. Step off before changing ships.
export function leaveDeck(world,p){
 if(!p.travel?.aboard&&!p.travel?.gang)return
 const q=pierPoint(gangway(world.atlas,world.w.province,p.ship))
 p.travel=q;p.atYard=!q
 p.district=q?townAt(world.atlas,q.x,q.z)?.port.id||'':''
 delete p.yardFrom
 p.walkAt=world.w.time;p.walkCredit=2
 if(world.active.has(p.id))world.emit({type:'rejoin',only:p.id,where:q?'foot':'yard',travel:q,district:p.district,atYard:p.atYard,ship:p.own.id})
}
// Back to a ship of one's own, laid alongside or at the nearest pier.
export function signOff(world,p,keepBerth=false){
 const s=p.ship,own=p.own
 if(!own)return
 if(s.wheel===p.id)s.wheel=0
 if(s.asked===p.id)s.asked=0
 if(!shipless(p))leaveDeck(world,p)
 p.ship=own;delete p.own;delete p.mate
 if(keepBerth)return
 if(boatless(p)){
  if(!p.travel||p.travel.aboard||p.travel.gang){p.travel=null;begin(world,p)}
  return
 }
 if(p.travel)pullUp(world,own,nearest(world,p.travel))
 else if(!s.active||!layBy(world,own,s))pullUp(world,own,s.active?nearest(world,s):portOf(world,s.port)||nearest(world,s))
}
// Somebody without a boat can always get home from wherever a friend took them.
function goHome(world,p){
 const q=p.travel,s=p.ship,now=world.w.time
 if(!shipless(p)||p.hp<=0||p.down||p.flight||p.soar||p.doing||p.race||p.resting||p.justice?.level||s.bill||p.own?.bill)return
 if(s.board||s.hitAt&&now-s.hitAt<20||q&&roadThreat(world.w,q))return world.msg('Not in the middle of a fight','',p.id)
 if(q&&(q.ride||q.deck||q.swim||q.row||q.fall||q.rung))return world.msg('Step ashore first.','',p.id)
 leaveAngling(world,p)
 delete p.yardFrom
 if(p.mate)signOff(world,p)
 p.travel=null;begin(world,p)
 world.emit({type:'rejoin',only:p.id,where:'foot',travel:p.travel,district:'',atYard:false})
}
export function mateAction(world,p,a){
 if(a.op==='home')return goHome(world,p)
 if(a.op==='join')return signOn(world,p,a)
 if(a.op==='aboard')return climbAboard(world,p,a)
 if(a.op!=='leave'||!p.mate)return
 if(p.ship.board)return world.msg('Not in the middle of a fight','',p.id)
 const s=p.ship,lead=world.active.get(p.mate)
 signOff(world,p)
 if(shipless(p)){
  world.msg('You left the crew. The menu takes you back to Shanty Bay.','',p.id)
  if(lead)world.msg(p.name+' left the crew','',lead.id)
  return
 }
 world.msg('You have your own ship again  ·  '+p.ship.name,'canvas',p.id)
 if(lead)world.msg(p.name+' has gone back to their own ship','',lead.id)
}
// Anybody of her crew may take her out, as long as whoever owns her is near
// enough to come running. Whoever casts off has the helm.
export function mayTake(world,p){
 const s=p.ship,lead=world.active.get(p.mate),at=portOf(world,s.port);if(!lead)return false
 const q=lead.travel;if(!q||ours(s.id,p))return lead
 if(!at||q.deck||lead.flight||lead.soar||lead.hp<=0||hypot(q.x-at.x,q.z-at.z)>420||roadThreat(world.w,q)){world.msg('Not without '+lead.name+'. '+(lead.name)+' is out of earshot','',p.id);return false}
 return lead
}
export function takeOut(world,p,lead){
 // A clan's ship can leave while her owner stays at work ashore.
 if(lead.travel&&!lead.travel.aboard&&!lead.travel.gang&&ours(lead.id,p))world.msg(p.name+' takes '+p.ship.name+' out','bell',lead.id)
 else if(lead.travel)carry(world,lead)
 give(world,p.ship,p)
}
// Casting off waits for nobody who is still a shout away on the quay.
export function allAboard(world,s,port){
 for(const p of hands(world,s)){
  if(p.id===s.id||!p.travel)continue
  if(p.flight||p.soar||p.hp<=0||hypot(p.travel.x-port.x,p.travel.z-port.z)>420||roadThreat(world.w,p.travel)){world.msg(world.active.get(s.id)?.name+' has sailed. Join them again from the menu','',p.id);continue}
  carry(world,p)
 }
}
