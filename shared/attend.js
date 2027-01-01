// The three people with a name in every town keep their posts by day. When it
// rains they are not fools, and at night they are where anybody would be. The
// clock and the sky decide it, so everybody finds them in the same place.
import {shopHours} from './shops.js'
import {townKey} from './citizens.js'
import {rounds,way,streetTime,stopped} from './rounds.js'
import {weatherAt} from './skies.js'
const {hypot,atan2,max,min,floor}=Math,DAY=2400
const plans=new WeakMap(),step=4,easy=1.3,brisk=2.3
export const downpour=.3
export const hourOf=time=>{const h=((time%DAY)+DAY)%DAY;return h>2245?h-DAY:h}
// The clock reads 06:12 at the start of a lake day.
export const stallsOpen=time=>{const h=hourOf(time);return h>=-20&&h<1530}
// Shore jobs and supper seats have the same hours for interactions,
// witnesses and the people drawn by the client. The innkeeper stays.
export function atPost(s,time){
 const h=hourOf(time)
 if(s.shop)return shopHours(time)
 if(s.angler)return h>=-40&&h<1320
 if(s.supper)return h>=1210+s.supper*40&&h<=1850+s.supper*60
 return s.host||s.guest||stallsOpen(time)
}
const facing=(x,z,tx,tz)=>atan2(x-tx,z-tz)
// Where each of them could be, in town coordinates.
function plan(d){
 let p=plans.get(d);if(p)return p
 for(const n of d.npc)n.day??={x:n.x,z:n.z,y:n.y,yaw:n.yaw}
 const {map}=rounds(d),inn=d.lots.find(l=>l.room),fires=d.lots.filter(l=>l.type==='fire')
 p=d.npc.map((n,i)=>{
  const q=d.local(n.day.x,n.day.z),post={x:q.x,z:q.z,a:d.yaw-n.day.yaw,act:''},spots={post,wet:post,night:post}
  // Crews on watch keep their own station in the rain and after dark.
  if(n.onWatch)return {q,spots,late:0,ways:new Map()}
  // Whoever holds the hall is in it, by the high seat all day and by the
  // warmest thing in the room at night.
  if(n.role==='court'&&d.great){
   const g=d.great,l=d.lots.find(l=>l.great),[x,z]=g.warm
   spots.night={x:l.x+x,z:l.z+z,a:facing(x,z,x*.4,z+3),act:'gaze'}
   return {q,spots,late:i*34,ways:new Map(),within:true}
  }
  if(n.role==='court'){
   const f=[...fires].sort((a,b)=>hypot(a.x-q.x,a.z-q.z)-hypot(b.x-q.x,b.z-q.z))[0]
   if(f){const k=hypot(q.x-f.x,q.z-f.z)||1,x=f.x+(q.x-f.x)/k*1.05,z=f.z+(q.z-f.z)/k*1.05;spots.night={x,z,a:facing(x,z,f.x,f.z),act:'warm'}}
   // The deepest doorway in the front of the hall, and the middle of it.
   const deep=[];for(let x=-7;x<=7;x+=.5){let z=q.z;while(z>q.z-24&&!blocked(d,x,z))z-=.25;deep.push([x,z])}
   const low=min(...deep.map(o=>o[1])),in_=deep.filter(o=>o[1]<low+.3);
   if(low>q.z-23&&in_.length){const x=in_[floor(in_.length/2)][0],z=low+.7;spots.wet={x,z,a:Math.PI,act:'gaze'}}
  }else if(inn){
   const {hearth:h,fireSeats,turn}=inn.room,[u,v]=fireSeats[n.role==='market'?0:1],x=inn.x+u,z=inn.z+v
   const front={x:inn.x,z:inn.z+inn.d/2+1.05},by=[[inn.x-.1,inn.z+inn.d/2-.5],[inn.x+turn[0],inn.z+turn[1]]]
   spots.wet=spots.night={x,z,a:facing(x,z,inn.x+h.x,inn.z+h.z-.2),act:'warm',front,by}
  }
  return {q,spots,late:i*34,ways:new Map()}
 })
 p.map=map;plans.set(d,p);return p
}
const blocked=(d,x,z)=>{const p=d.world(x,z);return d.blocked(p.x,p.z)}
function route(p,one,from,to){
 const {spots,ways}=one,key=from+to;let r=ways.get(key);if(r!==undefined)return r
 const a=spots[from],b=spots[to];r=null
 if(a!==b&&one.within)r={points:[[a.x,a.z],[b.x,b.z]],run:[0,hypot(b.x-a.x,b.z-a.z)],length:hypot(b.x-a.x,b.z-a.z)}
 else if(a!==b){
  const w=way(p.map,a.front||a,b.front||b)
  if(w){
   const points=[...a.by?[[a.x,a.z],...[...a.by].reverse()]:[],...w.points,...b.by?[...b.by,[b.x,b.z]]:[[b.x,b.z]]],run=[0]
   for(let k=1;k<points.length;k++)run.push(run[k-1]+hypot(points[k][0]-points[k-1][0],points[k][1]-points[k-1][1]))
   r={points,run,length:run.at(-1)}
  }
 }
 ways.set(key,r);return r
}
// Resolve weather changes on a fixed clock. A shower ending halfway to the
// inn used to start a return walk from inside the inn, even across town.
function journey(p,one,time,i,X,Z){
 const day=floor((time+200)/DAY)*DAY
 if(one.day!==day){
  one.day=day;one.trips=[];one.until=day-200;one.end=one.until
  one.place=one.want='night'
 }
 const want=t=>{const h=t-day;return h>1440+one.late||h<-95-one.late?'night':weatherAt(t,X,Z).rain>downpour?'wet':'post'}
 while(one.until<time){
  let lo=one.until,hi=one.until+=step
  const next=want(hi)
  if(next===one.want)continue
  one.want=next
  for(let j=0;j<16;j++){const m=(lo+hi)/2;want(m)===next?hi=m:lo=m}
  const from=one.spots[one.place],to=one.spots[next],r=route(p,one,one.place,next)
  if(from!==to&&r&&r.length>.01){
   const pace=next==='wet'?brisk:easy,start=max(one.end+.6,hi+1.5+i*2.2)
   one.end=start+r.length/pace;one.trips.push({start,end:one.end,to,pace,r})
  }
  one.place=next
 }
 return one.trips
}
// Find the day's routes one resident at a time on a fast approach.
// Only attend() places anybody, at the clock of the actual visit.
export function* prepareAttendance(d,clock,law){
 const p=plan(d),{landX,landZ}=d.port
 for(const [i,one] of p.entries()){
  journey(p,one,streetTime(law,townKey(d.port.id,i),clock),i,landX,landZ)
  yield
 }
}
// Resolve named residents on the same delayed clock as street walkers.
export function attend(d,clock,stay='',law=null){
 if(d.attended===clock&&d.attendedLaw===law)return d
 d.attendedLaw=law
 d.attended=clock
 const p=plan(d),{landX:X,landZ:Z}=d.port
 d.npc.forEach((n,i)=>{
  const key=townKey(d.port.id,i),time=streetTime(law,key,clock),one=p[i],stop=stopped(law,key,clock)
  let {x,z,a,act}=n.role===stay?one.spots.post:one.spots.night,walk=0
  if(n.role!==stay)for(const {start,end,to,pace,r} of journey(p,one,time,i,X,Z)){
   if(time<start)break
   if(time>=end){({x,z,a,act}=to);continue}
   const c=(time-start)*pace,{points,run:len}=r;let j=1;while(j<len.length-1&&len[j]<c)j++
   const f=(c-len[j-1])/max(.001,len[j]-len[j-1]),[ax,az]=points[j-1],[bx,bz]=points[j]
   x=ax+(bx-ax)*f;z=az+(bz-az)*f;a=atan2(ax-bx,az-bz);walk=pace;act='';break
  }
  if(stop){walk=0;a=stop.a;act='chat'}
  const w=d.world(x,z);n.x=w.x;n.z=w.z;n.y=d.level(x,z);n.yaw=d.yaw-a;n.act=act;n.walk=walk
 })
 return d
}
