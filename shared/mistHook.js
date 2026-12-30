// Shared schedule, advection fog bank, and boat-by-boat choreography for
// The Mist-Hook Fog Rendezvous (an uncharted open-water gathering that only
// exists in dense lake fog, about once every three real hours of play).

const {sin,cos,atan2,hypot,min,max,floor,PI}=Math

export const MIST_ID='mist-hook'
export const MIST_X=21200
export const MIST_Z=4200

// Once every 3.0 real hours of play (10,800 real seconds).
// First gathering opens at t = 2280 s (syncing with the first foggy dusk/dawn).
export const MIST_PERIOD=10800
export const MIST_OFFSET=2280
export const MIST_GATHER_SECS=180   // 3 min: boats glide in one by one out of the white
export const MIST_PEAK_SECS=540     // 9 min: full ring lashed around the bell-float
export const MIST_DISPERSE_SECS=180 // 3 min: bell tolls dismissal, boats cast off & vanish
export const MIST_HORN_EXTEND=120   // +2 min held in fog when two players sound the twin horns
export const MIST_SMELL_LEAD=900    // 15 min pre-warning smell of pine-pitch, wet wool & lamp-oil
export const MIST_FOG_INNER=240     // Full whiteout radius around the rendezvous
export const MIST_FOG_OUTER=560     // Outer edge where the fog bank tapers smoothly to clear air

const clamp=(v,a=0,b=1)=>max(a,min(b,v))
const smooth=(v,a,b)=>{const k=clamp((v-a)/(b-a));return k*k*(3-2*k)}

