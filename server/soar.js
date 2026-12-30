import {bearingIce,iceHeight} from '../shared/ice.js'
import {safeThaw} from './ice.js'
import {easternLimit} from '../shared/mattawa.js'
import {district} from '../shared/streets.js'
import {townAt} from '../shared/lakeside.js'
import {leaveAngling} from './angling.js'
import {stopRace} from './races.js'
import {resetCombat} from './combat.js'
import {pullUp,haven} from './navy.js'
import {hands,aboard,helmsman} from './mates.js'

// Looking the whole lake over from the air, and not being hurt while doing it.
// The body stays where it was until it is set down somewhere else.
const {hypot}=Math
// Full throttle, at the ceiling, with climb and forward both pointing up.
const fastest=(9+3601.6*.62)*12*4.5*Math.SQRT2
function view(p,{x,y,z,yaw,pitch,speed}){
 const s=p.soar
 if(!s||![x,z].every(Number.isFinite)||x< -48000||x>easternLimit(z,48000)||Math.abs(z)>21000)return
 // Older pages send only the two coordinates used for streaming.
 if(!s.air&&y===undefined&&yaw===undefined&&pitch===undefined&&speed===undefined){s.eye={x,z};return}
 if(![y,yaw,pitch,speed].every(Number.isFinite)||y<0||y>3600||speed<0||speed>fastest||Math.abs(pitch)>Math.PI/2)return
 const now=performance.now(),q=s.air||p.travel||p.ship
 // Bank a little time for packets arriving together, never once per packet.
 const credit=Math.min(.8,s.credit+(now-s.at)/1000),cost=hypot(x-q.x,y-(q.y||0),z-q.z)/fastest
 if(cost>credit)return
 s.credit=Math.min(.04,credit-cost);s.at=now;s.air={x,y,z,yaw:Math.atan2(Math.sin(yaw),Math.cos(yaw)),pitch,speed}
}
export function soarAction(world,p,a){
 const no=text=>{world.msg(text,'',p.id);if(a.op==='land')world.emit({type:'soar',only:p.id,refused:true})},s=p.ship,chart=world.atlas
 if(a.op==='god'){
  p.god=!p.god
  return world.msg(p.god?'God mode on  ·  Nothing can hurt you':'God mode off','success',p.id)
 }
 if(a.op==='down'){p.soar=false;return safeThaw(world,p,true)}
 if(p.flight)return no('Wait until the balloon is down')
 if(a.op==='view')return view(p,a)
 if(a.op==='up'){
  if(p.soar)return
  // Keep the seat for the flight back. A passenger leaves the driver in control.
  if(p.travel?.ride){
   const v=world.w.province.vehicles?.[p.travel.ride]||world.traffic?.get(p.travel.ride)?.v
   if(!v||v.kind==='plane')return no('Step out before flying')
   if(!p.travel.passenger)v.v=v.turn=0
  }
  if(s?.active&&!p.travel&&(s.board||s.hp<=0))return no(s.board?'Not with hooks across':'Not while she is going down')
  leaveAngling(world,p);if(p.race)stopRace(world,p,'left')
  const steers=s?.active&&!p.travel&&helmsman(world,s)===p.id
  p.soar={hp:p.hp,food:p.food,credit:60/fastest,at:performance.now()};view(p,a);p.guard=p.aim=false
  // A ship with nobody at the helm waits where she is.
  if(steers)Object.assign(s,{sail:0,anchor:true,speed:0,pilot:false})
  return
 }
 if(a.op!=='land'||!p.soar||![a.x,a.z,a.yaw].every(Number.isFinite)||a.x< -48000||a.x>easternLimit(a.z,48000)||Math.abs(a.z)>21000)return
 if(s?.bill&&!p.mate)return no('Deliver or release your cargo first')
 // The nearest dry footing to the spot that was pointed at.
 let spot
 // Sound ice is as good as ground, a few steps in from its edge.
 const firm=(x,z)=>[[0,0],[2.5,0],[-2.5,0],[0,2.5],[0,-2.5]].every(([a,b])=>bearingIce(chart,x+a,z+b))
 const dry=(x,z)=>{
  if(firm(x,z)&&!townAt(chart,x,z)?.blocked(x,z))return {x,y:iceHeight,z}
  const town=townAt(chart,x,z),y=town?.reserved(x,z)?town.ground(x,z):chart.height(x,z)
  return y<.12||x>easternLimit(z,50000)||chart.still(x,z)!=null||town?.blocked(x,z)||chart.solid(x,y+.8,z)||chart.solid(x,y+1.6,z)?undefined:{x,y,z}
 }
 for(let i=0;i<90&&!spot;i++){const r=1.1*Math.sqrt(i),b=i*2.39996;spot=dry(a.x+r*Math.sin(b),a.z+r*Math.cos(b))}
 // Over the water, it is the nearest shore, if there is one anywhere near.
 for(let r=12;r<600&&!spot;r*=1.09)for(let k=0,n=Math.min(72,Math.ceil(r));k<n&&!spot;k++)spot=dry(a.x+r*Math.sin(k/n*2*Math.PI),a.z+r*Math.cos(k/n*2*Math.PI))
 if(!spot)return no('There is only water for a long way round. Fly closer to a shore')
 const off=hypot(spot.x-a.x,spot.z-a.z);if(off>25)world.msg('Set down on the nearest shore  ·  '+Math.round(off/10)*10+' m away','',p.id)
 p.soar=false;resetCombat(world.marches,p)
 // The ship is brought round to whichever pier is nearest.
 // With friends still aboard she stays where they are.
 if(s&&!p.mate&&!hands(world,s).some(q=>q!==p&&aboard(q)))pullUp(world,s,haven(world,spot))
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
