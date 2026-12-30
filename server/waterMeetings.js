import {sites} from '../shared/sites.js'
import {helmOf} from '../shared/skiffs.js'
import {bearingIce} from '../shared/ice.js'
import {reserveAt} from '../shared/reserves.js'
import {roadThreat} from '../shared/marches.js'
import {
 ACTIVE_MEETING_KINDS,CLEAR_RADIUS,COOL_MAX,COOL_MIN,GROUP_RADIUS,LOON_RACE_DIST,
 LOON_RACE_TIME,MAX_WAVE,MEETING_KINDS,NEW_PLAYER_SECONDS,QUIET_SECONDS,
 canMeetAction,meetingAt,meetingLine,meetingSea
} from '../shared/waterMeetings.js'

const {sin,cos,atan2,hypot,abs,floor,max,min,random,PI}=Math
const GRID_CELL=400
const GRID_KEY=(cx,cz)=>cx+','+cz

function buildStaticGrid(atlas){
 const grid=new Map()
 const put=(x,z,r=0)=>{
  if(!Number.isFinite(x)||!Number.isFinite(z))return
  const cx=floor(x/GRID_CELL),cz=floor(z/GRID_CELL),k=GRID_KEY(cx,cz)
  let list=grid.get(k)
  if(!list){list=[];grid.set(k,list)}
  list.push({x,z,r})
 }
 for(const s of sites)if(!s.gone)put(s.x,s.z,s.r||0)
 for(const port of atlas?.ports||[])put(port.x,port.z,port.r||0)
 return grid
}

function nearStatic(grid,x,z,dist=CLEAR_RADIUS){
 const cx=floor(x/GRID_CELL),cz=floor(z/GRID_CELL)
 for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){
  const list=grid.get(GRID_KEY(cx+dx,cz+dz))
  if(!list)continue
  for(let i=0;i<list.length;i++){
   const o=list[i],lim=dist+(o.r||0)
   const ox=x-o.x,oz=z-o.z
   if(ox*ox+oz*oz<lim*lim)return true
  }
 }
 return false
}

function ensure(world){
 let st=world.waterMeetings
 if(!st){
  st={
   seq:0,
   live:new Map(),
   groups:new Map(),
   boatGroup:new Map(),
   newUntil:new Map(),
   lastSweep:-1,
   grid:buildStaticGrid(world.atlas),
   snap:[],
   dirty:false,
   sea:meetingSea
  }
  world.waterMeetings=st
 }
 return st
}

export function initWaterMeetings(world){
 ensure(world)
}

export function markNewPlayer(world,p){
 if(!p)return
 const st=ensure(world)
 st.newUntil.set(p.id,(world.w?.time||0)+NEW_PLAYER_SECONDS)
}

export function leaveWaterMeetings(world,p){
 const st=world.waterMeetings
 if(!st||!p)return
 st.newUntil.delete(p.id)
}

export function waterMeetings(world){
 const st=world.waterMeetings
 if(!st)return []
 if(st.dirty){
  st.snap=Array.from(st.live.values())
  st.dirty=false
 }
 return st.snap
}

function vesselFor(world,p){
 if(!p||p.hp<=0||p.down||p.flight||p.soar)return null
 const q=p.travel
 if(q?.row&&!q.cave){
  const s=world.w.province?.skiffs?.[q.row]
  if(!s)return null
  return {key:'R:'+q.row,x:s.x,z:s.z,yaw:s.yaw||0,speed:abs(s.v||0),minSpeed:.45,isShip:false,p}
 }
 const s=p.ship
 if(!q&&s?.active&&!s.anchor&&!s.yard&&!s.board&&!s.pilotage){
  return {key:'S:'+s.id,x:s.x,z:s.z,yaw:s.yaw||0,speed:abs(s.speed||0),minSpeed:.9,isShip:true,p}
 }
 return null
}

