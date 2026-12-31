import {personAt,buildingSpec,routePoints,samplePolyline,hourOf,folkOf} from './settle/kit.js'
import {weatherAt} from './skies.js'
import {from} from './plan.js'
import {streetTime,stopped} from './rounds.js'
import {reactionAt} from './citizens.js'
const {hypot,min,max,sin,cos,atan2,PI}=Math
const BUSY_WORK=new Set(['chop','hammer','saw','dig','reap','fiddle','lute','sing','angle'])
const HOME_TYPES=new Set(['house','cabin','cottage','manor','longhouse'])

function pathLen(way){
 let len=0
 for(let i=1;i<way.length;i++)len+=hypot(way[i][0]-way[i-1][0],way[i][1]-way[i-1][1])
 return len
}

// Village coordinates. At the report of a gun even a late observer can
// reconstruct the person's starting point and their route to the door.
export function villager(s,p,w){
 if(p.days&&s.inDays&&!s.inDays(p.days,w))return {x:0,y:0,z:0,hidden:true}
 const key=s.id+'.'+p.id,law=w.province?.justice,t=w.time
 const at=personAt(s,p,streetTime(law,key,t),undefined,w)
 const shot=w.province?.sites?.state?.[s.id+'.shot'],age=t-shot
 const run=reactionAt(w,key)
 if(run){
  const x=at.x+s.c*run.x-s.n*run.z,z=at.z+s.n*run.x+s.c*run.z
  return {...at,x,z,a:run.a-PI-(s.yaw||0),pose:run.clip,tool:null,panic:true,moving:['run','walk'].includes(run.clip)}
 }
 if(age>=0&&age<26){
  const start=personAt(s,p,streetTime(law,key,shot),undefined,w)
  if(start.hidden)return start
  const b=s.settle.buildings?.find(o=>o.id===p.home),spec=b&&buildingSpec(b)
  const out={...start,panic:true,tool:null,moving:false,pose:age<.85?'gaze':age<14?'surrender':'watch'}
  if(spec&&!spec.open&&!start.indoors){
   const door=from({x:b.x,z:b.z,a:b.a||0},0,spec.d/2+spec.porch+1.05)
   const way=routePoints(s,start,door),length=max(.01,pathLen(way))
   const k=min(1,max(0,age-.85)*3.1/length,max(0,26-age)*1.6/length),step=samplePolyline(way,length*k)
   out.x=step.x;out.z=step.z
   out.moving=k>0&&k<1;out.a=(k>0?step.a:start.a)+(age>14?PI:0)
   if(k===1){out.hidden=true;out.building=b.id}
  }
  return out
 }
 const stop=stopped(law,key,t)
 return stop?{...at,moving:false,a:stop.a-PI-(s.yaw||0),pose:'chat',tool:null,held:true}:at
}

// Several families share a work station. Resolve coincident marks in roster
// order so different rays through the group can actually pick different people,
// then pair street-pair and idle neighbours from lake time alone.
export function villagePoses(s,w){
 const occupied=[],all=new Map()
 for(const p of folkOf(s.settle)){
  const at=villager(s,p,w)
  all.set(p.id,at)
  if(at.hidden)continue
  // Ease in the offset as the gap closes. A hard radius makes the
  // second person jump a full shoulder width on crossing the boundary.
  for(const o of occupied){
   const d=hypot(o.x-at.x,o.z-at.z)
   // Nobody is shoved off a chair. The settlement has already made room, so
   // only those it could not place are moved here.
   const rest=q=>q.moving||q.seated||q.pose==='sit'||q.pose==='dine'
   if(d<.8&&!rest(at)&&!rest(o)){const x=d>.05?(at.x-o.x)/d:1,z=d>.05?(at.z-o.z)/d:0;at.x+=x*(.8-d);at.z+=z*(.8-d)}
  }
  occupied.push(at)
 }
 const t=w.time,hour=hourOf(t),night=hour>=21||hour<5.5
 const weather=weatherAt(t,s.x,s.z)
 const wet=(weather.rain||0)>.45||(weather.storm||0)>.55
 const shot=w.province?.sites?.state?.[s.id+'.shot']??-Infinity
 const alarmOn=t-shot<26
 if(!alarmOn&&!wet&&!night){
  const talkWindow=(((t%42)+42)%42)<14
  for(let i=0;i<occupied.length;i++){
   const a=occupied[i]
   if(a.chat||a.moving||a.panic||a.held||BUSY_WORK.has(a.pose))continue
   for(let j=i+1;j<occupied.length;j++){
    const b=occupied[j]
    if(b.chat||b.moving||b.panic||b.held||BUSY_WORK.has(b.pose))continue
    const gap=hypot(a.x-b.x,a.z-b.z)
    if((a.pair&&b.pair&&gap>1.0&&gap<3.4)||(talkWindow&&gap>1.1&&gap<4.4)){
     a.a=atan2(b.x-a.x,b.z-a.z);b.a=atan2(a.x-b.x,a.z-b.z)
     a.pose='chat';b.pose='chat';a.tool=null;b.tool=null
     a.chat=true;b.chat=true;a.first=true;b.first=false
     break
    }
   }
  }
 }
 return all
}

