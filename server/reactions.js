import {hardy} from '../shared/growth.js'
import {duelRules} from '../shared/duel.js'
import {fighters} from '../shared/combat.js'
import {bodyHeight,animalSpec} from '../shared/hunt.js'
import {women} from '../shared/citizens.js'
import {stature} from '../shared/posture.js'

const voiceOf=e=>e.beast?e.kind:(e.look?.sex==='w'||e.port&&e.id%2||women.has(e.as||fighters[e.kind]?.dress||(e.kind==='vanguard'?'captain':'')))?'her':'him'
const {sin,cos,hypot,abs,max}=Math
// Use the actual point on the cylinder. For a blade, include the travel
// across the body, even when the two people are facing one another.
export function reaction(e,from,at,n,move,now,shot=false){
 // Run down: thrown the way the thing was going, whoever sat in it.
 if(at.fling){const {x,z,side,v,ride}=at.fling;return {time:now,x,z,side,part:'leg',hard:true,grave:v>5,fling:Math.round(v*10)/10,ride,voice:voiceOf(e)}}
 const yaw=e.angle??-(e.yaw||0),s=sin(yaw),c=cos(yaw)
 const dx=e.x-from.x,dz=e.z-from.z,reach=hypot(dx,dz)||1
 const cut=['cut','counter','pair','return'].includes(move)?(move==='return'?-.63:.63*(from.cutSide||(from.chain===2?-1:1))):0
 const x=(dx+cut*dz)/reach,z=(dz-cut*dx)/reach
 const across=(at.x-e.x)*c-(at.z-e.z)*s
 const high=(at.y-e.y)/(e.beast?bodyHeight(e):stature(e))
 const part=shot&&at.part?at.part:e.beast?(at.snout?'head':high<.48?'leg':'chest'):
  high>.87?'head':high<.46?'leg':abs(across)>.235?'arm':'chest'
 const side=Math.sign(across||x*c-z*s)||1
 const full=e.maxHp||animalSpec(e.kind)?.hp||fighters[e.kind]?.hp||100
 const grave=n>=full*.57||shot&&n>=16&&e.hp-n<=full*.24
 const hard=grave||shot&&n>=12||n>=38||['heavy','break','crush','smash','shove','head'].includes(move)
 return {time:now,x,z,side,part,hard,grave,voice:voiceOf(e)}
}

export function recoil(e,hit,now){
 e.wound=hit
 if(!hit.hard||e.den&&!e.index)return
 const courage=e.kind==='captain'||e.boss||e.officer||abs(e.id)%3===1
 const pause=hit.grave?(courage?1.85:2.35):hit.part==='head'?.95:.62
 e.wind=e.follow=e.walk=0;e.block=e.guard=false
 if(e.beast)e.launch=e.running=0
 e.stun=max(e.stun||0,now+pause)
 e.next=max(e.next||0,e.stun+.28)
 if(hit.grave&&!e.beast){
  e.limp=now+22
  if(!courage)e.retreat=e.stun+3.7
 }
}

export function interrupt(game,p,hit){
 p.wound=hit;p.reload=null;p.aim=false
 const stance=game.combat.stances.get(p.id)
 if(stance){stance.aimAt=null;stance.interrupted=game.w.time+duelRules.interrupt}
 if(game.world?.active.get(p.id)?.cast)p.brokenUntil=game.w.time+duelRules.open
 if(!hit.hard)return
 if(!hit.grave&&stance?.brace>game.w.time){delete stance.brace;return true}
 const wearer=game.world?.active.get(p.id),brace=wearer?.braced
 if(!hit.grave&&brace?.until>game.w.time&&wearer.worn?.body===brace.key){
  delete wearer.braced
  game.msg('The seam holds.','block',p.id)
  return true
 }
 const s=stance
 p.stagger=max(p.stagger||0,game.w.time+(hit.grave?.86:.38)*hardy(p))
 p.aim=p.guard=false
 if(s){s.guard=false;s.aimAt=null;s.step=0}
 // A shot already fired still travels. A raised sword never lands.
 for(const cut of game.combat.cuts)if(cut.p.id===p.id&&!cut.gun)cut.cancelled=true
}