function playerWaterPos(world,p){
 if(!p||p.hp<=0||p.down||p.flight||p.soar)return null
 const q=p.travel
 if(q){
  if(q.cave)return null
  if(q.row){
   const s=world.w.province?.skiffs?.[q.row]
   if(s)return {x:s.x,z:s.z,yaw:s.yaw||0,isShip:false}
  }
  return {x:q.x,z:q.z,yaw:q.yaw||0,isShip:false}
 }
 if(p.ship?.active&&!p.ship.yard)return {x:p.ship.x,z:p.ship.z,yaw:p.ship.yaw||0,isShip:true}
 return null
}

function openWaterSpot(world,x,z){
 const chart=world.atlas
 if(!chart)return true
 if(reserveAt(x,z))return false
 if(chart.fast(x,z)>-1.8)return false
 if(chart.height(x,z)>-1.6)return false
 if(bearingIce(chart,x,z))return false
 return true
}

function notifyNear(world,x,z,payload,radius=520){
 const r2=radius*radius
 for(const p of world.active.values()){
  const pos=playerWaterPos(world,p)
  if(!pos)continue
  const dx=pos.x-x,dz=pos.z-z
  if(dx*dx+dz*dz<=r2)world.emit({...payload,only:p.id})
 }
}

function pickPlacement(world,st,boat,kind){
 const def=MEETING_KINDS[kind]
 const [hx,hz]=helmOf(boat.yaw)
 const rightX=-hz,rightZ=hx
 for(let attempt=0;attempt<10;attempt++){
  const dist=80+random()*120
  const spread=(random()-.5)*.56
  const cs=cos(spread),sn=sin(spread)
  const fx=hx*cs-hz*sn,fz=hx*sn+hz*cs
  const x0=boat.x+fx*dist,z0=boat.z+fz*dist
  if(!openWaterSpot(world,x0,z0))continue
  if(nearStatic(st.grid,x0,z0,CLEAR_RADIUS*.75))continue
  const seaH=st.sea(world.w,x0,z0)
  if(seaH>MAX_WAVE&&!def.stormSafe)continue

  let vx=0,vz=0,yaw=boat.yaw,side=random()<.5?1:-1
  if(kind==='moose'){
   // Cross cleanly across the boat's bow from port or starboard at unhurried pace.
   const crossSide=side
   const startOff=26+random()*24
   const sx=x0-rightX*crossSide*startOff,sz=z0-rightZ*crossSide*startOff
   if(!openWaterSpot(world,sx,sz))continue
   const driftAng=(random()-.5)*.32
   const vx0=rightX*crossSide*cos(driftAng)+hx*sin(driftAng)
   const vz0=rightZ*crossSide*cos(driftAng)+hz*sin(driftAng)
   vx=vx0*def.speed;vz=vz0*def.speed
   yaw=atan2(vx,-vz)
   // Verify ahead crossing points stay in open water and outside reserves.
   if(!openWaterSpot(world,sx+vx*35,sz+vz*35)||!openWaterSpot(world,sx+vx*75,sz+vz*75))continue
   return {x0:+sx.toFixed(1),z0:+sz.toFixed(1),vx:+vx.toFixed(3),vz:+vz.toFixed(3),yaw:+yaw.toFixed(3),side:crossSide}
  }

  if(kind==='loon'){
   // Runs roughly along the boat's course ahead, offset slightly to one bow, glancing back.
   const angleOff=(random()-.5)*.36
   const ca=cos(angleOff),sa=sin(angleOff)
   const dx=hx*ca-hz*sa,dz=hx*sa+hz*ca
   vx=dx*def.speed;vz=dz*def.speed
   yaw=atan2(dx,-dz)
   if(!openWaterSpot(world,x0+dx*65,z0+dz*65)||!openWaterSpot(world,x0+dx*150,z0+dz*150))continue
   return {x0:+x0.toFixed(1),z0:+z0.toFixed(1),vx:+vx.toFixed(3),vz:+vz.toFixed(3),yaw:+yaw.toFixed(3),side}
  }
 }
 return null
}

