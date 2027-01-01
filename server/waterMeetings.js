import {tickShadows,shadow,tribute,below,knockBack,followBelow} from './skyWatch.js'
import {absent} from '../shared/citizens.js'
import {oddities,kettleAt} from '../shared/lakeOddities.js'
import {around,boatById,whereAt} from '../shared/traffic.js'
import {wreck} from '../shared/marine.js'
import {DAY} from '../shared/skies.js'
import {hazards} from '../shared/lakeHazards.js'
import {inSeason,roomFor,brushTimber,tendNet,help} from './lakeHazards.js'
import {sites} from '../shared/sites.js'
import {helmOf} from '../shared/skiffs.js'
import {bearingIce} from '../shared/ice.js'
import {reserveAt} from '../shared/reserves.js'
import {roadThreat} from '../shared/marches.js'
import {
 ACTIVE_MEETING_KINDS,CLEAR_RADIUS,COOL_MAX,COOL_MIN,GROUP_RADIUS,LOON_RACE_DIST,
 LOON_RACE_TIME,MAX_WAVE,MEETING_KINDS,NEW_PLAYER_SECONDS,QUIET_SECONDS,
 HAT_OWNER_DELAY,MAX_STORM_WAVE,MOOSE_SPACE,SOFA_PUSH_RADIUS,SOFA_SHORE_DEPTH,SOFA_WAKE_SECS,TEARAFT_SOLO_DELAY,isMeetingNight,
 canMeetAction,compassOf,meetingAt,meetingLine,meetingSea
} from '../shared/waterMeetings.js'

const {sin,cos,atan2,hypot,abs,floor,max,min,PI}=Math
const GRID_CELL=400
const GRID_KEY=(cx,cz)=>cx+','+cz
const wrap=a=>atan2(sin(a),cos(a))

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
   meta:new Map(),
   groups:new Map(),
   boatGroup:new Map(),
   newUntil:new Map(),
   playerLastKind:new Map(),
   lastSweep:-1,
   grid:buildStaticGrid(world.atlas),
   snap:[],
   dirty:false,
   sea:meetingSea,
   rng:Math.random
  }
  world.waterMeetings=st
 }
 if(!st.playerLastKind)st.playerLastKind=new Map()
 if(typeof st.rng!=='function')st.rng=Math.random
 return st
}

export function initWaterMeetings(world,opts={}){
 const st=ensure(world)
 if(typeof opts.rng==='function')st.rng=opts.rng
 if(typeof opts.sea==='function')st.sea=opts.sea
 return st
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
 st.playerLastKind?.delete(p.id)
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
  return {key:'R:'+q.row,x:s.x,z:s.z,yaw:s.yaw||0,speed:abs(s.v||0),v:s.v||0,l:s.l||0,r:s.r||0,minSpeed:.45,isShip:false,p}
 }
 const s=p.ship
 if(!q&&s?.active&&!s.anchor&&!s.yard&&!s.board&&!s.pilotage){
  return {key:'S:'+s.id,x:s.x,z:s.z,yaw:s.yaw||0,speed:abs(s.speed||0),v:s.speed||0,l:0,r:0,minSpeed:.9,isShip:true,p}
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
   if(s)return {x:s.x,z:s.z,yaw:s.yaw||0,v:s.v||0,l:s.l||0,r:s.r||0,isShip:false}
  }
  return {x:q.x,z:q.z,yaw:q.yaw||0,v:0,l:0,r:0,isShip:false}
 }
 if(p.ship?.active&&!p.ship.yard)return {x:p.ship.x,z:p.ship.z,yaw:p.ship.yaw||0,v:p.ship.speed||0,l:0,r:0,isShip:true}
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

function findNearestShore(world,x,z,maxDist=420){
 const chart=world.atlas
 if(!chart)return null
 let best=null
 // Fast 8-ray coarse probe using chart.fast() first (keeps 20-boat tick < 0.01 ms).
 for(let i=0;i<8;i++){
  const ang=(i/8)*PI*2
  const dx=sin(ang),dz=-cos(ang)
  for(let d=48;d<=maxDist;d+=48){
   if(best&&d>=best.dist)break
   const px=x+dx*d,pz=z+dz*d
   if(chart.fast(px,pz)<-2.2)continue
   if(reserveAt(px,pz))break
   if(chart.height(px,pz)>-.65){
    best={x:+px.toFixed(1),z:+pz.toFixed(1),dist:d,ang}
    break
   }
  }
 }
 return best
}

