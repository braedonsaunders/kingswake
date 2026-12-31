import {floatingPose} from './floatingDeck.js'
import {registerMovingSite,shuttleLegProfile} from './movingSites.js'

const {abs,min,max}=Math

// West Arm Cable Ferry ("La Traversière du Bras-Ouest"):
// A working timber-and-iron cable ferry shuttling continuously across the
// 76.4 m deep narrows of the West Arm along z = 1390 between the West Bank
// Ferry Hamlet (x = -33908) and the East Bank Landing (x = -33785).
export const FERRY_ID='west-arm-ferry'
export const FERRY_ORIGIN_X=-33908
export const FERRY_ORIGIN_Z=1390
export const FERRY_Z=1390

// Slipway geometry in world X (both slipways sit at FERRY_DECK_Y = 0.80 m at their water lips).
export const FERRY_DECK_Y=.80
export const FERRY_WEST_SHORE_X=-33905.2 // h ~ +1.36 m on dry West Bank
export const FERRY_WEST_SHORE_Y=1.38
export const FERRY_WEST_FLAT_X=-33899.2  // ramp meets level crib pier
export const FERRY_WEST_LIP_X=-33889.0   // water lip of West Crib Slipway

export const FERRY_EAST_LIP_X=-33797.0   // water lip of East Crib Slipway
export const FERRY_EAST_FLAT_X=-33790.5  // level crib pier meets East Bank ramp
export const FERRY_EAST_SHORE_X=-33784.8 // h ~ +2.10 m on dry East Bank
export const FERRY_EAST_SHORE_Y=2.12
export const FERRY_SLIP_HALF_Z=3.20

// Moving scow hull & ramp dimensions (double-ended along X, beam along Z).
export const FERRY_X_WEST=-33881.2       // scow centre when docked at West Slipway
export const FERRY_X_EAST=-33804.8       // scow centre when docked at East Slipway
export const FERRY_SPAN=FERRY_X_EAST-FERRY_X_WEST // 76.4 m open-water shuttle
export const FERRY_HALF_L=6.40           // 12.8 m deck length
export const FERRY_HALF_B=3.05           // 6.1 m deck beam
export const FERRY_RAMP_LEN=1.85         // hinged timber drop-ramp length at each end
export const FERRY_RAMP_HALF_Z=2.35      // drop-ramp width (4.7 m)

// Schedule (deterministic world-clock shuttle: brisk 28.4 s crossing, 16 s dock dwell).
export const FERRY_SPEED=3.20            // m/s (~6.2 kt)
export const FERRY_RAMP_SECS=4.5         // C1 ease-in / ease-out at each berth
export const FERRY_PAUSE_SECS=16.0       // docked dwell (13.5 s ramp flat, 2.5 s ramp crank)
export const FERRY_RAMP_MOVE_SECS=2.4    // seconds to lower/raise hinged drop-ramp
export const FERRY_SHEAVE_R=.42          // cast-iron cable guide-sheave radius

const ACCEL_DIST=FERRY_SPEED*FERRY_RAMP_SECS*.5 // 7.2 m
const CRUISE_DIST=FERRY_SPAN-2*ACCEL_DIST       // 62.0 m
const CRUISE_SECS=CRUISE_DIST/FERRY_SPEED       // 19.375 s
const LEG_SPEC={pause:FERRY_PAUSE_SECS,ramp:FERRY_RAMP_SECS,speed:FERRY_SPEED,span:FERRY_SPAN}
export const FERRY_CROSS_SECS=2*FERRY_RAMP_SECS+CRUISE_SECS // 28.375 s
export const FERRY_LEG_SECS=FERRY_PAUSE_SECS+FERRY_CROSS_SECS // 44.375 s
export const FERRY_CYCLE_SECS=FERRY_LEG_SECS*2  // 88.75 s

// Phase offset so at t = 600 the ferry sits freshly docked at the West Slipway (ramp down!),
// ready to board right in front of arriving players before casting off across the narrows.
const START_OFFSET=FERRY_CYCLE_SECS-(600%FERRY_CYCLE_SECS)+4.0

const smooth01=k=>{
 const c=max(0,min(1,k))
 return c*c*(3-2*c)
}