// Explicit spawn helper for tests and visual verification (also used internally).
export function spawnWaterMeeting(world,boatOrPlayer,kind,opts={}){
 const st=ensure(world),t=world.w.time
 const def=MEETING_KINDS[kind]
 if(!def)return null
 const boat=boatOrPlayer?.x!==undefined?boatOrPlayer:playerWaterPos(world,boatOrPlayer)
 if(!boat)return null
 let placed=opts.x0!==undefined?opts:null
 if(!placed){
  const [hx,hz]=helmOf(boat.yaw||0)
  const rightX=-hz,rightZ=hx
  const dist=opts.dist??110
  const side=opts.side??1
  const x0=boat.x+hx*dist,z0=boat.z+hz*dist
  if(kind==='moose'){
   const vx=rightX*side*def.speed,vz=rightZ*side*def.speed
   placed={x0:+x0.toFixed(1),z0:+z0.toFixed(1),vx:+vx.toFixed(3),vz:+vz.toFixed(3),yaw:+atan2(vx,-vz).toFixed(3),side}
  }else{
   const vx=hx*def.speed,vz=hz*def.speed
   placed={x0:+x0.toFixed(1),z0:+z0.toFixed(1),vx:+vx.toFixed(3),vz:+vz.toFixed(3),yaw:+atan2(vx,-vz).toFixed(3),side}
  }
 }
 const id='wm'+(++st.seq)
 const seed=opts.seed??floor(random()*1000)
 const m={
  id,kind,
  x:placed.x0,z:placed.z0,
  x0:placed.x0,z0:placed.z0,
  vx:placed.vx||0,vz:placed.vz||0,
  yaw:placed.yaw||0,
  t0:t,ttl:opts.ttl??def.ttl,
  state:'idle',actAt:0,by:0,byName:'',
  seed,side:placed.side||1
 }
 st.live.set(id,m)
 st.dirty=true
 return m
}

function stepRacingLoons(world,st,t){
 for(const m of st.live.values()){
  if(m.kind!=='loon'||m.state!=='racing')continue
  const since=t-m.actAt
  const rdx=sin(m.ryaw),rdz=-cos(m.ryaw)
  const rrx=cos(m.ryaw),rrz=sin(m.ryaw)
  let winner=null
  for(const p of world.active.values()){
   const pos=playerWaterPos(world,p)
   if(!pos)continue
   const dx=pos.x-m.rx,dz=pos.z-m.rz
   const along=dx*rdx+dz*rdz
   const across=abs(dx*rrx+dz*rrz)
   if(along>=LOON_RACE_DIST&&across<55){winner=p;break}
  }
  if(winner){
   const cur=meetingAt(m,t)
   const updated={
    ...m,state:'won',actAt:t,by:winner.id,byName:winner.name,
    x:+cur.x.toFixed(1),z:+cur.z.toFixed(1),
    endDist:cur.raceDist??LOON_RACE_DIST,
    ttl:max(m.ttl,(t-m.t0)+18)
   }
   st.live.set(m.id,updated)
   st.dirty=true
   notifyNear(world,cur.x,cur.z,{
    type:'meeting',id:m.id,kind:'loon',op:'won',by:winner.id,
    text:meetingLine(updated,'won',winner.name),sound:'loon',x:cur.x,z:cur.z
   })
  }else if(since>=LOON_RACE_TIME){
   const cur=meetingAt(m,t)
   const updated={
    ...m,state:'lost',actAt:t,
    x:+cur.x.toFixed(1),z:+cur.z.toFixed(1),
    endDist:LOON_RACE_DIST,
    ttl:max(m.ttl,(t-m.t0)+18)
   }
   st.live.set(m.id,updated)
   st.dirty=true
   notifyNear(world,cur.x,cur.z,{
    type:'meeting',id:m.id,kind:'loon',op:'lost',by:0,
    text:meetingLine(updated,'lost'),sound:'loon',x:cur.x,z:cur.z
   })
  }
 }
}

