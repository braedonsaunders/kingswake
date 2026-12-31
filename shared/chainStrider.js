import {floatingPose} from './floatingDeck.js'
import {registerMovingSite,shuttleLegProfile} from './movingSites.js'

const {abs,min,max,cos,PI}=Math

// The Chain-Strider Arch: a 22-metre twin-hulled open parabolic arch that crawls
// hand-over-hand along a 3.2 km submerged iron chain in deep open water (x = 15500).
export const STRIDER_ID='chain-strider'
export const STRIDER_X=15500
export const STRIDER_Z_MID=1500
export const STRIDER_HALF_TRACK=1600 // z runs cleanly from -100 to +3100 (all -14.5 m deep open water)
export const STRIDER_SPEED=.90       // m/s (~1.75 kt: visibly moving past buoys, easily overtaken by skiff)
export const STRIDER_RAMP_SECS=40    // smooth C1 ease-in/ease-out at each anchor buoy
export const STRIDER_PAUSE_SECS=18   // turnaround pause at North/South anchor capstan buoys
export const STRIDER_WHEEL_R=3.35    // 6.7 m spoked chain-wheel; exact rolling contact with chain
export const STRIDER_BUOY_STEP=160   // floating barrel track-buoys spaced every 160 m along chain
export const STRIDER_BUOY_X=STRIDER_X+10.5 // channel-marker line clear of hulls, canal, and tied skiffs

// Hull & arch geometry constants shared identically by collision, walking, and WebGPU rendering.
export const STRIDER_HULL_X=4.30     // hull centreline offset (±4.30 m)
export const STRIDER_HULL_W=2.20     // each hull width (inner face at ±3.20 m -> 6.40 m open canal!)
export const STRIDER_HULL_L=22.0     // double-ended twin scow hull length (-11..+11 m)
export const STRIDER_SKIRT_Y=.62     // low outer boarding skirt for dry skiff/swim boarding
export const STRIDER_DECK_Y=1.16     // twin hull main deck height above waterline
export const STRIDER_CROWN_Y=8.96    // elevated open-air crown pulpit height above waterline
export const STRIDER_ARCH_OUT=5.35   // outer start of stepped parabolic arch stairs on hull deck
export const STRIDER_ARCH_IN=1.45    // inner meeting point of arch stairs with crown pulpit
export const STRIDER_ARCH_HALF_Z=2.35

const TRACK_LEN=STRIDER_HALF_TRACK*2
const RAMP_DIST=STRIDER_SPEED*STRIDER_RAMP_SECS*.5 // 18 m
const CRUISE_DIST=TRACK_LEN-2*RAMP_DIST            // 3164 m
const CRUISE_SECS=CRUISE_DIST/STRIDER_SPEED        // 3515.556 s
const LEG_SPEC={pause:STRIDER_PAUSE_SECS,ramp:STRIDER_RAMP_SECS,speed:STRIDER_SPEED,span:TRACK_LEN}
export const STRIDER_LEG_SECS=STRIDER_PAUSE_SECS+2*STRIDER_RAMP_SECS+CRUISE_SECS
export const STRIDER_CYCLE_SECS=STRIDER_LEG_SECS*2
// Start mid-lake near z = 1500 cruising steadily south at t = 600 so players see motion immediately.
const START_OFFSET=STRIDER_PAUSE_SECS+STRIDER_RAMP_SECS+(CRUISE_SECS*.5)-600

// Gentle wave heave & pitch/roll: clearly rides the swell while keeping stair climbing exact!
const STRIDER_SPEC={id:STRIDER_ID,x:STRIDER_X,z:STRIDER_Z_MID,yaw:0,L:STRIDER_HULL_L,B:11.4,floor:0,heave:1.55,tilt:1.45}
function deckSpec(x,z){
 STRIDER_SPEC.x=x;STRIDER_SPEC.z=z
 return STRIDER_SPEC
}

