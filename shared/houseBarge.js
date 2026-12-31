import {floatingPose} from './floatingDeck.js'
import {registerMovingSite,movingToLocal,movingToWorld} from './movingSites.js'

const {abs,min,max,cos,sin,atan2,PI}=Math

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

const houseBargeCraft=registerMovingSite({
 id:HOUSE_BARGE_ID,
 label:'the Floating Farmhouse',
 crawler:true,
 reach:30,
 trackRadius:HOUSE_BARGE_TRACK_R+80,
 pose:houseBargePose,
 // Covers: port/starboard boarding skirts, main scow deck, front & back porch steps,
 // veranda, enterable farmhouse kitchen & parlour interior, and the steam launch deck ahead!
 localFloor(lx,lz,y,step,fy){
  const ax=abs(lx)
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
 },
 // Overhead check: roof & ceiling at y = 4.22 m allow comfortable walking inside the kitchen
 // while preventing stepping directly through the house roof from outside.
 localOver(lx,lz,lo,hi,fy){
  if(abs(lx)<=3.75&&lz>=-5.65&&lz<=5.20){
   const ceil=4.22+fy
   if(ceil>lo&&ceil<hi)return true
  }
  return false
 },
 syncStep:1.25,
 syncTol:1.25,
 syncSnap:true,
 recover:{lxMin:-6.8,lxMax:6.8,lzMin:-10.0,lzMax:25.8,step:1.65},
 reconnect:{lxMin:-6.4,lxMax:6.4,lzMin:-9.4,lzMax:25.2,defaultLx:0,defaultLz:5.8,defaultY:HOUSE_DECK_Y,step:2.0},
 tie:{maxRange:18,lxMax:11.0,lzMax:9.5,tieLx:7.75,lzClamp:4.8,defaultLyaw:PI}
})

export const houseBargeToLocal=movingToLocal
export const houseBargeToWorld=movingToWorld
export const houseBargeWaveAt=houseBargeCraft.waveAt
export const houseBargeFloor=houseBargeCraft.floor
export const houseBargeOver=houseBargeCraft.over
export const carryOnHouseBarge=houseBargeCraft.carry
export const syncHouseBargeRide=houseBargeCraft.sync
export const reconnectOnHouseBarge=houseBargeCraft.reconnect
export const houseBargeTieSpot=houseBargeCraft.tieSpot
export const tieSkiffToHouseBarge=houseBargeCraft.tieSkiff
export const carrySkiffOnHouseBarge=houseBargeCraft.carrySkiff

// Buoy stations marking the two turnaround ends of the open-water crossing oval.
export const HOUSE_BARGE_BUOYS=[
 {x:HOUSE_BARGE_CX,z:HOUSE_BARGE_CZ-HOUSE_BARGE_HALF_Z-HOUSE_BARGE_TURN_R,label:'NORTH TURN'},
 {x:HOUSE_BARGE_CX,z:HOUSE_BARGE_CZ+HOUSE_BARGE_HALF_Z+HOUSE_BARGE_TURN_R,label:'SOUTH TURN'}
]
