import {jollyId,readyToLower,alongside,loweringSeconds} from '../shared/shipTrades.js'
import {specs,offset} from '../shared/navy.js'
import {barriers,touching} from '../shared/fending.js'
import {dutyOf} from '../shared/stations.js'
import {moored} from './flotilla.js'
import {clearToLower} from './navy.js'
import {loanBoats,punt} from '../shared/longSlip.js'
import {rankOf} from '../shared/orders.js'
import {house} from '../shared/driftingHouse.js'
import {bowLike} from '../shared/weapons.js'
import {awake} from '../shared/greatBeasts.js'
import {snapper,dryHeight,floats} from '../shared/skiffs.js'
import {armedAtOars} from '../shared/waterMeetings.js'
import {stoppedByChain,checkedAtWarren} from '../shared/sluice.js'
import {tieSkiffToMovingSite,carrySkiffOnMovingSite,isTiedToMovingSite,movingSiteCraftAt,syncMovingSiteRide} from '../shared/movingSites.js'
import {bearingIce} from '../shared/ice.js'
import {allowance,correct} from './footsteps.js'
import {distance} from '../shared/rules.js'
import {guardPose} from './sword.js'
import {holdTool} from '../shared/kit.js'
import {townAt} from '../shared/lakeside.js'
import {roadThreat} from '../shared/marches.js'
import {seaAt} from '../shared/seaState.js'
import {underBank,portsOf,firstCrossing} from '../shared/seaShelter.js'
import {hull,landing,near,ownId,reachable,rowingPace,scoop,seats,shallows,slipOf,spotOn} from '../shared/skiffs.js'
// Whose hands are on which oars. A skiff that nobody is in stays where she was
// left; one that belongs to a town is fetched home once everybody has gone.
const keep=600,top=10.5,buckets=new WeakMap()
const send=(world,p,o={})=>world.emit({type:'expedition',only:p.id,travel:p.travel,district:p.district,atYard:false,...o})
const others=(world,id,p)=>[...world.active.values()].filter(q=>q!==p&&q.travel?.row===id)
const rower=(world,id)=>[...world.active.values()].find(q=>q.travel?.row===id&&!q.travel.seat)
export const skiffs=world=>world.w.province.skiffs??={}
const tidy=n=>Math.round(n*1000)/1000
function sit(world,p,id,s,seat){
 const at=spotOn(s,seats[seat].u,seats[seat].v)
 const cave=s.cave||(id.startsWith('cave:')?id.split(':')[1]:'')
 Object.assign(p.travel,{x:at.x,z:at.z,y:(s.y||0)-.5,row:id,seat,swim:false,depth:0,pool:0,...(cave?{cave}:{})})
 if(!armedAtOars(world.w,p))p.guard=p.aim=false
}
export function leaveSkiff(p){if(p.travel?.row){delete p.travel.row;delete p.travel.seat}}
function embark(world,p,id,s,crew){
 const q=p.travel,all=skiffs(world),now=world.w.time,chart=world.atlas,notify=t=>world.msg(t,'',p.id)
 const seat=crew.some(o=>!o.travel.seat)?1:0
 all[id]??={x:s.x,z:s.z,yaw:s.yaw,y:s.y||0,v:0,l:0,r:0,at:now,...(s.of?{of:s.of}:{}),...(s.cave?{cave:s.cave}:{})}
 if(!crew.length)all[id].v=all[id].l=all[id].r=0
 sit(world,p,id,all[id],seat);q.yaw=s.yaw;q.pitch=-.12;holdTool(p,'hands')
 p.walkAt=now;p.rowCredit=2;p.district=townAt(chart,q.x,q.z)?.port.id||''
 if(!seat&&!p.rowed){p.rowed=1}
 if(!seat&&p.district&&!s.cave&&!s.y&&!bearingIce(chart,s.x,s.z)){
  const off=spotOn(s,1200,0)
  if(seaAt(off.x,off.z,now).height>.85&&(!p.firstWatch||firstCrossing(off.x,off.z)>.85))
   notify('Dockhand  ·  Whitecaps past the point. Keep the islands on your windward side.')
 }
 return send(world,p,{skiff:{op:'in',id,seat}})
}
function lowerSpot(world,s,choice){
 const land=world.w.province,chart=world.atlas,h=specs(s)
 const walls=barriers(chart,s,h.L+6,land.builds,moored(world,s,true))
 const aft=s.hull==='frigate'?-4.74:h.L*.21
 for(const side of [-1,1])for(const z of [aft,0,-aft]){
  const x=side*(h.B/2+1.74)
  if(choice&&(choice.x!==x||choice.z!==z))continue
  const at={...offset(s,x,z),y:0,yaw:s.yaw}
  if(!floats(chart,land,at)||touching(walls,at,hull,at.yaw,.12))continue
  if([0,2,-2].some(d=>{const q=offset(at,0,d);return bearingIce(chart,q.x,q.z)}))continue
  if(near(chart,land,at,4.7).length)continue
  return {at,x,z}
 }
}
export function recoverBoat(world,s){
 const id=jollyId(s),v=world.w.province
 if(!id||!v.skiffs?.[id])return true
 if(others(world,id).length||v.damageAtSea?.['r'+id]?.sunk!=null)return false
 delete v.skiffs[id]
 return true
}
function readyHand(p,s){
 return p?.ship===s&&p.hp>0&&!p.down&&!p.flight&&!p.travel&&!p.resting&&!p.fishing&&!p.soar&&!dutyOf(s,p.id)
}
function boardBoat(world,p,id,boat,crew){
 delete p.yardFrom
 p.atYard=false;p.travel={steps:0}
 embark(world,p,id,boat,crew)
}
// Two falls, one boat. Keep both hands aboard until she touches water.
// Recheck the chosen side in case a vessel has come alongside.
function lowering(world,s,now){
 const d=s.davits,id=jollyId(s),a=world.active.get(d.first),b=world.active.get(d.second)
 if(!id||id!==d.id||!readyToLower(s)||s.boundUntil>now||!readyHand(a,s)||d.second&&!readyHand(b,s)||now>d.until||!d.second&&d.at!=null&&s.crew<2){
  delete s.davits
  if(a)world.msg('Jolly boat secured. Try again at anchor.','',a.id)
  return
 }
 if(d.at==null||now<d.at+loweringSeconds)return
 delete s.davits
 const all=skiffs(world),spot=lowerSpot(world,s,d)
 if(!spot||all[id]||!clearToLower(world,s)||world.w.province.damageAtSea?.['r'+id]?.sunk!=null)
  return world.msg('Not clear alongside. Boat back in her chocks.','',a.id)
 const boat=all[id]={...spot.at,at:now,v:0,l:0,r:0,of:s.id}
 world.emit({type:'skiff',op:'launch',id,x:boat.x,z:boat.z,by:a.id})
 boardBoat(world,a,id,boat,[])
 if(b)boardBoat(world,b,id,boat,[a])
}
function fromRail(world,p,a){
 const s=p.ship,id=jollyId(s),v=world.w.province,now=world.w.time,notify=text=>world.msg(text,'',p.id)
 if(!id||a.id!==id||!readyHand(p,s)||!readyToLower(s))return notify('Bring her to a stop at anchor and leave your station first.')
 if(s.boundUntil>now||v.damageAtSea?.['r'+id]?.sunk!=null)return notify('The boat cannot go out just now.')
 if(!clearToLower(world,s))return notify('Lose the pursuit before lowering a boat.')
 const all=skiffs(world),crew=others(world,id,p)
 if(a.op==='recover'){
  if(!all[id])return
  return notify(recoverBoat(world,s)?'Jolly boat back in her chocks.':'Wait for everyone to step out of the boat.')
 }
 if(a.op==='lower'){
  if(all[id])return notify('The jolly boat is already in the water.')
  const d=s.davits
  if(d&&(d.first===p.id||d.second===p.id)){
   if(d.at==null){delete s.davits;return notify('Line belayed.')}
   return notify('Lowering the jolly boat.')
  }
  if(d?.second)return notify('Both lines are taken.')
  const spot=lowerSpot(world,s,d)
  if(!spot)return notify('No room alongside. Try open water clear of the ice.')
  if(d)d.second=p.id
  else s.davits={id,first:p.id,x:spot.x,z:spot.z,until:now+15}
  const lines=s.davits
  if(!d&&s.crew<2){
   for(const o of world.active.values())if(o.ship===s&&!o.travel)
    world.msg(o===p?'One line fast · A friend must take the other within 15 s.':'Jolly boat · Take the other line within 15 s.','bell',o.id)
   return
  }
  lines.at??=now;lines.until=lines.at+loweringSeconds+1
  return world.msg(d?'Both lines away.':'Crew lowering the boat.','haul',p.id)
 }
 const boat=all[id]
 if(!boat||!alongside(s,boat)||Math.abs(boat.v)>2)return notify('Bring the jolly boat alongside first.')
 if(crew.length>=seats.length)return notify('She is full.')
 return boardBoat(world,p,id,boat,crew)
}
export function skiffAction(world,p,a){
 const q=p.travel,land=world.w.province,chart=world.atlas,now=world.w.time,notify=t=>world.msg(t,'',p.id)
 if(p.hp<=0||p.down||p.flight)return
 if(a.op==='lower'||a.op==='joinBoat'||a.op==='recover')return fromRail(world,p,a)
 if(!q||q.deck)return
 const all=skiffs(world)
 if(a.op==='move')return q.row&&!q.seat?move(world,p,a):undefined
 if(a.op==='tie'||a.op==='untie'){
  const s=q.row&&all[q.row];if(!s||q.seat)return
  if(a.op==='untie'){delete s.tied;return send(world,p)}
  if(tieSkiffToMovingSite(s,now,land.sites?.state)){
   sit(world,p,q.row,s,0)
   for(const o of others(world,q.row,p))sit(world,o,q.row,s,o.travel.seat||1)
   return send(world,p)
  }
  return
 }
 if(a.op==='bail'){
  const s=q.row&&all[q.row]
  if(!s||!s.bilge||distance(q,s)>3.2||now<(buckets.get(p)??0))return
  buckets.set(p,now+1.25)
  s.bilge=Math.max(0,s.bilge-scoop)
  return world.emit({type:'skiff',op:'bail',id:q.row,by:p.id,seat:q.seat||0,x:s.x,z:s.z})
 }
 if(a.op==='take'){
  if(q.row){
   // Changing places in a small boat is done sitting down.
   if(!q.seat||rower(world,q.row))return
   sit(world,p,q.row,all[q.row],0);holdTool(p,'hands');return send(world,p)
  }
  const s=typeof a.id==='string'&&near(chart,land,q,9).find(o=>o.id===a.id)?.s
  if(!s||!reachable(s,q))return
  const crew=others(world,a.id,p);if(crew.length>=seats.length)return notify('She is full')
  if(roadThreat(world.w,q)&&!q.swim&&distance(s,q)>2.6)return
  return embark(world,p,a.id,s,crew)
 }
 if(a.op==='leave'){
  if(!q.row)return
  const s=all[q.row],yaw=Number.isFinite(a.yaw)?a.yaw:q.yaw,to=s&&landing(chart,land,s,yaw)
  const cave=s?.cave||(q.row?.startsWith?.('cave:')?q.row.split(':')[1]:'')
  if(to){
   Object.assign(q,{x:to.x,z:to.z,y:to.y,swim:false,depth:0,...(cave?{cave}:{})})
   const craft=s&&movingSiteCraftAt(to.x,to.z,to.y,.75,now,land.sites?.state)
   if(craft?.tie)craft.tieSkiff(s,now,land.sites?.state)
  }
  else if(s){
   const f=Math.sin(yaw-s.yaw)<0?-1:1,over=spotOn(s,seats[q.seat||0].u,f*(hull.B/2+.85))
   Object.assign(q,{x:over.x,z:over.z,y:(s.y||0)-.59,swim:true,depth:0,...(s.y?{pool:s.y}:{}),...(cave?{cave}:{})})
  }
  const id=q.row;leaveSkiff(p);if(s){s.at=now;s.v=s.l=s.r=0}
  syncMovingSiteRide(q,now,land.sites?.state)
  p.walkAt=now;p.walkCredit=3;p.district=townAt(chart,q.x,q.z)?.port.id||''
  return send(world,p,{skiff:{op:'out',id,wet:!to}})
 }
 if(a.op==='launch'){
  if(!p.gear.skiff||q.row||q.swim)return
  const id=ownId(p);if(others(world,id,p).length)return notify('Somebody is out in her')
  const s=shallows(chart,land,q)
  if(!s)return notify('Too shallow here  ·  Find a bank with water off it')
  all[id]={x:s.x,z:s.z,yaw:s.yaw,y:s.y,v:0,l:0,r:0,at:now,of:p.id}
  return world.emit({type:'skiff',op:'launch',id,x:s.x,z:s.z,by:p.id})
 }
}
// The oarsman says where she is, and no faster than two arms could do it.
function oars(world,p,a){
 if(armedAtOars(world.w,p)&&(a.tool==='sword'||bowLike(a.tool))&&holdTool(p,a.tool)){
  guardPose(p,a,world.w.time)
  p.aim=bowLike(p.tool)&&a.aim===true
 }else{holdTool(p,'hands');p.guard=p.aim=false}
}
function move(world,p,a){
 const q=p.travel,s=skiffs(world)[q.row],now=world.w.time
 if(!s)return
 const {x,z,yaw}=a
 if(![x,z,yaw,a.look,a.pitch].every(Number.isFinite))return
 const dx=x-s.x,dz=z-s.z,d=Math.hypot(dx,dz)
 const credit=allowance(world,p,(awake(p,'bloodcurrent',now)?top*1.65:top)*rowingPace(s,Math.atan2(dx,-dz)),true)
 if(d>credit.limit+.15)return correct(world,p,'row speed',s)
 if(stoppedByChain(world.w.province,s,a,hull)||checkedAtWarren(p,s,a,hull))return correct(world,p,'chain',s)
 if(s.portage){
  if(s.portage.by!==p.id||!awake(p,'drykeel',now))return correct(world,p,'dry keel',s)
  const steps=Math.max(1,Math.ceil(d/.48))
  let y=s.y||0
  for(let i=1;i<=steps;i++){
   const at={x:s.x+dx*i/steps,z:s.z+dz*i/steps,yaw}
   const h=dryHeight(world.atlas,world.w.province,at)
   if(h===null||h>y+.68)return correct(world,p,'bank',s)
   y=h
  }
  s.y=y
  if(!y&&floats(world.atlas,world.w.province,{x,z,yaw,y}))Object.assign(s.portage,{x,z,yaw})
 }
 credit.spend(d)
 const arm=v=>Number.isFinite(v)?Math.round(Math.max(-1,Math.min(1,v))*10)/10:0
 Object.assign(s,{x:tidy(x),z:tidy(z),yaw:tidy(Math.atan2(Math.sin(yaw),Math.cos(yaw))),v:Number.isFinite(a.v)?Math.round(Math.max(-4,Math.min(top,a.v))*10)/10:0,l:arm(a.l),r:arm(a.r),at:now})
 const k=q.steps||0;sit(world,p,q.row,s,0)
 oars(world,p,a)
 Object.assign(q,{yaw:a.look,pitch:Math.max(-1.45,Math.min(1.45,a.pitch)),steps:k})
 q.out=(q.out||0)+d;p.district=townAt(world.atlas,q.x,q.z)?.port.id||''
 if(d>0)p.rowed=Math.round(((p.rowed||0)+d)*10)/10
}
// A guest looks about, holds what they like, and goes where the boat goes.
export function rideSkiff(world,p,a){
 const q=p.travel,s=skiffs(world)[q.row];if(!s)return leaveSkiff(p)
 if(q.seat){
  holdTool(p,a.tool);sit(world,p,q.row,s,q.seat)
  p.aim=a.aim===true&&bowLike(p.tool)
  if(armedAtOars(world.w,p)&&p.tool==='sword')guardPose(p,a,world.w.time)
  else p.guard=false
 }else oars(world,p,a)
 if(Number.isFinite(a.yaw)&&Number.isFinite(a.pitch))Object.assign(q,{yaw:a.yaw,pitch:Math.max(-1.45,Math.min(1.45,a.pitch))})
}
export function tickSkiffs(world){
 const all=world.w.province.skiffs,now=world.w.time,st=world.w.province.sites?.state
 for(const p of world.active.values())if(p.ship?.davits)lowering(world,p.ship,now)
 if(all)for(const id in all){
  const s=all[id]
  // Restore the last floating position on interruption. Guests, the
  // player's goods and the boat itself stay together.
  if(s.portage){
   const a=s.portage,p=world.active.get(a.by)
   if(a.until<=now||p?.travel?.row!==id||p.travel.seat||p.down||!awake(p,'drykeel',now)){
    delete s.portage
    if(s.y||!floats(world.atlas,world.w.province,s)){
     Object.assign(s,{x:a.x,z:a.z,yaw:a.yaw,y:0,v:0,l:0,r:0})
     for(const o of world.active.values())if(o.travel?.row===id){
      sit(world,o,id,s,o.travel.seat||0)
      correct(world,o,'dry keel',s)
     }
    }
   }
  }
  if(isTiedToMovingSite(s)){
   carrySkiffOnMovingSite(s,now,st)
   for(const p of world.active.values())if(p.travel?.row===id)sit(world,p,id,s,p.travel.seat||0)
  }
 }
 const occupied=new Map()
 for(const p of world.active.values()){
  // Count time on the lake, never the hours away from it.
  if(p.firstWatch&&Number.isInteger(now))p.firstWatch--
  const q=p.travel;if(!q?.row||!all)continue
  const s=all[q.row]
  // Carried off by a balloon, a doctor or a magistrate, one is no longer in a boat.
  if(!s||p.flight||p.down||p.hp<=0||q.deck||Math.hypot(q.x-s.x,q.z-s.z)>3.2)leaveSkiff(p)
  else{
   const tied=s.tied?.site===house&&!q.seat
   const covered=tied&&rankOf(p,'redwake')>=3&&p.jobs.done['red.table']?.e!=='confess'
   if(tied&&!covered)delete s.tied.covered
   if(covered){
    if(!s.tied.covered){
     s.tied.covered=true
     world.msg('The hidden berth · Under cover. The hands bail you dry.','',p.id)
    }
    s.bilge=0
    s.quietUntil=now+.4
   }
   if(awake(p,'deepcurrent',now))s.quietUntil=now+.4
   occupied.set(s,occupied.get(s)||!!p.firstWatch)
   if(q.seat){sit(world,p,q.row,s,q.seat);p.district=townAt(world.atlas,q.x,q.z)?.port.id||''}
  }
 }
 if(!all)return
 // Two forecasts at most in a tick, even when the whole fleet signs on.
 const turns=Math.max(1,Math.ceil(occupied.size/2)),due=Math.round(now*10)%turns
 let i=0
 for(const [s,first] of occupied)weatherSkiff(world,s,first,i++%turns===due)
 if(Math.floor(now)%5||Math.floor(now)===Math.floor(now-.1))return
 for(const id in all){
  const s=all[id];if(occupied.has(s)){s.at=now;continue}
  if(s.of)continue
  if(s.v){s.v=0;s.l=s.r=0}
  const home=slipOf(world.atlas,id),afar=![...world.active.values()].some(p=>{const o=p.travel||p.ship;return o&&distance(o,s)<220})
  if(!home)delete all[id]
  else if(!loanBoats.includes(id)&&(afar&&now-s.at>keep||distance(home,s)<.3&&now-s.at>30))delete all[id]
 }
}
// Keep the forecast with the occupied boat. An empty night
// should leave no weather debt for the next crew.
const memory=new WeakMap(),charts=new WeakMap()
function sample(chart,s,now){
 const land=chart.source||chart
 let ports=charts.get(land)
 if(!ports)charts.set(land,ports=portsOf(land))
 const {height,direction,period}=seaAt(s.x,s.z,now)
 const cover=underBank(land,ports,s.x,s.z,Math.sin(direction),-Math.cos(direction))
 return {height:height*cover,direction,period}
}
export function weatherSkiff(world,s,first,due=true){
 if(s.cave||s.y||!world.atlas)return
 const time=world.w.time
 let m=memory.get(s)
 if(!m||time-m.last>.25||m.last>time){
  m={last:time-.1,next:time,phase:0}
  memory.set(s,m)
 }
 const dt=Math.min(.12,time-m.last)
 if(dt<=0)return
 m.last=time
 if(due&&time>=m.next){
  const q=sample(world.atlas,s,time)
  m.next=time+1
  m.height=bearingIce(world.atlas,s.x,s.z)?0:q.height
  m.angle=q.direction
  m.period=Math.max(1.8,q.period)
 }
 if(m.height==null)return
 const shell=snapper(world.w.province,s)
 const cap=s.quietUntil>time?.08:shell?.hp&&distance(s,shell)<5?.35:first?firstCrossing(s.x,s.z):Infinity
 const target=Math.min(m.height,cap),k=1-Math.exp(-dt*(target<(m.h||0)?1.9:.68))
 m.h=Math.min(cap,(m.h??target)+(target-(m.h??target))*k)
 const turn=m.angle-(m.yaw??m.angle)
 m.yaw=(m.yaw??m.angle)+Math.atan2(Math.sin(turn),Math.cos(turn))*k
 s.sea=Math.round(m.h*100)/100
 s.downwind=Math.round(m.yaw*1000)/1000
 m.phase+=dt/m.period
 if(m.phase>=1){
  m.phase-=1
  // A little water over the side, most when she lies across the sea.
  const side=Math.abs(Math.sin(s.yaw-s.downwind))
  if(s.sea>.76)s.bilge=Math.min(100,(s.bilge||0)+Math.round((s.sea-.76)*(6+side*6)))
 }
 if(s!==world.w.province?.skiffs?.[punt]&&s.bilge&&s.sea<.43&&!(s.heaveAt>time-18))s.bilge=Math.max(0,s.bilge-1)
}
