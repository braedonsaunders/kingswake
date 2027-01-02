import {air,conceal,observed} from './concealment.js'
import {notice,fieldcraft} from '../shared/fieldcraft.js'
import {creatures} from '../shared/wildlife.js'
import {quiet} from '../shared/armour.js'
import {posture} from '../shared/posture.js'
import {distance} from '../shared/rules.js'

const {min,max}=Math
// Every animal in range listens to the same walker. Compute clothing noise
// and posture once per hunt tick, even when a whole flock is in earshot.
const steps=new WeakMap()
function footfall(p,now){
 let sample=steps.get(p)
 const low=posture(p)
 if(!sample||sample.at!==now||sample.low!==low){
  sample={at:now,low,noise:quiet(p)*[1,.68,.48][low]}
  steps.set(p,sample)
 }
 return sample.noise
}
// The animal and the person are both transient. Do not send visibility
// samples to clients or recast a terrain ray for every sense every tick.
const sight=new WeakMap()
function clear(game,e,p,refs){
 if(!refs.visible||p.row||p.deck||p.swim)return true
 const old=sight.get(e),now=game.w.time
 if(old&&old.who===p.id&&now<old.until)return old.open
 const open=refs.visible(game,e,p)
 sight.set(e,{who:p.id,until:now+.38,open})
 return open
}
export function listen(game,e,players,refs,boats){
 const {hunt,w}=game,now=w.time,shy=creatures[e.kind]?.shy
 if(!fieldcraft[e.kind]||!shy)return
 let strongest=.56,focus
 function test(p,boat){
  const gap=distance(e,p)
  const d=e.phase==='fly'?Math.hypot(gap,e.y-(p.y||0)):gap
  if(d>shy*3||d>82)return
  const pace=boat?Math.max(4,Math.abs(p.speed||0)):hunt.feet.get(p.id)?.pace||0
  const sky=!boat&&air(p,now)
  const face=((p.x-e.x)*Math.sin(e.yaw)-(p.z-e.z)*Math.cos(e.yaw))/(gap||1)
  const hide=boat?null:conceal(p,face,d,pace>.3,hunt.dark,sky.rain)
  if(hide){
   hide.eye*=(1-.36*sky.rain)*(1-.65*sky.fog)
   hide.ear*=1-.4*sky.rain
  }
  const lamp=hide?.lamp&&hunt.dim
  const q=boat?1:footfall(p,now)
  let {strength,sense}=notice(e.kind,e,p,gap,pace,q,hunt.wind,hunt.dark,hunt.snow,lamp,()=>boat||clear(game,e,p,refs),hide)
  const charm=(p.keeps?.includes('chord')?.45:1)*(p.tuneEnd>now&&p.tune!=='tune-reel'?.4:1)
  const shot=!boat&&p.gunAt>now-1.6,cut=!boat&&p.cutAt>now-.6
  const reach=shy*strength*charm,touch=min(shy*.35,2.9)
  const noise=shot?84-24*sky.rain:cut?11:0
  if(max(touch,noise)>reach)sense=noise>touch?shot?'shot':'blade':'close'
  const score=max(touch,reach,noise)/(d||.01)
  if(!boat)observed(e,p,score,sense,d,now)
  if(score>strongest){
   focus={foe:p,score,sense,d,lamp}
   strongest=score
  }
 }
 for(const p of players)test(p,false)
 if(boats)for(const p of boats)test(p,true)
 return focus
}
// A light stops a deer for a moment, not forever. The same trick won't
// hold it again on the way out. A skunk and a porcupine turn tail first.
const pauses=new WeakMap()
export function standStill(e,focus,now){
 if(!focus||focus.d<1.35||e.flee>now||e.hurt>now)return false
 const freeze=focus.lamp&&focus.d<26&&['deer','fox','hare'].includes(e.kind)
 const tail=e.kind==='skunk'||e.kind==='porcupine'
 if(!tail&&!freeze&&e.kind!=='hare')return false
 let pause=pauses.get(e)
 if(!pause||now>pause.until+9){
  pause={until:now+(tail?1.9:freeze?1.35:.67)}
  pauses.set(e,pause)
 }
 if(now>=pause.until)return false
 e.yaw=Math.atan2(focus.foe.x-e.x,e.z-focus.foe.z)+(tail?Math.PI:0)
 e.listen=pause.until
 return true
}
