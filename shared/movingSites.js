const {abs,min,max,hypot,cos,sin,PI}=Math

// Unified base for moving walkable sites (towed barges and cable ferries).
// Each moving site registers its pose, local floor, and optional overrides once;
// every engine caller talks only to this registry so carrying, syncing, reconnects,
// overhead clearance, hull hits, and skiff tying work identically across all of them.
const registry=[]
const byId=new Map()

export function movingToLocal(x,z,pose){
 const dx=x-pose.x,dz=z-pose.z,y=pose.yaw||0
 if(!y)return {lx:dx,lz:dz}
 const c=cos(y),s=sin(y)
 return {lx:c*dx+s*dz,lz:-s*dx+c*dz}
}

export function movingToWorld(lx,lz,pose){
 const y=pose.yaw||0
 if(!y)return {x:pose.x+lx,z:pose.z+lz}
 const c=cos(y),s=sin(y)
 return {x:pose.x+c*lx-s*lz,z:pose.z+s*lx+c*lz}
}

export function movingWaveAt(lx,lz,pose){
 return (pose.y||0)+lx*sin(pose.roll||0)*cos(pose.pitch||0)-lz*sin(pose.pitch||0)
}

// Shared C1 smoothstep displacement and velocity along one shuttle leg (0..span).
export function shuttleLegProfile(u,{pause,ramp,speed,span}){
 if(u<pause)return {d:0,v:0}
 let s=u-pause
 if(s<ramp){
  const k=s/ramp
  return {d:speed*ramp*(k*k*.5),v:speed*k}
 }
 const rampDist=speed*ramp*.5,cruiseDist=span-2*rampDist,cruiseSecs=cruiseDist/speed
 s-=ramp
 if(s<cruiseSecs)return {d:rampDist+s*speed,v:speed}
 s-=cruiseSecs
 const k=min(1,s/ramp)
 return {d:rampDist+cruiseDist+speed*ramp*(k-k*k*.5),v:speed*(1-k)}
}

const onFoot=q=>!(q.swim||q.row||q.aboard||q.air||q.deck)

