import {stroke,lifeRate} from '../shared/life.js'
import {perk} from '../shared/growth.js'
import {awake} from '../shared/greatBeasts.js'
import {boatless} from '../shared/start.js'
import {hollow} from '../shared/caves/ground.js'
import {diveAir} from '../shared/armour.js'
// Stroke, fatigue and buoyancy. Depth is the
// distance below a surface swimmer's resting pose, in metres.
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n))
const approach=(x,target,rate,dt)=>target+(x-target)*Math.exp(-rate*dt)
const resting=()=>({active:false,pace:0,phase:0,air:20,energy:1,depth:0,vertical:0,submerged:false,fall:0,drop:0})
export function swimSpeed(g,q,input,dt){
 const s=g.swimmer??=resting()
 if(!s.active){
  // From a wade it is a push off the bottom. From a height it is a plunge.
  const above=q.depth?0:Math.min(9,Math.max(0,(g.viewEye??-99)-(q.pool||0)-.42)),far=above>.5
  Object.assign(s,resting(),{active:true,entered:g.clock,depth:q.depth||0,fall:above,drop:far?Math.max(-9,g.leaping||-1):0,high:far?above:0})
  if(!far)g.sound?.play('splash',.42)
  g.aim=g.p.guard=g.dodgeKey=false;g.swing=0
 }
 const moving=Math.min(1,Math.hypot(input.right,input.fwd))
 if(!moving&&!s.submerged&&perk(g.p,'shakeOut'))s.energy=1
 if(s.energy<.015)s.tired=true
 if(s.energy>.38)s.tired=false
 s.sprint=!!(moving&&input.run&&(!s.tired&&!s.recover||s.recover&&perk(g.p,'lastStroke')))
 s.energy=clamp(s.energy+dt*(s.sprint?-.125:.135),0,1)
 s.pace=approach(s.pace,moving,5,dt)
 s.forward=input.fwd;s.strafe=input.right
 const phase=s.phase
 s.phase=(phase+dt*(.45+s.pace*(s.sprint?.85:.47)))%1
 if(s.pace>.28&&!s.submerged){
  const side=phase<.27&&s.phase>=.27?-1:s.sprint&&phase<.77&&s.phase>=.77?1:0
  if(side){
   g.sound?.play('splash',side>0?.33:s.sprint?.4:.26,side*.26)
   if(!q.pool&&!q.cave)g.ripple?.(q.x+side*.43*Math.cos(q.yaw),q.z+side*.43*Math.sin(q.yaw),.57,{wet:.28})
  }
 }
 const kick=Math.cos(Math.PI*2*(s.phase-.13)*(s.sprint?2:1))
 return (s.sprint?3.94:2.48)*(1+.18*kick)*(input.fwd<0&&!perk(g.p,'backStroke')?.72:1)*stroke(g.p)*(awake(g.p,'bloodcurrent',g.w?.time)?1.46:1)
}
export function swimDepth(g,q,input,dt,floor){
 const s=g.swimmer
 if(!s?.active)return
 // Pond water is brown and shallow. Nobody dives in it.
 const level=q.pool||q.tide||0,max=q.pool&&!q.cave?0:Math.max(0,Math.min(10,level-.59-floor))
 const roof=q.cave?hollow(q.x,q.y,q.z,1.24)?.hi:Infinity
 const minDepth=roof<level+.46?clamp(level-.59-(roof-1.02),0,max):0
 s.floor=max
 const reserve=1+s.depth/2.65
 if(s.submerged&&s.air<reserve)s.recover=true
 if(!s.submerged&&s.air>6)s.recover=false
 s.diving=!!(input.dive&&!input.jump&&!s.recover)
 s.rising=!!(input.jump||s.recover)
 const kick=input.run&&perk(g.p,'deepKick')
 const speed=s.rising?(kick?-lifeRate.deep:-3.55):s.diving?2.48:g.handiwork?.busy&&s.depth>=1.05||s.depth>.61&&perk(g.p,'soundings')?0:s.depth<.61?-.91:-.09
 s.vertical=approach(s.vertical,speed,6.5,dt)
 s.depth=q.depth=clamp(s.depth+s.vertical*dt,minDepth,max)
 q.y=level-.59-s.depth;s.pond=!!q.pool&&!q.cave
 if(s.depth===minDepth||s.depth===max)s.vertical=0
 sink(g,s,q,dt,level,max)
 const was=s.submerged
 const wave=Math.sin(2*Math.PI*s.phase)
 const bob=(.042+.032*s.pace)*wave*Math.max(0,1-s.depth*4)
 // Navigation and the ladder use depth below the mean waterline.
 // Carry the eye and its air boundary together up the passing crest.
 const surface=q.pool||q.cave?level:g.seaWave?.(q.x,q.z,g.clock)||0
 s.eye=level+.42+bob-s.depth+s.fall+(surface-level)*clamp(1-s.depth*.39,0,1)
 s.roll=Math.sin(s.phase*Math.PI*2)*s.pace*(s.sprint?.035:.014)
 s.submerged=s.eye<surface
 if(was!==s.submerged)g.sound?.play(was?'splash':'plop',.67)
 s.air=clamp(s.air+dt*(s.submerged?(s.sprint?-1.47:-1)*diveAir(g.p)*(awake(g.p,'deepcurrent',g.w?.time)?.23:1):5),0,20)
 if(s.air<5&&s.submerged&&g.clock>(s.warn||0)){
  s.warn=g.clock+1.4;g.sound?.play('plop',.58)
 }
}
// Down through the air, under with the weight of it, and up again like a cork.
function sink(g,s,q,dt,level,max){
 if(!s.fall&&!s.drop)return
 for(let left=dt;left>0;left-=1/120){
  const h=Math.min(left,1/120)
  if(!s.high){s.fall=approach(s.fall,0,7,h);continue}
  if(s.fall>0&&s.high>0&&!s.wet)s.drop-=18*h
  else{
   if(!s.wet){s.wet=true;s.drop*=.82;const hard=Math.min(1,s.high/2.6);g.sound?.play(hard>.55?'plunge':'splash',.5+.5*hard);g.ripple?.(q.x,q.z,.7+1.5*hard,{wet:1+1.3*hard,...(level?{y:level}:{})})}
   s.drop+=(-s.fall*13-s.drop*5)*h
  }
  s.fall+=s.drop*h
  const low=level?-.3:-Math.max(.12,max)
  if(s.fall<low){s.fall=low;s.drop=Math.max(0,s.drop)}
 }
 if((!s.high||s.wet)&&Math.abs(s.fall)<.006&&Math.abs(s.drop)<.05)s.fall=s.drop=s.high=0
}
// How much of their pace somebody keeps with the water at their knees, at
// their waist, at their chest.
export const wading=q=>1-.6*clamp(((q.wade||0)-.18)/.95,0,1)
export function leaveWater(g,q){
 const s=g.swimmer
 if(s?.active){
  if(g.clock-s.entered>.4)g.sound?.play('splash',.42)
  g.wetAt=g.clock
  Object.assign(s,resting(),{tired:false,recover:false})
 }
 if(q){q.depth=q.pool=0;q.swim=false}
 g.swim=false
}
export function swimPrompt(g){
 const s=g.swimmer
 if(!s?.active)return ''
 if(s.recover)return s.submerged?'Out of breath  ·  Surfacing':'Catch your breath'
 if(s.pond)return s.sprint?'':'<kbd>Shift</kbd> Swim faster'
 if(s.diving&&s.floor<.55)return 'Shallows  ·  Swim farther out to dive'
 if(s.submerged)return '<kbd>Space</kbd> Surface &nbsp; · &nbsp; <kbd>X</kbd> Dive'
 const ship=g.p.ship
 if(ship?.eta>g.w.time)return 'Ship arriving in '+Math.ceil(ship.eta-g.w.time)+' s'
 const far=ship&&g.walker&&!boatless(g.p)&&!g.p.mate&&(!ship.active||ship.anchor)&&Math.hypot(g.walker.x-ship.x,g.walker.z-ship.z)>250
 return '<kbd>X</kbd> Dive &nbsp; · &nbsp; <kbd>Shift</kbd> Swim faster'+(far?' &nbsp; · &nbsp; <kbd>N</kbd> Recall ship':'')
}
export function waterHUD(g){
 const s=g.swimmer,el=document.getElementById('swimming')
 el.hidden=!s?.active
 if(el.hidden)return
 const air=s.submerged||s.recover||s.air<19
 el.classList.toggle('low',air&&s.air<6)
 el.classList.toggle('submerged',s.submerged)
 el.style.setProperty('--level',Math.round((air?s.air/20:s.energy)*100)+'%')
 const label=air?'Breath  ·  '+Math.ceil(s.air)+' s':s.tired?'Resting':s.sprint?'Fast swim':'Swimming'
 const value=s.submerged?(s.depth-.42).toFixed(1)+' m':label
 const text=air?label+(s.submerged?'   /   '+value:''):value
 if(el.firstChild.textContent!==text)el.firstChild.textContent=text
}
