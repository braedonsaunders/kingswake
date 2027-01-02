import {detect,observed} from './concealment.js'
import {onFoot} from '../shared/life.js'
import {posture,footPace} from '../shared/posture.js'
import {allowance,correct,jumpHeight} from './footsteps.js'
import {duel} from './combat.js'
import {deckhand} from './stations.js'
import {landFall,landings,crossedDeck} from '../shared/deckLanding.js'
import {crossing,clearsRail} from '../shared/deckJump.js'
import {toWorld} from '../shared/galleyDeck.js'
// Fighting on something that floats. A deck is a plan with its own floors; the
// ship under it may be going anywhere. Everybody aboard is kept in her frame
// and worked out again on the lake every tick.
const {hypot,abs,min,max,sin,cos,atan2}=Math
export {chartDeck} from '../shared/deckChart.js'
export function onDeck(e,s){const at=toWorld(s,e.deck.x,e.deck.z);e.x=at.x;e.z=at.z;e.y=e.deck.y;e.deck.a=(e.angle||0)+s.yaw}
// Where somebody stands on the lake, worked out from where they stand on her.
export function standOn(p,s){const q=p.travel,d=q.deck,at=toWorld(s,d.x,d.z);q.x=at.x;q.z=at.z;q.y=d.y;q.yaw=s.yaw+d.yaw;q.swim=false;q.depth=0;return s}
// One tick of one of them, hunting whoever is nearest on the same ship.
export function deckTick(world,e,s,nav){
 const now=world.w.time,{pacing,unwalled}=nav;onDeck(e,s)
 if(e.shoved){
  delete e.shoved
  const vx=6*(e.pushX*cos(s.yaw)+e.pushZ*sin(s.yaw)),vz=6*(e.pushZ*cos(s.yaw)-e.pushX*sin(s.yaw))
  if(!s.lift&&!s.ballast&&clearsRail(e.deck,vx,vz,1.2)&&world.atlas.water(e.x,e.z)){
   // Out of this boarding party, without a corpse or a loot drop.
   e.hp=e.wind=0
   world.emit({type:'combat',kind:'overboard',shore:true,enemy:e.id,at:{x:e.x,y:e.y,z:e.z}})
   return
  }
 }
 const foes=[...world.active.values()].filter(p=>p.travel?.deck?.id===e.deck.id&&p.hp>0&&!p.down&&!world.still.has(p.id)).filter(p=>{
  const q=p.travel
  if(!posture(q))return true
  if(e.target===p.id&&e.wind){observed(e,q,1,'seen',hypot(e.x-q.x,e.z-q.z),now);return true}
  return detect(e,q,now,()=>abs(q.deck.y-e.deck.y)<2&&unwalled(e.deck,q.deck),{type:'deck',range:24,actor:p,pace:q.deck.moved>now-.4?1:0})
 })
 e.walk=0;e.guard=false;if(!foes.length){e.target=e.wind=0;return}
 const far=q=>hypot(q.travel.deck.x-e.deck.x,q.travel.deck.z-e.deck.z)+abs(q.travel.deck.y-e.deck.y)*3,p=foes.reduce((a,b)=>far(a)<=far(b)?a:b),d=p.travel.deck
 // Two who want the same gap: the one who is nearer goes first, and does not
 // wait for the one at their heels.
 const behind=o=>e.trail!=null&&o.trail!=null&&(o.trail>e.trail||o.trail===e.trail&&o.id>e.id)
 const step=(dx,dz)=>{const n={...e.deck};if(!pacing(n,dx,dz))return false;if(world.w.province.enemies.some(o=>o!==e&&o.hp>0&&o.deck?.id===e.deck.id&&!behind(o)&&abs(o.deck.y-n.y)<1&&hypot(o.deck.x-n.x,o.deck.z-n.z)<.72&&hypot(o.deck.x-n.x,o.deck.z-n.z)<hypot(o.deck.x-e.deck.x,o.deck.z-e.deck.z)))return false
  if(abs(d.y-n.y)<1&&hypot(d.x-n.x,d.z-n.z)<.75)return false;e.walk=min(1,hypot(dx,dz)*3.6);Object.assign(e.deck,{x:n.x,z:n.z,y:n.y});onDeck(e,s);return true}
 const gap=hypot(d.x-e.deck.x,d.z-e.deck.z),same=abs(d.y-e.deck.y)<.9
 const chase=speed=>{
  // Close by, straight at them. Further off, from board to board of the chart.
  let x=d.x-e.deck.x,z=d.z-e.deck.z
  if(same&&gap<=2.6&&unwalled(e.deck,d)){const l=hypot(x,z)||1,k=min(l,speed*.1)/l;delete e.cell;if(step(x*k,z*k)||step(-z*k*(e.index%2?1:-1),x*k*(e.index%2?1:-1)))return}
  const f=nav.field(p),list=nav.list();let left=speed*.1
  if(e.cell===undefined||!list[e.cell]||hypot(list[e.cell].x-e.deck.x,list[e.cell].z-e.deck.z)>.9)e.cell=nav.footing(e.deck)
  e.trail=f[e.cell]
  for(let i=0;i<4&&left>.01;i++){
   let to=list[e.cell];if(hypot(to.x-e.deck.x,to.z-e.deck.z)<.08){let b=e.cell;for(const n of to.to)if(f[n]<f[b])b=n;if(b===e.cell)break;e.cell=b;to=list[b]}
   x=to.x-e.deck.x;z=to.z-e.deck.z;const l=hypot(x,z),k=min(l,left);if(!step(x/l*k,z/l*k))break;left-=k
  }
  if(!same||gap>2.6){e.angle=atan2(-(x*cos(s.yaw)-z*sin(s.yaw)),-(x*sin(s.yaw)+z*cos(s.yaw)));e.deck.a=e.angle+s.yaw}
 }
 const shift=(x,z)=>step(x*cos(s.yaw)+z*sin(s.yaw),z*cos(s.yaw)-x*sin(s.yaw))
 if(hypot(e.pushX||0,e.pushZ||0)>.012){shift(e.pushX*.58,e.pushZ*.58);e.pushX*=.42;e.pushZ*=.42;e.walk=0}
 if(now<e.stun)return
 duel(world.marches,e,p.travel,{gap,same,chase,shift})
 e.deck.a=(e.angle||0)+s.yaw
}
// Walking about on her, by the word of whoever does the walking.
export function deckStep(world,p,a,s,pacing,leave){
 const q=p.travel,d=q.deck,k=a.deck;if(!k||k.id!==d.id)return true
 if(![k.x,k.z,k.yaw,a.pitch].every(Number.isFinite))return true
 const now=world.w.time,dx=k.x-d.x,dz=k.z-d.z,D=hypot(dx,dz)
 const low=posture(a),rate=low?footPace({posture:low})*1.2:10
 const credit=allowance(world,p,p.dodgeAt>now-.4?13:rate*onFoot(p,q))
 if(D>credit.limit+.12){correct(world,p,'deck speed');return true}
 const n={x:d.x,z:d.z,y:d.y};if(D>.001)pacing(n,dx,dz)
 // Their own feet know the planks. Where ours could not follow, they stand all the same.
 if(hypot(n.x-k.x,n.z-k.z)>.05)Object.assign(n,{x:k.x,z:k.z,y:Number.isFinite(k.y)?k.y:n.y})
 credit.spend(D)
 q.posture=low
 if(D>.05)d.moved=now
 Object.assign(d,{x:n.x,z:n.z,y:n.y,yaw:k.yaw});Object.assign(q,{pitch:max(-1.45,min(1.45,a.pitch)),steps:q.steps+D});standOn(p,s)
 const flight=crossing(d,a)
 if(flight){
  if(leave)leave(flight)
  else castOffDeck(world,p,s,d,flight)
 }
 return true
}