// Gentle sheltered-narrows heave & roll (subdued near piers so boarding is rock-steady).
const FERRY_SPEC={id:FERRY_ID,x:FERRY_X_WEST,z:FERRY_Z,yaw:0,L:FERRY_HALF_L*2,B:FERRY_HALF_B*2,floor:0,heave:.45,tilt:.55}
function deckSpec(x){
 FERRY_SPEC.x=x
 return FERRY_SPEC
}

export function westArmFerryPose(time){
 const t=Number.isFinite(time)?time:0
 const shifted=t+START_OFFSET
 const cycles=Math.floor(shifted/FERRY_CYCLE_SECS)
 const inCycle=shifted-cycles*FERRY_CYCLE_SECS
 const leg=inCycle<FERRY_LEG_SECS?0:1 // 0 = West->East, 1 = East->West
 const inLeg=leg===0?inCycle:inCycle-FERRY_LEG_SECS
 const prof=shuttleLegProfile(inLeg,LEG_SPEC)
 const dir=leg===0?1:-1
 const x=leg===0?FERRY_X_WEST+prof.d:FERRY_X_EAST-prof.d
 const vx=dir*prof.v
 const uSpan=(x-FERRY_X_WEST)/FERRY_SPAN // 0 at West Slipway, 1 at East Slipway
 const docked=inLeg<FERRY_PAUSE_SECS
 const atWest=docked&&leg===0
 const atEast=docked&&leg===1

 // Ramp openness (1 = flat down onto slipway, 0 = raised 38 deg for open-water crossing).
 let westRamp=0,eastRamp=0
 if(atWest){
  if(inLeg<FERRY_RAMP_MOVE_SECS)westRamp=smooth01(inLeg/FERRY_RAMP_MOVE_SECS)
  else if(inLeg>FERRY_PAUSE_SECS-FERRY_RAMP_MOVE_SECS)westRamp=smooth01((FERRY_PAUSE_SECS-inLeg)/FERRY_RAMP_MOVE_SECS)
  else westRamp=1
 }else if(atEast){
  if(inLeg<FERRY_RAMP_MOVE_SECS)eastRamp=smooth01(inLeg/FERRY_RAMP_MOVE_SECS)
  else if(inLeg>FERRY_PAUSE_SECS-FERRY_RAMP_MOVE_SECS)eastRamp=smooth01((FERRY_PAUSE_SECS-inLeg)/FERRY_RAMP_MOVE_SECS)
  else eastRamp=1
 }

 // Damp wave heave smoothly near either slipway so the lowered ramp kisses the crib pier cleanly.
 const openK=smooth01(min(uSpan,1-uSpan)*6.5)
 const fp=floatingPose(deckSpec(x),t)
 const y=fp.y*openK
 const pitch=fp.pitch*openK
 const roll=fp.roll*openK

 const signedTravel=x-FERRY_X_WEST
 const sheaveAngle=signedTravel/FERRY_SHEAVE_R
 const phase=atWest?'west':atEast?'east':leg===0?'eastbound':'westbound'
 const departIn=docked?max(0,FERRY_PAUSE_SECS-inLeg):0
 const arriveIn=docked?0:max(0,FERRY_LEG_SECS-inLeg)

 return {
  x,
  y,
  z:FERRY_Z,
  yaw:0,
  pitch,
  roll,
  vx,
  dir,
  leg,
  uSpan,
  docked,
  atWest,
  atEast,
  phase,
  westRamp,
  eastRamp,
  sheaveAngle,
  signedTravel,
  departIn,
  arriveIn
 }
}

