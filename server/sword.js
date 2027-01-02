import {duelRules as r,perfectWindow,masterWindow,canGuard,offhand,zones,zoneOf} from '../shared/duel.js'
import {maxStamina,perk} from '../shared/growth.js'
import {twoHands} from '../shared/weapons.js'
import {replyWindow} from '../shared/combat.js'
import {blockShare,blockWidth,shieldOut,setOf} from '../shared/armour.js'

const {min,max,abs,sin,cos,hypot}=Math
// Keep the displayed instant with the rising edge, never the next pose.
// This is private to the connection. A reconnect gets a fresh walker.
const reports=new WeakMap()
export function guardPose(p,a,now){
 const q=p.travel,was=p.guard
 p.guard=a.guard===true&&canGuard(p.tool)&&!(p.stagger>now||p.disarmed>now)
 if(zones.includes(a.zone))p.zone=a.zone
 const seen=a.pressSeen
 if(!Number.isFinite(seen)&&!reports.has(q))return
 const report=reports.get(q)||{}
 report.at=now
 if(p.guard&&!was){
  report.press=Number.isFinite(seen)&&seen>=now-r.lag-.001&&seen<=now+.05?min(now,seen):now
  report.received=now;report.zone=p.zone
 }
 reports.set(q,report)
}
export function raise(p,s,now){
 const report=reports.get(p.travel||p)
 s.guardAt=report?.press!=null&&report.received>=now-r.lag-.001?report.press:now
 s.guardZone=report?.press!=null&&report.received>=now-r.lag-.001?report.zone:p.zone
 if(report)delete report.press
 s.ready=now+r.press
}
// Take the geometry at contact. Only the guard press may still be in
// flight. No later change of heading, step or dodge can move the target.
export function awaitingGuard(p,s,now){
 return !s.guard&&!(s.committed>now||s.ready>now||p.stagger>now)&&reports.get(p.travel||p)?.at>=now-.5
}
export function massive(e){
 return e?.kind==='troll'||e?.kind==='stoneTroll'||e?.beast&&['keel','hewer','quake','rockfall','maul','charge','breach','rush','trample'].includes(e.move)
}
// One press can catch only one blow. A matched last-instant press is
// both a block and a strike. The wider window leaves time for a reply.
export function meet(p,s,now,move,front,e,contact=now){
 if(!s)return
 s.master=false
 if(!s.guard||!p.guard||p.stagger>now||s.committed>contact||contact-s.last<=.32||move==='shot'||front<=.12-blockWidth(p))return
 if(s.guardAt>contact+.001)return
 const giant=massive(e)&&(p.tool==='knife'||p.tool==='hands'||(e.den||!e.beast)&&!twoHands(p.tool)&&!shieldOut(p))
 const hard=giant||move==='crush'||move==='shove'||move==='hook'
 const zone=e&&zoneOf(e),line=s.guardZone??p.zone
 const wrong=zone&&line&&zone!==line&&move!=='arrow'
 const cost=(giant?r.giant:hard?r.crush:r.block)*blockShare(p)*(offhand(p)?r.dualBlock:1)*(wrong?1.35:1)
 const elapsed=contact-s.guardAt
 if(!giant&&!wrong&&elapsed<=perfectWindow(p)+.001&&p.stamina>=r.block*blockShare(p)){
  s.guardAt=-10
  s.master=!!(zone&&line===zone&&move!=='arrow'&&elapsed<=masterWindow(p)+.001)
  if(s.master)p.masterAt=now
  if(move==='hook'&&perk(p,'shieldCatch'))p.stamina=maxStamina(p)
  if(!s.master&&(move!=='arrow'||setOf(p)==='lakeguard'))s.riposte=now+replyWindow
  return 'parry'
 }
 const spent=p.stamina<=cost
 const hold=move==='crush'&&perk(p,'shieldStone')&&p.stamina>=maxStamina(p)||move==='shove'&&perk(p,'shieldShove')
 if(move==='arrow'&&shieldOut(p)&&perk(p,'shaftGuard'))return 'block'
 p.stamina=max(0,p.stamina-cost);s.rest=now+r.rest
 if(spent||hard&&!hold){
  s.guard=p.guard=false;p.stagger=now+(spent?r.breakTime:.38)
  if(spent)p.brokenUntil=now+r.open
  s.ready=now+.82;s.riposte=0
  return 'crack'
 }
 return 'block'
}
export const timber=(p,result)=>result==='block'&&shieldOut(p)

// A thrust and an overhead leave a narrower line than a round cut.
// Locking the direction means a full sidestep works even at close quarters.
export function inArc(e,q){
 const dx=q.x-e.x,dz=q.z-e.z,s=sin(e.angle),c=cos(e.angle)
 const narrow=e.move==='thrust'||e.move==='crush'||e.move==='shove'
 return -s*dx-c*dz>.25*hypot(dx,dz)&&abs(c*dx-s*dz)<(narrow?.82:1.34)
}

// Force the opponent to show their guard. The stamina already paid for
// the false cut is lost, and only an early withdrawal can still parry.
export function withdraw(game,p,s,visible){
 const now=game.w.time
 const cut=game.combat.cuts.find(c=>c.p===p&&c.weapon==='sword'&&!c.cancelled&&c.at>now+.065)
 if(!cut||p.tool!=='sword'||s.faked>now)return
 cut.cancelled=true;s.faked=now+.85;s.last=now-.34;s.committed=0
 s.step=p.chain=0;p.fakeAt=now
 game.cool.set(p.id,now+.16)
 const post=game.world?.watch?.posts.get(game.world.active.get(p.id)?.district)
 for(const e of game.w.enemies.concat(post?.guards||[])){
  if(!e.hp||e.wind||e.target!==p.id||e.stun>now||e.beast)continue
  const x=e.x-p.x,z=e.z-p.z,d=hypot(x,z)
  if(d>3.3||x*sin(p.yaw)-z*cos(p.yaw)<.66*d)continue
  if(e.kind==='duelist'||e.kind==='captain'||!visible(game,p,e))continue
  e.braced=now+.26;e.open=now+.68;e.next=max(e.next||0,now+.5)
 }
}