export function chainStriderPose(time,state){
 const t=Number.isFinite(time)?time:0
 // Continuous brake-clutch hold: freezes travel smoothly for the hold duration, then resumes
 // from the exact same millimetre with zero teleport before, during, or after release!
 const clutch=state?.['chain-strider.clutch']
 const baseDelay=clutch?.delay||0
 const hasHold=clutch?.holdAt!=null&&clutch?.until!=null&&clutch.until>clutch.holdAt
 const braked=hasHold&&t>clutch.holdAt&&t<clutch.until
 const effT=braked
  ?clutch.holdAt-baseDelay
  :(hasHold&&t>=clutch.until?t-(baseDelay+(clutch.until-clutch.holdAt)):t-baseDelay)
 const shifted=effT+START_OFFSET
 const cycles=Math.floor(shifted/STRIDER_CYCLE_SECS)
 const inCycle=shifted-cycles*STRIDER_CYCLE_SECS
 const leg=inCycle<STRIDER_LEG_SECS?0:1
 const inLeg=leg===0?inCycle:inCycle-STRIDER_LEG_SECS
 const prof=shuttleLegProfile(inLeg,LEG_SPEC)
 const zMin=STRIDER_Z_MID-STRIDER_HALF_TRACK
 const zMax=STRIDER_Z_MID+STRIDER_HALF_TRACK
 const dir=leg===0?1:-1
 const z=leg===0?zMin+prof.d:zMax-prof.d
 const vz=braked?0:dir*prof.v
 // Signed net travel drives the spoked chain-wheel in exact rolling contact with the chain!
 const signedTravel=z-zMin
 const wheelAngle=signedTravel/STRIDER_WHEEL_R
 const fp=floatingPose(deckSpec(STRIDER_X,z),t)
 return {
  x:STRIDER_X,
  z,
  y:fp.y,
  yaw:0,
  pitch:fp.pitch,
  roll:fp.roll,
  vz,
  dir,
  leg,
  braked,
  wheelAngle,
  signedTravel
 }
}

// Continuous stepped parabolic arch stair height as a function of |lx| in [STRIDER_ARCH_IN, STRIDER_ARCH_OUT].
// Max slope is 2.16 (<= 0.62 m per 0.30 m dryshod probe, so climbing is silky smooth with zero Z-drift!).
export function chainStriderArchY(absLx){
 const u=max(0,min(1,(STRIDER_ARCH_OUT-absLx)/(STRIDER_ARCH_OUT-STRIDER_ARCH_IN)))
 return STRIDER_DECK_Y+(STRIDER_CROWN_Y-STRIDER_DECK_Y)*(.92*u+.08*(1-(1-u)*(1-u)))
}

