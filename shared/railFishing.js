import {cabinOf,inCabin} from './cabins.js'
import {hullPlan} from './hullDeck.js'
import {offset} from './navy.js'
import {aboard} from './crewmates.js'
import {dutyOf} from './stations.js'

const {sin,cos,abs,PI,sign}=Math
// The captain can leave the wheel for either side. Use a patch reachable
// on foot, clear of the guns. Keep the same spot throughout a cast.
const sides=new Map()
function berth(hull,side){
 const key=hull+side
 if(!sides.has(key)){
  const plan=hullPlan(hull)
  let best,score=Infinity
  for(const q of plan.spots){
   if(q.l!==0||q.x*side<=0||abs(q.z)>.65*plan.half)continue
   const gap=plan.width(q.z/plan.half)-abs(q.x)
   if(gap>.98)continue
   const cost=gap+.065*abs(q.z)
   if(cost<score){best=q;score=cost}
  }
  sides.set(key,best)
 }
 return sides.get(key)
}
// A passenger may trail a line astern when somebody else steers at
// trolling speed. A guest must actually stand at the window.
const passenger=(p,s)=>s.active&&!p.travel&&s.wheel!==p.id&&
 (p.mate===s.id||p.id===s.id&&s.wheel>0)
const slow=s=>abs(s.speed)<=3&&abs(s.sway)<.75&&abs(s.turn)<.22
export const ownsRail=p=>!!p.ship&&!p.ship.lift&&!p.ship.ballast&&(passenger(p,p.ship)||p.ship.id===p.id&&!p.mate&&(p.ship.anchor||p.ship.active&&p.ship.wheel===-1))
export function railReady(p){
 const s=p.ship
 return ownsRail(p)&&s.hp>0&&!s.board&&!s.lost&&!s.pilotage&&!s.fire&&!s.eta&&
  (passenger(p,s)&&slow(s)||s.wheel===-1||abs(s.speed)<.15&&abs(s.sway)<.15&&abs(s.turn)<.02)&&!p.flight&&!p.soar&&!dutyOf(s,p.id)
}
export function sternWindow(s,q){
 if(!q)return false
 const c=cabinOf(s.hull)
 return inCabin(c,q)&&abs(q.y-c.floor)<=.34&&q.z>c.end-1.98&&q.z<c.end&&abs(q.x)<c.wide-.21
}
// A captain with a friend at the helm has to walk up to the rail.
// A moored ship uses walking coordinates, an active ship uses deck metres.
export function railSpot(p,side,deck){
 if(!railReady(p))return null
 const s=p.ship,q=p.travel
 if(q){
  if(!q.aboard||s.active||q.deck||q.swim||q.gang)return null
  const dx=q.x-s.x,dz=q.z-s.z,c=cos(s.yaw),b=sin(s.yaw)
  deck={x:dx*c+dz*b,y:q.y,z:dz*c-dx*b}
 }else if(!s.active)return null
 if(s.winterCamp&&!q){
  side=side===-1?-1:1
  const at=berth(s.hull,side),out=s.yaw+side*PI/2
  if(!at)return null
  const {x,y,z}=at
  return {...offset(s,x,z),y,yaw:out,pitch:-.48,out,side,keel:true,rail:{x,y,z,yaw:side*PI/2}}
 }
 if(s.active&&sternWindow(s,deck)){
  if(!slow(s))return null
  const {x,y,z}=deck,out=s.yaw+PI
  return {...offset(s,x,z),y,yaw:out,pitch:-.24,out,side:0,rail:{x,y,z,yaw:PI}}
 }
 if(p.mate||passenger(p,s)&&(!s.anchor||abs(s.speed)>=.15))return null
 if(deck){
  const {x,y,z}=deck,plan=hullPlan(s.hull)
  if(!plan.free(x,z,y)||abs(x)<.3||plan.width(z/plan.half)-abs(x)>1.12)return null
  side=sign(x)
 }else if(side!==1&&side!==-1)return null
 const at=deck||berth(s.hull,side)
 if(!at)return null
 const {x,y,z}=at,out=s.yaw+side*PI/2
 return {...offset(s,x,z),y,yaw:out,pitch:-.28,out,side,rail:{x,y,z,yaw:side*PI/2}}
}
const onShip=(o,p)=>o.id!==p.id&&o.ship?.id===p.ship.id&&(o.travel?.aboard||aboard(o)&&o.ship.active)
export function crewAtRail(players,p){
 const present=new Set()
 for(const o of players)if(onShip(o,p))present.add(o.id)
 return present
}
export function newBoarder(players,p,crew){
 for(const o of players){
  if(!onShip(o,p))crew.delete(o.id)
  else if(!crew.has(o.id))return true
 }
 return false
}
