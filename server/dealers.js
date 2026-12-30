import {settleCities} from './cities.js'
// The yards beside the roads: buying, selling, having one's own fetched, and
// everybody keeping out from under the wheels.
import {absent} from '../shared/citizens.js'
import {ours} from '../shared/clans.js'
import {remember,voices} from '../shared/yardTalk.js'
import {dealerById,bayById,offer,vacant} from '../shared/dealers.js'
import {repairCost,rebuildCost,restFloats,boiler} from '../shared/floatplane.js'
import {worth,vehicle,fitsOnLand,travelSeat,machines} from '../shared/transport.js'
import {aside,overlap,pressed} from '../shared/bodies.js'
import {reachMark,siteById,siteBlocked,sites,retire,toWorld} from '../shared/sites.js'
import {roadThreat} from '../shared/marches.js'
import {walkable,nearbyGround} from '../shared/lakeside.js'
import {track} from '../shared/roads.js'
import {loadedTrunk} from '../shared/trunks.js'
import {holdTool} from '../shared/kit.js'
import {give,pay} from './goods.js'
const {hypot,sin,cos,ceil,PI,abs}=Math
export const restock=1800,fee=3
const takes={livery:['horse','buggy','carriage'],motor:['car'],hangar:['plane']}
const riders=world=>new Set([...world.active.values()].map(p=>p.travel?.ride).filter(Boolean))
const walkers=world=>[...world.active.values()].filter(p=>{const q=p.travel;return q&&!q.ride&&!q.deck&&!q.aboard&&!q.row&&!p.flight&&!p.soar&&!q.rung&&!q.gang})
// Clear ground by the gate, or none. Nobody and nothing is standing on it.
function room(world,d,kind,except){
 const spots=[...d.out]
 for(const o of d.out)for(const [f,r] of [[1.6,0],[-1.6,0],[0,2.4]])spots.push({...o,x:o.x+cos(o.yaw)*f+sin(o.yaw)*r,z:o.z+sin(o.yaw)*f-cos(o.yaw)*r})
 return vehicleSite(world,spots,kind,except)
}
export function vehicleSite(world,spots,kind,except){
 const land=world.w.province
 for(const q of spots){
  const v=vehicle(except||0,kind,0,q);v.y=nearbyGround(world.atlas,{...q,y:q.y+.3,ride:except||'new'},q.x,q.z,land)
  if(Object.values(land.vehicles).some(o=>o.id!==except&&overlap(o,v,.5))||walkers(world).some(p=>aside(v,p.travel.x,p.travel.z,p.travel.y,.45)))continue
  if(fitsOnLand(world.atlas,land,v,{...v},true))return v
 }
}
// Open water at a seaplane base: the jetty bay if vacant, otherwise a clear buoy.
function planeBerth(land,d,except){
 const busy=(x,z)=>Object.values(land.vehicles).some(o=>o.id!==except&&hypot(o.x-x,o.z-z)<9)
 for(const b of d.bays)if(vacant(land,b)&&!busy(b.x,b.z))return b
 for(const o of d.out)if(!busy(o.x,o.z))return o
 return null
}
export function dealerAction(world,p,a){
 const q=p.travel,{w}=world,land=w.province,fail=(text,reply)=>{
  if(reply)return world.emit({type:'dealer',only:p.id,op:reply,text,at:d.id})
  world.msg(text,'',p.id)
 }
 if(!q||q.ride||q.deck||q.aboard||q.row||q.rung||q.gang||p.flight||p.soar||p.hp<=0||p.down)return
 const d=typeof a.at==='string'&&dealerById.get(a.at)
 const site=d&&siteById.get(d.id)
 if(!site||site.gone||absent(w,d.id+'.keeper')||!reachMark(q,site,site.marks[0],undefined,w.time,w)&&!reachMark(q,site,site.marks[0]))return
 const done=data=>{
  remember(p,voices.get(d.id))
  world.emit({type:'dealer',only:p.id,at:d.id,...data})
 }
 if(roadThreat(w,q))return fail('Not with steel drawn on you')
 if(a.op==='lesson'&&d.kind==='hangar'){
  if(p.planeLesson){delete land.vehicles[p.planeLesson.ride];delete p.planeLesson}
  const at=planeBerth(land,d)||{...toWorld(site,0,-38),yaw:d.bays[0].yaw}
  const v=vehicle(++w.serial,'plane',p.id,at)
  Object.assign(v,{name:d.who.split(' ')[0]+'’s Trainer',look:{paint:'ochre'},lesson:p.id,fuel:boiler,hp:100})
  restFloats(world.atlas,v)
  land.vehicles[v.id]=v
  p.planeLesson={at:d.id,step:0,turned:0,ride:v.id,back:{x:q.x,y:q.y,z:q.z,yaw:q.yaw}}
  holdTool(p,'hands');p.guard=p.aim=false
  p.travel=travelSeat(v)
  world.emit({type:'expedition',only:p.id,travel:p.travel,district:p.district,atYard:false})
  return done({op:'lesson',id:v.id,step:0})
 }
 if(a.op==='buy'){
  const bay=typeof a.id==='string'&&bayById(a.id)
  if(!bay||bay.dealer!==d.id||vacant(land,bay))return fail('That one has just been sold.')
  const o=offer(land,bay);if(a.name&&a.name!==o.name)return fail('That one has just been sold.')
  if(p.gold<o.cost)return fail('You need '+o.cost+' crowns.','money')
  const plane=o.kind==='plane',at=plane?bay:room(world,d,o.kind)
  if(!at||plane&&Object.values(land.vehicles).some(v=>hypot(v.x-bay.x,v.z-bay.z)<9))return fail('The yard is full. Move something out of the way first.','room')
  if(!pay(p,{gold:o.cost}))return
  const v=vehicle(++w.serial,o.kind,p.id,at);Object.assign(v,{name:o.name,cost:o.cost,...(o.look?{look:o.look}:{}),...(plane?{}:{y:at.y,led:[bay.id,w.time]})})
  if(plane)restFloats(world.atlas,v)
  land.vehicles[v.id]=v;(land.sold??={})[bay.id]=w.time+restock;const t=land.trade??={};t[bay.id]=(t[bay.id]||0)+1
  return done({op:'bought',id:v.id,name:o.name,kind:o.kind,cost:o.cost})
 }
 if(a.op==='rebuild'&&d.kind==='hangar'){
  const list=land.lostPlanes||[],i=list.findIndex(o=>o.id===a.id&&o.owner===p.id)
  if(i<0)return fail('We have no record of that hull.')
  const lost=list[i],cost=rebuildCost(lost)
  if(p.gold<cost)return fail('You need '+cost+' crowns.','money')
  const at=planeBerth(land,d)
  if(!at)return fail('There is no clear mooring at the basin.','room')
  if(!pay(p,{gold:cost}))return
  list.splice(i,1)
  const v=vehicle(++w.serial,'plane',p.id,at)
  Object.assign(v,{name:lost.name,cost:lost.cost,...(lost.look?{look:{...lost.look}}:{})})
  restFloats(world.atlas,v)
  land.vehicles[v.id]=v
  return done({op:'rebuilt',id:v.id,name:v.name,kind:'plane',cost})
 }
 const v=Number.isSafeInteger(a.id)&&land.vehicles[a.id]
 if(!v||v.lesson||((a.op==='fetch'||a.op==='repair')?!ours(v.owner,p):v.owner!==p.id)||riders(world).has(v.id)||!takes[d.kind].includes(v.kind)&&!(a.op==='fetch'&&d.kind!=='hangar'&&v.kind!=='plane'))return
 const what=v.name||machines[v.kind].name
 if(a.op==='repair'&&d.kind==='hangar'){
  if(hypot(v.x-d.x,v.z-d.z)>d.r+44)return fail('Bring her up to the jetty first.')
  const cost=repairCost(v)
  if(!cost)return fail('She is in fine order already.')
  if(p.gold<cost)return fail('You need '+cost+' crowns.','money')
  if(!pay(p,{gold:cost}))return
  v.hp=100;v.fuel=boiler
  return done({op:'repaired',id:v.id,name:what,kind:'plane',cost})
 }
 if(a.op==='fetch'){
  if(p.gold<fee)return fail('You need '+fee+' crowns.','money')
  if(v.kind==='plane'){
   const at=planeBerth(land,d,v.id);if(!at)return fail('There is one at the jetty already.','room')
   pay(p,{gold:fee});Object.assign(v,{x:at.x,z:at.z,y:0,yaw:at.yaw,v:0,turn:0,vy:0,air:false,bank:0,pitch:0,throttle:0});delete v.onIce;restFloats(world.atlas,v)
  }else{
   const at=room(world,d,v.kind,v.id);if(!at)return fail('The yard is full. Move something out of the way first.','room')
   pay(p,{gold:fee});Object.assign(v,{x:at.x,z:at.z,y:at.y,yaw:at.yaw,v:0,turn:0});delete v.onIce
  }
  return done({op:'fetched',id:v.id,name:what,kind:v.kind,cost:fee})
 }
 if(a.op==='sell'){
  if(hypot(v.x-d.x,v.z-d.z)>d.r+(v.kind==='plane'?44:14))return fail('Bring it to the yard first.')
  if(loadedTrunk(land,v))return fail('Remove all goods and equipment before selling.')
  delete land.trunks?.[v.id]
  delete land.vehicles[v.id];give(p,{gold:worth[v.kind]})
  return done({op:'sold',name:what,kind:v.kind,cost:worth[v.kind]})
 }
}
export function restockYards(world){
 const land=world.w.province
 if(land.sold&&world.beats%10===0)for(const k in land.sold)if(land.sold[k]<=world.w.time){
  const bay=bayById(k)
  if(!bay||!Object.values(land.vehicles).some(v=>overlap(v,bay,.5)))delete land.sold[k]
 }
}
export function clearWalkers(world,v,to){
 if(to.air)return true
 const land=world.w.province,on=walkers(world),steps=[]
 for(const p of on){
  const q=p.travel;if(abs(q.x-to.x)>7||abs(q.z-to.z)>7||q.swim)continue
  const at=aside(to,q.x,q.z,q.y);if(!at)continue
  const step={...q,ride:v.id}
  if(!walkable(world.atlas,step,at.x,at.z,land)||step.swim)return false
  steps.push({p,q,step})
 }
 if(steps.length)world.emit({type:'transport',op:'impact',id:v.id,force:abs(v.v||0),material:'person'})
 for(const {p,q,step} of steps){
  Object.assign(q,{x:step.x,y:step.y,z:step.z});p.walkAt=world.w.time;p.walkCredit=1
  world.emit({type:'expedition',only:p.id,travel:q,district:p.district,atYard:false})
 }
 return true
}
// An older save knows nothing of the new roads and the houses along them. What
// people own is stood beside whatever has been put where it was. A place where
// somebody has built already gives way for good.
export const layout=4+sites.filter(s=>s.land).length
export function initDealers(world,saved){
 const land=world.w.province
 if(saved&&land.roadside!==layout){
  const lost=sites.filter(s=>s.way&&!s.city&&(land.builds.some(b=>hypot(b.x-s.x,b.z-s.z)<s.r+(b.d||4)*.5+2)||(land.holds||[]).some(h=>hypot(h.x-s.x,h.z-s.z)<120))).map(s=>s.id)
  if(lost.length)land.wayGone=[...new Set([...(land.wayGone||[]),...lost])]
 }
 settleCities(world,saved)
 retire(land.wayGone||[])
 if(saved&&land.roadside!==layout){
  for(const v of Object.values(land.vehicles))if(v.kind!=='plane'&&machines[v.kind])standClear(world,v)
  for(const p of Object.values(world.people)){
   const q=p.travel;if(!q||q.deck||q.aboard||q.row||q.swim||q.rung||q.gang)continue
   const v=land.vehicles[q.ride];if(v){Object.assign(q,travelSeat(v,q.passenger));continue}
   if(siteBlocked(q.x,q.y,q.z,land.sites)||pressed(land,q.x,q.z,q.y)>.05)out:for(let r=.5;r<30;r+=.5)for(let j=0,n=ceil(2*PI*r/.6);j<n;j++){
    const x=q.x+r*sin(j*2*PI/n),z=q.z+r*cos(j*2*PI/n),y=nearbyGround(world.atlas,{...q,y:world.atlas.height(x,z)+.2},x,z,land)
    if(y<.2||siteBlocked(x,y,z,land.sites)||pressed(land,x,z,y)>0)continue
    Object.assign(q,{x,y,z});break out
   }else if(abs(q.y-world.atlas.height(q.x,q.z))<4&&q.y<world.atlas.height(q.x,q.z))q.y=world.atlas.height(q.x,q.z)
  }
 }
 land.roadside=layout
}
function standClear(world,v){
 const {atlas}=world,land=world.w.province,others=Object.values(land.vehicles).filter(o=>o!==v)
 const near=sites.some(s=>s.way&&!s.city&&!s.gone&&abs(s.x-v.x)<s.r+6&&abs(s.z-v.z)<s.r+6),road=track(v.x,v.z,1)
 if(!near&&!road||!siteBlocked(v.x,v.y,v.z,land.sites)&&!pressed(land,v.x,v.z,v.y,{ride:v.id})&&abs(v.y-atlas.height(v.x,v.z))<.25)return
 const fits=q=>{q.y=atlas.height(q.x,q.z);return q.y>.3&&!track(q.x,q.z,2.4)&&!others.some(o=>overlap(o,q,.4))&&fitsOnLand(atlas,land,q,{...q},true)}
 for(let r=0;r<70;r+=1.5)for(let j=0,n=r?ceil(2*PI*r/2.2):1;j<n;j++){
  const q={...v,x:v.x+r*sin(j*2*PI/n),z:v.z+r*cos(j*2*PI/n)}
  if(fits(q)){Object.assign(v,{x:q.x,y:q.y,z:q.z,v:0,turn:0});return}
 }
 v.y=atlas.height(v.x,v.z)
}
