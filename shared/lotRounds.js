// All trips begin and end at the same door. A route is measured once, then
// read in either direction from lake time, including after a conversation.
import {lotWorld,lotPlan,lotBase} from './lotPlan.js'
import {placesIn} from './settle/interiors.js'
import {courtMap} from './courtMap.js'
import {courtPath,parcel,courtStride} from './workCourts.js'
import {lotCuts,lotExcluded} from './lots.js'
import {openShop} from './shops.js'

const {abs,atan2,cos,floor,hypot,max,min,PI,sin}=Math
const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const floorPoint=(lot,x,z)=>({...lotWorld(lot,x,z),floor:lot})
// Two adults can pass on the ramp. Use the same side of the threshold
// on all of one person's rounds, including the walk to their own chair.
const sideOf=p=>!p||p.kid?0:p.member?-.34:.34
const door=(lot,p)=>lotPlan(lot).enter?floorPoint(lot,sideOf(p),lot.d/2):lotWorld(lot,sideOf(p),lot.d/2+.38)
const foot=(lot,p)=>lotWorld(lot,sideOf(p),lot.d/2+max(.52,lotPlan(lot).ramp.d))
const seatAt=(lot,i)=>{
 const plan=lotPlan(lot),room=placesIn(plan,plan.room)
 const seat=room.seats[i]
 return {aisle:floorPoint(lot,plan.offset,seat.z),chair:floorPoint(lot,seat.x+plan.offset,seat.z),angle:seat.a+lot.yaw}
}
const parcels=[['crate','crate'],['pail','handbasket'],['ledger','books'],['sling','sack'],['pail','bucket']]
const walk=['walk',null],run=['run',null]
const chores=[['sweep','broom'],['mend'],['tally','books'],['gaze'],['wave'],['hear']]

function path(points){
 const edges=[]
 let length=0
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],d=distance(a,b)
  if(d<.001)continue
  const angle=atan2(b.x-a.x,b.z-a.z)
  edges.push({a,b,d,angle,from:length})
  length+=d
 }
 return {edges,length,end:points.at(-1)}
}

// A short round down one street. Never cut a corner across a back garden.
// The lane runs on the home side of the street. Cross at the other door.
export function streetPath(home,to,lane,onStreet,walker){
 const a=home.road,b=to.road
 const len=distance(a,b)
 if(len<2||len>64||distance(home,a)>32||distance(to,b)>32)return
 const u=sin(home.yaw),v=cos(home.yaw)
 if(abs((b.x-a.x)*u+(b.z-a.z)*v)>.3*len)return
 const shift=min(2.55,max(.6,distance(door(home),a)-home.set-.58))-lane
 const p={x:a.x-u*shift,z:a.z-v*shift,street:true},q={x:b.x-u*shift,z:b.z-v*shift,street:true}
 const n=Math.ceil(len/2)
 for(let i=0;i<=n;i++){
  if(!onStreet(p.x+(q.x-p.x)*i/n,p.z+(q.z-p.z)*i/n,-.38))return
 }
 return [door(home,walker),foot(home,walker),p,q,foot(to)]
}

// The ground can arrive under a visitor. Spread rechecks of the stationary
// feet over the second, including both ends of each threshold ramp.
function level(p,chart,time){
 const beat=floor(time+abs(p.x*.733+p.z*.317)%1)
 if(p.chart!==chart||beat!==p.beat){
  p.chart=chart;p.beat=beat
  p.y=p.floor?lotBase(chart,p.floor):chart.height(p.x,p.z)
 }
 return p.y
}

function at(o,p,chart,time){
 o.x=p.x;o.z=p.z;o.y=level(p,chart,time)
}

function along(o,route,d,back,gait,chart,time){
 let i=route.edges.length-1
 while(i>0&&d<route.edges[i].from)i--
 const e=route.edges[i],{a,b}=e,f=(d-e.from)/e.d
 o.x=a.x+(b.x-a.x)*f;o.z=a.z+(b.z-a.z)*f
 // Keep right on the long leg. Leave the centre of the doorway clear
 // and ease back into the approach during the last stride.
 if(a.street&&b.street){
  const side=(back?-.32:.32)*min(1,(d-e.from)*.65,(e.from+e.d-d)*.65)
  o.x+=(b.z-a.z)*side/e.d;o.z-=(b.x-a.x)*side/e.d
 }
 if(a.floor||b.floor){
  const y=level(a,chart,time)
  o.y=a.floor===b.floor?y:y+(level(b,chart,time)-y)*f
 }
 o.a=e.angle+(back?PI:0);o.clip=gait[0];o.prop=gait[1];o.run=back?route.length-d:d
}

// Give the round an integral number of journeys, spending the spare time
// at the destination. Feet always return to the doorstep before a change.
function trip(list,start,end,job,points,angle,task,out=walk,back=walk,speed=1.26,rest=22){
 const route=path(points),travel=route.length/speed,span=end-start
 const count=max(1,floor(span/(2*travel+rest)))
 const period=span/count
 list.push({start,end,job,route,angle,task,out,back,travel:min(travel,period*.45),period})
}

function choresAt(list,lot,p,start,end,job,side,task){
 const farm=lot.kind==='farm',far=min(farm?14:5,lot.set+.85)
 const x=p.kid?0:side*.72
 const place=lotWorld(lot,x,lot.d/2+max(1.5,far*(p.kid?.94:.67)))
 const points=[door(lot,p),foot(lot,p),place]
 if(p.kid)trip(list,start,end,job,points,lot.yaw+PI,'wave'===task[0]?task:['gaze'],run,walk,1.9,14)
 else trip(list,start,end,job,points,lot.yaw+side*.85,task,farm?['pail','bucket']:walk,walk,1.1,46)
}

