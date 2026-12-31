import {floatingPose} from './floatingDeck.js'

const {abs,min,max,hypot,cos,sin,atan2,PI}=Math

// The Floating Farmhouse ("No. 14 Concession Road, In Transit"):
// A complete two-storey Ontario clapboard farmhouse cribbed onto a broad 19 m timber scow
// with picket fence, rural mailbox, flapping clothesline, and smoking brick chimney,
// towed continuously forward along a 2.7 km deep open-water oval beside the main Ash-Kiln
// steamer lane by a straining 9 m steam launch ("La Petite Puissance").
export const HOUSE_BARGE_ID='house-barge'
export const HOUSE_BARGE_CX=7200
export const HOUSE_BARGE_CZ=-2800
export const HOUSE_BARGE_TURN_R=130   // smooth 130 m radius U-turns (always tows forward!)
export const HOUSE_BARGE_HALF_Z=470   // 940 m N-S straight legs (total oval 1200 m x 260 m)
export const HOUSE_BARGE_TRACK_R=720  // generous bounding radius around (CX, CZ)
export const HOUSE_BARGE_SPEED=1.55   // m/s (~3.0 kt: brisk from a ship, easy to board by skiff)

// Hull, house, porch, and steam-launch geometry shared by collision, walking, and WebGPU art.
export const HOUSE_SCOW_W=11.2        // scow deck beam (-5.6..+5.6 m)
export const HOUSE_SCOW_L=19.2        // scow deck length (-9.6..+9.6 m)
export const HOUSE_SKIRT_Y=.56        // low port/starboard boarding stage above waterline
export const HOUSE_DECK_Y=1.08        // main scow deck height above waterline
export const HOUSE_FLOOR_Y=1.56       // cribbed farmhouse interior & veranda floor height
export const HOUSE_TUG_Z=21.0         // centre of straining steam launch ahead on towline
export const HOUSE_TUG_L=8.8          // launch length (+16.6..+25.4 m)
export const HOUSE_TUG_W=3.4          // launch beam (-1.7..+1.7 m)
export const HOUSE_TUG_Y=.88          // launch deck height above waterline

const LEG_LEN=HOUSE_BARGE_HALF_Z*2
const ARC_LEN=PI*HOUSE_BARGE_TURN_R
export const HOUSE_BARGE_PERIM=2*LEG_LEN+2*ARC_LEN
export const HOUSE_BARGE_CYCLE_SECS=HOUSE_BARGE_PERIM/HOUSE_BARGE_SPEED

// Phase offset so at t = 600 (10:00 AM morning) the farmhouse & tug are cruising steadily
// NORTH along the west leg (x = 7070, z = -2800, yaw = PI), 260 m east of the Ash-Kiln lane,
// bathed in clean three-quarter morning sun.
const START_OFFSET=(HOUSE_BARGE_HALF_Z/HOUSE_BARGE_SPEED)-600

const BARGE_SPEC={
 id:HOUSE_BARGE_ID,x:HOUSE_BARGE_CX,z:HOUSE_BARGE_CZ,yaw:0,
 L:28,B:HOUSE_SCOW_W,floor:0,heave:.78,tilt:.52
}
function deckSpec(x,z,yaw){
 BARGE_SPEC.x=x;BARGE_SPEC.z=z;BARGE_SPEC.yaw=yaw
 return BARGE_SPEC
}

