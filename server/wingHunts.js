import {dens,greatBlows,hurtStage} from '../shared/greatBeasts.js'
import {waveSpeed,shellTree,pool,across,inThread,along,behindLog,silkWind,threadYaw} from '../shared/wingHunts.js'
import {jumpHeight} from './footsteps.js'
import {distance} from '../shared/rules.js'
import {shelter} from '../shared/combat.js'
import {bearingIce,iceHeight} from '../shared/ice.js'
import {wounded} from './together.js'

const {atan2,sin,cos,abs,min,max,round}=Math
const heading=(a,b)=>atan2(b.x-a.x,a.z-b.z)
const tangled=new WeakMap()
function rest(game,e,q){
 e.x=q.x;e.z=q.z;e.y=game.t.height(q.x,q.z)
 if(e.y<0&&bearingIce(game.t,q.x,q.z))e.y=iceHeight-.84
 e.phase='rest';e.speed=0
}
export function foldWings(game,e){
 delete e.aim;delete e.origin;delete e.answer;delete e.shed;delete e.follow
 e.open=0
 rest(game,e,e.den==='lasthatch'&&!e.stage?pool:dens[e.den])
}
export function wingHit(game,e,p,n){
 const now=game.w.time,home=dens[e.den]
 if(distance(p,home)>home.r||!e.hp||e.shed)return 0
 const bird=home===dens.reddrummer
 if(!bird&&tangled.get(e)?.get(p.id)>now)return 0
 // The echo comes from the first blow in a rest. Its place is fixed
 // even if the swordsman has already moved behind a log.
 if(e.open>now&&bird&&e.stage===1&&!e.answer&&e.move==='thump'){
  e.answer={x:p.x,y:p.y,z:p.z}
  e.next=min(e.next,now+1.1)
 }
 const flank=abs(sin(heading(e,p)-e.yaw))>.62
 const weak=bird?!flank&&cos(heading(e,p)-e.yaw)>0:flank
 const power=min(56,n)
 return max(1,round(power*(e.open>now?(weak?.71:.49):.038)))
}
function tell(e,p,now,move){
 const m=greatBlows[move]
 e.move=move;e.open=0;e.wind=e.launch=now+m.wind;e.duration=m.wind;e.beat++
 e.target=p.id;wounded(e,p.id)
}
const passed=new WeakMap()
function drum(game,e,p,players,refs,finish){
 const now=game.w.time
 if(!e.wind){
  if(e.next>now)return
  const move=e.follow?'lastbeat':e.answer?'reply':e.stage===2?'roll':'thump'
  e.yaw=heading(e,p)
  tell(e,p,now,move)
  e.aim=e.answer||{x:e.x,y:e.y,z:e.z}
  if(e.follow)e.open=e.launch-.54
  delete e.follow;delete e.answer
  passed.set(e,new Set())
  return
 }
 if(now<e.launch)return
 const m=greatBlows[e.move],seen=passed.get(e)
 // Test each hunter once as the lip reaches their feet. A jump is
 // measured by the same server arc that clears a rail.
 const r=(now-e.launch)*waveSpeed
 for(const q of players){
  const d=distance(q,e.aim)
  if(d>min(m.reach,r+.55)||seen.has(q.id)||distance(q,dens.reddrummer)>31)continue
  seen.add(q.id)
  if(jumpHeight(game.world,q)>.24||behindLog(dens.reddrummer,e.aim,q)||shelter(game.w,q)||!refs.visible(game,e.aim,q))continue
  refs.defend(game,q,e,m.damage,'stamp',e.aim)
 }
 if(r<max(3,min(m.reach,distance(e.aim,p)))||players.some(q=>!seen.has(q.id)&&distance(q,e.aim)<=m.reach&&distance(q,e)<=31))return
 finish(game,e,seen.size>0)
 e.follow=e.move==='roll'
 e.next=e.follow?now+.22:e.next
 e.open=e.follow?0:e.move==='lastbeat'?now+.9:now+3.14
 delete e.aim
}
function molt(game,e,now){
 const u=min(1,(now-e.shed)/4.6),a=e.origin
 const b=game.w.felled[shellTree.id]?dens.lasthatch:shellTree
 const f=min(1,u*1.75)
 e.phase='fly'
 e.x=a.x+(b.x-1.1-a.x)*f;e.z=a.z+(b.z-a.z)*f
 e.y=game.t.height(e.x,e.z)+max(0,u-.48)*8
 const face=heading(a,b),turn=Math.PI/2-face
 e.yaw=face+atan2(sin(turn),cos(turn))*min(1,max(0,(u-.38)*5))
 if(u>=1){
  e.shell={x:e.x,y:e.y,z:e.z,yaw:e.yaw}
  delete e.shed;delete e.origin
 }
}
function hatch(game,e,p,players,refs,finish){
 const now=game.w.time
 if(e.shed)return molt(game,e,now)
 if(!e.wind){
  if(now<e.next)return
  const move=!e.stage?'bankrush':e.stage===1?'slough':e.move==='filaments'?'afterwind':'filaments'
  const air=e.stage?silkWind(now,move==='afterwind'?p.yaw:null):{yaw:heading(e,p)}
  e.origin={x:e.x,y:e.y,z:e.z,yaw:air.yaw}
  e.aim={x:p.x,y:p.y,z:p.z,...air}
  e.yaw=air.yaw
  tell(e,p,now,move)
  return
 }
 const a=e.aim,b=e.origin,m=greatBlows[e.move],left=e.launch-now
 const u=min(1,max(0,1-left/m.wind))
 if(a.still!=null)e.yaw=a.yaw=threadYaw(a,now)
 const perch={x:a.x-1.9*sin(a.yaw),z:a.z+1.9*cos(a.yaw)}
 const end=distance(perch,dens.lasthatch)<32&&game.t.height(perch.x,perch.z)>.14?perch:dens.lasthatch
 if(!e.stage){
  // The nymph digs in at the near edge of the water and springs.
  const f=max(0,(u-.57)/.43),k=min(1,13/max(1,distance(a,b)))*f
  e.x=b.x+k*(a.x-b.x);e.z=b.z+k*(a.z-b.z)
  e.y=game.t.height(e.x,e.z)+sin(f*Math.PI)*1.05
 }else{
  const f=u*u*(3-2*u),arc=sin(Math.PI*u)
  e.phase='fly'
  e.x=b.x+f*(end.x-b.x)-arc*6*sin(a.yaw)
  e.z=b.z+f*(end.z-b.z)+arc*6*cos(a.yaw)
  e.y=max(game.t.height(e.x,e.z),b.y+f*(game.t.height(end.x,end.z)-b.y))+arc*4.3
 }
 if(left>0)return
 const struck=players.filter(q=>distance(q,dens.lasthatch)<=39&&!shelter(game.w,q)&&
  (e.stage?inThread(a,q):abs(across(a,q))<1.52&&along(b,q)>-1&&along(b,q)<14)&&refs.visible(game,e,q))
 finish(game,e,!!struck.length)
 // Silk covers the weapon of a hunter who takes a direct hit.
 // A second blade, or a successful guard, keeps the opening.
 const caught=new Map()
 for(const q of struck){
  const hp=q.hp
  refs.defend(game,q,e,m.damage,'cut')
  if(q.hp<hp){
   caught.set(q.id,now+1.8)
   game.msg('Silk on your weapon. It will tear.','',q.id)
  }
 }
 tangled.set(e,caught)
 rest(game,e,e.stage?end:e)
 e.open=now+3.51
 delete e.aim;delete e.origin
}
export function wingFight(game,e,p,players,refs,finish){
 const now=game.w.time
 if(e.warn>now){e.yaw=heading(e,p);return}
 e.warn=e.calmness=0
 if(!e.wind&&!e.follow&&!e.answer&&!e.shed&&now>=e.next&&e.stage<hurtStage(e)){
  e.stage++
  if(e.den==='lasthatch'&&e.stage===1){
   e.shed=now;e.origin={x:e.x,y:e.y,z:e.z}
  }
 }
 if(e.den==='reddrummer')drum(game,e,p,players,refs,finish)
 else hatch(game,e,p,players,refs,finish)
}