// Once clear of the rail the feet keep both the ship's speed and the stride.
function transfer(world,p,more){
 p.walkAt=world.w.time;p.walkCredit=2;p.district='';p.atYard=false
 world.emit({type:'expedition',only:p.id,travel:p.travel,district:'',atYard:false,...more})
}
// A leap ashore joins the ship-to-shore fall at its actual height.
export function spreadWings(world,p,until){
 const q=p.travel
 if(!q||q.ride||q.deck||q.aboard||q.rung||q.cave||q.cart||q.row||q.gang||q.swim)return false
 if(!q.fall){
  const lift=jumpHeight(world,q)
  if(!(lift>.24))return false
  q.y+=lift
  q.fall={vx:4*sin(q.yaw),vy:0,vz:-4*cos(q.yaw)}
 }
 const f=q.fall
 f.wings=until;f.heard=world.w.time
 f.vy=max(-1.47,min(f.vy,0));f.pace=max(8.2,hypot(f.vx,f.vz)+8.2)
 f.top=q.y+.03
 transfer(world,p)
 return true
}
export function castOffDeck(world,p,s,d,{vx,vz,vy}){
 if(s.lift||s.ballast)return
 const at=toWorld(s,d.x,d.z),v=toWorld({x:0,z:0,yaw:s.yaw},vx+(s.sway||0)-d.z*(s.turn||0),vz-(s.speed||0)+d.x*(s.turn||0))
 const carry=toWorld({x:0,z:0,yaw:s.yaw},(s.sway||0)-d.z*(s.turn||0),d.x*(s.turn||0)-(s.speed||0))
 p.travel={...at,y:d.y+d.lift,yaw:s.yaw+d.yaw,pitch:p.travel?.pitch||0,steps:0,depth:0,fall:{vx:v.x,vz:v.z,vy,from:d.id??'p:'+s.id,...carry.x||carry.z?{carry:[carry.x,carry.z]}:{}}}
 if(s===p.ship&&s.wheel===-1)Object.assign(s,{anchor:true,sail:0,speed:0,turn:0,sway:0})
 transfer(world,p)
}
export function landOnDeck(world,p,q,deck,more){
 if(!deck){
  const list=landings(world.atlas,world.w,world.active.values(),q)
  deck=crossedDeck(list,q)
  if(!deck)return false
 }
 const {s,id,hull,x,z,y}=deck,d={x,z,y,yaw:q.yaw-s.yaw}
 delete q.fall;delete q.gang;delete q.aboard;delete q.lift;p.travel=q
 if(s===p.ship&&s.active&&!s.board&&(s.wheel===-1||!s.wheel&&p.id===s.id)){
  if(s.tow){delete s.tow;s.rev++}
  s.wheel=-1;p.travel=null
  Object.assign(deckhand(world,p),d)
 }else{
  q.deck={...d,id,...hull?{hull,visitor:s.id}:{}}
  standOn(p,s)
 }
 transfer(world,p,more);return true
}
// Whoever jumps knows where they come down, just as in walking. The lake only
// looks for the floor under that place, and says nothing unless it differs.
export function fallMove(world,p,a){
 const q=p.travel,f=q.fall,{x,y,z,yaw,pitch}=a,now=world.w.time
 if(f.wings&&f.wings<=now)delete f.wings
 if(!Array.isArray(a.fell)||![x,y,z,yaw,pitch,...a.fell].every(Number.isFinite))return
 f.top??=q.y+Math.max(0,f.vy)**2/36+.1
 f.pace??=Math.hypot(f.vx,f.vz)+8.2
 const [vx,vy,vz]=a.fell,credit=allowance(world,p,f.pace),d=Math.hypot(x-q.x,z-q.z)
 if(d>credit.limit+.12||Math.hypot(vx,vz)>f.pace)return
 credit.spend(d)
 Object.assign(q,{x,z,yaw,y:Math.max(-.59,Math.min(f.top,y)),pitch:Math.max(-1.45,Math.min(1.45,pitch))})
 Object.assign(f,{vx,vz,vy:Math.min(6.85,vy),heard:now})
 if(!a.landed)return
 const at={...q,y:Math.min(f.top,q.y+.3),fall:{...f,wings:0,vx:0,vz:0,vy:0}}
 let hit
 for(let i=0;i<60&&!hit;i++)hit=landFall(at,.1,world.atlas,world.w,world.active.values())
 if(!hit){delete f.heard;return}
 if(hit.s)return landOnDeck(world,p,at,hit,{soft:true})
 delete at.fall
 p.travel=at
 if(Math.abs(at.y-y)>.3||!!at.swim!==!!a.swim)return transfer(world,p,{soft:true})
 p.walkAt=now;p.walkCredit=2;p.district='';p.atYard=false
}
export function falling(world,p){
 const q=p.travel
 // Their page is counting the fall. Take over if it goes quiet.
 if(world.w.time-(q.fall.heard??-9)<.7)return
 const hit=landFall(q,.1,world.atlas,world.w,world.active.values())
 if(!hit)return
 if(hit.s)return landOnDeck(world,p,q,hit)
 delete q.fall
 transfer(world,p)
}