// Evaluate position (x, z), tangent heading yaw (local +Z = bow/tug forward), and velocity (vx, vz)
// along the C1-smooth closed clockwise stadium oval.
export function houseBargeTrack(sRaw){
 const s=((sRaw%HOUSE_BARGE_PERIM)+HOUSE_BARGE_PERIM)%HOUSE_BARGE_PERIM
 const R=HOUSE_BARGE_TURN_R,H=HOUSE_BARGE_HALF_Z
 let x,z,dx,dz
 if(s<LEG_LEN){
  // Leg 0: West straight heading North (-Z), closest to Ash-Kiln steamer lane
  x=HOUSE_BARGE_CX-R
  z=HOUSE_BARGE_CZ+H-s
  dx=0;dz=-1
 }else if(s<LEG_LEN+ARC_LEN){
  // Arc 1: North semicircular turn clockwise from West -> North -> East
  const a=PI-(s-LEG_LEN)/R
  x=HOUSE_BARGE_CX+cos(a)*R
  z=HOUSE_BARGE_CZ-H-sin(a)*R
  dx=sin(a);dz=-cos(a)
 }else if(s<2*LEG_LEN+ARC_LEN){
  // Leg 2: East straight heading South (+Z)
  const u=s-LEG_LEN-ARC_LEN
  x=HOUSE_BARGE_CX+R
  z=HOUSE_BARGE_CZ-H+u
  dx=0;dz=1
 }else{
  // Arc 3: South semicircular turn clockwise from East -> South -> West
  const a=-(s-2*LEG_LEN-ARC_LEN)/R
  x=HOUSE_BARGE_CX+cos(a)*R
  z=HOUSE_BARGE_CZ+H-sin(a)*R
  dx=sin(a);dz=-cos(a)
 }
 // Local +Z maps to (-sin(yaw), cos(yaw)) in world space (matches src/sites.js & shared/population.js)
 const yaw=atan2(-dx,dz)
 return {x,z,yaw,dx,dz,s}
}

export function houseBargePose(time,state){
 const t=Number.isFinite(time)?time:0
 const dist=(t+START_OFFSET)*HOUSE_BARGE_SPEED
 const tr=houseBargeTrack(dist)
 const fp=floatingPose(deckSpec(tr.x,tr.z,tr.yaw),t)
 const fullSteam=state?.['house-barge.fullSteam']
 const steaming=!!(fullSteam&&t>=fullSteam.at&&t<fullSteam.until)
 return {
  x:tr.x,
  z:tr.z,
  y:fp.y,
  yaw:tr.yaw,
  pitch:fp.pitch,
  roll:fp.roll,
  vx:tr.dx*HOUSE_BARGE_SPEED,
  vz:tr.dz*HOUSE_BARGE_SPEED,
  dist,
  steaming
 }
}

export function houseBargeToLocal(x,z,pose){
 const dx=x-pose.x,dz=z-pose.z
 const c=cos(pose.yaw),s=sin(pose.yaw)
 return {lx:c*dx+s*dz,lz:-s*dx+c*dz}
}

export function houseBargeToWorld(lx,lz,pose){
 const c=cos(pose.yaw),s=sin(pose.yaw)
 return {x:pose.x+c*lx-s*lz,z:pose.z+s*lx+c*lz}
}

export function houseBargeWaveAt(lx,lz,time,pose){
 const p=pose||houseBargePose(time)
 return p.y+lx*sin(p.roll)*cos(p.pitch)-lz*sin(p.pitch)
}

// Walkable & boardable floor heights in world (x, z) for a walker currently at height y.
// Covers: port/starboard boarding skirts, main scow deck, front & back porch steps,
// veranda, enterable farmhouse kitchen & parlour interior, and the steam launch deck ahead!
export function houseBargeFloor(x,z,y,step=.62,time,state){
 if(time==null||!Number.isFinite(time))return -Infinity
 const pose=houseBargePose(time,state)
 if(hypot(x-pose.x,z-pose.z)>30)return -Infinity
 const {lx,lz}=houseBargeToLocal(x,z,pose)
 const ax=abs(lx)
 const fy=houseBargeWaveAt(lx,lz,time,pose)
 let best=-Infinity
 const tryH=h=>{if(h<=y+step&&h>best)best=h}

 // 1. Low port & starboard timber boarding stages (y = 0.56 m + wave heave)
 if(ax>=5.45&&ax<=6.65&&lz>=-5.6&&lz<=5.6)tryH(HOUSE_SKIRT_Y+fy)
 // 2. Main scow timber deck (y = 1.08 m + wave heave)
 if(ax<=5.72&&lz>=-9.65&&lz<=9.65)tryH(HOUSE_DECK_Y+fy)
 // 3. Front porch steps (lz = +5.15..+6.45, ramps smoothly 1.08 -> 1.56 m)
 if(ax<=1.65&&lz>=5.05&&lz<=6.45){
  const u=max(0,min(1,(6.45-lz)/1.40))
  tryH(HOUSE_DECK_Y+(HOUSE_FLOOR_Y-HOUSE_DECK_Y)*u+fy)
 }
 // 4. Front veranda + enterable farmhouse interior kitchen & parlour (y = 1.56 m + wave heave)
 if(ax<=3.68&&lz>=-5.65&&lz<=5.18)tryH(HOUSE_FLOOR_Y+fy)
 // 5. Back porch steps (lz = -6.85..-5.55, ramps smoothly 1.56 -> 1.08 m)
 if(ax<=1.55&&lz>=-6.90&&lz<=-5.50){
  const u=max(0,min(1,(lz+6.90)/1.40))
  tryH(HOUSE_DECK_Y+(HOUSE_FLOOR_Y-HOUSE_DECK_Y)*u+fy)
 }
 // 6. Straining steam launch "La Petite Puissance" deck ahead on towline (y = 0.88 m + wave heave)
 if(ax<=1.85&&lz>=16.5&&lz<=25.4)tryH(HOUSE_TUG_Y+fy)

 return best
}