function courtShift(lot,p){
 if(p.member===1)return
 for(const key of courtMap[lot.id]||[]){
  if(key<courtStride)continue
  const c=parcel(lot,key)
  if((c.kind==='game')!==!!p.kid||lotExcluded(c.x,c.z,c.size+2.5))continue
  const path=courtPath(lot,c)
  if(lotCuts()?.cuts.size){
   let a=foot(lot,p),blocked=false
   for(const b of path){
    const n=Math.ceil(distance(a,b))
    for(let i=0;i<=n;i++)if(lotExcluded(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n,.72)){blocked=true;break}
    a=b
   }
   if(blocked)continue
  }
  const task=p.kid?['wave']:c.kind==='cart'?['mend']:c.kind==='dye'?['lift']:
   c.kind==='stable'?['sweep','broom']:['tend']
  return {path,task}
 }
}

// Travel to real neighbours when there are any. A distant croft still
// has its own work on the long approach, never a walk across the forest.
export function dayRounds(p,lot,visits){
 const list=[],s=p.seed,i=p.member,side=i%2?-1:1,child=p.kid
 const dawn=-42+s%166,market=visits.market?264+floor(visits.market.seat/2)*160:340+(s>>>8)%376,supper=1170+(s>>>16)%98
 const night=child?1350+s%70:1525+s%144
 const load=parcels[(s>>>12)%parcels.length],task=chores[(s>>>5)%chores.length]
 const farm=lot.kind==='farm',errand=visits.work
 const shift=courtShift(lot,p)
 function work(start,end,afternoon){
  if(shift&&(afternoon||!(s&32)))return trip(list,start,end,'work',
   [door(lot,p),foot(lot,p),...shift.path],lot.yaw+PI,shift.task,child?run:walk,walk,child?2:1.24,86)
  if(errand&&!farm&&(afternoon||!(s&64))){
   const {points,to}=errand
   const action=child?['wave']:s&32?['lift']:s&8?['hear']:['knock']
   trip(list,start,end,'work',points,to.yaw+PI,action,child?run:load,walk,child?2.3:1.1+(s%32)/100,child?7:11)
  }else choresAt(list,lot,p,start,end,'work',side,farm?(i?['tend']:['sweep','broom']):task)
 }
 work(dawn,market,false)
 if(visits.market){
  const {points,to,seat}=visits.market,plan=lotPlan(to)
  const stand=placesIn(plan,plan.room).stands[1+seat%2]
  const spot=floorPoint(to,stand.x+plan.offset,stand.z)
  trip(list,market,market+154,'market',[...points,door(to),spot],to.yaw+PI,['browse'],walk,['pail','handbasket'],1.32,160)
 }else if(errand&&!child){
  // A delivery to the other doorstep while someone minds this one.
  trip(list,market,market+154,'delivery',errand.points,errand.to.yaw+PI,['lift'],['pail','handbasket'],walk,1.32,7)
 }else choresAt(list,lot,p,market,market+154,'yard',side,['wave'])
 work(market+154,supper,true)
 let home=supper
 if(visits.inn){
  const {points,to,seat}=visits.inn,{aisle,chair,angle}=seatAt(to,seat+4)
  home=1466+(s>>>12)%25
  trip(list,supper,home,'tavern',[...points,door(to),aisle,chair],angle,['sup','tankard'],walk,walk,1.34,300)
 }else if(!child&&errand&&s&128){
  home=1436-i*35+(s>>>12)%25
  trip(list,supper,home,'visit',errand.points,errand.to.yaw+PI,['chat'],walk,walk,1.23,13)
 }
 const plan=lotPlan(lot)
 if(plan.enter&&plan.type==='house'){
  const {aisle,chair,angle}=seatAt(lot,[1,2,3][i])
  trip(list,home,night,'home',[door(lot,p),aisle,chair],angle,['sit'],walk,walk,1.1,350)
 }else choresAt(list,lot,p,home,night,'home',side,['gaze'])
 return list
}

export function lotPose(p,time,o,w,chart){
 if(p.shop){
  if(!openShop(w,p.shop))return false
  const c=p.shop.counters[0],lot=p.home
  at(o,p.counter,chart,time);o.a=lot.yaw+(c.reach<0?PI:0)
  const t=(time+p.seed%41)%19
  if(c.reach<0&&t<9){o.clip='hammer';o.prop='hammer'}
  else if(t<6){o.clip='tally';o.prop='books'}
  else o.clip=t>14?'gaze':'idle'
  return true
 }
 const hour=((time+100)%2400+2400)%2400-100
 for(const slot of p.day){
  if(hour<slot.start)return false
  if(hour>=slot.end)continue
  const {route,travel,period}=slot,t=(hour-slot.start)%period
  const back=t>=period-travel
  if(travel&&(t<travel||back)){
   along(o,route,route.length*(back?period-t:t)/travel,back,back?slot.back:slot.out,chart,time)
  }else{
   at(o,route.end,chart,time)
   o.a=slot.angle;o.clip=slot.task[0];o.prop=slot.task[1]||null;o.run=t-travel
  }
  return true
 }
 // As at the old harbour, sleepers are behind their own closed shutters.
 return false
}
