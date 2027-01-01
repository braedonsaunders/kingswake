import {rigOf} from '../shared/iceFleet.js'
import {crowns} from '../shared/purse.js'
import {nearestRoad} from '../shared/roadside.js'
// The yards beside the roads: buying, selling, having one's own fetched, and
// everybody keeping out from under the wheels.
import {absent} from '../shared/citizens.js'
import {ours} from '../shared/clans.js'
import {remember,voices} from '../shared/yardTalk.js'
import {dealerById,bayById,offer,vacant} from '../shared/dealers.js'
import {worth,vehicle,fitsOnLand,travelSeat,machines} from '../shared/transport.js'
import {aside,overlap,pressed} from '../shared/bodies.js'
import {reachMark,siteById,siteBlocked,sites,retire} from '../shared/sites.js'
import {roadThreat} from '../shared/marches.js'
import {walkable,nearbyGround} from '../shared/lakeside.js'
import {roadLines,track} from '../shared/roads.js'
import {loadedTrunk} from '../shared/trunks.js'
import {give,pay} from './goods.js'
const {hypot,sin,cos,ceil,PI,abs}=Math
const restock=1800,fee=3
const takes={livery:['horse','buggy','carriage']}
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
// Stand a new wagon facing out along the first clear stretch beyond the gate.
export function wagonSite(world,port,kind='wagon'){
 function* along(){
  const gate=roadLines.find(r=>r[0]===port&&r[1]==='gate')
  if(!gate)return
  const [u,v,X,Z]=gate[3],q=nearestRoad(X,Z,180)
  // A town served only by water can still put a forge wagon on its
  // gate apron. The gate walk is never entered into the freight graph.
  const yaw=q?Math.atan2(q.tx,-q.tz):Math.atan2(X-u,v-Z)
  for(const d of [0,5,-5,9,-9]){
   const x=(q?.x??X)+sin(yaw)*d,z=(q?.z??Z)-cos(yaw)*d
   yield {x,z,y:world.atlas.height(x,z),yaw}
  }
 }
 return vehicleSite(world,along(),kind)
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
 if(a.op==='buy'){
  const bay=typeof a.id==='string'&&bayById(a.id)
  if(!bay||bay.dealer!==d.id||vacant(land,bay))return fail('That one has just been sold.')
  const o=offer(land,bay);if(a.name&&a.name!==o.name)return fail('That one has just been sold.')
  if(p.gold<o.cost)return fail('You need '+crowns(o.cost)+'.','money')
  const at=room(world,d,o.kind)
  if(!at)return fail('The yard is full. Move something out of the way first.','room')
  if(!pay(p,{gold:o.cost}))return
  const v=vehicle(++w.serial,o.kind,p.id,at);Object.assign(v,{name:o.name,cost:o.cost,...(o.look?{look:o.look}:{}),y:at.y,led:[bay.id,w.time]})
  land.vehicles[v.id]=v;(land.sold??={})[bay.id]=w.time+restock;const t=land.trade??={};t[bay.id]=(t[bay.id]||0)+1
  return done({op:'bought',id:v.id,name:o.name,kind:o.kind,cost:o.cost})
 }
 const v=Number.isSafeInteger(a.id)&&land.vehicles[a.id]
 if(!v||rigOf(v)||(a.op==='fetch'?!ours(v.owner,p):v.owner!==p.id)||riders(world).has(v.id)||!takes[d.kind].includes(v.kind)&&a.op!=='fetch')return
 const what=v.name||machines[v.kind].name
 if(a.op==='fetch'){
  if(p.gold<fee)return fail('You need '+crowns(fee)+'.','money')
  const at=room(world,d,v.kind,v.id);if(!at)return fail('The yard is full. Move something out of the way first.','room')
  pay(p,{gold:fee});Object.assign(v,{x:at.x,z:at.z,y:at.y,yaw:at.yaw,v:0,turn:0});delete v.onIce;delete v.coming
  return done({op:'fetched',id:v.id,name:what,kind:v.kind,cost:fee})
 }
 if(a.op==='sell'){
  if(hypot(v.x-d.x,v.z-d.z)>d.r+14)return fail('Bring it to the yard first.')
  if(loadedTrunk(land,v))return fail('Remove all goods and equipment before selling.')
  delete land.trunks?.[v.id]
  if(p.mount===v.id)delete p.mount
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
const layout=6
export function initDealers(world,saved){
 const land=world.w.province
 // Old saves can already be on this road layout. Check the new yard
 // independently without re-seating every other settlement or vehicle.
 if(saved&&!land.longSlip){
  const s=siteById.get('long-slip')
  if(land.builds.some(b=>hypot(b.x-s.x,b.z-s.z)<s.r+(b.d||4)*.5+2)||land.holds?.some(h=>hypot(h.x-s.x,h.z-s.z)<120))
   land.wayGone=[...new Set([...(land.wayGone||[]),s.id])]
 }
 land.longSlip=true
 if(saved&&land.roadside!==layout){
  const lost=sites.filter(s=>s.way&&(land.builds.some(b=>hypot(b.x-s.x,b.z-s.z)<s.r+(b.d||4)*.5+2)||(land.holds||[]).some(h=>hypot(h.x-s.x,h.z-s.z)<120))).map(s=>s.id)
  if(lost.length)land.wayGone=[...new Set([...(land.wayGone||[]),...lost])]
 }
 retire(land.wayGone||[])
 if(saved&&land.roadside!==layout){
  for(const v of Object.values(land.vehicles))if(machines[v.kind])standClear(world,v)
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
 const near=sites.some(s=>s.way&&!s.gone&&abs(s.x-v.x)<s.r+6&&abs(s.z-v.z)<s.r+6),road=track(v.x,v.z,1)
 if(!near&&!road||!siteBlocked(v.x,v.y,v.z,land.sites)&&!pressed(land,v.x,v.z,v.y,{ride:v.id})&&abs(v.y-atlas.height(v.x,v.z))<.25)return
 const fits=q=>{q.y=atlas.height(q.x,q.z);return q.y>.3&&!track(q.x,q.z,2.4)&&!others.some(o=>overlap(o,q,.4))&&fitsOnLand(atlas,land,q,{...q},true)}
 for(let r=0;r<70;r+=1.5)for(let j=0,n=r?ceil(2*PI*r/2.2):1;j<n;j++){
  const q={...v,x:v.x+r*sin(j*2*PI/n),z:v.z+r*cos(j*2*PI/n)}
  if(fits(q)){Object.assign(v,{x:q.x,y:q.y,z:q.z,v:0,turn:0});return}
 }
 v.y=atlas.height(v.x,v.z)
}