const striderCraft=registerMovingSite({
 id:STRIDER_ID,
 label:'the Chain-Strider',
 crawler:true,
 reach:15,
 trackRadius:STRIDER_HALF_TRACK+80,
 pose:chainStriderPose,
 // Returns -Infinity in the 6.4 m central open canal at water level so skiffs & swimmers pass freely!
 localFloor(lx,lz,y,step,fy){
  const ax=abs(lx),az=abs(lz)
  if(ax>6.35||az>11.2)return -Infinity
  let best=-Infinity
  const tryH=h=>{if(h<=y+step&&h>best)best=h}
  // 1. Outer low boarding skirts (both sides, y = 0.62 m + wave heave)
  if(ax>=5.20&&ax<=6.25&&az<=5.4)tryH(STRIDER_SKIRT_Y+fy)
  // 2. Twin hull main decks (y = 1.16 m + wave heave, open canal between -3.15 and +3.15!)
  if(ax>=3.15&&ax<=5.45&&az<=10.2)tryH(STRIDER_DECK_Y+fy)
  // 3. Stepped parabolic arch stairs on BOTH port & starboard flanks (climbable 1.16 m -> 8.96 m!)
  if(az<=STRIDER_ARCH_HALF_Z&&ax>=STRIDER_ARCH_IN&&ax<=STRIDER_ARCH_OUT)tryH(chainStriderArchY(ax)+fy)
  // 4. Elevated open-air crown pulpit (y = 8.96 m + wave heave)
  if(ax<=STRIDER_ARCH_IN+.22&&az<=STRIDER_ARCH_HALF_Z)tryH(STRIDER_CROWN_Y+fy)
  return best
 },
 // Overhead check: never blocks the 6.4 m canal at waterline (lowest tie-beam is 4.55 m high).
 localOver(lx,lz,lo,hi,fy){
  const ax=abs(lx),az=abs(lz)
  if(ax>6.35||az>11.2)return false
  if(az<=STRIDER_ARCH_HALF_Z&&ax<=STRIDER_ARCH_IN+.22){
   const h=STRIDER_CROWN_Y+fy
   if(h>lo&&h<hi)return true
  }
  if(az<=STRIDER_ARCH_HALF_Z&&ax>=STRIDER_ARCH_IN&&ax<=STRIDER_ARCH_OUT-.55){
   const h=chainStriderArchY(ax)+fy
   if(h>lo&&h<hi)return true
  }
  return false
 },
 // Waterline hull solid footprint (ONLY the two catamaran hulls; 6.4 m central canal & iron chain stay 100% open!).
 localHullHit(lx,lz){
  return abs(lx)>=3.18&&abs(lx)<=5.45&&abs(lz)<=11.1
 },
 reconnect:{defaultLx:4.3,defaultLz:0,defaultY:STRIDER_DECK_Y,step:1.5},
 tie:{lxMin:5.4,lxMax:9.6,lzMax:7.2,tieLx:7.25,lzClamp:4.8,lyaw:(s,pose)=>cos((s.yaw||0)-(pose.yaw||0))>=0?0:PI}
})

export const chainStriderWaveAt=striderCraft.waveAt
export const chainStriderFloor=striderCraft.floor
export const chainStriderOver=striderCraft.over
export const chainStriderHullHit=striderCraft.hullHit
export const carryOnStrider=striderCraft.carry
export const syncStriderRide=striderCraft.sync
export const reconnectOnStrider=striderCraft.reconnect
export const striderTieSpot=striderCraft.tieSpot
export const tieSkiffToStrider=striderCraft.tieSkiff
export const carrySkiffOnStrider=striderCraft.carrySkiff

// Track buoy coordinates (fixed in world along the starboard channel line so motion reads clearly
// while keeping the central canal and hull lanes completely unobstructed!).
export function chainStriderBuoys(){
 const list=[]
 const zMin=STRIDER_Z_MID-STRIDER_HALF_TRACK
 const zMax=STRIDER_Z_MID+STRIDER_HALF_TRACK
 for(let z=zMin;z<=zMax+.5;z+=STRIDER_BUOY_STEP){
  list.push({x:STRIDER_BUOY_X,z,end:z===zMin||abs(z-zMax)<1})
 }
 return list
}