// 10 distinct regular boats (8-12 required) + 11th horn-called smuggling lugger (The Blind Heron).
// Each boat has its own hull silhouette, colourway, crew roles, arrival/departure schedule,
// and concrete reason to be at the rendezvous (plus Boat 9: the unmarked Customs gig that should not be there).
// Berths sit cleanly in the 4 quadrants between the N/S/E/W catwalks, moored bow-in toward the bell-float.
export const MIST_BOATS=[
 {
  id:'tally-skiff',name:'The Tally-Skiff',kind:'skiff',
  len:4.6,beam:1.36,hullCol:0x324d40,trimCol:0xe6dcc4,lantern:0xffb84a,
  berthAng:.46,berthR:8.1,approachAng:.42,arriveAt:0,arriveDur:26,leaveAt:146,leaveDur:30,
  reason:'Bell-keeper tender carrying the steelyard, tally slates, and blind-lot weights.',
  crew:[{as:'sailor',z:-.75,clip:'lean'},{as:'clerk',z:.85,clip:'tally'}]
 },
 {
  id:'brandy-bateau',name:'The Brandy Bateau',kind:'bateau',
  len:5.4,beam:1.68,hullCol:0x5a3e28,trimCol:0x7d2d24,lantern:0xffa63a,
  berthAng:1.08,berthR:8.6,approachAng:1.04,arriveAt:14,arriveDur:32,leaveAt:122,leaveDur:34,
  reason:'Wide flat-bottomed bateau stacked with unbranded French-river oak kegs sold by knock and weight.',
  crew:[{as:'merchant',z:-1.1,clip:'chat'},{as:'sailor',z:.2,clip:'lean'},{as:'rover',z:1.25,clip:'gaze'}]
 },
 {
  id:'net-dory',name:'The Net-Dory',kind:'dory',
  len:4.8,beam:1.42,hullCol:0x272c30,trimCol:0xeae2ce,lantern:0xffc25c,
  berthAng:1.98,berthR:8.3,approachAng:1.94,arriveAt:28,arriveDur:30,leaveAt:104,leaveDur:32,
  reason:'Tarred-black whitefish dory trading off-season catch and dredged lake brass without port duties.',
  crew:[{as:'sailor',z:-.9,clip:'lean'},{as:'deckhand',z:.9,clip:'sup',prop:'mug'}]
 },
 {
  id:'mail-canoe',name:'The Birch Mail-Canoe',kind:'canoe',
  len:5.6,beam:1.12,hullCol:0xcbb994,trimCol:0x4a3423,lantern:0xffcf78,
  berthAng:2.38,berthR:8.7,approachAng:2.34,arriveAt:44,arriveDur:28,leaveAt:86,leaveDur:28,
  reason:'Long birchbark freight canoe passing unsigned letters and settled debts through the whiteout.',
  crew:[{as:'rover',z:-1.3,clip:'gaze'},{as:'maid',z:1.1,clip:'chat'}]
 },
 {
  id:'shuttered-pointer',name:'The Shuttered Pointer',kind:'pointer',
  len:5.1,beam:1.48,hullCol:0x7c3426,trimCol:0xd8ccb2,lantern:0xff9c38,
  berthAng:2.76,berthR:8.5,approachAng:2.72,arriveAt:58,arriveDur:30,leaveAt:68,leaveDur:30,
  reason:'High-prowed pointer selling wool-muffled rowlocks, lamp-black, and copper-shuttered storm lanterns.',
  crew:[{as:'smith',z:-.95,clip:'chat'},{as:'goodwife',z:.95,clip:'lean'}]
 },
 {
  id:'sounding-launch',name:'The Sounding Launch',kind:'launch',
  len:5.3,beam:1.54,hullCol:0x42525e,trimCol:0xc89f48,lantern:0xffbe52,
  berthAng:3.62,berthR:8.6,approachAng:3.56,arriveAt:74,arriveDur:32,leaveAt:52,leaveDur:32,
  reason:'Slate-grey brass-trimmed launch trading private lead-line soundings and blind-channel compass cards.',
  crew:[{as:'captain',z:-1.1,clip:'tally'},{as:'sailor',z:1.0,clip:'gaze'}]
 },
 {
  id:'cedar-punt',name:'The Cedar Punt',kind:'punt',
  len:4.2,beam:1.52,hullCol:0x7b5a3a,trimCol:0x3f4c3a,lantern:0xffb446,
  berthAng:4.20,berthR:8.1,approachAng:4.14,arriveAt:90,arriveDur:28,leaveAt:36,leaveDur:28,
  reason:'Square-ended marsh punt loaded with wrapped back-creek pelts and pine-pitch tubs.',
  crew:[{as:'rover',z:-.8,clip:'lean'},{as:'maid',z:.85,clip:'chat'}]
 },
 {
  id:'coal-tender',name:'The Coal-Scow Tender',kind:'tender',
  len:4.9,beam:1.66,hullCol:0x2e2b29,trimCol:0x6e4f36,lantern:0xff9830,
  berthAng:5.46,berthR:8.5,approachAng:5.42,arriveAt:106,arriveDur:32,leaveAt:20,leaveDur:32,
  reason:'Stubby tarred steamer tender unloading unmanifested iron tools and beacon oil.',
  crew:[{as:'docker',z:-1.0,clip:'lean'},{as:'smith',z:.95,clip:'sup',prop:'mug'}]
 },
 {
  id:'painted-yawl',name:'The Painted Yawl',kind:'yawl',
  len:5.2,beam:1.56,hullCol:0xd9cfba,trimCol:0x7d2d24,lantern:0xffc662,
  berthAng:5.86,berthR:8.4,approachAng:5.82,arriveAt:122,arriveDur:30,leaveAt:8,leaveDur:30,
  reason:'North-shore merchant yawl with rolled awning settling off-ledger credit notes anonymously.',
  crew:[{as:'lord',z:-1.0,clip:'chat'},{as:'goodwife',z:1.05,clip:'gaze'}]
 },
 {
  id:'unlit-gig',name:'The Unlit Black Gig',kind:'gig',
  len:5.8,beam:1.22,hullCol:0x14171b,trimCol:0x2a2d32,lantern:0,intruder:true,
  berthAng:5.04,berthR:8.9,approachAng:5.00,arriveAt:138,arriveDur:30,leaveAt:0,leaveDur:24,
  reason:'Should not be here: an unmarked Revenue excise gig with wool-wrapped oars and a shuttered bullseye lantern hidden under canvas.',
  crew:[{as:'clerk',z:-1.25,clip:'tally'},{as:'sailor',z:1.35,clip:'gaze'}]
 },
 {
  id:'blind-heron',name:'The Blind Heron',kind:'lugger',
  len:5.7,beam:1.62,hullCol:0x254238,trimCol:0xcfa44c,lantern:0x7ef0b8,hornOnly:true,
  berthAng:PI,berthR:9.6,approachAng:PI,arriveAt:0,arriveDur:18,leaveAt:132,leaveDur:28,
  reason:'The Eleventh Boat: a deep-water smuggling lugger guided in through the whiteout only by the two-player twin fog-horn call.',
  crew:[{as:'captain',z:-1.2,clip:'lean'},{as:'deckhand',z:1.2,clip:'clap'}]
 }
]

