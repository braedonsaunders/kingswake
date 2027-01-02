// Sight stops at a wall. Footsteps, a gunshot and a scent on the wind
// are separate ways of finding somebody. A score of one starts pursuit.
import {posture} from '../shared/posture.js'
import {quiet,setOf} from '../shared/armour.js'
import {rank,perk,learn} from '../shared/growth.js'
import {lifeRate,practice} from '../shared/life.js'
import {weatherAt} from '../shared/skies.js'
import {fogAt} from '../shared/fog.js'
import {isNight} from '../shared/talk.js'
const {min,max,hypot,sin,cos}=Math
const samples=new WeakMap(),skies=new WeakMap()
export function air(q,time){
 let sky=skies.get(q)
 if(!sky||time>=sky.until||time<sky.until-.5){
  sky={rain:weatherAt(time,q.x,q.z).rain,fog:fogAt(time,q.x,q.z).inside,until:time+.5}
  skies.set(q,sky)
 }
 return sky
}
// Use the strongest observation in each half-second across all observers.
// Travel, its surveys and its observers never enter a character save.
export function observed(e,q,score,sense,d,now){
 if(!posture(q)||!q.growth||d>90)return
 const old=samples.get(q)
 if(old&&old.score>=score&&now-old.at<.55)return
 samples.set(q,{score,sense,d,at:now,bearing:Math.atan2(e.x-q.x,q.z-e.z)})
}
export function conceal(q,face,d,moving,dark,rain){
 const low=posture(q)
 const calm=low&&!moving
 const lamp=q.tool==='lantern'&&!(calm&&perk(q,'deadLight'))
 const cover=low===2&&!moving&&dark&&!lamp&&d>3&&perk(q,'earthFold')
 const hush=low&&(low===2&&perk(q,'softElbows')||rain>=.4&&perk(q,'rainStep')||face<-.75&&perk(q,'blindSide'))
 const factor=low?1-(rank(q,'sneaking')-1)*lifeRate.quiet:1
 return {lamp,eye:cover?0:factor,ear:hush?0:factor,nose:low===2&&!moving&&perk(q,'stillAir')?0:1}
}
export function detect(e,q,now,clear,{type='camp',range,pace,rain,alert=false,brush=false,actor=q}={}){
 const watch=type==='watch',cave=type==='cave',sleep=e.act==='sleep'
 const dx=q.x-e.x,dz=q.z-e.z,d=hypot(dx,dz),low=posture(q)
 if(d>95||q.depth>.4)return false
 const face=-(dx*sin(e.angle||0)+dz*cos(e.angle||0))/(d||1)
 const moving=pace==null?q.moving>now-.4:pace>.3
 const dark=cave||isNight(now),sky=cave?null:air(q,now)
 rain=rain??sky?.rain??0
 const hide=conceal(q,face,d,moving,dark,rain)
 const shot=actor.gunAt>now-1.6,cut=actor.cutAt>now-.6
 const feet=(watch?pace>3.6?12:low?1.6:5:[9,3,1][low])*(1-.4*rain)*hide.ear
 const scent=e.beast?12*hide.nose:0
 const touch=sleep?low?0:2.4:watch?1.4:1.8
 const sound=max(touch,shot?(cave?36:84-24*rain):0,cut?(sleep?7:11):0,
  moving&&!sleep?feet*(low?quiet(actor):1):0,scent)
 const base=range??(watch?72:cave?22:e.task==='lookout'?45:e.task==='cards'||e.act==='cards'?13:31)
 let eye=base*(hide.lamp?1.15:dark?watch?.42:cave?.48:.56:1)*hide.eye
 eye*=(1-.36*rain)*(1-.65*(sky?.fog||0))*(q.swim?.28:watch?[1,.32,.15][low]:[1,.65,.36][low])
 if(sleep||dark&&!hide.lamp&&low&&!moving&&e.task==='lookout'&&actor.worn?.head==='rangerHead'&&setOf(actor)==='ranger')eye=0
 if(watch){
  if(low&&!moving)eye*=.5
  if(brush)eye=min(eye,3)
  if(face<-.34)eye=min(eye,alert?8:4)
  else if(face<(alert?-.17:.34))eye*=.45
 }else if(face<.34)eye=0
 if(eye>sound&&(eye<d*.56||!clear(e,q)))eye=0
 const score=max(sound,eye)/(d||.01),sense=eye>sound?'seen':shot?'shot':cut?'blade':sound===touch?'close':sound===scent?'scent':'heard'
 observed(e,q,score,sense,d,now)
 return score>=1?sense:false
}
export function hidingSign(p,s){
 const state=s?.score>=1?'Seen':s?.score>=.56?'Noticed':'Hidden'
 const sign={state}
 if(state!=='Hidden'&&perk(p,'earToGround'))sign.sense=({seen:'Sight',scent:'Scent',heard:'Steps',blade:'Steel',shot:'Shot',close:'Too close'})[s.sense]
 if(s&&s.score>.1){
  if(perk(p,'lookBack'))sign.direction=['ahead','ahead right','right','behind right','behind','behind left','left','ahead left'][(Math.round((s.bearing-p.travel.yaw)*4/Math.PI)&7)]
  if(perk(p,'readWatch'))sign.metres=Math.round(s.d)
 }
 return sign
}
export function travelPractice(world,p,clock,sec){
 const q=p.travel,t=world.w.time
 if(!p.growth)return
 const active=q&&!p.down&&!p.flight&&!p.soar&&!p.resting&&!p.preview&&!world.still?.has(p.id)&&!world.helms?.get(p.id)?.paused
 const low=active&&posture(q)
 const s=low&&samples.get(q)
 if(s)samples.delete(q)
 const sight=s&&t-s.at<=.61?s:null
 if(low||clock.sign){
  const sign=low?hidingSign(p,sight):null
  const key=sign&&[sign.state,sign.sense,sign.direction,sign.metres].join('/')
  if(clock.sign!==key)world.emit({type:'concealment',only:p.id,sign})
  clock.sign=key
 }
 if(!active||q.row||q.ride||q.fall||q.aboard||q.gang){clock.lastFoot=null;return}
 const last=clock.lastFoot,at=q.deck||q
 clock.lastFoot={x:at.x,z:at.z,y:at.y,q,time:t}
 if(!last||last.q!==q||t-last.time>sec+.15||t<=last.time)return
 const d=hypot(last.x-at.x,last.z-at.z,q.swim||q.rung?last.y-at.y:0)
 if(d<.16||d>sec*17)return
 if(low){
  if(sight&&sight.d<35&&sight.score<1)learn(world,p,'sneaking',sec*practice.quiet)
 }else if(!q.deck)learn(world,p,'athletics',min(sec,d/(q.swim||q.rung?1:3))*practice.trail)
}
