import {rovers,roverById,rigs} from '../shared/rovers.js'
import {vessel,range,nearest,specs,offset,wrap,bearing,clamp,boardable,supply} from '../shared/navy.js'
import {bearingIce} from '../shared/ice.js'
import {pay,reward} from './goods.js'
import {canHunt} from './anchorages.js'

const {abs,min}=Math
const near=(q,people,d)=>people.some(p=>range(q,p.travel||p.ship)<d)
const courseOf=r=>({x:r.x,z:r.z,yaw:bearing(r,r.stops[1]),speed:0,to:1})
const station=(q,i)=>i?offset(q,i===1?-72:72,58):q
function launch(world,r,state,i){
 const f=world.w.fleet,q=state.course,role=i?'pack':r.role,{hull,order,...fit}=rigs[role]
 const e=vessel(-++f.seq,station(q,i),hull),company=world.factions?.[r.faction]
 Object.assign(e.fit,fit,{crest:'star'})
 supply(e)
 Object.assign(e,{hunt:r.id,raidFit:role,post:i,faction:r.faction,colour:company?.colour,raidTrim:company?.trim,
  active:true,name:i?r.wing[i-1]:r.name,company:1,order,quiet:true,yaw:q.yaw,speed:q.speed,
  anchor:!q.speed,sail:q.speed?2:0,canvas:q.speed?.67:0},state.saved[i])
 delete state.saved[i]
 f.enemies.push(e)
}
// A course outlives the models sailing it. Pick a different errand on the
// water each time, then bring the catch home. No time passes on an empty lake.
function underway(r,state,time,dt){
 const q=state.course
 if(q.wait>time)return
 const dest=r.stops[q.to],d=range(q,dest)
 if(d<36){
  if(!q.to){
   q.wait=time+45;q.speed=0;q.calls=0
  }else q.calls=(q.calls||0)+1
  const n=r.stops.length-1,pick=1+Math.floor(time*17+r.bounty)%n
  q.to=q.calls>=3?0:pick===q.to?1+pick%n:pick
  return
 }
 const angle=wrap(bearing(q,dest)-q.yaw)
 q.yaw=wrap(q.yaw+clamp(angle,-.082*dt,.082*dt))
 q.speed=abs(angle)>.4?2:r.role==='cutter'?12:7
 Object.assign(q,offset(q,0,-q.speed*dt))
}
export function musterRovers(world,people,ice,last){
 const {w,atlas}=world,{fleet:f,time}=w
 for(const r of rovers){
  let a=f.hunts[r.id]??={lost:{},saved:{},course:courseOf(r)}
  const live=f.enemies.filter(e=>e.hunt===r.id)
  if(a.due<=time&&!live.length&&!near(r,people,1950))a=f.hunts[r.id]={lost:{},saved:{},course:courseOf(r)}
  for(const e of live)if(!e.lock&&!near(e,people,2280)){
   a.saved[e.post]={id:e.id,hp:e.hp,crew:e.crew,rig:e.rig,mag:e.mag,missing:e.missing||0,haul:e.haul}
   f.enemies.splice(f.enemies.indexOf(e),1)
  }
  const q=a.course
  if(ice||bearingIce(atlas,q.x,q.z))continue
  if(!live.length)underway(r,a,time,last==null?0:clamp(time-last,0,2))
  if(!near(q,people,2100)||near(q,people,1700)&&last!=null)continue
  for(let i=0;i<=r.wing.length;i++){
   if(a.lost[i]||live.some(e=>e.post===i)||near(station(q,i),people,110))continue
   launch(world,r,a,i)
  }
 }
}
export function cruise(world,e,r){
 const {w,atlas}=world,a=w.fleet.hunts[r.id],q=a.course
 if(bearingIce(atlas,e.x,e.z)||bearingIce(atlas,q.x,q.z)){
  e.iced=true;e.speed=e.turn=e.sway=e.sail=e.aimAt=0;e.anchor=true;return
 }
 if(e.iced){delete e.iced;e.free=true}
 if(a.at!==w.time){underway(r,a,w.time,.1);a.at=w.time}
 if(e.free||boardable(e)||e.lock)return
 const at=station(q,e.post),d=range(at,e)
 if(d>25){e.free=true;return}
 const x=at.x-e.x,z=at.z-e.z,c=Math.cos(q.yaw),s=Math.sin(q.yaw)
 e.speed=10*(s*x-c*z);e.sway=10*(c*x+s*z);e.turn=10*wrap(q.yaw-e.yaw)
 Object.assign(e,{x:at.x,z:at.z,yaw:q.yaw,anchor:!q.speed,sail:q.speed?2:0,canvas:q.speed?.67:0,tactic:q.speed?'On passage':'Unloading'})
}
// Permission to attack belongs to one crew and one captain. A second ship
// crossing a line of fire does not inherit the first ship's warning.
const watches=new WeakMap()
export function exposed(world,id,s){
 const at=watches.get(s)?.get(id),t=world.w.time
 return !world.active.get(s.id)?.travel&&at&&at.ready<=t&&at.until>=t&&canHunt(world,s)&&!s.board&&!s.pilotage
}
function challenge(world,r,s,sheltered){
 const p=world.active.get(s.id),now=world.w.time
 if(!p||p.travel||p.first?.s<2||!canHunt(world,s)||s.board||s.pilotage)return false
 if(sheltered(world,s))return false
 if(s.victories<2&&specs(s).guns<=2)return false
 if(r.rank>1&&s.victories<4&&specs(s).guns<4)return false
 let book=watches.get(s)
 if(!book)watches.set(s,book=new Map())
 let at=book.get(r.id)
 if(!at||at.until<now){
  book.set(r.id,at={ready:now+9,until:now+12})
  s.passage=false
  for(const o of world.active.values())if(o.ship===s&&!o.travel)world.msg(r.name+' · '+r.story,'toll',o.id)
 }
 at.until=now+12
 return at.ready<=now
}
function steer(world,e,step,yaw,sail,tactic){
 const rel=wrap(yaw-e.yaw),ahead=offset(e,0,-60)
 e.sail=abs(rel)>1.4?1:sail;e.oars=0;e.anchor=false;e.tactic=tactic
 const turn=world.atlas.height(ahead.x,ahead.z)>-3?1:clamp(rel*2.5-e.turn*.7,-1,1)
 step(world,e,specs(e),turn)
}
function cutter(world,e,s,step,d){
 const now=world.w.time
 if(d>38||e.hooksFor!==s.id)e.hookAt=0
 if(d<32&&!e.hookAt){
  e.hookAt=now+3;e.hooksFor=s.id
  world.msg('Hooks out! Make smoke or pull away.','bell',s.id)
 }
 if(e.hookAt&&now>=e.hookAt){
  const p=world.active.get(s.id),gold=min(8,Math.floor(p.gold/5))
  if(gold&&pay(p,{gold}))e.haul={gold,id:p.id}
  e.hookAt=0;e.run=true
  world.msg(e.haul?'She took '+gold+' crowns! Bring her down to get them back.':'Nothing to steal. She’s off.','toll',p.id)
  return
 }
 steer(world,e,step,bearing(e,offset(s,0,19)),d<32?1:3,e.hookAt?'Throwing hooks':'Coming up astern')
}
export function roverOrders(world,e,targets,step,sheltered){
 const r=roverById.get(e.hunt),a=world.w.fleet.hunts[e.hunt],now=world.w.time
 const s=nearest(e,targets.filter(o=>range(o,e)<600&&challenge(world,r,o,sheltered)))
 if(s&&range(e,s)<(e.free?510:360)&&!e.run&&e.hp>e.rating*.52){
  e.free=true;e.quiet=false
  const d=range(s,e)
  if(e.raidFit==='cutter'){e.quarry=s.id;cutter(world,e,s,step,d);return []}
  if(e.post&&d>120){
   const to=offset(s,e.post===1?-68:68,e.post===1?72:-60)
   steer(world,e,step,bearing(e,to),3,e.post===1?'Crossing astern':'Cutting across the bow')
   return []
  }
  return [s]
 }
 if(e.quarry&&targets.some(o=>o.id===e.quarry&&o.shroud>0)){
  e.run=true;e.quarry=0
 }
 e.aimAt=e.hookAt=0
 if(!e.free)return []
 e.quiet=true
 const back=e.run||e.hp<=e.rating*.52,home=station(back?{...r,yaw:a.course.yaw}:a.course,e.post),d=range(e,home)
 if(back&&d<42){
  e.anchor=true;e.speed=e.sway=e.turn=e.sail=e.canvas=0;e.tactic='Refitting'
  e.dock??=now+60
  if(e.dock<=now){
   supply(e);e.dock=null;e.run=false;e.haul=null;e.missing=0
  }
 }else if(!back&&d<2&&abs(wrap(a.course.yaw-e.yaw))<.3)e.free=false
 else steer(world,e,step,bearing(e,home),back||d>70?3:1,back?'Running for home':'Rejoining the fleet')
 return []
}
export function returnPurse(world,e){
 const p=e.haul&&world.active.get(e.haul.id)
 if(p){reward(world,p,{gold:e.haul.gold});world.msg('Your purse came back.','coin',p.id)}
}
