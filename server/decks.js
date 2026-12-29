import {allowance,correct} from './footsteps.js'
import {duel} from './combat.js'
import {toWorld} from '../shared/steamDeck.js'
// Fighting on something that floats. A deck is a plan with its own floors; the
// ship under it may be going anywhere. Everybody aboard is kept in her frame
// and worked out again on the lake every tick.
const {hypot,abs,min,max,round,sin,cos,PI,atan2}=Math
const cell=(x,z,y)=>round(x/.45)+','+round(z/.45)+','+round(y/.7)
// Every board that can be walked to from the gangway, and which ones join.
export function chartDeck({start,pacing,unwalled}){
 let nav=null
 function list(){
  if(nav)return nav
  const out=[],at=new Map(),open=[],put=q=>{const k=cell(q.x,q.z,q.y);if(at.has(k))return at.get(k);const i=out.length;out.push({x:q.x,z:q.z,y:q.y,to:[],by:[]});at.set(k,i);open.push(out[i]);return i}
  put(start);while(open.length){const q=open.pop();for(let a=0;a<8;a++){const u=.45*cos(a*PI/4),v=.45*sin(a*PI/4),n={x:q.x,z:q.z,y:q.y};pacing(n,u,v);if(hypot(n.x-q.x-u,n.z-q.z-v)>.05)continue;const i=put(n),o=out[i],m={x:q.x,z:q.z,y:q.y};pacing(m,o.x-q.x,o.z-q.z);if(hypot(m.x-o.x,m.z-o.z)<.05&&abs(m.y-o.y)<.4)q.to.push(i)}}
  out.forEach((o,i)=>{for(const n of o.to)out[n].by.push(i)})
  return nav=out
 }
 const apart=(o,q)=>hypot(o.x-q.x,o.z-q.z)+abs(o.y-q.y)*3
 function nearest(q){let b=0,m=1e9;list().forEach((o,i)=>{const d=apart(o,q);if(d<m){m=d;b=i}});return b}
 // The board to set out from: the closest one that can be walked to.
 function footing(q){
  const l=list(),near=[];l.forEach((o,i)=>{const d=apart(o,q);if(d<1.6)near.push([d,i])})
  for(const [,i] of near.sort((a,b)=>a[0]-b[0])){const n={x:q.x,z:q.z,y:q.y};pacing(n,l[i].x-q.x,l[i].z-q.z);if(hypot(n.x-l[i].x,n.z-l[i].z)<.05&&abs(n.y-l[i].y)<.5)return i}
  return nearest(q)
 }
 // How far everywhere is from somebody.
 const trails=new Map()
 function field(p){
  const i=nearest(p.travel.deck);let f=trails.get(p.id);if(f?.i===i)return f.far
  const l=list(),far=new Uint16Array(l.length).fill(65535),q=[i];far[i]=0;for(let h=0;h<q.length;h++)for(const n of l[q[h]].by)if(far[n]===65535){far[n]=far[q[h]]+1;q.push(n)}
  trails.set(p.id,{i,far});return far
 }
 return {list,nearest,footing,field,pacing,unwalled}
}
export function onDeck(e,s){const at=toWorld(s,e.deck.x,e.deck.z);e.x=at.x;e.z=at.z;e.y=e.deck.y}
// Where somebody stands on the lake, worked out from where they stand on her.
export function standOn(p,s){const q=p.travel,d=q.deck,at=toWorld(s,d.x,d.z);q.x=at.x;q.z=at.z;q.y=d.y;q.yaw=s.yaw+d.yaw;q.swim=false;q.depth=0;return s}
// One tick of one of them, hunting whoever is nearest on the same ship.
export function deckTick(world,e,s,nav){
 const now=world.w.time,{pacing,unwalled}=nav;onDeck(e,s)
 const foes=[...world.active.values()].filter(p=>p.travel?.deck?.id===e.deck.id&&p.hp>0&&!p.down&&!world.still.has(p.id))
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
  if(!same||gap>2.6)e.angle=atan2(-(x*cos(s.yaw)-z*sin(s.yaw)),-(x*sin(s.yaw)+z*cos(s.yaw)))
 }
 const shift=(x,z)=>step(x*cos(s.yaw)+z*sin(s.yaw),z*cos(s.yaw)-x*sin(s.yaw))
 if(hypot(e.pushX||0,e.pushZ||0)>.012){shift(e.pushX*.58,e.pushZ*.58);e.pushX*=.42;e.pushZ*=.42;e.walk=0}
 if(now<e.stun)return
 duel(world.marches,e,p.travel,{gap,same,chase,shift})
}
// Walking about on her. False if the word of the client cannot be right.
export function deckStep(world,p,a,s,pacing){
 const q=p.travel,d=q.deck,k=a.deck;if(!k||k.id!==d.id)return true
 const reject=why=>{correct(world,p,a,why);return true}
 if(![k.x,k.z,k.yaw,a.pitch].every(Number.isFinite))return reject('invalid')
 const now=world.w.time,dx=k.x-d.x,dz=k.z-d.z,D=hypot(dx,dz),credit=allowance(world,p,p.dodgeAt>now-.4?13:10)
 if(D>credit.limit+.12)return reject('deck speed')
 const n={x:d.x,z:d.z,y:d.y};if(D>.001)pacing(n,dx,dz)
 if(hypot(n.x-k.x,n.z-k.z)>.6)return reject('deck collision')
 credit.spend(D)
 Object.assign(d,{x:n.x,z:n.z,y:n.y,yaw:k.yaw});Object.assign(q,{pitch:max(-1.45,min(1.45,a.pitch)),steps:q.steps+D});standOn(p,s);return true
}
