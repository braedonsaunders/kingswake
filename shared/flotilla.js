import {bearing,draught,offset,plot,range,specs,wrap} from './navy.js'
import {barriers,touching,airDraft} from './fending.js'
import {crossings} from './roads.js'
import {relative,plannedLifts} from './bridgePlan.js'
import {castOff,comeIn,end,keelClear,lasts,pose} from './pilotage.js'
import {harbour,mooring} from './harbours.js'
import {landOf,manages} from './stores.js'
import {roadThreat} from './marches.js'
const {sin,cos,PI,min,max,atan2}=Math
export const ours=(v,p)=>v.berths?.filter(s=>s.owner===p.id)||[]
export const controlsPier=(v,p,b)=>manages(landOf(v,b),p)
export const berthKey=s=>s.waiting||s.eta?s.id:s.second&&s.port==='west'?'west.second':s.port
export const berthSize=s=>s.L<=16?'Small':s.L<=26?'Medium':'Large'
export function recallBlock(w,p,s,now=w?.time||0,opts={}){
 const q=opts.at||p?.travel,name=s?.name||'your ship'
 if(p?.justice?.until>now)return 'Cannot send for '+name+' while in custody.'
 if(p?.mate)return 'You are sailing with another captain.'
 if(p?.hp<=0||p?.down)return 'Get back on your feet first.'
 if(p?.flight)return 'Not while flying.'
 if(!q||q.deck||q.gang||q.aboard)return 'Go ashore or into the water first.'
 if(s?.eta)return name+' is already on the way ('+Math.ceil(Math.max(0,s.eta-now))+' s).'
 if(s?.pilotage||s?.tow||s?.board||s?.active&&!s?.anchor)return 'Wait until '+name+' is anchored and everyone has gone ashore.'
 if(p?.justice?.pursuit)return p.justice.searching?'Cannot send for '+name+' while the watch is still searching for you.':'Cannot send for '+name+' while the watch is chasing you.'
 if(roadThreat(w,q,30))return 'Cannot send for '+name+' while enemies are close.'
 if(w?.fleet?.enemies?.some(e=>e.hp>0&&range(e,q)<240))return 'Cannot send for '+name+' with hostile ships close by.'
 if(w?.fleet?.enemies?.some(e=>e.hp>0&&range(e,s)<240)||s?.hitAt>now-12&&s?.hitAt>0)return 'Cannot send for '+name+' while she is under threat.'
 if(s?.bill)return 'Finish your voyage before sending for '+name+'.'
 return ''
}
function afloat(chart,q,h,depth){
 for(const l of [-.46,-.24,0,.24,.46])for(const b of [-1,1]){
  const p=offset(q,b*h.B*(Math.abs(l)>.4?.18:.46),l*h.L)
  if(!(chart.height(p.x,p.z)<-depth))return false
 }
 return true
}
export const floatable=(chart,q,h)=>chart.height(q.x,q.z)<=-draught(h)&&afloat(chart,q,h,.6)
export function fitsPier(chart,port,s){
 const h=specs(s),at=mooring(port,s,chart)
 return !at.blocked&&(!port.own||at.buoy||h.L<=(port.own.span||40)||s.hull==='crown')&&floatable(chart,at,h)
}
// Choose the closest place where bow, keel and stern fit, broadside to
// the swimmer. Look beyond a beach or headland for somebody on land.
export function rendezvous(chart,s,q,free=()=>true){
 const h=specs(s),beam=h.B/2+1.4,first=atan2(s.z-q.z,s.x-q.x)
 for(let r=beam;r<=2200;r+=r<14?2:r<80?6:r<260?16:60){
  for(let i=0;i<32;i++){
   const a=first+i*2.4,x=q.x+cos(a)*r,z=q.z+sin(a)*r
   if(chart.height(x,z)>-draught(h))continue
   for(const dy of [0,PI/5,-PI/5,PI/2]){
    const to={x,z,yaw:a+dy}
    if(floatable(chart,to,h)&&free(to))return to
   }
  }
 }
}
// Survey a passage with the pier pilot's hull, including any private
// wharves and boats at anchor. Reuse one patch of waterfront at a time.
export function soundings(chart,s,{land,ships}={},grid=false){
 const h=specs(s)
 let x=Infinity,z=Infinity,list
 return (q,pad=.12)=>{
  if(Math.abs(q.x-x)>48||Math.abs(q.z-z)>48){
   x=q.x;z=q.z;list=barriers(chart,q,50+h.L*.55,land?.builds,ships,s)
   // The offshore grid can stride over a narrow lift. Its padded,
   // north-facing test hull cannot decide where that opening is.
   // fairways guides the approach. Check the actual bearings against
   // every pier and raised leaf in the two-metre sweep below.
   if(grid)list=list.filter(b=>!b.liftId)
  }
  return !touching(list,q,h,q.yaw,pad)
 }
}
const portAt=(chart,land,id)=>harbour(land,id)||chart.ports.find(p=>p.id===id)
export function pilotLeg(r,time){
 if(r.off&&time<r.off.at+lasts(r.off))return r.off
 if(r.into&&time>=r.into.at)return r.into
}
// The last few metres to a beach are often too shallow to plot a
// course home. Back straight out, only while the water gets deeper.
function backOff(chart,s,h,time){
 if(!s.active||!s.anchor||s.aground||floatable(chart,s,h))return
 let bottom=chart.height(s.x,s.z)
 if(bottom>=0||!afloat(chart,s,h,0))return
 for(let d=.5;d<=h.L;d+=.5){
  const q={...offset(s,0,d),yaw:s.yaw},y=chart.height(q.x,q.z)
  if(y>bottom||!afloat(chart,q,h,0))return
  if(floatable(chart,q,h))return {kind:'off',x:s.x,z:s.z,yaw:s.yaw,at:time,runs:[[-1,2+d/1.5,0,0,[d,0]]]}
  bottom=y
 }
}
// The pilots work in real seconds. Only open water is compressed.
export function passage(chart,s,to,time,around={}){
 const h=specs(s),from=!s.active&&!s.waiting&&portAt(chart,around.land,s.port),port=to.port&&portAt(chart,around.land,to.port)
 const off=from&&range(s,mooring(from,s,chart))<.25?castOff(chart,from,s,time,around):backOff(chart,s,h,time)
 const start=off?end(off):s,after=off?lasts(off):0,clear=soundings(chart,s,around)
 const safe=p=>{
  for(let t=0;t<lasts(p);t+=.12)if(!clear(pose(p,p.at+t)))return false
  return clear(end(p))
 }
 if(off&&!safe(off))return null
 // The far end of the departure channel is also deep enough to turn in.
 const goal=port?end(castOff(chart,port,s,time,around)):to
 // A chart knows the shore but not the hulls at anchor. When the first
 // course is obstructed, let the chart search around their full outlines.
 const route=survey=>{
  let path=plot(survey,start,goal,h)
  // A long crossing between two narrow bays can exhaust the chart's
  // search grid. Cut it in two at the nearest deep-water approach.
  if(!path.length&&range(start,goal)>10000){
   const middle={x:(start.x+goal.x)/2,z:(start.z+goal.z)/2}
   const marks=chart.ports.filter(p=>p!==from&&p!==port).sort((a,b)=>range(a,middle)-range(b,middle))
   for(const p of marks.slice(0,3)){
    const via=offset(p,0,-60),one=plot(survey,start,via,h)
    if(!one.length)continue
    const two=plot(survey,via,goal,h)
    if(two.length){path=[...one,...two];break}
   }
  }
  if(!path.length)return null
  const points=[{x:start.x,z:start.z}]
  for(const b of path)if(range(points.at(-1),b)>=.001)points.push({x:b.x,z:b.z})
  const coursePlan={points,start:start.yaw,yaw:port?undefined:to.yaw}
  if(!soundCourse(coursePlan,h,q=>clear(q)&&floatable(chart,q,h)&&keelClear(chart,q,h)))return null
  const length=points.at(-1).end||0
  const into=port&&comeIn(chart,port,{...s,...goal,yaw:points.at(-1).yaw??start.yaw,speed:0},0,around)
  if(port&&(!into||!safe(into)))return null
  const before=into?lasts(into):0
  const sea=length?min(max(8,120-after-before),8+length/17+Math.sqrt(length)*.34):0
  if(into)into.at=time+after+sea
  if(!length&&!into)return null
  const tip=min(length*.42,84),slow=min(sea*.4,tip/8)
  const r={off,into,points,length,tip,slow,sea,secs:after+sea+before,at:time,start:start.yaw,yaw:into?into.yaw:to.yaw,port:to.port}
  // Recalled ships run on a compressed clock at sea. Book the lift
  // from the actual distance on that clock, well before the bow arrives.
  const when=d=>{
   const edge=u=>slow*Math.sqrt(max(0,u)/tip)
   const t=d<tip?edge(d):d>length-tip?sea-edge(length-d):slow+(d-tip)*(sea-2*slow)/(length-2*tip)
   return time+after+t
  }
  for(const o of crossings)if(airDraft(h)>o.clearance)for(let i=1;i<points.length;i++){
   const a=relative(o,points[i-1]),b=relative(o,points[i])
   if(a.across*b.across>0||a.across===b.across)continue
   const k=a.across/(a.across-b.across)
   if(Math.abs(a.along+(b.along-a.along)*k)>o.radius)continue
   const start=points[i-1].end||0,d=start+k*(points[i].end-start)
   const reach=h.L*.6+o.w
   ;(r.calls??=[]).push({id:o.id,at:when(max(0,d-reach)),until:when(min(length,d+reach))})
  }
  return r
 }
 const first=route(chart)
 if(first)return first
 const survey=soundings(chart,s,around,true)
 return route({...chart,height:(x,z)=>{
  const y=chart.height(x,z)
  if(y>=0)return y
  const q={x,z,yaw:0},pad=min(h.L*.5,range(q,start)*.4,range(q,goal)*.4)
  // After a grounding check both sides of the keel on the second chart.
  // Ease the margin at each end where the pier pilot takes over.
  if(pad>h.B){
   const d=h.B*.6
   if(chart.height(x+d,z)>-.6||chart.height(x-d,z)>-.6||chart.height(x,z+d)>-.6||chart.height(x,z-d)>-.6)return 0
  }
  return survey(q,pad)?y:0
 }})
}
// The chart sounds the keel on a straight line. A moored boat, a pier or
// a rock under a swinging stern may still foul the actual course. Try a
// local bend before plotting the whole crossing again on a padded chart.
function soundCourse(r,h,clear){
 const {points,yaw}=r
 function measure(){
  let length=0
  for(let i=1;i<points.length;i++){
   const a=points[i-1],b=points[i]
   b.yaw=bearing(a,b);b.end=length+=range(a,b)
  }
  r.yaw=yaw??points.at(-1).yaw
 }
 function obstruction(i){
  const steps=Math.ceil(range(points[i-1],points[i])/2)
  for(let j=0;j<=steps;j++){
   const q=course(r,i,j/steps)
   if(!clear(q))return q
  }
 }
 measure()
 for(let i=1;i<points.length;i++){
  const q=obstruction(i)
  if(!q)continue
  // Leave room to turn on either side. Move a nearby mark instead of
  // doubling back to it. Never move either end of the pilot's channel.
  let a=i-1,b=i
  while(a>0&&range(points[a],q)<h.L*2.5)a--
  while(b<points.length-1&&range(points[b],q)<h.L*2.5)b++
  const old=points.slice(a+1,b),across={...q,yaw:bearing(points[a],points[b])}
  const step=max(10,h.B*1.6)
  let found=false
  for(let k=1;k<=6&&!found;k++)for(const side of [1,-1]){
   const mark=offset(across,side*step*k,0)
   points.splice(a+1,old.length,mark)
   measure()
   // The two neighbouring legs share the turn at each end.
   found=true
   for(let j=max(1,a);j<=min(points.length-1,a+3);j++)if(obstruction(j)){found=false;break}
   if(found)break
   points.splice(a+1,1,...old)
  }
  if(!found)return false
  i=a+3
 }
 return true
}
function course(r,i,k){
 const a=r.points[i-1],b=r.points[i],n=b.end-(a.end||0)
 let yaw=b.yaw
 const blend=(other,t)=>wrap(other-yaw)*t*t*(3-2*t)
 const width=min(n/2,32)
 if(k*n<width)yaw+=blend(i===1?r.start:a.yaw+wrap(yaw-a.yaw)/2,1-k*n/width)
 else if((1-k)*n<width)yaw+=blend(i===r.points.length-1?r.yaw:yaw+wrap(r.points[i+1].yaw-yaw)/2,1-(1-k)*n/width)
 return {x:a.x+(b.x-a.x)*k,z:a.z+(b.z-a.z)*k,yaw}
}
export function delivery(r,time){
 const plan=pilotLeg(r,time)
 if(plan){const {x,z,yaw}=pose(plan,time);return {x,z,yaw}}
 const secs=r.sea??r.secs,t=min(secs,max(0,time-r.at-(r.off?lasts(r.off):0))),left=secs-t
 if(!secs)return r.points[0]
 const edge=u=>r.tip*(u/r.slow)**2
 const d=t<r.slow?edge(t):left<r.slow?r.length-edge(left):r.tip+(t-r.slow)*(r.length-2*r.tip)/(secs-2*r.slow)
 let i=1
 while(i<r.points.length-1&&r.points[i].end<d)i++
 const a=r.points[i-1],b=r.points[i],k=min(1,(d-(a.end||0))/(b.end-(a.end||0)))
 const q=course(r,i,k)
 if(r.calls)plannedLifts.set(q,r.calls)
 return q
}