export function registerMovingSite(spec){
 const {
  id,
  siteId=id, // A launched vessel belongs to its yard on the map.
  label=id,
  crawler=false,
  reach=32,
  trackRadius=1800,
  pose,
  localFloor,
  localOver=null,
  localHullHit=null,
  staticFloor=null,
  carryStep=1.35,
  carryTol=1.45,
  boardStep=1.25,
  boardTol=1.25,
  syncStep=.75,
  syncTol=.75,
  syncSnap=false,
  recover=null,
  reconnect={},
  tie=null
 }=spec
 const rec={
  lxMin:-Infinity,lxMax:Infinity,lzMin:-Infinity,lzMax:Infinity,
  defaultLx:0,defaultLz:0,defaultY:1,step:1.6,useFloor:true,...reconnect
 }
 const waveAt=(lx,lz,time,p,state)=>movingWaveAt(lx,lz,p||pose(time,state))
 const craftFloor=(x,z,y,step=.62,time,state,p)=>{
  if(time==null||!Number.isFinite(time))return -Infinity
  const cur=p||pose(time,state)
  if(hypot(x-cur.x,z-cur.z)>reach)return -Infinity
  const {lx,lz}=movingToLocal(x,z,cur)
  return localFloor(lx,lz,y,step,movingWaveAt(lx,lz,cur),cur,time,state)
 }
 const floor=(x,z,y,step=.62,time,state)=>{
  let best=-Infinity
  if(staticFloor){
   const sh=staticFloor(x,z,y,step,time,state)
   if(sh>-Infinity&&sh<=y+step&&sh>best)best=sh
  }
  const ch=craftFloor(x,z,y,step,time,state)
  if(ch>-Infinity&&ch>best)best=ch
  return best
 }
 const over=(x,z,lo,hi,time,state)=>{
  if(!localOver||time==null||!Number.isFinite(time))return false
  const cur=pose(time,state)
  if(hypot(x-cur.x,z-cur.z)>reach)return false
  const {lx,lz}=movingToLocal(x,z,cur)
  return localOver(lx,lz,lo,hi,movingWaveAt(lx,lz,cur),cur,time,state)
 }
 const hullHit=(x,z,time,state)=>{
  if(!localHullHit||time==null||!Number.isFinite(time))return false
  const cur=pose(time,state)
  if(hypot(x-cur.x,z-cur.z)>reach)return false
  const {lx,lz}=movingToLocal(x,z,cur)
  return localHullHit(lx,lz,cur,time,state)
 }
 const stamp=(q,cur,time)=>{
  const loc=movingToLocal(q.x,q.z,cur)
  q.rideSite={id,lx:loc.lx,lz:loc.lz,yOff:q.y-cur.y,t:time}
 }
 const carry=(q,time,state)=>{
  if(!q||time==null||!Number.isFinite(time))return false
  if(!onFoot(q)){
   if(q.rideSite?.id===id)delete q.rideSite
   return false
  }
  const cur=pose(time,state)
  if(q.rideSite?.id===id){
   const prevT=q.rideSite.t
   if(Number.isFinite(prevT)&&prevT!==time){
    const prev=pose(prevT,state)
    const loc=movingToLocal(q.x,q.z,prev)
    const moved=movingToWorld(loc.lx,loc.lz,cur)
    // A slip can lower its deck by more than a step while the rider
    // reads a dialogue. Compare the feet with the floor in its new frame.
    q.y+=movingWaveAt(loc.lx,loc.lz,cur)-movingWaveAt(loc.lx,loc.lz,prev)
    q.x=moved.x;q.z=moved.z
    const dyaw=(cur.yaw||0)-(prev.yaw||0)
    if(abs(dyaw)>1e-6&&Number.isFinite(q.yaw))q.yaw+=dyaw
   }
   const h=craftFloor(q.x,q.z,q.y,carryStep,time,state,cur)
   if(h>-Infinity&&abs(h-q.y)<carryTol){
    q.y=h
    stamp(q,cur,time)
    return true
   }
   if(recover&&Number.isFinite(q.rideSite.lx)&&Number.isFinite(q.rideSite.lz)&&
    q.rideSite.lx>=recover.lxMin&&q.rideSite.lx<=recover.lxMax&&
    q.rideSite.lz>=recover.lzMin&&q.rideSite.lz<=recover.lzMax){
    const w=movingToWorld(q.rideSite.lx,q.rideSite.lz,cur)
    const fh=craftFloor(w.x,w.z,q.y,recover.step??1.65,time,state,cur)
    if(fh>-Infinity){
     q.x=w.x;q.z=w.z;q.y=fh
     q.rideSite={id,lx:q.rideSite.lx,lz:q.rideSite.lz,yOff:q.y-cur.y,t:time}
     return true
    }
   }
   delete q.rideSite
   return false
  }
  if(hypot(q.x-cur.x,q.z-cur.z)>reach)return false
  const h=craftFloor(q.x,q.z,q.y,boardStep,time,state,cur)
  if(h>-Infinity&&abs(h-q.y)<boardTol){
   q.y=h
   stamp(q,cur,time)
   return true
  }
  return false
 }
 const sync=(q,time,state)=>{
  if(!q||time==null||!Number.isFinite(time))return false
  if(!onFoot(q)){
   if(q.rideSite?.id===id)delete q.rideSite
   return false
  }
  const cur=pose(time,state)
  const h=craftFloor(q.x,q.z,q.y,syncStep,time,state,cur)
  if(h>-Infinity&&abs(h-q.y)<syncTol){
   if(syncSnap)q.y=h
   stamp(q,cur,time)
   return true
  }
  if(q.rideSite?.id===id)delete q.rideSite
  return false
 }
 const reconnectPlayer=(q,time,state)=>{
  if(!q||q.rideSite?.id!==id||time==null||!Number.isFinite(time))return false
  const cur=pose(time,state)
  const rawLx=Number.isFinite(q.rideSite.lx)?q.rideSite.lx:rec.defaultLx
  const rawLz=Number.isFinite(q.rideSite.lz)?q.rideSite.lz:rec.defaultLz
  const lx=max(rec.lxMin,min(rec.lxMax,rawLx))
  const lz=max(rec.lzMin,min(rec.lzMax,rawLz))
  const w=movingToWorld(lx,lz,cur)
  q.x=w.x;q.z=w.z
  const yGuess=cur.y+(Number.isFinite(q.rideSite.yOff)?q.rideSite.yOff:rec.defaultY)
  const h=rec.useFloor?craftFloor(q.x,q.z,yGuess,rec.step,time,state,cur):-Infinity
  q.y=h>-Infinity?h:rec.defaultY+movingWaveAt(lx,lz,cur)
  q.swim=false
  q.depth=0
  q.rideSite={id,lx,lz,yOff:q.y-cur.y,t:time}
  return true
 }
 const tieSpot=(s,time,state)=>{
  if(!tie||!s||time==null||!Number.isFinite(time))return null
  const cur=pose(time,state)
  if(tie.maxRange!=null&&hypot(s.x-cur.x,s.z-cur.z)>tie.maxRange)return null
  const {lx,lz}=movingToLocal(s.x,s.z,cur)
  const ax=abs(lx),az=abs(lz)
  if(ax<(tie.lxMin??0)||ax>tie.lxMax||az>tie.lzMax)return null
  const side=lx<0?-1:1
  const lyaw=tie.lyaw?tie.lyaw(s,cur):(tie.defaultLyaw??PI)
  return {
   site:id,
   label,
   lx:side*tie.tieLx,
   lz:max(-tie.lzClamp,min(tie.lzClamp,lz)),
   side,
   lyaw,
   yaw:(cur.yaw||0)+lyaw
  }
 }
 const carrySkiff=(s,time,state)=>{
  if(!tie||!s||s.tied?.site!==id||time==null||!Number.isFinite(time))return false
  const cur=pose(time,state)
  const w=movingToWorld(s.tied.lx,s.tied.lz,cur)
  s.x=w.x;s.z=w.z
  s.yaw=s.tied.lyaw!=null?(cur.yaw||0)+s.tied.lyaw:s.tied.yaw!=null?s.tied.yaw:(cur.yaw||0)+(tie.defaultLyaw??PI)
  s.v=0;s.l=0;s.r=0;s.at=time
  return true
 }
 const tieSkiff=(s,time,state)=>{
  const spot=tieSpot(s,time,state)
  if(!spot)return false
  s.tied=spot
  return carrySkiff(s,time,state)
 }
 const craft={
  id,siteId,label,crawler,reach,trackRadius,tie,pose,waveAt,
  craftFloor,floor,over,hullHit,carry,sync,reconnect:reconnectPlayer,
  tieSpot,tieSkiff,carrySkiff
 }
 const prev=byId.get(id)
 if(prev){
  const idx=registry.indexOf(prev)
  if(idx>=0)registry[idx]=craft
 }else registry.push(craft)
 byId.set(id,craft)
 return craft
}