export function tickWaterMeetings(world){
 const st=ensure(world),t=world.w.time
 // Fast check every tick ONLY when a loon race is active.
 if(st.live.size)stepRacingLoons(world,st,t)
 const sec=floor(t)
 if(sec===st.lastSweep)return
 const dt=st.lastSweep<0?1:Math.min(5,Math.max(1,sec-st.lastSweep))
 st.lastSweep=sec

 // Expire finished meetings cleanly.
 for(const [id,m] of st.live){
  if(t>=m.t0+m.ttl){st.live.delete(id);st.dirty=true}
 }

 // Collect underway vessels (deduplicating crew sharing one ship or skiff).
 const vesselMap=new Map()
 const activeRacers=[]
 for(const p of world.active.values()){
  if(p.race){
   const pos=playerWaterPos(world,p)
   if(pos)activeRacers.push(pos)
  }
  const v=vesselFor(world,p)
  if(!v)continue
  let entry=vesselMap.get(v.key)
  if(!entry){
   entry={...v,members:[p]}
   vesselMap.set(v.key,entry)
  }else{
   entry.members.push(p)
  }
 }
 const vessels=Array.from(vesselMap.values()).filter(v=>v.speed>=v.minSpeed)
 if(!vessels.length)return

 // Cluster underway boats within 400 m into shared groups (union-find).
 const n=vessels.length,parent=Array.from({length:n},(_,i)=>i)
 const find=i=>{while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i]}return i}
 const union=(a,b)=>{a=find(a);b=find(b);if(a!==b)parent[b]=a}
 const g2=GROUP_RADIUS*GROUP_RADIUS
 for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){
  const dx=vessels[i].x-vessels[j].x,dz=vessels[i].z-vessels[j].z
  if(dx*dx+dz*dz<=g2)union(i,j)
 }
 const clusters=new Map()
 for(let i=0;i<n;i++){
  const r=find(i)
  let c=clusters.get(r)
  if(!c){c=[];clusters.set(r,c)}
  c.push(vessels[i])
 }

 const enemies=world.w.fleet?.enemies||[]
 const livePos=[]
 for(const m of st.live.values())livePos.push(meetingAt(m,t))
 const c2=CLEAR_RADIUS*CLEAR_RADIUS
 const nextBoatGroup=new Map()
 const seenGroups=new Set()

 for(const groupVessels of clusters.values()){
  // Preserve shared group timer & cooldown across ticks as friends row together.
  let gid=null,bestQuiet=-1,bestCool=0,lastKind=''
  for(const v of groupVessels){
   const oldId=st.boatGroup.get(v.key),old=oldId&&st.groups.get(oldId)
   if(old){
    if(!gid)gid=oldId
    if(old.quiet>bestQuiet)bestQuiet=old.quiet
    if(old.coolUntil>bestCool)bestCool=old.coolUntil
    if(old.lastKind&&!lastKind)lastKind=old.lastKind
   }
  }
  if(!gid||seenGroups.has(gid))gid=groupVessels.map(v=>v.key).sort()[0]
  seenGroups.add(gid)
  let rec=st.groups.get(gid)
  if(!rec){
   rec={quiet:max(0,bestQuiet),coolUntil:bestCool,lastKind}
   st.groups.set(gid,rec)
  }else{
   rec.quiet=max(rec.quiet,bestQuiet)
   rec.coolUntil=max(rec.coolUntil,bestCool)
   if(!rec.lastKind&&lastKind)rec.lastKind=lastKind
  }
  for(const v of groupVessels)nextBoatGroup.set(v.key,gid)

  // Guard checks across the whole group.
  let blocked=false,newPlayer=false
  for(const v of groupVessels){
   for(const p of v.members){
    if((st.newUntil.get(p.id)||0)>t){newPlayer=true;break}
    if(p.race||p.down||(t-(p.fightAt||-1e9))<30){blocked=true;break}
   }
   if(newPlayer||blocked)break
   if(nearStatic(st.grid,v.x,v.z,CLEAR_RADIUS)){blocked=true;break}
   if(roadThreat(world.w,v)){blocked=true;break}
   for(let i=0;i<enemies.length;i++){
    const e=enemies[i]
    if(e.hp>0&&(e.x-v.x)**2+(e.z-v.z)**2<c2){blocked=true;break}
   }
   if(blocked)break
   for(let i=0;i<activeRacers.length;i++){
    const r=activeRacers[i]
    if((r.x-v.x)**2+(r.z-v.z)**2<c2){blocked=true;break}
   }
   if(blocked)break
  }

  if(newPlayer)continue
  if(blocked){rec.quiet=0;continue}

  // Already a live meeting near this group? Hold timer until it clears.
  const hasNearMeeting=livePos.some(mp=>groupVessels.some(v=>(mp.x-v.x)**2+(mp.z-v.z)**2<460*460))
  if(hasNearMeeting)continue

  rec.quiet+=dt
  if(rec.quiet<QUIET_SECONDS||t<rec.coolUntil)continue

  // Pick eligible kind (wave height <= 1.2 m unless stormSafe, never twice in a row).
  const lead=groupVessels[0]
  const seaH=st.sea(world.w,lead.x,lead.z)
  let kinds=ACTIVE_MEETING_KINDS.filter(k=>seaH<=MAX_WAVE||MEETING_KINDS[k].stormSafe)
  if(!kinds.length)continue
  if(kinds.length>1&&rec.lastKind)kinds=kinds.filter(k=>k!==rec.lastKind)
  const kind=kinds[floor(random()*kinds.length)]

  const placed=pickPlacement(world,st,lead,kind)
  if(!placed)continue

  const m=spawnWaterMeeting(world,lead,kind,placed)
  if(m){
   livePos.push(meetingAt(m,t))
   rec.quiet=0
   rec.coolUntil=t+COOL_MIN+random()*(COOL_MAX-COOL_MIN)
   rec.lastKind=kind
  }
 }

 st.boatGroup=nextBoatGroup
 for(const gid of st.groups.keys()){
  if(!seenGroups.has(gid)){
   const g=st.groups.get(gid)
   if(t>g.coolUntil+120)st.groups.delete(gid)
  }
 }
}