// One running child per village on its longest street, pure function of lake time.
export function villageChildSpec(s){
 if(!s?.settle)return null
 if('_childSpec' in s)return s._childSpec
 const place=s.settle
 if(place.size!=='village'||!(place.paths||[]).length)return s._childSpec=null
 const best=[...place.paths].sort((a,b)=>hypot(b[2]-b[0],b[3]-b[1])-hypot(a[2]-a[0],a[3]-a[1]))[0]
 const dx=best[2]-best[0],dz=best[3]-best[1],L=hypot(dx,dz)
 if(L<6)return s._childSpec=null
 const ux=dx/L,uz=dz/L,nx=-uz,nz=ux
 const ax=best[0]+dx*.16,az=best[1]+dz*.16,bx=best[0]+dx*.84,bz=best[1]+dz*.84
 const bldgs=place.buildings||[]
 const homeB=bldgs.find(b=>HOME_TYPES.has(b.type)&&!buildingSpec(b).open)||bldgs.find(b=>!buildingSpec(b).open)
 const hSpec=homeB&&buildingSpec(homeB)
 const home=homeB&&hSpec?from({x:homeB.x,z:homeB.z,a:homeB.a||0},0,hSpec.d/2+hSpec.porch+1.05):null
 const seed=s.seed||7
 return s._childSpec={
  id:'child0',name:seed%2?'Village lad':'Village lass',as:seed%2?'lad':'lass',
  size:.74,kid:true,dye:[0x8c3a2c,0x355b63,0x45633c,0x9c6b2f][seed%4],
  ax,az,bx,bz,nx,nz,span:hypot(bx-ax,bz-az),seed,home,homeId:homeB?.id||null
 }
}

function childRunAt(c,time){
 const runLeg=max(4,c.span)/1.65,pause=2.4,half=runLeg+pause,cycle=half*2
 const ph=(((time+c.seed*3.7)%cycle)+cycle)%cycle
 let u,dir,running
 if(ph<runLeg){u=ph/runLeg;dir=1;running=true}
 else if(ph<half){u=1;dir=1;running=false}
 else if(ph<half+runLeg){u=1-(ph-half)/runLeg;dir=-1;running=true}
 else{u=0;dir=-1;running=false}
 const w=sin(u*PI*2)*.42,dw=cos(u*PI*2)*PI*2*.42
 const x=c.ax+(c.bx-c.ax)*u+c.nx*w,z=c.az+(c.bz-c.az)*u+c.nz*w
 const dx=(c.bx-c.ax+c.nx*dw)*dir,dz=(c.bz-c.az+c.nz*dw)*dir
 return {x,z,a:atan2(dx,dz),speed:running?1.45:0,moving:running,pose:running?undefined:'gaze',hidden:false}
}

export function villageChildAt(s,w){
 const c=villageChildSpec(s)
 if(!c)return null
 const t=w?.time??0,hour=hourOf(t),weather=weatherAt(t,s.x,s.z)
 const wet=(weather.rain||0)>.45||(weather.storm||0)>.55
 const shot=w?.province?.sites?.state?.[s.id+'.shot'],age=t-shot
 if(age>=0&&age<26){
  const sh=hourOf(shot)
  if(sh<7||sh>=19)return {x:c.home?.x??c.ax,z:c.home?.z??c.az,a:0,speed:0,moving:false,panic:true,hidden:true,building:c.homeId}
  const start=childRunAt(c,shot)
  if(!c.home)return {...start,speed:0,moving:false,panic:true,hidden:true}
  const way=routePoints(s,start,c.home),length=max(.01,pathLen(way))
  const k=min(1,max(0,age-.35)*3.4/length,max(0,26-age)*1.8/length),step=samplePolyline(way,length*k)
  if(k===1)return {x:step.x,z:step.z,a:step.a,speed:0,moving:false,panic:true,hidden:true,building:c.homeId}
  return {x:step.x,z:step.z,a:(k>0?step.a:start.a)+(age>14?PI:0),speed:k>0?1.55:0,moving:k>0,pose:k>0?undefined:'gaze',panic:true,hidden:false}
 }
 if(!wet&&c.home&&hour>=6.5&&hour<7){
  const target=childRunAt(c,t+(7-hour)*100)
  const way=routePoints(s,c.home,target),len=pathLen(way),walkSec=len/1.4,rem=(7-hour)*100
  if(rem<=walkSec&&len>.05){
   const step=samplePolyline(way,len-rem*1.4)
   return {x:step.x,z:step.z,a:step.a,speed:.9,moving:true,pose:undefined,hidden:false}
  }
 }
 if(!wet&&c.home&&hour>=19&&hour<19.5){
  const start=childRunAt(c,t-(hour-19)*100)
  const way=routePoints(s,start,c.home),len=pathLen(way),walkSec=len/1.8,el=(hour-19)*100
  if(el<walkSec&&len>.05){
   const step=samplePolyline(way,el*1.8)
   return {x:step.x,z:step.z,a:step.a,speed:1.25,moving:true,pose:undefined,hidden:false}
  }
 }
 if(wet||hour<7||hour>=19){
  return {x:c.home?.x??c.ax,z:c.home?.z??c.az,a:0,speed:0,moving:false,hidden:true,building:c.homeId}
 }
 return childRunAt(c,t)
}
