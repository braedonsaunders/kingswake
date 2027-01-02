// A moored deck is part of the walk ashore. Both ends of the plank, including
// the short steps inside the rail, are in the ship's frame.
import {onStocks,haulPost} from './longSlip.js'
import {paceCabin,inRoom} from './cabins.js'
import {offset,specs} from './navy.js'
import {hullPlan,form,waysOut,plankFoot} from './hullDeck.js'
import {crewDeck,inReach} from './crewDeck.js'
import {pierside,harbour,leadAt,mooring,planks} from './harbours.js'
import {district} from './streets.js'
import {jettyEnd,sizeOf} from './works.js'
const {cos,sin,hypot,abs,min,max,atan2}=Math
const plans=new WeakMap()
const local=(s,q)=>{
 const a=cos(s.yaw),b=sin(s.yaw),x=q.x-s.x,z=q.z-s.z
 return {x:x*a+z*b,z:z*a-x*b,y:q.y}
}
function homeFoot(b,s,f){
 const size=sizeOf(b),far=size.head/2-.9,lead=leadAt(b,specs(s))
 // A long ship can overhang the end of a finger pier. Use the next
 // opening aft instead of clamping the stair against a gun.
 const ways=waysOut(s.hull),way=ways.find(z=>abs(lead-z)<=far)??ways[0]
 const along=(b.way<0?-1:1)*max(-far,min(far,lead-way))
 // Big ships rig an accommodation stair right across the pier head.
 const depth=size.deep+(b.finger?b.jetty||0:0)
 const back=max(1.5,min(depth-.46,(f.sheer(0)+f.wall(0)-b.y)*.86))
 return {...jettyEnd(b,along,back),y:b.y}
}
export function gangway(chart,v,s){
 if(!s||s.active||s.eta||s.hp<=0||v?.damageAtSea?.['m'+s.id]?.sunk!=null)return null
 let cache=plans.get(chart)
 if(!cache)plans.set(chart,cache=new Map())
 const key=(s.waiting?(s.rented?'launch.'+s.port+'.':'ladder.')+s.id:s.port)+' '+s.hull+(s.second?' second':''),old=cache.get(key)
 if(old&&old.x===s.x&&old.z===s.z&&old.yaw===s.yaw)return Object.assign(old,{ship:s})
 const port=chart.ports.find(o=>o.id===s.port)||harbour(v,s.port)
 if(!port)return null
 const at=!s.waiting&&!port.own&&pierside(chart,port,s),plan=hullPlan(s.hull),f=form(s.hull)
 const offshore=!s.waiting&&port.own&&s.hull==='crown'&&mooring(port,s,chart).buoy
 const foot=onStocks(s)?{...haulPost,x:haulPost.x-1.25}:!s.waiting&&port.own&&!offshore?homeFoot(port.own,s,f):at?{...at.D.world(at.walk,at.foot),y:at.gate.y}:null
 const o=foot&&local(s,foot),side=o?Math.sign(o.x):-1,z=o?.z||0,t=z/f.half
 const rail=f.width(t)-.12,high=f.sheer(t)+f.wall(t)+.05
 // The nearest reachable patch inside this particular opening, clear of guns.
 const cost=q=>hypot(q.x-side*rail,q.z-z)
 const spot=plan.spots.filter(q=>q.l===0&&q.x*side>0).reduce((a,b)=>cost(a)<cost(b)?a:b)
 // The grid samples are a stride apart. Square the foot of the stair
 // with the plank so a walker coming along the rail can turn straight out.
 const x=side*plankFoot(plan,z),floor=plan.free(x,z,spot.y)
 const inside=floor?.[1]===0&&cost(spot)<1?{x,y:floor[0],z,l:0}:spot
 const deck={...offset(s,inside.x,inside.z),y:inside.y}
 const wheel=crewDeck(s.hull).posts.find(o=>o.job==='wheel')
 const helm={...offset(s,wheel.x,wheel.z),y:wheel.at.y+1}
 // A rented mooring comes with the same launch as a large hull offshore.
 // A ship called to open water still needs a swimmer or a skiff.
 const d=(!s.waiting||s.rented)&&!port.own&&!foot&&district(chart.source||chart,port),end=d&&d.world(0,d.tip)
 const g={ship:s,x:s.x,z:s.z,yaw:s.yaw,at,foot,side,along:z,rail,high,low:foot?.y+.07,outer:abs(o?.x||0),plan,inside,deck,helm,wheel,
  distant:offshore?planks(port):end&&{...end,y:d.level(0,d.tip),yaw:d.yaw}}
 cache.set(key,g);return g
}
// Is this the ship under their feet, or the plank down from her?
function holds(g,q){
 const o=local(g,q),u=o.x*g.side
 return q.gang?u>g.inside.x*g.side-.6&&u<g.outer+.8&&abs(o.z-g.along)<2.2:abs(o.x)<g.rail+.7&&abs(o.z)<g.plan.half+.5
}
// Pick the plank under this stride, including an unselected ship. The
// server changes ships only after it has accepted the complete walk.
// Whoever is aboard stays with the deck they are standing on. In a yard
// the next ship's plank is often nearer than their own.
export function besidePier(chart,v,p,q,ships){
 if(!ships||p.mate||q.swim||q.row||q.deck)return p.ship
 const up=q.aboard||q.gang,own=gangway(chart,v,p.ship)
 if(up&&own&&holds(own,q))return p.ship
 let best=p.ship,near=own?.foot?hypot(own.foot.x-q.x,own.foot.z-q.z):10
 for(const s of ships){
  if(s.owner!=null&&s.owner!==p.id||s.waiting||s.eta||hypot(s.x-q.x,s.z-q.z)>40)continue
  const g=gangway(chart,v,s)
  if(!g?.foot)continue
  if(up){if(holds(g,q))return s;continue}
  const d=hypot(g.foot.x-q.x,g.foot.z-q.z)
  if(d<Math.min(near,10)){near=d;best=s}
 }
 return best
}
export const atWheel=(g,q)=>!!(g&&q?.aboard&&inReach(local(g,q),g.wheel))
export function canBoard(g,q,s){
 if(!g||!q||q.deck||q.aboard)return false
 if(q.gang)return true
 const o=local(g,q),{L,B}=specs(s)
 if(q.swim||q.row)return !(q.depth>1.2)&&abs(o.x)<B/2+3.4&&abs(o.z)<L/2+1.6
 if(g.foot)return abs(q.y-g.foot.y)<.9&&hypot(g.foot.x-q.x,g.foot.z-q.z)<(g.at?L/2+3:12.6)
 return !!g.distant&&hypot(g.distant.x-q.x,g.distant.z-q.z)<7
}
export function pierPoint(g){
 const to=g?.foot||g?.distant
 if(!to)return null
 return {x:to.x,z:to.z,y:to.y,yaw:g.foot?atan2(to.x-g.deck.x,g.deck.z-to.z):to.yaw,pitch:-.05,steps:0}
}
export function boardPoint(g){
 return {...g.deck,aboard:true,yaw:atan2(g.helm.x-g.deck.x,g.deck.z-g.helm.z),pitch:-.05,steps:0}
}
// True if we handled the stride (even if a rail stopped it). False leaves
// ordinary walking, jumping and swimming to the shore.
export function dockStep(g,q,x,z,locked,flight){
 if(!g||q.swim||q.row||q.deck)return false
 const near=q.gang||q.aboard
 if(!near&&(!g.foot||abs(q.y-g.foot.y)>.7||hypot(x-g.foot.x,z-g.foot.z)>1.65))return false
 const a=local(g,q),b=local(g,{x,z}),{side,outer,rail,inside,high,low}=g
 const u=b.x*side,last=a.x*side,lip=inside.x*side
 const centre=r=>g.along+(inside.z-g.along)*max(0,min(1,(rail-r)/(rail-lip)))
 const put=(u,v,y,aboard)=>{
  delete q.wade
  Object.assign(q,offset(g,side*u,v),{y,swim:false,depth:0,pool:0,gang:!aboard,aboard})
  return true
 }
 // A sailor walking along the bulwark can already be outside the
 // first tread. A glancing step beyond the post is still on deck.
 const outward=q.aboard&&u>last&&last<=rail&&abs(a.z-inside.z)<.68
 if(g.foot&&u>lip+1e-6&&(!q.aboard||outward)&&(q.gang||abs(b.z-centre(u))<=.68)){
  if(u>outer){
   if(q.gang){delete q.gang;delete q.aboard}
   return false
  }
  if(!near&&last<outer-1.45)return false
  const r=locked?max(u,rail+.2):u
  const v=centre(r)+max(-.57,min(.57,b.z-centre(r)))
  return put(r,v,r>=rail?high+(low-high)*(r-rail)/(outer-rail):inside.y+(high-inside.y)*(r-lip)/(rail-lip),false)
 }
 if(q.gang){
  if(locked)return true
  // A network move can cover the last tread AND a step on the deck.
  // Keep the part past the lip, subject to the same guns and railings.
  Object.assign(a,inside)
 }else if(!q.aboard)return false
 // Keep the jump across the water between the rail and a pier. Both
 // walkers reach this point only once the feet have cleared the hull.
 const over=()=>{
  delete q.aboard;delete q.gang
  if(!flight)return false
  const [vx,vz,t]=flight
  if(!(Number.isFinite(vx)&&Number.isFinite(vz)&&hypot(vx,vz)<=8.2&&t>0&&t<.77))return false
  q.fall={vx,vz,vy:6.85-18*t,from:'p:'+g.ship.id,air:t}
  q.x=x;q.z=z;q.y+=q.lift;q.lift=0
  delete q.airTime;delete q.takeoff;delete q.spring
  return true
 }
 // Jumping outward at the bulwark leaves the ship. Keep walking on
 // deck until both feet clear the rail, then let the normal shore or
 // swimming checks take over at the outside edge.
 if(q.aboard&&!inRoom(g.ship,a)&&q.lift>.78&&abs(b.z)>abs(a.z)&&abs(b.z)>(b.z>0?1:.93)*g.plan.half-.39){
  if(abs(b.z)<(b.z>0?1:.93)*g.plan.half)return put(u,b.z,q.y,true)
  return over()
 }
 if(q.aboard&&!inRoom(g.ship,a)&&q.lift>.78&&abs(b.z)<g.plan.half&&abs(b.x)>abs(a.x)+1e-6){
  const t=b.z/g.plan.half,f=form(g.plan.hull),w=f.width(t)
  // Once the feet are out past the inner face, finish crossing even
  // if the jump starts down before clearing a thick bulwark.
  if(abs(b.x)>w-.66&&(abs(a.x)>w-.61||q.y+q.lift>=f.sheer(t)+f.wall(t)-.04)){
   if(abs(b.x)<w+.03)return put(u,b.z,q.y,true)
   return over()
  }
 }
 paceCabin(g.plan.hull,a,b.x-a.x,b.z-a.z,g.ship?.cabinOpen,g.ship)
 return put(a.x*side,a.z,a.y,true)
}