export const movingSites=()=>registry
export const movingSiteById=id=>id?byId.get(id)||null:null
export const isTiedToMovingSite=s=>!!(s?.tied?.site&&byId.has(s.tied.site))

export function movingSiteFloor(x,z,y,step=.62,time,state){
 let best=-Infinity
 for(const m of registry){
  const h=m.floor(x,z,y,step,time,state)
  if(h>best)best=h
 }
 return best
}

export function movingSiteCraftAt(x,z,y,step=.75,time,state){
 for(const m of registry){
  if(m.craftFloor(x,z,y,step,time,state)>-Infinity)return m
 }
 return null
}

export function movingSiteOver(x,z,lo,hi,time,state){
 for(const m of registry){
  if(m.over(x,z,lo,hi,time,state))return true
 }
 return false
}

export function carryOnMovingSite(q,time,state){
 if(!q||time==null||!Number.isFinite(time))return false
 if(!onFoot(q)){
  if(q.rideSite?.id&&byId.has(q.rideSite.id))delete q.rideSite
  return false
 }
 const cur=q.rideSite?.id&&byId.get(q.rideSite.id)
 if(cur&&cur.carry(q,time,state))return true
 for(const m of registry){
  if(m===cur)continue
  if(m.carry(q,time,state))return true
 }
 return false
}

export function syncMovingSiteRide(q,time,state){
 if(!q||time==null||!Number.isFinite(time))return false
 if(!onFoot(q)){
  if(q.rideSite?.id&&byId.has(q.rideSite.id))delete q.rideSite
  return false
 }
 for(const m of registry){
  if(m.sync(q,time,state))return true
 }
 if(q.rideSite?.id&&byId.has(q.rideSite.id))delete q.rideSite
 return false
}

export function reconnectOnMovingSite(q,time,state){
 const m=q?.rideSite?.id&&byId.get(q.rideSite.id)
 return m?m.reconnect(q,time,state):false
}

export function movingSiteTieSpot(s,time,state){
 for(const m of registry){
  const spot=m.tieSpot(s,time,state)
  if(spot)return spot
 }
 return null
}

export function tieSkiffToMovingSite(s,time,state){
 for(const m of registry){
  if(m.tieSkiff(s,time,state))return true
 }
 return false
}

export function carrySkiffOnMovingSite(s,time,state){
 const m=s?.tied?.site&&byId.get(s.tied.site)
 return m?m.carrySkiff(s,time,state):false
}
