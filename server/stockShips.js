import {ANIMAL_KINDS} from '../shared/animals.js'
import {stallScale} from '../shared/pens.js'
import {gangway} from '../shared/gangway.js'
import {crewDeck} from '../shared/crewDeck.js'
import {weatherAt} from '../shared/skies.js'
import {stallPlaces,stockShip} from '../shared/stalls.js'
import {offset} from '../shared/navy.js'
import {walkable} from '../shared/lakeside.js'
import {pay} from './goods.js'

const {hypot,abs,sin,cos,atan2,max,min}=Math
const gap=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const crosses=new WeakMap()

// Pick real boards beyond the foot. Reverse this fan when loading. A small
// finger pier may have its long axis across the ship instead of along it.
export function quay(world,g,n,kind){
 const s=g.ship,out=[]
 for(const u of [1.35,2.65,.38,3.95,5.25])for(const z of [-1.35,1.35,0,-2.7,2.7,-4,4]){
  const q={...offset(s,g.side*(g.outer+u),g.along+z),y:g.foot.y}
  if(out.some(o=>gap(o,q)<1.18*stallScale(kind))||!walkable(world.atlas,q,q.x,q.z,world.w.province)||q.swim||abs(q.y-g.foot.y)>.37)continue
  out.push({x:q.x,y:q.y,z:q.z,yaw:s.yaw-g.side*Math.PI/2})
  if(out.length===n)return out
 }
}
function route(g,shore,slot){
 const s=g.ship,a=cos(s.yaw),b=sin(s.yaw),x=shore.x-s.x,z=shore.z-s.z
 const way=crewDeck(s.hull).way(g.inside,slot)
 if(!way)return
 return [{x:a*x+b*z,z:a*z-b*x,y:shore.y},{x:g.side*g.outer,z:g.along,y:g.low},
  {x:g.side*g.rail,z:g.along,y:g.high},...way,slot]
}
function stable(s){
 for(const [i,h] of s.heads.entries())Object.assign(h,s.places[i],{v:0,yaw:0})
 delete s.moving;crosses.delete(s)
}
export function stockAction(world,p,a){
 const {w,atlas}=world,s=p.ship,q=p.travel,out=a.op==='unload',say=text=>world.msg(text,'',p.id)
 if(!q||q.swim||q.row||q.ride||q.deck||p.soar||p.down||p.mate||p.shipless||!stockShip(s)||s.uid!==a.uid||s.rev!==a.rev||s.stalls?.moving)return
 const g=gangway(atlas,w.province,s)
 if(!g?.foot||gap(g.foot,q)>3.8||abs(q.y-g.foot.y)>1.6)return
 if(out?(!s.stalls||p.flock):(!p.flock||s.stalls))return
 const heads=(out?s.stalls:p.flock).heads
 if(!out&&heads.some(o=>gap(o,g.foot)>11||abs(o.y-g.foot.y)>2.25))return say('Bring every animal within eleven metres of the plank.')
 const places=out?s.stalls.places:stallPlaces(s,heads.length,heads[0].kind)
 if(places.length!==heads.length)return say('Only '+places.length+' clear stalls. Make space on deck or bring a larger ship.')
 const ashore=out?quay(world,g,heads.length,heads[0].kind):heads
 if(!ashore)return say('The pier is crowded. Clear the foot of the plank.')
 const paths=places.map((o,i)=>route(g,ashore[i],o))
 if(paths.some(path=>!path))return say('The deck is blocked.')
 const d=p.companion,help=d&&!d.hurt&&!d.wait&&gap(d,g.foot)<12
 if(!out&&!help&&!(p.flock.feed>w.time)&&!pay(p,{grain:1}))return say('Call the dog or bring one grain to lead them aboard.')
 // From the first step the ship owns the count, including on disconnect.
 // Leave no pending transaction in the save. An interrupted crossing
 // settles back into the same ship before a new one can begin.
 const stalls=s.stalls={heads,places,moving:out?'off':'on'}
 delete p.flock
 const wet=weatherAt(w.time,s.x,s.z).storm
 const lanes=paths.map((path,i)=>{
  if(out)path.reverse()
  const h=heads[i]
  Object.assign(h,path[0],{v:0,yaw:out?0:h.yaw-s.yaw})
  return {path,delay:i*(.82+wet*.48),j:1}
 })
 crosses.set(stalls,{lanes,ashore,out,rev:s.rev,rate:(help?2.7:2.08)*(1-.42*wet)})
 say((help?'The dog moves them along. ':out?'Coming ashore. ':'They follow the grain. ')+(wet>.6?'Slow steps on wet boards.':''))
}
export function crossStock(world,p){
 const s=p.ship,f=s?.stalls
 if(!f?.moving||p.mate)return
 const walk=crosses.get(f)
 if(!walk||s.active||s.eta||s.rev!==walk.rev||s.hp<=0||!p.travel||gap(p.travel,s)>50||p.flock)return stable(f)
 let done=true
 for(const [i,h] of f.heads.entries()){
  const l=walk.lanes[i]
  if((l.delay-=.1)>0){done=false;continue}
  let step=walk.rate*.1
  h.v=0
  while(l.j<l.path.length&&step>0){
   const to=l.path[l.j],len=hypot(to.x-h.x,to.y-h.y,to.z-h.z)
   if(len>.01){
    const part=min(1,step/max(len,.01))
    h.yaw=atan2(to.x-h.x,h.z-to.z);h.v=walk.rate
    h.x+=(to.x-h.x)*part;h.y+=(to.y-h.y)*part;h.z+=(to.z-h.z)*part
    step-=len
    if(part<1)break
   }
   l.j++
  }
  if(l.j<l.path.length)done=false
  else {h.v=0;h.yaw=walk.out?walk.ashore[i].yaw-s.yaw:0}
 }
 if(!done)return
 if(walk.out){
  for(const [i,h] of f.heads.entries())Object.assign(h,walk.ashore[i],{v:0})
  p.flock={heads:f.heads,rest:world.w.time+4}
  delete s.stalls;crosses.delete(f)
 }else stable(f)
 const h=f.heads.at(-1),q=walk.out?h:offset(s,h.x,h.z)
 world.emit({type:'shoreHit',local:true,sound:ANIMAL_KINDS[h.kind].sound,at:{x:q.x,y:h.y+ANIMAL_KINDS[h.kind].head[1],z:q.z},v:.53})
 world.msg(f.heads.length+(walk.out?' on the quay.':' settled in the deck stalls.'),'',p.id)
}
