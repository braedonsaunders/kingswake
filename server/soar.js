import {district} from '../shared/streets.js'
import {townAt} from '../shared/lakeside.js'
import {leaveAngling} from './angling.js'
import {stopRace} from './races.js'
import {resetCombat} from './combat.js'
import {pullUp} from './navy.js'
import {hands,aboard,helmsman} from './mates.js'

// Looking the whole lake over from the air, and not being hurt while doing it.
// The body stays where it was until it is set down somewhere else.
const {hypot}=Math
export function soarAction(world,p,a){
 const no=text=>world.msg(text,'',p.id),s=p.ship,chart=world.atlas
 if(a.op==='god'){
  p.god=!p.god
  return world.msg(p.god?'God mode on  ·  Nothing can hurt you':'God mode off','success',p.id)
 }
 if(a.op==='down'){p.soar=false;return}
 if(p.flight)return no('Wait until the balloon is down')
 if(a.op==='up'){
  if(s?.active&&!p.travel&&(s.board||s.hp<=0))return no(s.board?'Not with hooks across':'Not while she is going down')
  leaveAngling(world,p);if(p.race)stopRace(world,p,'left')
  const steers=s?.active&&!p.travel&&helmsman(world,s)===p.id
  p.soar={hp:p.hp,food:p.food};p.guard=p.aim=false
  // A ship with nobody at the helm waits where she is.
  if(steers)Object.assign(s,{sail:0,anchor:true,speed:0,pilot:false})
  return
 }
 if(a.op!=='land'||!p.soar||![a.x,a.z,a.yaw].every(Number.isFinite)||Math.abs(a.x)>48000||Math.abs(a.z)>21000)return
 if(s?.bill&&!p.mate)return no('Deliver or release your cargo first')
 // The nearest dry footing to the spot that was pointed at.
 let spot
 for(let i=0;i<90&&!spot;i++){
  const r=.55*Math.sqrt(i)*2,b=i*2.39996,x=a.x+r*Math.sin(b),z=a.z+r*Math.cos(b),town=townAt(chart,x,z),y=town?.reserved(x,z)?town.ground(x,z):chart.height(x,z)
  if(y<.12||town?.blocked(x,z)||chart.solid(x,y+.8,z)||chart.solid(x,y+1.6,z))continue
  spot={x,y,z}
 }
 if(!spot)return no('There is only water down there')
 p.soar=false;resetCombat(world,p)
 // The ship is brought round to whichever pier is nearest.
 // With friends still aboard she stays where they are.
 if(s&&!p.mate&&!hands(world,s).some(q=>q!==p&&aboard(q)))pullUp(s,chart.ports.reduce((b,q)=>hypot(q.x-spot.x,q.z-spot.z)<hypot(b.x-spot.x,b.z-spot.z)?q:b))
 p.atYard=false;p.travel={...spot,yaw:a.yaw,pitch:0,steps:0,swim:false,depth:0}
 p.district=townAt(chart,spot.x,spot.z)?.port.id||'';p.walkAt=world.w.time;p.walkCredit=1
 world.emit({type:'expedition',only:p.id,travel:p.travel,district:p.district,atYard:false,soared:true})
}
export function tickSoar(world){
 for(const p of world.active.values()){
  if(p.god){p.hp=100;p.food=Math.max(p.food,70);p.stamina=100}
  // Nothing happens to a body that has been left behind, good or bad.
  else if(p.soar){p.hp=p.soar.hp??p.hp;p.food=p.soar.food??p.food}
 }
}