export function meetingAction(world,p,a){
 if(!p||p.hp<=0||p.down||typeof a?.id!=='string')return
 const st=world.waterMeetings
 if(!st)return
 const m=st.live.get(a.id)
 if(!m||m.state!=='idle')return
 const pos=playerWaterPos(world,p)
 if(!pos)return
 const t=world.w.time
 if(!canMeetAction(m,pos,t,pos.isShip))return

 const cur=meetingAt(m,t)
 if(m.kind==='moose'){
  // Side toward the player so the moose turns its wet ear & glances their way.
  const rightX=cos(cur.yaw),rightZ=sin(cur.yaw)
  const side=((pos.x-cur.x)*rightX+(pos.z-cur.z)*rightZ)>=0?1:-1
  const updated={
   ...m,state:'acted',actAt:t,by:p.id,byName:p.name,side,
   x:+cur.x.toFixed(1),z:+cur.z.toFixed(1),
   ttl:max(m.ttl,(t-m.t0)+36)
  }
  st.live.set(m.id,updated)
  st.dirty=true
  notifyNear(world,cur.x,cur.z,{
   type:'meeting',id:m.id,kind:'moose',op:'acted',by:p.id,
   text:meetingLine(updated,'acted',p.name),sound:MEETING_KINDS.moose.sound,x:cur.x,z:cur.z
  })
  return
 }

 if(m.kind==='loon'){
  // Launch the race along the boat's forward heading (or loon's heading if stationary).
  const ryaw=Number.isFinite(pos.yaw)?pos.yaw:cur.yaw
  const rightX=cos(ryaw),rightZ=sin(ryaw)
  const side=((pos.x-cur.x)*rightX+(pos.z-cur.z)*rightZ)>=0?1:-1
  const updated={
   ...m,state:'racing',actAt:t,by:p.id,byName:p.name,side,
   rx:+cur.x.toFixed(1),rz:+cur.z.toFixed(1),ryaw:+ryaw.toFixed(3),
   x:+cur.x.toFixed(1),z:+cur.z.toFixed(1),
   ttl:max(m.ttl,(t-m.t0)+LOON_RACE_TIME+24)
  }
  st.live.set(m.id,updated)
  st.dirty=true
  notifyNear(world,cur.x,cur.z,{
   type:'meeting',id:m.id,kind:'loon',op:'racing',by:p.id,
   text:meetingLine(updated,'racing',p.name),sound:MEETING_KINDS.loon.sound,x:cur.x,z:cur.z
  })
 }
}