function pickOpenYaw(world,x,z,fallbackYaw){
 const chart=world.atlas
 if(!chart)return fallbackYaw
 let bestYaw=fallbackYaw,bestDepth=-99
 for(let i=0;i<8;i++){
  const ang=fallbackYaw+(i/8)*PI*2
  const px=x+sin(ang)*55,pz=z-cos(ang)*55
  if(reserveAt(px,pz))continue
  const depth=-chart.height(px,pz)
  if(depth>bestDepth){bestDepth=depth;bestYaw=ang}
 }
 return +bestYaw.toFixed(3)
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
 // For sofa, check once whether any real shoreline is within rowing reach of the boat.
 const boatShore=kind==='sofa'?findNearestShore(world,boat.x,boat.z,440):null
 if(kind==='sofa'&&!boatShore)return null
 for(let attempt=0;attempt<10;attempt++){
  const dist=hazards[kind]?300+st.rng()*55:70+st.rng()*50
  const spread=(st.rng()-.5)*(hazards[kind]?.1:.52)
  const cs=cos(spread),sn=sin(spread)
  const fx=hx*cs-hz*sn,fz=hx*sn+hz*cs
  const x0=boat.x+fx*dist,z0=boat.z+fz*dist
  if(!openWaterSpot(world,x0,z0))continue
  if(hazards[kind]){
   if(nearStatic(st.grid,x0,z0,CLEAR_RADIUS)||!roomFor(world,x0,z0,openWaterSpot))continue
   return {x0,z0,yaw:boat.yaw}
  }
  if(nearStatic(st.grid,x0,z0,CLEAR_RADIUS*.75))continue
  const seaH=st.sea(world.w,x0,z0)
  if(seaH>MAX_WAVE&&!def.stormSafe)continue

  let vx=0,vz=0,yaw=boat.yaw,side=st.rng()<.5?1:-1
  if(kind==='moose'||kind==='beaver'){
   // Cross cleanly across the boat's bow from port or starboard at unhurried pace.
   const crossSide=side
   const startOff=18+st.rng()*16
   const sx=x0-rightX*crossSide*startOff,sz=z0-rightZ*crossSide*startOff
   if(!openWaterSpot(world,sx,sz))continue
   const driftAng=(st.rng()-.5)*.32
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
   const angleOff=(st.rng()-.5)*.36
   const ca=cos(angleOff),sa=sin(angleOff)
   const dx=hx*ca-hz*sa,dz=hx*sa+hz*ca
   vx=dx*def.speed;vz=dz*def.speed
   yaw=atan2(dx,-dz)
   if(!openWaterSpot(world,x0+dx*65,z0+dz*65)||!openWaterSpot(world,x0+dx*150,z0+dz*150))continue
   return {x0:+x0.toFixed(1),z0:+z0.toFixed(1),vx:+vx.toFixed(3),vz:+vz.toFixed(3),yaw:+yaw.toFixed(3),side}
  }

  if(kind==='sofa'){
   const distToShore=hypot(boatShore.x-x0,boatShore.z-z0)
   if(distToShore<80||distToShore>400)continue
   const shoreAng=atan2(boatShore.x-x0,-(boatShore.z-z0))
   const driftYaw=shoreAng+PI*(.5+(st.rng()-.5)*.45)*side
   vx=sin(driftYaw)*def.speed;vz=-cos(driftYaw)*def.speed
   yaw=boat.yaw+(st.rng()-.5)*1.6
   return {
    x0:+x0.toFixed(1),z0:+z0.toFixed(1),
    vx:+vx.toFixed(3),vz:+vz.toFixed(3),
    yaw:+wrap(yaw).toFixed(3),side,
    sx:boatShore.x,sz:boatShore.z,sdist:+distToShore.toFixed(1)
   }
  }

  if(kind==='mailbox'||kind==='hat'||kind==='kite'){
   // Gently drifts across the bow so the red flag or feathered hat catches the eye.
   const driftAng=(st.rng()-.5)*.55
   const dx=rightX*side*cos(driftAng)+hx*sin(driftAng)
   const dz=rightZ*side*cos(driftAng)+hz*sin(driftAng)
   vx=dx*def.speed;vz=dz*def.speed
   yaw=atan2(dx,-dz)+.35*side
   if(!openWaterSpot(world,x0+vx*45,z0+vz*45))continue
   return {x0:+x0.toFixed(1),z0:+z0.toFixed(1),vx:+vx.toFixed(3),vz:+vz.toFixed(3),yaw:+wrap(yaw).toFixed(3),side}
  }

  if(kind==='mist'||kind==='lanterns'||kind==='tearaft'){
   // A slow drifting ring of silvery mist on open water.
   const driftAng=st.rng()*PI*2
   vx=sin(driftAng)*def.speed;vz=-cos(driftAng)*def.speed
   yaw=boat.yaw
   if(!openWaterSpot(world,x0+10,z0)||!openWaterSpot(world,x0-10,z0)||!openWaterSpot(world,x0,z0+10)||!openWaterSpot(world,x0,z0-10))continue
   return {x0:+x0.toFixed(1),z0:+z0.toFixed(1),vx:+vx.toFixed(3),vz:+vz.toFixed(3),yaw:+wrap(yaw).toFixed(3),side}
  }
 }
 return null
}

