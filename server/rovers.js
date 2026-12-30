import {rovers,roverById,rigs} from '../shared/rovers.js'
import {vessel,range,nearest,specs,offset,wrap,bearing,clamp,boardable,supply,loft} from '../shared/navy.js'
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
 if(r.id==='gate')e.fit.battery='basilisk'
 supply(e)
 Object.assign(e,{hunt:r.id,raidFit:role,post:i,faction:r.faction,colour:company?.colour,raidTrim:company?.trim,
  active:true,name:i?r.wing[i-1]||'Second Wind':r.name,company:1,order,quiet:true,yaw:q.yaw,speed:q.speed,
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
  if(a.due<=time&&!live.length&&!near(r,people,1950))a=f.hunts[r.id]={lost:{},saved:{},course:courseOf(r),grudge:a.grudge}
  for(const e of live)if(!e.lock&&!near(e,people,2280)){
   a.saved[e.post]={id:e.id,hp:e.hp,crew:e.crew,rig:e.rig,mag:e.mag,missing:e.missing||0,haul:e.haul,refit:time+60+range(e,r)/9}
   f.enemies.splice(f.enemies.indexOf(e),1)
  }
  if(w.factions?.[r.faction]?.gone)continue
  const q=a.course
  if(ice||bearingIce(atlas,q.x,q.z))continue
  if(!live.length)underway(r,a,time,last==null?0:clamp(time-last,0,2))
  if(!live.length&&r.rank===4&&people.filter(p=>!p.travel&&p.ship?.active&&range(q,p.ship)<2100).length<2)continue
  if(!near(q,people,2100)||near(q,people,1700)&&last!=null)continue
  const wings=r.wing.length||Number(!!a.grudge)
  for(let i=0;i<=wings;i++){
   if(a.saved[i]?.refit<=time)delete a.saved[i]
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
 const company=world.factions?.[r.faction]
 if(company){e.colour=company.colour;e.raidTrim=company.trim}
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
 return !world.active.get(s.id)?.travel&&at&&!at.sheltered(world,s)&&at.ready<=t&&at.until>=t&&canHunt(world,s)&&!s.board&&!s.pilotage
}
function challenge(world,r,s,sheltered){
 const p=world.active.get(s.id),now=world.w.time
 // A full smoke screen buys time to sail clear. Firing through it
 // breaks concealment and lets a pursuer pick up the chase again.
 const trail=watches.get(s)?.get(r.id)
 if(trail&&s.shroud>0&&s.shroud<.3){trail.clear=now+18;trail.until=now}
 if(trail?.clear>now){
  if(Math.max(s.ready.left,s.ready.right,s.ready.deck)<=now)return false
  trail.clear=0
 }
 if(!p||p.travel||p.first?.s<2||!canHunt(world,s)||s.board||s.pilotage)return false
 if(sheltered(world,s))return false
 if(s.victories<2&&specs(s).guns<=2)return false
 if(r.rank>1&&s.victories<4&&specs(s).guns<4)return false
 if(r.rank>=3&&s.victories<8&&specs(s).guns<6)return false
 if(r.rank===4&&![...world.active.values()].some(o=>o!==p&&!o.travel&&o.ship?.active&&range(s,o.ship)<680))return false
 const standing=world.factionStanding?.(p,r.faction),grudge=world.w.fleet.hunts[r.id].grudge===p.id
 if(world.w.factions?.[r.faction]?.gone||standing?.gone||standing?.ally||!grudge&&standing?.mood>=25)return false
 let book=watches.get(s)
 if(!book)watches.set(s,book=new Map())
 let at=book.get(r.id)
 if(!at||at.until<now){
  book.set(r.id,at={sheltered,hostile:standing?.mood<=-25,ready:now+9,until:now+12})
  s.passage=false
  for(const o of world.active.values())if(o.ship===s&&!o.travel)world.msg(r.name+(grudge?' remembers you. ':at.hostile?' is hunting you. ':' · ')+r.story,'toll',o.id)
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
 // The Snip shoots a line across the fleeing boat before she comes up.
 if(e.hunt==='snip'&&d<185&&e.ready.deck<=now){
  const f=world.w.fleet,mark=offset(s,0,-s.speed*d/96),a=bearing(e,mark)
  f.shots.push({id:e.id,n:++f.seq,raid:e.hunt,bank:'deck',kind:'chain',i:0,x:e.x,y:3,z:e.z,yaw:a,
   age:0,v:96,life:range(e,mark)/96+.06,arc:loft('chain',d),dmg:9})
  e.ready.deck=now+12
 }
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
// Once the tube flashes, the ball is committed to its landing place.
function pitch(world,e,s,d){
 const {fleet:f,time}=world.w,raft=e.raidFit==='fire',fuse=raft&&d<28,v=fuse?1:raft?39:84
 const at=fuse?e:offset(s,0,-s.speed*d/v),distance=fuse?3:range(e,at)
 e.ready.deck=time+(raft?18:10)
 f.shots.push({id:e.id,n:++f.seq,raid:e.hunt,bank:'deck',kind:'pot',i:0,x:e.x,y:3,z:e.z,yaw:bearing(e,at),
  age:0,v,life:distance/v+.06,arc:fuse?3:loft('pot',distance),dmg:fuse?65:raft?30:49,radius:fuse?33:raft?15:21})
 world.msg(fuse?'Fuse lit! Get 35 m clear.':raft?'Burning pitch! Turn away.':'Mortar away! Change course.','bell',s.id)
}
function closeAction(world,e,s,step,d){
 const now=world.w.time
 if(e.raidFit==='ram'){
  if(e.rush>now)return steer(world,e,step,e.line,3,'Charging straight ahead')
  const line=bearing(e,offset(s,0,-s.speed*d/20))
  if(d<170&&abs(wrap(e.yaw-line))<.24&&!(e.rush+7>now)){
   e.rush=now+8;e.line=line;e.burst=true
   world.msg('Ram committed! Turn now.','bell',s.id)
  }
  return steer(world,e,step,line,3,'Lining up the ram')
 }
 if(e.raidFit==='mortar'){
  if(d>=120&&d<=560&&e.ready.deck<=now)pitch(world,e,s,d)
  return steer(world,e,step,d<270?bearing(s,e):bearing(e,s),d>460||d<270?3:1,d<120?'Too close to fire':'Keeping mortar range')
 }
 if(e.raidFit==='fire'){
  if(d<28){
   pitch(world,e,s,d);e.run=true
   return
  }
  if(d<172&&e.ready.deck<=now)pitch(world,e,s,d)
  return steer(world,e,step,bearing(e,s),3,'Bringing fire alongside')
 }
 if(d>116||e.hooksFor!==s.id||e.crew<16)e.hookAt=0
 if(d<102&&!e.hookAt&&e.crew>=16&&!(e.again>now)){
  e.hookAt=now+4;e.hooksFor=s.id
  world.msg('Boarders! Pull away or load grape.','bell',s.id)
 }
 if(e.hookAt&&now>=e.hookAt){
  const f=world.w.fleet
  f.events.push({id:e.id,n:++f.seq,kind:'grapple',t:now,x:e.x,z:e.z,ex:s.x,ez:s.z})
  if(s.order!=='steel'){
   s.fouled=6
   s.ready.left=Math.max(now+5,s.ready.left);s.ready.right=Math.max(now+5,s.ready.right)
  }
  s.crew=Math.max(1,s.crew-(s.order==='steel'?1:4))
  e.hookAt=0;e.again=now+16
  world.msg('Hooks in the rigging. Marines at the rail!','bell',s.id)
 }
 steer(world,e,step,bearing(e,offset(s,0,-s.speed*min(6,d/18))),d<35?1:3,e.hookAt?'Boarding':e.crew<16?'Too few to board':'Closing to board')
}
export function roverOrders(world,e,targets,step,sheltered){
 const r=roverById.get(e.hunt),a=world.w.fleet.hunts[e.hunt],now=world.w.time
 const mortar=e.raidFit==='mortar'
 e.burst=e.rush>now
 const s=!e.run&&e.hp>e.rating*.52&&nearest(e,targets.filter(o=>range(o,e)<(mortar?820:600)&&challenge(world,r,o,sheltered)))
 const hunt=s&&(e.free||s.id===a.grudge||watches.get(s).get(r.id).hostile)
 if(s&&range(e,s)<(mortar?570:hunt?510:360)){
  e.free=true;e.quiet=e.anchor=false
  const d=range(s,e)
  // One hard pull to close before the second broadside. Chain shot
  // stops it and a cutter cannot sprint away with the purse as well.
  if(!mortar&&e.raidFit!=='pack'&&e.raidFit!=='dread'){
   if(!(e.pull+30>now))e.pull=now+7
   if(e.pull>now&&e.rig>60)e.burst=true
  }
  if(e.raidFit==='cutter'){e.quarry=s.id;cutter(world,e,s,step,d);return []}
  if(e.raidFit!=='pack'&&e.raidFit!=='dread'){closeAction(world,e,s,step,d);return []}
  if(e.post&&d>(r.id==='gate'?225:120)){
   const to=offset(s,e.post===1?-68:68,e.post===1?72:-60)
   steer(world,e,step,bearing(e,to),3,e.post===1?'Crossing astern':'Cutting across the bow')
   return []
  }
  return [s]
 }
 if(e.quarry&&targets.some(o=>o.id===e.quarry&&o.shroud>0)){
  e.run=true;e.quarry=0
 }
 e.aimAt=e.hookAt=e.lowerAt=e.rush=0;e.burst=false
 if(!e.free&&e.hp>e.rating*.52)return []
 e.free=true
 e.quiet=true
 const back=e.run||e.hp<=e.rating*.52,home=station(back?{...r,yaw:a.course.yaw}:a.course,e.post),d=range(e,home)
 if(back&&e.last>0)a.grudge=e.last
 if(back&&d<42){
  e.anchor=true;e.speed=e.sway=e.turn=e.sail=e.canvas=0;e.tactic='Refitting'
  e.dock??=now+60
  if(e.dock<=now){
   supply(e);e.dock=null;e.run=false;e.haul=null;e.missing=0;e.last=0
  }
 }else if(!back&&d<2&&abs(wrap(a.course.yaw-e.yaw))<.3)e.free=false
 else steer(world,e,step,bearing(e,home),back||d>70?3:1,back?'Running for home':'Rejoining the fleet')
 return []
}
export function returnPurse(world,e){
 const p=e.haul&&world.active.get(e.haul.id)
 if(p){reward(world,p,{gold:e.haul.gold});world.msg('Your purse came back.','coin',p.id)}
}