// Pure deterministic state of the Mist-Hook Fog Rendezvous at shared lake time `time`.
export function mistHookCycle(time=0,state=null){
 const t=Number.isFinite(time)?time:0
 const rel=t-MIST_OFFSET
 const cycle=rel>=0?floor(rel/MIST_PERIOD):-1
 const cycleStart=cycle>=0?MIST_OFFSET+cycle*MIST_PERIOD:MIST_OFFSET
 const elapsed=cycle>=0?t-cycleStart:-1

 // Did two players sound the twin brass fog-horns together during THIS cycle?
 const horn=state?.[MIST_ID+'.horn']
 const hornAt=horn?.paired&&Number.isFinite(horn.at)?horn.at:-1
 const hornCalled=cycle>=0&&hornAt>=cycleStart&&hornAt<=cycleStart+MIST_GATHER_SECS+MIST_PEAK_SECS+MIST_HORN_EXTEND
 const hornElapsed=hornCalled?max(0,t-hornAt):0

 const peakEnd=MIST_GATHER_SECS+MIST_PEAK_SECS+(hornCalled?MIST_HORN_EXTEND:0)
 const totalDur=peakEnd+MIST_DISPERSE_SECS

 let phase='clear',gatherK=0,disperseK=0,fog=0
 if(cycle>=0&&elapsed>=0&&elapsed<totalDur){
  if(elapsed<MIST_GATHER_SECS){
   phase='gathering'
   gatherK=clamp(elapsed/MIST_GATHER_SECS)
   fog=smooth(elapsed,0,42)
  }else if(elapsed<peakEnd){
   phase='gathered'
   gatherK=1
   fog=.94+.06*sin(elapsed*.09)
  }else{
   phase='dispersing'
   gatherK=1
   disperseK=clamp((elapsed-peakEnd)/MIST_DISPERSE_SECS)
   fog=1-smooth(elapsed,peakEnd+MIST_DISPERSE_SECS-70,totalDur)
  }
 }

 const active=phase!=='clear'
 const nextStart=cycle<0?MIST_OFFSET:active?cycleStart:cycleStart+MIST_PERIOD
 const untilNext=active?0:max(0,nextStart-t)
 const smell=active?fog:untilNext<=MIST_SMELL_LEAD?smooth(MIST_SMELL_LEAD-untilNext,0,240)*.85:0
 const remain=active?max(0,totalDur-elapsed):0

 return {
  cycle,cycleStart,elapsed,phase,active,present:active,
  gatherK,disperseK,fog,smell,
  hornCalled,hornElapsed,
  untilNext,minutesUntilNext:Math.ceil(untilNext/60),remain
 }
}

// Local dense white advection fog bank around (MIST_X, MIST_Z) when the rendezvous is active.
export function mistHookFogAt(time,x,z,state=null){
 const c=mistHookCycle(time,state)
 if(c.fog<=.001)return 0
 const d=hypot(x-MIST_X,z-MIST_Z)
 if(d>=MIST_FOG_OUTER)return 0
 const radial=1-smooth(d,MIST_FOG_INNER,MIST_FOG_OUTER)
 return c.fog*radial
}

