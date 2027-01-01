import {dens,roosts,greatBlows} from '../shared/greatBeasts.js'
import {distance} from '../shared/rules.js'
import {wounded} from './together.js'

const {sin,cos,atan2,min,max,round,PI}=Math
const home=dens.borrower,lastBlows=new WeakMap()
const place=e=>({x:e.x,y:e.y,z:e.z})
const face=(a,b)=>atan2(b.x-a.x,a.z-b.z)

// Land on the inside of a fork. If the tree has gone, hunt from its stump.
function fork(game,i){
 const o=roosts[i%roosts.length],y=game.t.height(o.x,o.z)
 return game.w.felled[o.id]?{x:o.x,z:o.z,y}:{x:o.tipX,z:o.tipZ,y:y+o.h}
}
export function roost(game,e){
 Object.assign(e,fork(game,0))
 e.phase='perch'
}
export function releaseShadow(game,e){
 delete e.arc;delete e.aim;delete e.echo
 e.phase='rest'
 e.y=game.t.height(e.x,e.z)
}
export function lightShadow(game,at,p){
 const e=game.w.tracks['den:borrower/0'],now=game.w.time
 if(!e?.hp||!e.target||e.dazzled>now||distance(p,home)>home.r)return
 if(![e,e.aim,e.echo].some(o=>o&&distance(o,at)<3.25&&Math.abs(o.y-at.y)<5.6))return
 e.wind=e.launch=e.running=0
 e.open=e.next=now+3.7;e.dazzled=now+9
 wounded(e,p.id)
 releaseShadow(game,e)
 game.msg('The shadow holds. Aim for the white throat.','snap',p.id)
}

export function borrowerHit(e,p,n,now,melee,kind){
 if(distance(p,home)>home.r)return 0
 // Use the last blow from this hunter, even if his companion strikes next.
 let hits=lastBlows.get(e)
 if(!hits){hits=new Map();lastBlows.set(e,hits)}
 hits.set(p.id,{...place(p),tool:p.tool,melee,kind})
 const sail=kind==='mend',shelf=p.y>=7.68&&!melee&&e.stage===1
 const open=e.open>now
 const bite=sail?1.13:shelf?.76:open?(e.dazzled>now?.96:.7):.16
 return max(1,round(min(n,36)*bite))
}

function leap(e,to,start,end){
 e.arc={from:place(e),to,start,end}
 e.yaw=face(e,to)
}
function fly(game,e){
 const {from,to,start,end}=e.arc
 const k=min(1,max(0,(game.w.time-start)/(end-start)))
 e.phase='fly'
 e.x=from.x+(to.x-from.x)*k;e.z=from.z+(to.z-from.z)*k
 e.y=max(game.t.height(e.x,e.z),from.y+(to.y-from.y)*k+sin(k*PI)*2.2)
 if(k===1){delete e.arc;e.phase=e.move==='longshadow'&&e.wind?'rest':'perch'}
}

export function borrow(game,e,p,refs,finish){
 const now=game.w.time
 if(e.wind){
  if(e.arc&&now>=e.arc.start)fly(game,e)
  if(now+.0001<e.launch)return
  const m=greatBlows[e.move],from=e.echo||(e.move==='longshadow'?e.spring:e)
  const caught=distance(p,e.aim)<m.reach&&Math.abs(p.y-e.aim.y)<1.8&&
   (!e.echo?.melee||distance(p,e.echo)<2.9)&&refs.visible(game,e.move==='longshadow'?e:from,p)
  finish(game,e,caught)
  if(caught)refs.defend(game,p,e,m.damage,e.echo?.melee?'cut':e.move==='longshadow'?'leap':'arrow',from)
  delete e.echo;delete e.aim
  return
 }
 if(e.arc){fly(game,e);return}
 if(e.open>now||e.swung+.52>now)return
 if(e.phase==='perch'&&e.stage===2){
  e.phase='rest';e.y=game.t.height(e.x,e.z)
 }
 if((e.phase!=='perch'&&e.stage!==2)||(e.stage===1&&e.swung&&!e.changed)){
  e.changed=true
  const dest=fork(game,e.beat+1)
  leap(e,dest,now,now+1.62)
  e.next=max(e.next,now+1.83)
  return
 }
 e.yaw=face(e,p)
 if(e.next>now||refs.stance(game,p).pause>now)return
 const hit=lastBlows.get(e)?.get(p.id)
 e.move=e.stage===1?'castbranch':e.stage===2&&hit&&e.move!=='theft'?'theft':'longshadow'
 const m=greatBlows[e.move]
 e.aim={x:p.x,y:game.t.height(p.x,p.z),z:p.z}
 if(e.move==='theft'){
  // A stationary hunter still sees the shooter separate from their feet.
  const o={...hit}
  if(distance(o,p)<1.7){
   const a=face(p,distance(p,home)>home.r-3?home:e)
   o.x=p.x+2.25*sin(a);o.z=p.z-2.25*cos(a)
   o.y=game.t.height(o.x,o.z)
  }
  e.echo={...o,yaw:face(o,p)}
 }
 e.wind=e.launch=now+m.wind;e.duration=m.wind;e.beat++
 if(e.move==='longshadow'){e.spring=place(e);leap(e,e.aim,e.launch-1.07,e.launch)}
 e.changed=false
 wounded(e,p.id)
}