// Pass 3: Nine distinct bottom snags hauled up out of 14.5 m lake mud along the 3.2 km chain!
// Includes three silly finds (boot, mustache cup, floating spectacles) and one cross-lake story starter
// (snag-anchor-tube -> unlocks the hidden hollow spar-buoy cache at stop-buoy-graveyard 1 km south!).
export const STRIDER_SNAGS=[
 {
  id:'snag-boot',kind:'boot',silly:true,
  label:'Inspect the waterlogged logging boot on the snag-davit',
  text:'A size-fourteen hobnailed lumberman’s left boot packed tight with Nipissing silt. Inside sits a grumpy red crayfish clutching a silver thimble and a soggy slip reading: IF FOUND, KEEP THE BOOT, RETURN THE SOCK.',
  give:{gold:3,fish:1},keep:'strider-left-boot'
 },
 {
  id:'snag-teacup',kind:'teacup',silly:true,
  label:'Lift the porcelain mustache cup off the davit hook',
  text:'A gilt-rimmed bone-china mustache cup from the saloon of the paddle-steamer Northern Belle, somehow unbroken after twelve years in forty feet of mud. Painted across the porcelain lip guard: KEEP YOUR WHISKERS DRY, CAPTAIN.',
  give:{gold:4},keep:'strider-mustache-cup'
 },
 {
  id:'snag-eyeglasses',kind:'eyeglasses',silly:true,
  label:'Untangle the cork-floated brass spectacles from the chain weed',
  text:'A pair of thick brass pince-nez spectacles lashed with waxed twine to a bright red cork fishing bobber that clearly failed to keep them afloat. Scratched on the temple: BEATRICE PLUMB, YEAR THREE. Beatrice insists she never wore lenses that thick.',
  give:{gold:3,ink:1}
 },
 {
  id:'snag-lantern',kind:'lantern',
  label:'Salvage the verdigris schooner masthead lantern',
  text:'A heavy green-patinated copper masthead lamp hauled clean off a timber barge’s broken spar. The thick Fresnel lens is whole and the brass reservoir still holds two clean flasks of pale lamp oil.',
  give:{oil:2,gold:4}
 },
 {
  id:'snag-grapnel',kind:'grapnel',
  label:'Unhook the four-fluke forged iron grapnel',
  text:'A hand-forged four-fluke iron boat grapnel draped in river-moss with three fathoms of tarred hemp still knotted tight to its ring. Gideon remarks that it looks better than half the anchors in Callander.',
  give:{bar:1,wedge:1,gold:3}
 },
 {
  id:'snag-jug',kind:'jug',
  label:'Claim the wax-sealed stoneware cider jug',
  text:'A two-gallon glazed stoneware demijohn sealed thick with beeswax and pine tar, chilled to cellar perfection in fourteen metres of cold lake water. The wax still carries the stamp of a Mattawa orchard.',
  give:{spirit:2,gold:3}
 },
 {
  id:'snag-compass',kind:'compass',
  label:'Examine the wrecked tug’s brass binnacle compass',
  text:'A gleaming brass gimbal ring and dry compass bowl pried off a winter-crushed steam tug, its card still swinging briskly north once you shake the mud clear. Captain Calk immediately offers three days of back pay for it, which Beatrice vetoes.',
  give:{gold:7,peg:2}
 },
 {
  id:'snag-pike-lure',kind:'lure',
  label:'Unwind the giant copper muskie spoon and pocket-watch',
  text:'A hand-hammered copper muskie spoon big as a shoe-horn, tangled together with a stopped silver pocket-watch whose crystal froze at quarter past Tuesday. Whatever snapped that line is still swimming out here.',
  give:{gold:6,fish:2}
 },
 {
  id:'snag-anchor-tube',kind:'tube',story:true,
  label:'Open the weed-wrapped Commission copper dispatch tube',
  text:'A sealed copper tube stamped PROVINCIAL CHANNEL COMMISSION, ARCH NO. 4, wired to Brass Key No. 4. Inside is a greased confession from the original chain-layer, Ezra Hobb: "South winch snapped a tooth before shore. Bolted the reversing dogs onto the deep-water spar buoy instead and hid the true shore-anchor shackle and eleven-year pay chest inside the hollow red channel-buoy piled ashore a kilometre due south at The Buoy Graveyard."',
  give:{gold:5},keep:'chain-strider-key',flag:'chain-strider-story',heard:'stop-buoy-graveyard'
 }
]

// Deterministic active bottom snag on Gideon’s snag-davit: cycles naturally every 100 m of
// lakebed travel along the 3.2 km chain, and advances immediately when players heave do.winch-snag!
export function chainStriderSnagAt(time,state){
 const t=Number.isFinite(time)?time:0
 const pose=chainStriderPose(t,state)
 const cranks=Number(state?.['chain-strider.do.winch-snag'])||0
 const travelSlot=Math.floor(pose.signedTravel/100)
 const n=STRIDER_SNAGS.length
 const index=((travelSlot+cranks)%n+n)%n
 const lastHaul=Number(state?.['chain-strider.winch-snag.at'])
 const haulAge=Number.isFinite(lastHaul)?max(0,t-lastHaul):999
 const lift=min(1,haulAge/2.6)
 return {index,id:STRIDER_SNAGS[index].id,snag:STRIDER_SNAGS[index],lift,haulAge,cranks}
}