// Explicit spawn helper for tests and visual verification (also used internally).
export function spawnWaterMeeting(world,boatOrPlayer,kind,opts={}){
 const st=ensure(world),t=world.w.time
 const def=MEETING_KINDS[kind]
 if(!def)return null
 if(kind==='breakfast'&&!opts.cook)return null
 const boat=boatOrPlayer?.x!==undefined?boatOrPlayer:playerWaterPos(world,boatOrPlayer)
 if(!boat)return null
 let placed=opts.x0!==undefined?opts:null
 if(!placed){
  const [hx,hz]=helmOf(boat.yaw||0)
  const rightX=-hz,rightZ=hx
  const dist=opts.dist??95
  const side=opts.side??1
  const x0=boat.x+hx*dist,z0=boat.z+hz*dist
  if(kind==='moose'||kind==='beaver'||kind==='mailbox'||kind==='hat'||kind==='mist'||kind==='lanterns'||kind==='tearaft'||kind==='kite'){
   const vx=rightX*side*def.speed,vz=rightZ*side*def.speed
   placed={x0:+x0.toFixed(1),z0:+z0.toFixed(1),vx:+vx.toFixed(3),vz:+vz.toFixed(3),yaw:+atan2(vx,-vz).toFixed(3),side}
  }else if(kind==='sofa'){
   const vx=rightX*side*def.speed,vz=rightZ*side*def.speed
   placed={x0:+x0.toFixed(1),z0:+z0.toFixed(1),vx:+vx.toFixed(3),vz:+vz.toFixed(3),yaw:+wrap((boat.yaw||0)+.6).toFixed(3),side}
  }else{
   const vx=hx*def.speed,vz=hz*def.speed
   placed={x0:+x0.toFixed(1),z0:+z0.toFixed(1),vx:+vx.toFixed(3),vz:+vz.toFixed(3),yaw:+atan2(vx,-vz).toFixed(3),side}
  }
 }
 const id='wm'+(++st.seq)
 const seed=opts.seed??floor(st.rng()*1000)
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
 if(kind==='sofa'){
  let sx=opts.sx??placed.sx,sz=opts.sz??placed.sz,sdist=opts.sdist??placed.sdist
  if(!Number.isFinite(sx)||!Number.isFinite(sz)){
   const shore=findNearestShore(world,m.x0,m.z0,450)
   if(shore){sx=shore.x;sz=shore.z;sdist=shore.dist}
   else{
    const [hx,hz]=helmOf(boat.yaw||0)
    sx=+(m.x0+hx*120).toFixed(1);sz=+(m.z0+hz*120).toFixed(1);sdist=120
   }
  }
  m.sx=sx;m.sz=sz;m.sdist=max(40,sdist||hypot(sx-m.x0,sz-m.z0))
  m.px=m.x0;m.pz=m.z0;m.pvx=0;m.pvz=0;m.pt=t
  m.stage=0;m.pushed=0;m.hailed=false
  st.meta.set(id,{tickAt:t,pushAt:0,dirtyAt:t})
 }
 if(opts.cook)Object.assign(m,followRaft(opts.cook.id,opts.cook.raft,t))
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

function stepSofaRafts(world,st,t){
 for(const m of st.live.values()){
  if(m.kind!=='sofa'||m.state==='landed'||m.state==='woke')continue
  let meta=st.meta.get(m.id)
  if(!meta){meta={tickAt:t,pushAt:0,dirtyAt:t};st.meta.set(m.id,meta)}
  const dt=min(.25,max(.01,t-meta.tickAt))
  meta.tickAt=t

  const cur=meetingAt(m,t)
  const left=m.t0+m.ttl-t
  const abandoned=m.state==='pushed'&&meta.pushAt>0&&(t-meta.pushAt)>48
  if(left<=SOFA_WAKE_SECS||abandoned){
   const awayYaw=atan2(cur.x-(m.sx||cur.x),-((cur.z-(m.sz||cur.z))||1))
   const wyaw=pickOpenYaw(world,cur.x,cur.z,awayYaw)
   const updated={
    ...m,state:'woke',actAt:t,
    x:+cur.x.toFixed(1),z:+cur.z.toFixed(1),
    px:+cur.x.toFixed(2),pz:+cur.z.toFixed(2),
    pvx:0,pvz:0,pt:t,wyaw,
    ttl:(t-m.t0)+SOFA_WAKE_SECS
   }
   st.live.set(m.id,updated)
   st.dirty=true
   notifyNear(world,cur.x,cur.z,{
    type:'meeting',id:m.id,kind:'sofa',op:'woke',by:0,
    text:meetingLine(updated,'woke'),sound:'splash',x:cur.x,z:cur.z
   })
   continue
  }

  // Check for any skiff (or ship) pushing the raft with its bow during normal rowing.
  let pushX=0,pushZ=0,pushV=0,pusher=null
  for(const p of world.active.values()){
   const pos=playerWaterPos(world,p)
   if(!pos)continue
   const [hx,hz]=helmOf(pos.yaw)
   const bowOff=pos.isShip?6.5:2.15
   const bowX=pos.x+hx*bowOff,bowZ=pos.z+hz*bowOff
   const reach=pos.isShip?4.8:SOFA_PUSH_RADIUS
   const bx=cur.x-bowX,bz=cur.z-bowZ
   const bowD=hypot(bx,bz)
   const cx=cur.x-pos.x,cz=cur.z-pos.z
   const cenD=hypot(cx,cz)
   if(bowD>reach&&cenD>(pos.isShip?9.5:4.2))continue

   const toD=cenD||1
   const tx=cx/toD,tz=cz/toD
   const fwdDot=hx*tx+hz*tz
   const effort=(pos.l||0)+(pos.r||0)
   const speed=pos.v||0
   const activeBow=(speed>.25&&fwdDot>.05)||(effort>.12&&bowD<reach&&fwdDot>-.1)
   if(!activeBow)continue

   // Blend boat heading with contact normal so steering the skiff steers the raft smoothly.
   let dx=hx*.62+tx*.38,dz=hz*.62+tz*.38
   const dl=hypot(dx,dz)||1
   dx/=dl;dz/=dl
   const v=min(4.6,max(1.5,max(speed,effort*2.4)*.92))
   if(v>pushV){pushV=v;pushX=dx;pushZ=dz;pusher=p}
  }

  if(!pusher)continue

  const step=pushV*dt
  let nx=cur.x+pushX*step,nz=cur.z+pushZ*step
  const chart=world.atlas
  if(reserveAt(nx,nz)||(chart&&chart.height(nx,nz)>.35)){
   nx=cur.x;nz=cur.z
  }
  const moved=hypot(nx-cur.x,nz-cur.z)
  const targetYaw=atan2(pushX,-pushZ)
  const nyaw=wrap(cur.yaw+wrap(targetYaw-cur.yaw)*min(1,dt*1.35))
  const pushed=(m.pushed||0)+moved
  const distShore=hypot((m.sx??nx)-nx,(m.sz??nz)-nz)
  const shallowHit=chart&&chart.height(nx,nz)>SOFA_SHORE_DEPTH&&pushed>=12
  const shoreHit=shallowHit||(distShore<=16&&pushed>=12)

  let stage=m.stage||0
  let state='pushed'
  let actAt=m.actAt
  let ttl=m.ttl
  let noteOp='',noteSound='',noteExtra=''

  if(shoreHit){
   stage=3;state='landed';actAt=t;ttl=(t-m.t0)+38
   noteOp='shore';noteSound='splash'
  }else if(stage===0&&pushed>=1.2){
   stage=1;actAt=t;ttl=max(m.ttl,(t-m.t0)+165)
   noteOp='start';noteSound='creak'
   noteExtra=compassOf((m.sx??nx)-nx,(m.sz??nz)-nz)
  }else if(stage===1&&(distShore<=m.sdist*.55||pushed>=m.sdist*.48)){
   stage=2;actAt=t
   noteOp='half';noteSound='creak'
  }

  const updated={
   ...m,
   state,stage,actAt,ttl,
   by:pusher.id,byName:pusher.name,
   x:+nx.toFixed(1),z:+nz.toFixed(1),
   px:+nx.toFixed(2),pz:+nz.toFixed(2),
   pvx:state==='landed'?0:+(pushX*pushV).toFixed(2),
   pvz:state==='landed'?0:+(pushZ*pushV).toFixed(2),
   pt:t,yaw:+nyaw.toFixed(3),
   pushed:+pushed.toFixed(1)
  }
  st.live.set(m.id,updated)
  meta.pushAt=t
  if(noteOp||t-meta.dirtyAt>=.12){
   st.dirty=true
   meta.dirtyAt=t
  }
  if(noteOp){
   notifyNear(world,nx,nz,{
    type:'meeting',id:m.id,kind:'sofa',op:noteOp,by:pusher.id,
    text:meetingLine(updated,noteOp,pusher.name,noteExtra),sound:noteSound,x:nx,z:nz
   })
  }
 }
}

function stepHatOwners(world,st,t){
 for(const m of st.live.values()){
  if(m.kind!=='hat'||m.state!=='seeking')continue
  if(t<(m.ownerAt??Infinity))continue
  // Bring the bareheaded owner rowing across the finder’s bow ~22 s after the hat was picked up!
  let anchor=null
  const finder=m.by&&world.active.get(m.by)
  if(finder)anchor=playerWaterPos(world,finder)
  if(!anchor){
   for(const p of world.active.values()){
    const pos=playerWaterPos(world,p)
    if(pos){anchor=pos;break}
   }
  }
  const bx=anchor?anchor.x:m.x,bz=anchor?anchor.z:m.z,byaw=anchor?anchor.yaw:m.yaw
  const [hx,hz]=helmOf(byaw)
  const rightX=-hz,rightZ=hx,side=m.side||1
  let ox=bx+hx*78-rightX*side*24,oz=bz+hz*78-rightZ*side*24
  let oyaw=atan2(rightX*side,-(rightZ*side))
  for(let k=0;k<8;k++){
   const dist=70+k*5
   const ang=(k%2?1:-1)*(k>>1)*.32
   const ca=cos(ang),sa=sin(ang)
   const fx=hx*ca-hz*sa,fz=hx*sa+hz*ca
   const tx=bx+fx*dist-rightX*side*18,tz=bz+fz*dist-rightZ*side*18
   if(openWaterSpot(world,tx,tz)&&openWaterSpot(world,tx+rightX*side*45,tz+rightZ*side*45)){
    ox=tx;oz=tz
    oyaw=atan2(rightX*side*.85+fx*.15,-(rightZ*side*.85+fz*.15))
    break
   }
  }
  const updated={
   ...m,state:'owner',ownerSpawnAt:t,
   ox:+ox.toFixed(1),oz:+oz.toFixed(1),oyaw:+wrap(oyaw).toFixed(3),
   x:+ox.toFixed(1),z:+oz.toFixed(1),
   ttl:max(m.ttl,(t-m.t0)+145)
  }
  st.live.set(m.id,updated)
  st.dirty=true
 }
}

function stepMooseSpace(world,st,t){
 for(const m of st.live.values()){
  if(m.kind!=='moose')continue
  if(m.turnAt&&(t-m.turnAt)<5.0)continue
  const cur=meetingAt(m,t)
  let crowd=null,bestD2=MOOSE_SPACE*MOOSE_SPACE
  for(const p of world.active.values()){
   const pos=playerWaterPos(world,p)
   if(!pos)continue
   const dx=pos.x-cur.x,dz=pos.z-cur.z,d2=dx*dx+dz*dz
   if(d2<bestD2){bestD2=d2;crowd=pos}
  }
  if(!crowd)continue
  // Boat crowded inside personal space (~8-9 m): moose calmly angles away without hurrying and snorts.
  const def=MEETING_KINDS.moose
  const rightX=cos(cur.yaw),rightZ=sin(cur.yaw)
  const boatSide=((crowd.x-cur.x)*rightX+(crowd.z-cur.z)*rightZ)>=0?1:-1
  const awayAngle=atan2(cur.x-crowd.x,-(cur.z-crowd.z))
  const dAway=wrap(awayAngle-cur.yaw)
  // Turn ~42-65 deg away from the crowding boat (preferring open water).
  const turnSign=abs(dAway)>.18?(dAway>0?1:-1):-boatSide
  let newYaw=wrap(cur.yaw+turnSign*max(.72,min(1.15,abs(dAway))))
  let nvx=sin(newYaw)*def.speed,nvz=-cos(newYaw)*def.speed
  if(!openWaterSpot(world,cur.x+nvx*28,cur.z+nvz*28)){
   const altYaw=wrap(cur.yaw-turnSign*.85)
   const avx=sin(altYaw)*def.speed,avz=-cos(altYaw)*def.speed
   if(openWaterSpot(world,cur.x+avx*28,cur.z+avz*28)){newYaw=altYaw;nvx=avx;nvz=avz}
  }
  const updated={
   ...m,
   px0:m.x0,pz0:m.z0,pvx:m.vx,pvz:m.vz,pyaw:cur.yaw,pt0:m.turnAt||m.t0,
   x0:+cur.x.toFixed(1),z0:+cur.z.toFixed(1),
   x:+cur.x.toFixed(1),z:+cur.z.toFixed(1),
   vx:+nvx.toFixed(3),vz:+nvz.toFixed(3),yaw:+newYaw.toFixed(3),
   turnAt:t,snortAt:t,side:boatSide
  }
  st.live.set(m.id,updated)
  st.dirty=true
  notifyNear(world,cur.x,cur.z,{
   type:'meeting',id:m.id,kind:'moose',op:'shy',
   text:'The bull moose snorts through the spray and angles calmly away, keeping a boat-length clear.',
   sound:'huff',x:cur.x,z:cur.z
  })
 }
}

// Only a working timber raft can tow breakfast. Keep the meeting on her
// actual stern even if the helmsman gives way to another ship.
function timberRaft(world,o){
 if(o?.k!=='raft'||o.own)return
 const v=world.w.province,d=wreck(v,'t'+o.id)
 if(d&&(d.sunk!=null||d.seized||d.plundered||world.w.time-d.hit<80))return
 const q=Object.assign(whereAt(o,world.w.time),v.yielding?.[o.id])
 if(!q.laid&&!q.gone)return q
}
function breakfast(world,x,z,t){
 let best,near=165
 for(const o of around(world.atlas,t,x,z,220)){
  const raft=timberRaft(world,o)
  if(!raft)continue
  const at=kettleAt(raft),d=hypot(x-at.x,z-at.z)
  if(d<near){near=d;best={...at,id:o.id,raft}}
 }
 return best
}
function followRaft(id,q,t){
 const {x,z,yaw,speed}=q
 return {raft:id,x0:x,z0:z,yaw,pt:t,vx:sin(yaw)*speed,vz:-cos(yaw)*speed}
}

// Put a sight just off the approaching bow, once per crossing per lake day.
const sights=Object.values(oddities)
function passingSight(world,st,boat,t){
 if(boat.v<=0)return
 const dx=sin(boat.yaw),dz=-cos(boat.yaw),x=boat.x+dx*265,z=boat.z+dz*265
 for(const q of sights){
  if(st.sights?.[q.id]>t)continue
  const across=max(0,abs(q.x-x)-(q.span||0))
  if(across**2+(q.z-z)**2>290**2)continue
  const offset=boat.isShip?17:6
  const cook=q.id==='breakfast'?breakfast(world,x,z,t):null
  if(q.id==='breakfast'&&!cook)continue
  const x0=cook?.x??x-dz*offset,z0=cook?.z??z+dx*offset
  if(nearStatic(st.grid,x0,z0)||!openWaterSpot(world,x0,z0)||!roomFor(world,x0,z0,openWaterSpot))continue
  if(world.w.fleet.enemies.some(e=>e.hp>0&&(e.x-x0)**2+(e.z-z0)**2<CLEAR_RADIUS**2))continue
  for(const m of st.live.values()){
   const a=meetingAt(m,t)
   if((a.x-x0)**2+(a.z-z0)**2<650**2)return
  }
  spawnWaterMeeting(world,boat,q.id,{x0,z0,yaw:boat.yaw,seed:0,cook})
  st.sights??={}
  st.sights[q.id]=t+DAY
  return
 }
}

export function tickWaterMeetings(world){
 tickShadows(world)
 const st=ensure(world),t=world.w.time
 // Fast check every tick ONLY when an active stateful meeting is live.
 if(st.live.size){
  stepRacingLoons(world,st,t)
  stepSofaRafts(world,st,t)
  stepHatOwners(world,st,t)
  stepMooseSpace(world,st,t)
  for(const m of st.live.values()){
   if(m.kind==='keel'||m.kind==='sturgeon')followBelow(world,st,m,t)
   if(m.kind==='boom')brushTimber(world,m,t)
   if(m.kind==='net')tendNet(world,st,m,t,notifyNear)
  }
 }
 const sec=floor(t)
 if(sec===st.lastSweep)return
 const dt=st.lastSweep<0?1:Math.min(5,Math.max(1,sec-st.lastSweep))
 st.lastSweep=sec

 // Expire finished meetings cleanly.
 for(const [id,m] of st.live){
  if(m.kind==='breakfast'&&t<m.t0+m.ttl){
   const q=timberRaft(world,boatById(world.atlas,m.raft))
   if(q)st.live.set(id,{...m,...followRaft(m.raft,q,t)})
   else st.live.delete(id)
   st.dirty=true
   continue
  }
  if(t>=m.t0+m.ttl){st.live.delete(id);st.meta.delete(id);st.dirty=true}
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
 for(const m of st.live.values())if(!oddities[m.kind])livePos.push(meetingAt(m,t))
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
  if(rec.quiet>=5&&t>=rec.coolUntil&&groupVessels.some(v=>shadow(world,v))){
   rec.coolUntil=t+COOL_MAX;rec.quiet=0
   continue
  }
  if(rec.quiet>=18&&rec.quiet-dt<18&&t>=rec.coolUntil&&st.sea(world.w,groupVessels[0].x,groupVessels[0].z)<=MAX_WAVE&&groupVessels.some(v=>below(world,v,st))){
   rec.coolUntil=t+COOL_MAX;rec.quiet=0
   continue
  }
  if(rec.quiet<QUIET_SECONDS||t<rec.coolUntil){
   if(rec.quiet>=20&&max(QUIET_SECONDS-rec.quiet,rec.coolUntil-t)>35)passingSight(world,st,groupVessels[0],t)
   continue
  }

  // Pick eligible kind (wave height <= 1.2 m unless stormSafe, never twice in a row).
  const lead=groupVessels[0]
  const seaH=st.sea(world.w,lead.x,lead.z)
  if(seaH>MAX_STORM_WAVE)continue
  const night=isMeetingNight(t)
  let kinds=ACTIVE_MEETING_KINDS.filter(k=>{
   const def=MEETING_KINDS[k]
   if(seaH>MAX_WAVE&&!def.stormSafe)return false
   if(def.nightOnly&&!night)return false
   if(k==='net'&&st.netAfter>t)return false
   if(hazards[k]&&!inSeason(k,lead,t))return false
   return true
  })
  if(!kinds.length)continue
  // Never spawn the same kind twice in a row for this group OR any player in it
  // (even across skiff/ship swaps, group expiry after shore stops, or prolonged storms).
  const avoid=new Set()
  if(rec.lastKind)avoid.add(rec.lastKind)
  for(const v of groupVessels)for(const p of v.members){
   const pk=st.playerLastKind.get(p.id)
   if(pk)avoid.add(pk)
  }
  let filtered=kinds.filter(k=>!avoid.has(k))
  // If a large group's members collectively saw every eligible kind, at minimum avoid rec.lastKind & lead's lastKind.
  if(!filtered.length&&groupVessels.length>1){
   const leadLast=lead.members[0]?st.playerLastKind.get(lead.members[0].id):''
   filtered=kinds.filter(k=>k!==rec.lastKind&&k!==leadLast)
  }
  if(!filtered.length)continue
  kinds=filtered

  // Try randomly chosen kind first; if placement requires shore (sofa) and we are mid-lake, fall back cleanly.
  let chosenKind='',placed=null
  const pool=kinds.slice()
  while(pool.length&&!placed){
   const idx=floor(st.rng()*pool.length)
   chosenKind=pool.splice(idx,1)[0]
   placed=pickPlacement(world,st,lead,chosenKind)
  }
  if(!placed)continue

  const m=spawnWaterMeeting(world,lead,chosenKind,placed)
  if(m){
   if(m.kind==='net')st.netAfter=t+DAY
   livePos.push(meetingAt(m,t))
   rec.quiet=0
   rec.coolUntil=t+COOL_MIN+st.rng()*(COOL_MAX-COOL_MIN)
   rec.lastKind=chosenKind
   for(const v of groupVessels)for(const p of v.members)st.playerLastKind.set(p.id,chosenKind)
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
 if(a.id.startsWith('sky.'))return tribute(world,p,a.id)
 const st=world.waterMeetings
 if(!st)return
 const m=st.live.get(a.id)
 if(m?.kind==='keel')return knockBack(world,p,m,a.food===true)
 if(!m)return
 const pos=playerWaterPos(world,p)
 if(!pos)return
 const t=world.w.time
 if(absent(world.w,'meeting.'+m.id)||!canMeetAction(m,pos,t,pos.isShip,p.id))return
 if(hazards[m.kind])return help(world,p,pos,m,st,notifyNear)

 const cur=meetingAt(m,t)
 const sight=oddities[m.kind]
 if(sight){
  if(m.kind==='breakfast'&&!timberRaft(world,boatById(world.atlas,m.raft)))return
  // A late tug must not pay the whole line back out again.
  const ttl=t-m.t0+40
  st.live.set(m.id,{...m,state:'acted',actAt:t,ttl:m.kind==='breakfast'?min(m.ttl,ttl):ttl})
  st.dirty=true
  notifyNear(world,cur.x,cur.z,{type:'meeting',id:m.id,kind:m.kind,op:'acted',by:p.id,
   text:sight.reply,sound:sight.sound,x:cur.x,z:cur.z},140)
  return
 }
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
  return
 }

 if(m.kind==='sofa'){
  // Optional sleepy hail hint; leaves state 'idle' so bow-pushing works seamlessly.
  const dir=compassOf((m.sx??cur.x)-cur.x,(m.sz??cur.z)-cur.z)
  const updated={...m,hailed:true}
  st.live.set(m.id,updated)
  st.dirty=true
  notifyNear(world,cur.x,cur.z,{
   type:'meeting',id:m.id,kind:'sofa',op:'hail',by:p.id,
   text:meetingLine(updated,'hail',p.name,dir),sound:'huff',x:cur.x,z:cur.z
  })
  return
 }

 if(m.kind==='mailbox'){
  const updated={
   ...m,state:'acted',actAt:t,by:p.id,byName:p.name,
   x:+cur.x.toFixed(1),z:+cur.z.toFixed(1),
   ttl:max(m.ttl,(t-m.t0)+38)
  }
  st.live.set(m.id,updated)
  st.dirty=true
  notifyNear(world,cur.x,cur.z,{
   type:'meeting',id:m.id,kind:'mailbox',op:'acted',by:p.id,
   text:meetingLine(updated,'acted',p.name),sound:MEETING_KINDS.mailbox.sound,x:cur.x,z:cur.z
  })
  return
 }

 if(m.kind==='hat'){
  if(m.state==='idle'){
   const updated={
    ...m,state:'seeking',actAt:t,ownerAt:t+HAT_OWNER_DELAY,
    by:p.id,byName:p.name,
    x:+cur.x.toFixed(1),z:+cur.z.toFixed(1),
    ttl:max(m.ttl,(t-m.t0)+HAT_OWNER_DELAY+165)
   }
   st.live.set(m.id,updated)
   st.dirty=true
   notifyNear(world,cur.x,cur.z,{
    type:'meeting',id:m.id,kind:'hat',op:'picked',by:p.id,
    text:meetingLine(updated,'picked',p.name),sound:'splash',x:cur.x,z:cur.z
   })
   return
  }
  if(m.state==='owner'){
   const updated={
    ...m,state:'returned',actAt:t,by:p.id,byName:p.name,
    rx:+cur.x.toFixed(1),rz:+cur.z.toFixed(1),ryaw:+cur.yaw.toFixed(3),
    x:+cur.x.toFixed(1),z:+cur.z.toFixed(1),
    ttl:(t-m.t0)+34
   }
   st.live.set(m.id,updated)
   st.dirty=true
   notifyNear(world,cur.x,cur.z,{
    type:'meeting',id:m.id,kind:'hat',op:'returned',by:p.id,
    text:meetingLine(updated,'returned',p.name),sound:'creak',x:cur.x,z:cur.z
   })
   return
  }
 }

 if(m.kind==='mist'){
  const updated={
   ...m,state:'acted',actAt:t,by:p.id,byName:p.name,
   x:+cur.x.toFixed(1),z:+cur.z.toFixed(1),
   ttl:(t-m.t0)+14
  }
  st.live.set(m.id,updated)
  st.dirty=true
  notifyNear(world,cur.x,cur.z,{
   type:'meeting',id:m.id,kind:'mist',op:'acted',by:p.id,
   text:meetingLine(updated,'acted',p.name),sound:MEETING_KINDS.mist.sound,x:cur.x,z:cur.z
  })
  return
 }
 if(m.kind==='lanterns'){
  const updated={
   ...m,state:'acted',actAt:t,by:p.id,byName:p.name,
   x:+cur.x.toFixed(1),z:+cur.z.toFixed(1),
   ttl:max(m.ttl,(t-m.t0)+45)
  }
  st.live.set(m.id,updated)
  st.dirty=true
  notifyNear(world,cur.x,cur.z,{
   type:'meeting',id:m.id,kind:'lanterns',op:'acted',by:p.id,
   text:meetingLine(updated,'acted',p.name),sound:MEETING_KINDS.lanterns.sound,x:cur.x,z:cur.z
  })
  return
 }

 if(m.kind==='tearaft'){
  const rightX=cos(cur.yaw),rightZ=sin(cur.yaw)
  const side=((pos.x-cur.x)*rightX+(pos.z-cur.z)*rightZ)>=0?1:-1
  const sideWord=side>0?'starboard':'port'
  if(m.state==='idle'){
   const updated={
    ...m,state:'holding',holdAt:t,holdBy:p.id,holdByName:p.name,holdSide:side,
    x:+cur.x.toFixed(1),z:+cur.z.toFixed(1),
    ttl:max(m.ttl,(t-m.t0)+95)
   }
   st.live.set(m.id,updated)
   st.dirty=true
   notifyNear(world,cur.x,cur.z,{
    type:'meeting',id:m.id,kind:'tearaft',op:'holding',by:p.id,side,
    text:meetingLine(updated,'holding',p.name,sideWord),sound:'creak',x:cur.x,z:cur.z
   })
   return
  }
  if(m.state==='holding'){
   if(p.id!==m.holdBy){
    // Second player in a second boat steadies the far side: dead-level two-boat pour!
    const updated={
     ...m,state:'poured',actAt:t,by:m.holdBy,byName:m.holdByName,by2:p.id,by2Name:p.name,
     x:+cur.x.toFixed(1),z:+cur.z.toFixed(1),
     ttl:max(m.ttl,(t-m.t0)+40)
    }
    st.live.set(m.id,updated)
    st.dirty=true
    const p1=world.active.get(m.holdBy)
    if(p1&&p1.hp>0)p1.hp=min(100,p1.hp+15)
    if(p.hp>0)p.hp=min(100,p.hp+15)
    notifyNear(world,cur.x,cur.z,{
     type:'meeting',id:m.id,kind:'tearaft',op:'poured',by:p.id,
     text:meetingLine(updated,'poured',p.name),sound:MEETING_KINDS.tearaft.sound,x:cur.x,z:cur.z
    })
    return
   }
   if((t-(m.holdAt||0))>=TEARAFT_SOLO_DELAY){
    // Solo fallback pour: comical tilted half-cup!
    const updated={
     ...m,state:'solo',actAt:t,by:p.id,byName:p.name,
     x:+cur.x.toFixed(1),z:+cur.z.toFixed(1),
     ttl:max(m.ttl,(t-m.t0)+36)
    }
    st.live.set(m.id,updated)
    st.dirty=true
    if(p.hp>0)p.hp=min(100,p.hp+8)
    notifyNear(world,cur.x,cur.z,{
     type:'meeting',id:m.id,kind:'tearaft',op:'solo',by:p.id,
     text:meetingLine(updated,'solo',p.name),sound:'splash',x:cur.x,z:cur.z
    })
    return
   }
  }
  return
 }

 if(m.kind==='beaver'){
  const updated={
   ...m,state:'acted',actAt:t,by:p.id,byName:p.name,
   x:+cur.x.toFixed(1),z:+cur.z.toFixed(1),
   ttl:max(m.ttl,(t-m.t0)+38)
  }
  st.live.set(m.id,updated)
  st.dirty=true
  notifyNear(world,cur.x,cur.z,{
   type:'meeting',id:m.id,kind:'beaver',op:'acted',by:p.id,
   text:meetingLine(updated,'acted',p.name),sound:MEETING_KINDS.beaver.sound,x:cur.x,z:cur.z
  })
  return
 }

 if(m.kind==='kite'){
  const updated={
   ...m,state:'acted',actAt:t,by:p.id,byName:p.name,
   x:+cur.x.toFixed(1),z:+cur.z.toFixed(1),
   ttl:max(m.ttl,(t-m.t0)+45)
  }
  st.live.set(m.id,updated)
  st.dirty=true
  notifyNear(world,cur.x,cur.z,{
   type:'meeting',id:m.id,kind:'kite',op:'acted',by:p.id,
   text:meetingLine(updated,'acted',p.name),sound:MEETING_KINDS.kite.sound,x:cur.x,z:cur.z
  })
  return
 }
}