// Static slipway heights on West and East banks (always walkable dry over the shoreline & cribs).
export function westArmSlipwayFloor(x,z){
 const az=abs(z-FERRY_Z)
 if(az>FERRY_SLIP_HALF_Z)return -Infinity
 // West Bank Slipway: dry shore apron (-33905.2 -> -33899.2) + level timber crib (-33899.2 -> -33888.8)
 if(x>=FERRY_WEST_SHORE_X-.35&&x<=FERRY_WEST_LIP_X+.25){
  if(x<=FERRY_WEST_FLAT_X){
   const k=max(0,min(1,(x-FERRY_WEST_SHORE_X)/(FERRY_WEST_FLAT_X-FERRY_WEST_SHORE_X)))
   return FERRY_WEST_SHORE_Y+(FERRY_DECK_Y-FERRY_WEST_SHORE_Y)*k
  }
  return FERRY_DECK_Y
 }
 // East Bank Slipway: level timber crib (-33797.2 -> -33790.5) + dry shore ramp (-33790.5 -> -33784.5)
 if(x>=FERRY_EAST_LIP_X-.25&&x<=FERRY_EAST_SHORE_X+.35){
  if(x>=FERRY_EAST_FLAT_X){
   const k=max(0,min(1,(x-FERRY_EAST_FLAT_X)/(FERRY_EAST_SHORE_X-FERRY_EAST_FLAT_X)))
   return FERRY_DECK_Y+(FERRY_EAST_SHORE_Y-FERRY_DECK_Y)*k
  }
  return FERRY_DECK_Y
 }
 return -Infinity
}

const ferryCraft=registerMovingSite({
 id:FERRY_ID,
 label:'La Traversière',
 crawler:false,
 reach:12,
 trackRadius:120,
 pose:westArmFerryPose,
 staticFloor:westArmSlipwayFloor,
 // Moving scow deck + lowered drop-ramp floor (returns -Infinity when off the craft).
 localFloor(lx,lz,y,step,fy,pose){
  const ax=abs(lx),az=abs(lz)
  const deckH=FERRY_DECK_Y+fy
  if(deckH>y+step)return -Infinity
  // 1. Main scow plank deck
  if(ax<=FERRY_HALF_L-.05&&az<=FERRY_HALF_B-.12)return deckH
  // 2. Lowered West Drop-Ramp (bridges scow deck seamlessly onto West Crib Slipway!)
  if(pose.westRamp>.68&&lx<-FERRY_HALF_L+.1&&lx>=-FERRY_HALF_L-FERRY_RAMP_LEN-.25&&az<=FERRY_RAMP_HALF_Z)return deckH
  // 3. Lowered East Drop-Ramp (bridges scow deck seamlessly onto East Crib Slipway!)
  if(pose.eastRamp>.68&&lx>FERRY_HALF_L-.1&&lx<=FERRY_HALF_L+FERRY_RAMP_LEN+.25&&az<=FERRY_RAMP_HALF_Z)return deckH
  return -Infinity
 },
 // Waterline hull solid footprint for boats & swimmers (leaves full channel open around the scow!).
 localHullHit(lx,lz){
  return abs(lx)<=FERRY_HALF_L+.35&&abs(lz)<=FERRY_HALF_B+.15
 },
 reconnect:{
  lxMin:-FERRY_HALF_L+.6,lxMax:FERRY_HALF_L-.6,
  lzMin:-FERRY_HALF_B+.6,lzMax:FERRY_HALF_B-.6,
  defaultLx:0,defaultLz:0,defaultY:FERRY_DECK_Y,useFloor:false
 }
})

export const westArmFerryWaveAt=ferryCraft.waveAt
export const westArmScowFloor=(x,z,y,step=.62,time,pose)=>ferryCraft.craftFloor(x,z,y,step,time,undefined,pose)
export const westArmFerryFloor=ferryCraft.floor
export const westArmFerryHullHit=ferryCraft.hullHit
export const carryOnWestArmFerry=ferryCraft.carry
export const syncWestArmFerryRide=ferryCraft.sync
export const reconnectOnWestArmFerry=ferryCraft.reconnect

// Human-readable live status string for ringing the brass ferry bell or reading the notice board.
export function westArmFerryStatus(time){
 const p=westArmFerryPose(time)
 if(p.atWest)return `La Traversière lies at the West Hamlet slipway with her ramp down; she casts off for the East Bank in ${Math.ceil(p.departIn)} seconds.`
 if(p.atEast)return `La Traversière lies across at the East Bank landing; she casts off for the West Hamlet in ${Math.ceil(p.departIn)} seconds.`
 if(p.phase==='eastbound')return `La Traversière is pulling east across the narrows on her steel cable, about ${Math.ceil(p.arriveIn)} seconds off the East Bank slipway.`
 return `La Traversière is hauling back west across the narrows toward the hamlet slipway, due alongside in ${Math.ceil(p.arriveIn)} seconds.`
}