// Deterministic boat pose in site-local coordinates (x, z, yaw, visible, rowing, lashed, alpha).
// Local boat bow is -Z: Three.js rotation.y = ang faces (-sin(ang), -cos(ang)) directly INWARD toward (0,0).
// During gathering, each boat rows bow-in out of the whiteout; during dispersal it pivots and rows bow-out!
export function mistHookBoatPose(index,time,state=null){
 const b=MIST_BOATS[index]
 if(!b)return {visible:false,x:0,z:0,yaw:0,rowing:0,lashed:false,alpha:0}
 const c=mistHookCycle(time,state)
 if(!c.active)return {visible:false,x:0,z:0,yaw:0,rowing:0,lashed:false,alpha:0}

 // Boat 10 (The Blind Heron) ONLY enters when two players sound the twin fog-horns!
 if(b.hornOnly){
  if(!c.hornCalled)return {visible:false,x:0,z:0,yaw:0,rowing:0,lashed:false,alpha:0}
  const inK=smooth(c.hornElapsed,0,b.arriveDur)
  const outK=c.phase==='dispersing'?smooth(c.disperseK*MIST_DISPERSE_SECS,b.leaveAt,b.leaveAt+b.leaveDur):0
  if(outK>=.999)return {visible:false,x:0,z:0,yaw:0,rowing:0,lashed:false,alpha:0}
  const dist=outK>0?outK*125:(1-inK)*115
  const r=b.berthR+dist
  const ang=b.berthAng
  const x=sin(ang)*r,z=cos(ang)*r
  // Glides bow-in from the north (yaw = PI), then swings quarter-broadside across the north catwalk tip!
  const approachYaw=ang
  const mooredYaw=ang+1.36
  const departYaw=ang+PI
  const yaw=outK>0
   ? mooredYaw+(departYaw-mooredYaw)*smooth(outK,0,.32)
   : approachYaw+(mooredYaw-approachYaw)*smooth(inK,.74,1)
  return {
   visible:true,x,z,yaw,
   rowing:(inK<.98?1-inK*.5:0)+(outK>0?1:0),
   lashed:inK>=.98&&outK<=.02,
   alpha:min(smooth(c.hornElapsed,0,4),1-smooth(outK,.82,1))
  }
 }

 const inT=c.elapsed
 const inK=c.phase==='gathering'?smooth(inT,b.arriveAt,b.arriveAt+b.arriveDur):1
 if(c.phase==='gathering'&&inT<b.arriveAt-1)return {visible:false,x:0,z:0,yaw:0,rowing:0,lashed:false,alpha:0}

 const outT=c.phase==='dispersing'?c.disperseK*MIST_DISPERSE_SECS:0
 const outK=c.phase==='dispersing'?smooth(outT,b.leaveAt,b.leaveAt+b.leaveDur):0
 if(outK>=.999)return {visible:false,x:0,z:0,yaw:0,rowing:0,lashed:false,alpha:0}

 const dist=outK>0?outK*128:(1-inK)*118
 const ang=b.berthAng+(1-inK)*.12*sin(index*2.1)+outK*.10*cos(index*1.7)
 const r=b.berthR+dist
 const x=sin(ang)*r,z=cos(ang)*r
 // Bow-in approach (yaw = approachAng), slight quarter-angle when lashed to the bell-float, bow-out departure (+PI)!
 const approachYaw=b.approachAng
 const mooredYaw=b.berthAng+(b.intruder?-.32:(index%2?.22:-.20))
 const departYaw=b.approachAng+PI
 const yaw=outK>0
  ? mooredYaw+(departYaw-mooredYaw)*smooth(outK,0,.34)
  : approachYaw+(mooredYaw-approachYaw)*smooth(inK,.78,1)

 return {
  visible:true,x,z,yaw,
  rowing:(inK<.98?1:0)+(outK>0?1:0),
  lashed:inK>=.98&&outK<=.02,
  alpha:min(c.phase==='gathering'?smooth(inT,b.arriveAt,b.arriveAt+6):1,1-smooth(outK,.82,1))
 }
}

// Human-readable timing & bearing hint for rumours and the Keeper's Mist Log (zero em dashes).
export function mistHookHintText(time=0,state=null){
 const c=mistHookCycle(time,state)
 if(c.phase==='gathering'){
  return 'The white wall is settling right now two miles southeast of Gull Rock, halfway between the Survey Barge and the Cedar-Cask Pavilion. The bell is already calling the boats in.'
 }
 if(c.phase==='gathered'){
  const mins=max(1,Math.ceil(c.remain/60))
  return `The Mist-Hook ring is lashed together right now two miles southeast of Gull Rock. You have about ${mins} ${mins===1?'minute':'minutes'} before the air clears.`
 }
 if(c.phase==='dispersing'){
  return 'The bell just rang three quick dismissal strokes southeast of Gull Rock. The boats are casting off into the thinning haze, though something always stays behind floating.'
 }
 const mins=c.minutesUntilNext
 if(mins<=15){
  return `Cold mist is already pooling two miles southeast of Gull Rock. You can almost smell the pine-pitch and lamp-oil; give it about ${mins} ${mins===1?'minute':'minutes'} and listen for the brass bell.`
 }
 const hrs=floor(mins/60),rem=mins%60
 const span=hrs?`${hrs} ${hrs===1?'hour':'hours'}${rem?` and ${rem} minutes`:''}`:`${rem} minutes`
 return `Next Mist-Hook fog window should settle in about ${span}, two miles southeast of Gull Rock between the Survey Barge and the Cedar-Cask Pavilion. It never goes on any chart.`
}