// Overhead check: roof & ceiling at y = 4.25 m allow comfortable walking inside the kitchen (head ~3.26 m)
// while preventing stepping directly through the house roof from outside.
export function houseBargeOver(x,z,lo,hi,time,state){
 if(time==null||!Number.isFinite(time))return false
 const pose=houseBargePose(time,state)
 if(hypot(x-pose.x,z-pose.z)>30)return false
 const {lx,lz}=houseBargeToLocal(x,z,pose)
 const fy=houseBargeWaveAt(lx,lz,time,pose)
 // Farmhouse ground-floor ceiling soffit (4.22 m)
 if(abs(lx)<=3.75&&lz>=-5.65&&lz<=5.20){
  const ceil=4.22+fy
  if(ceil>lo&&ceil<hi)return true
 }
 return false
}

// Carry a walking or standing player smoothly with the moving Floating Farmhouse & steam launch.
export function carryOnHouseBarge(q,time,state){
 if(!q||time==null||!Number.isFinite(time)||q.swim||q.aboard||q.air||q.deck||q.row){
  if(q?.rideSite?.id===HOUSE_BARGE_ID)delete q.rideSite
  return false
 }
 const pose=houseBargePose(time,state)
 if(q.rideSite?.id===HOUSE_BARGE_ID){
  const prevT=q.rideSite.t
  if(prevT!=null&&prevT!==time){
   const prev=houseBargePose(prevT,state)
   const loc=houseBargeToLocal(q.x,q.z,prev)
   const moved=houseBargeToWorld(loc.lx,loc.lz,pose)
   q.x=moved.x;q.z=moved.z
   const dyaw=pose.yaw-prev.yaw
   if(abs(dyaw)>1e-6&&Number.isFinite(q.yaw))q.yaw+=dyaw
  }
  const h=houseBargeFloor(q.x,q.z,q.y,1.35,time,state)
  if(h>-Infinity&&abs(h-q.y)<1.45){
   q.y=h
   const loc=houseBargeToLocal(q.x,q.z,pose)
   q.rideSite={id:HOUSE_BARGE_ID,lx:loc.lx,lz:loc.lz,yOff:q.y-pose.y,t:time}
   return true
  }
  if(q.rideSite.lx!=null&&q.rideSite.lz!=null&&abs(q.rideSite.lx)<=6.8&&q.rideSite.lz>=-10.0&&q.rideSite.lz<=25.8){
   const w=houseBargeToWorld(q.rideSite.lx,q.rideSite.lz,pose)
   const fh=houseBargeFloor(w.x,w.z,q.y,1.65,time,state)
   if(fh>-Infinity){
    q.x=w.x;q.z=w.z;q.y=fh
    q.rideSite={id:HOUSE_BARGE_ID,lx:q.rideSite.lx,lz:q.rideSite.lz,yOff:q.y-pose.y,t:time}
    return true
   }
  }
  delete q.rideSite
  return false
 }
 if(hypot(q.x-pose.x,q.z-pose.z)>30)return false
 const h=houseBargeFloor(q.x,q.z,q.y,1.25,time,state)
 if(h>-Infinity&&abs(h-q.y)<1.25){
  q.y=h
  const loc=houseBargeToLocal(q.x,q.z,pose)
  q.rideSite={id:HOUSE_BARGE_ID,lx:loc.lx,lz:loc.lz,yOff:q.y-pose.y,t:time}
  return true
 }
 return false
}

