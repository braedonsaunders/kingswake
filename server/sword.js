import {maxStamina} from '../shared/growth.js'
import {costs,parryWindow,replyWindow} from '../shared/combat.js'
import {blockShare,blockWidth,shieldOut,setOf} from '../shared/armour.js'

const {min,max,abs,sin,cos,hypot}=Math
// The same answer on the road, on watch and in a friendly bout.
// Tapping the guard costs nothing. Holding it against a blow costs breath.
export function meet(p,s,now,move,front){
 if(!s?.guard||!p.guard||p.stagger>now||s.committed>now||now-s.last<=.32||move==='shot'||front<=.12-blockWidth(p))return
 const hard=move==='crush'||move==='shove'||move==='hook'
 const cost=(hard?costs.crush:costs.block)*blockShare(p)
 if(now-s.guardAt<=parryWindow&&p.stamina>=costs.block*blockShare(p)){
  s.guardAt=-10;p.stamina=min(maxStamina(p),p.stamina+14)
  if(move!=='arrow'||setOf(p)==='lakeguard')s.riposte=now+replyWindow
  return 'parry'
 }
 const spent=p.stamina<cost
 p.stamina=max(0,p.stamina-cost);s.rest=now+.74
 if(spent||hard){
  s.guard=p.guard=false;p.stagger=now+(spent?.68:.38)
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
