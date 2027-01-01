import {endFitting} from './armourRack.js'
import {safeThaw} from './ice.js'
import {easternLimit} from '../shared/mattawa.js'
import {townAt,nearbyGround,walkable} from '../shared/lakeside.js'
import {syncMovingSiteRide} from '../shared/movingSites.js'
import {bridgeClock} from '../shared/bridgePlan.js'
import {landings,crossedDeck} from '../shared/deckLanding.js'
import {landOnDeck} from './decks.js'
import {leaveAngling} from './angling.js'
import {stopRace} from './races.js'
import {resetCombat} from './combat.js'
import {pullUp,haven} from './navy.js'
import {hands,aboard,helmsman} from './mates.js'

// Looking the whole lake over from the air, and not being hurt while doing it.
// The body stays where it was until it is set down somewhere else.
const {hypot,max}=Math,distance=(a,b)=>hypot(a.x-b.x,a.z-b.z)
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
  if(!p.god)endFitting(p)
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
   if(!v)return no('Step out before flying')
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
 // Straight down from where they are: a ship, a raft, a pier, the ground, the ice, or into the lake.
 const land=Object.create(world.w.province),top=(x,z)=>max(Number.isFinite(a.y)?a.y:3600,chart.height(x,z)+.5)
 bridgeClock(world.w,land)
 // The plan of a ship only knows the boards within a step of the feet, so feel for them from above.
 // A mast or a hatch right below is no reason to miss her.
 const near=landings(chart,world.w,world.active.values(),a);let deck
 if(near.length)for(let i=0;i<24&&!deck;i++){
  const r=.55*Math.sqrt(i),b=i*2.39996,x=a.x+r*Math.sin(b),z=a.z+r*Math.cos(b)
  for(let y=Math.min(12,top(x,z));y>0&&!deck;y-=.5)deck=crossedDeck(near,{x,z,y:-9,fall:{}},y)
 }
 const foot=(x,z)=>{
  const y=nearbyGround(chart,{x,z,y:top(x,z)},x,z,land)
  if(!Number.isFinite(y)||x>easternLimit(z,50000)||y>.02&&(chart.solid(x,y+.8,z)||chart.solid(x,y+1.6,z)))return
  // They come from outside, so nothing here may already be round them.
  const at={x:x+400,z:z+400,y,lift:0,depth:0,swim:false}
  if(!walkable(chart,at,x,z,land))return
  const {swim,depth,pool,wade}=at
  return {x,z,y:at.y,swim:!!swim,depth,...(pool?{pool}:{}),...(wade?{wade}:{})}
 }
 // Something in the way, such as a post, a wall or a wagon: the nearest place beside it.
 let spot
 if(!deck)for(let i=0;i<220&&!spot;i++){const r=1.1*Math.sqrt(i),b=i*2.39996;spot=foot(a.x+r*Math.sin(b),a.z+r*Math.cos(b))}
 if(deck&&!(spot?.y>deck.y)){
  p.soar=false;resetCombat(world.marches,p);p.district='';p.atYard=false
  return landOnDeck(world,p,{x:a.x,z:a.z,y:deck.y,yaw:a.yaw,pitch:0,steps:0,swim:false,depth:0},deck,{soared:true})
 }
 if(!spot)return no('Something is in the way. Try a little to one side')
 p.soar=false;resetCombat(world.marches,p)
 // The ship is brought round to whichever pier is nearest, if there is one near. Out on the lake
 // she stays where she was left, and so she does with friends still aboard.
 if(s&&!p.mate&&!hands(world,s).some(q=>q!==p&&aboard(q))){
  const port=haven(world,spot)
  if(!s.active||!spot.swim&&chart.height(spot.x,spot.z)>0||distance(port,spot)<600)pullUp(world,s,port)
 }
 p.atYard=false;p.travel={...spot,yaw:a.yaw,pitch:0,steps:0}
 // Stamp the local foot position before the first tick moves the boards.
 syncMovingSiteRide(p.travel,world.w.time,world.w.province.sites.state)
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