export function syncHouseBargeRide(q,time,state){
 if(!q||time==null||!Number.isFinite(time)||q.swim||q.aboard||q.air||q.deck||q.row){
  if(q?.rideSite?.id===HOUSE_BARGE_ID)delete q.rideSite
  return false
 }
 const pose=houseBargePose(time,state)
 const h=houseBargeFloor(q.x,q.z,q.y,1.25,time,state)
 if(h>-Infinity&&abs(h-q.y)<1.25){
  q.y=h
  const loc=houseBargeToLocal(q.x,q.z,pose)
  q.rideSite={id:HOUSE_BARGE_ID,lx:loc.lx,lz:loc.lz,yOff:q.y-pose.y,t:time}
  return true
 }
 if(q.rideSite?.id===HOUSE_BARGE_ID)delete q.rideSite
 return false
}

export function reconnectOnHouseBarge(q,time,state){
 if(!q||q.rideSite?.id!==HOUSE_BARGE_ID||time==null||!Number.isFinite(time))return false
 const pose=houseBargePose(time,state)
 const lx=max(-6.4,min(6.4,q.rideSite.lx??0))
 const lz=max(-9.4,min(25.2,q.rideSite.lz??5.8))
 const w=houseBargeToWorld(lx,lz,pose)
 q.x=w.x;q.z=w.z
 const h=houseBargeFloor(q.x,q.z,(q.rideSite.yOff??HOUSE_DECK_Y)+pose.y,2.0,time,state)
 q.y=h>-Infinity?h:HOUSE_DECK_Y+houseBargeWaveAt(lx,lz,time,pose)
 q.swim=false
 q.rideSite={id:HOUSE_BARGE_ID,lx,lz,yOff:q.y-pose.y,t:time}
 return true
}

// Skiff tying alongside the moving scow boarding stage so players can pull up and board cleanly!
export function houseBargeTieSpot(s,time,state){
 if(!s||time==null||!Number.isFinite(time))return null
 const pose=houseBargePose(time,state)
 if(hypot(s.x-pose.x,s.z-pose.z)>18)return null
 const {lx,lz}=houseBargeToLocal(s.x,s.z,pose)
 if(abs(lx)>11.0||abs(lz)>9.5)return null
 const side=lx<0?-1:1
 return {
  site:HOUSE_BARGE_ID,
  lx:side*7.75,
  lz:max(-4.8,min(4.8,lz)),
  side
 }
}

export function tieSkiffToHouseBarge(s,time,state){
 const spot=houseBargeTieSpot(s,time,state)
 if(!spot)return false
 s.tied=spot
 carrySkiffOnHouseBarge(s,time,state)
 return true
}

export function carrySkiffOnHouseBarge(s,time,state){
 if(!s||s.tied?.site!==HOUSE_BARGE_ID||time==null||!Number.isFinite(time))return false
 const pose=houseBargePose(time,state)
 const w=houseBargeToWorld(s.tied.lx,s.tied.lz,pose)
 s.x=w.x;s.z=w.z
 s.y=houseBargeWaveAt(s.tied.lx,s.tied.lz,time,pose)
 s.yaw=pose.yaw+PI // bow aligned with forward travel
 s.v=0;s.l=0;s.r=0;s.at=time
 return true
}

// Buoy stations marking the two turnaround ends of the open-water crossing oval.
export const HOUSE_BARGE_BUOYS=[
 {x:HOUSE_BARGE_CX,z:HOUSE_BARGE_CZ-HOUSE_BARGE_HALF_Z-HOUSE_BARGE_TURN_R,label:'NORTH TURN'},
 {x:HOUSE_BARGE_CX,z:HOUSE_BARGE_CZ+HOUSE_BARGE_HALF_Z+HOUSE_BARGE_TURN_R,label:'SOUTH TURN'}
]
