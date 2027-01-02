import {crossings,hail} from './crossings.js'
import {oddities,kettleAt} from './lakeOddities.js'
import {hazards,hazardPrompt,canHelp} from './lakeHazards.js'
import {DAY} from './skies.js'
import {seaAt} from './seaState.js'

const {sin,cos,atan2,hypot,abs,exp,max,min,PI}=Math

export const MEETING_RADIUS=600
export const GROUP_RADIUS=400
export const CLEAR_RADIUS=400
export const QUIET_SECONDS=180
export const COOL_MIN=240
export const COOL_MAX=360
export const NEW_PLAYER_SECONDS=600
export const MAX_WAVE=1.2
export const LOON_RACE_DIST=135
export const LOON_RACE_TIME=31
export const SOFA_WAKE_SECS=28
export const SOFA_PUSH_RADIUS=2.75
export const SOFA_SHORE_DEPTH=-.85
export const HAT_OWNER_DELAY=22
export const MOOSE_SPACE=9.5
export const MAX_STORM_WAVE=2.2
export const TEARAFT_SOLO_DELAY=2.5
export const isMeetingNight=t=>{const s=((t%DAY)+DAY)%DAY;return s>=1460&&s<=2360}

export const ACTIVE_MEETING_KINDS=['moose','loon','sofa','mailbox','hat','mist','lanterns','tearaft','beaver','kite',...Object.keys(hazards)]

const COMPASS=['north','north-east','east','south-east','south','south-west','west','north-west']
export function compassOf(dx,dz){
 const ang=atan2(dx,-dz)
 const idx=((Math.round(ang/(PI/4))%8)+8)%8
 return COMPASS[idx]
}

export const MEETING_KINDS={
 ...crossings,
 ...hazards,
 ...oddities,
 moose:{
  id:'moose',
  stormSafe:false,
  ttl:170,
  speed:1.45,
  reach:28,
  shipReach:46,
  ask:'Tap the gunwale to hurry the moose',
  shipAsk:'Tap the rail to hurry the moose',
  sound:'moose',
  lines:[
   'The bull moose turns one wet ear your way, considers the schedule, and does not hurry.',
   'One slow glance over a dark wet shoulder. It has all afternoon and the whole north shore.',
   'You knock on the timber. The moose blinks through the spray and keeps its own pace to the metre.'
  ]
 },
 loon:{
  id:'loon',
  stormSafe:false,
  ttl:150,
  speed:2.9,
  raceSpeed:4.35,
  reach:34,
  shipReach:52,
  ask:'Challenge the loon to a race',
  shipAsk:'Challenge the loon to a race',
  sound:'loon',
  startLines:[
   'The loon laughs once, dips its chin, and streaks ahead, glancing back every stroke.',
   'A quick tremolo across the water. The loon pulls away and watches over its shoulder to see if you follow.'
  ],
  winLines:[
   'beat the loon to the open water. It dives with a proud laugh and comes up bowing.',
   'pulled clear ahead of the loon. It answers with a bright call and vanishes under the chop.'
  ],
  loseLines:[
   'The loon made the turn first and sits floating, head cocked back, waiting for you to catch up.',
   'The loon brakes in a puff of spray, spins half round, and floats politely until you arrive.'
  ]
 },
 sofa:{
  id:'sofa',
  stormSafe:false,
  ttl:240,
  speed:.16,
  reach:16,
  shipReach:28,
  ask:'Hail the sleeping man (or push the raft with your bow)',
  shipAsk:'Hail the sleeping man',
  sound:'creak',
  hailLines:[
   'The man on the sofa mumbles without opening an eye: "Just shove the logs {dir} with your bow, there is a good soul."',
   'A slow snore breaks into words: "Five more minutes, or push me {dir} toward the trees."'
  ],
  startLines:[
   'The sleeper rolls onto one elbow: "Easy on the parlour, I just got the pillows right. Shore is {dir}, I think."',
   'He mutters into the velvet without waking: "Is that the ferry? Push {dir}, mind the tea table."',
   'One eye cracks open a sliver: "Oh, good, a tug. Straight {dir} to the shingle, if you please."'
  ],
  halfLines:[
   'Half way in, he yawns and pulls the throw pillow closer: "Good pace. Mind the armrest, that is my good side."',
   'He shifts on the cushions halfway to land: "Still wet out here? Keep going, I can almost smell the pines."',
   'A drowsy murmur from the sofa: "Half way already? Do not tell my wife how far out I drifted."'
  ],
  shoreLines:[
   'The logs grind gently onto the shallows. He sits up, blinks at the bank, and tips his hat: "Dry land. Much obliged."',
   'At the water’s edge he wakes, pats the velvet seat, and nods to you: "Home again, furniture and all. Thank you kindly."',
   'The raft settles on the stones. He blinks awake with a grin: "Now I only have to explain how the sofa got wet. My thanks."'
  ],
  wakeLines:[
   'The man on the sofa bolts upright, looks round at the open water, grabs a cushion, and begins paddling off.',
   'He wakes with a start, stares at the empty horizon, seizes a sofa cushion in both hands, and paddles briskly away.'
  ]
 },
 mailbox:{
  id:'mailbox',
  stormSafe:false,
  ttl:175,
  speed:.30,
  reach:24,
  shipReach:42,
  ask:'Open the floating letter chest',
  shipAsk:'Hook open the floating letter chest',
  sound:'door',
  letters:[
   'Inside is a dry letter: "Dear Marcel, the post boat missed the dock again so I tied the box to a cedar log. Please bring flour."',
   'Inside is a neat card: "To whoever finds the North Road: tell the tax collector the road washed out and took the address with it."',
   'Inside is a folded note: "Aunt Claire, the rhubarb came in early. If this reaches Hammer Point before I do, save the pie dish."',
   'Inside is a pencilled slip: "Overdue library book: Practical Navigation, Vol. II. Returned by lake if the wind holds."',
   'Inside is a wax-sealed letter: "My dear, I threw my hat in to test the drift, and then the whole cedar post went after it."',
   'Inside is a scrap of damp parchment: "Dear George, the perch are biting nowhere near the wharf. Send a better spot by return current."'
  ]
 },
 hat:{
  id:'hat',
  stormSafe:false,
  ttl:165,
  speed:.36,
  ownerSpeed:1.55,
  reach:24,
  shipReach:42,
  ownerReach:30,
  ownerShipReach:48,
  ask:'Fish the lost hat out of the water',
  shipAsk:'Hook the lost hat aboard',
  returnAsk:'Return the lost hat to its owner',
  returnShipAsk:'Hail the bareheaded rower and toss his hat across',
  sound:'splash',
  pickLines:[
   'You fish the fur cap out of the chop, sodden but whole. Stitched inside the brim: "O. Penn, Esq. Keep dry if found."',
   'You lift the cream straw hat over the gunwale. Pencilled on the sweatband: "B. Winnow. Do not lend to a south breeze."',
   'You hook the red cap aboard and shake the lake from the felt. Inside is sewn: "A. Quince. Reward: one sincere bow."'
  ],
  returnLines:[
   'The bareheaded rower claps the damp cap straight onto his head: "My good hat! The squall had it off me three miles back. You have saved my Sunday."',
   'He settles the straw hat over his brow and raises an oar: "Half the lake I have rowed looking for that crimson band. Bless your sharp eyes."',
   'He sets the wet cap square on his ears with a grin: "A man bareheaded on open water is practically barefoot. My deepest thanks."'
  ]
 },
 mist:{
  id:'mist',
  stormSafe:false,
  ttl:175,
  speed:.12,
  reach:28,
  shipReach:46,
  ask:'Clap for the unseen fiddler',
  shipAsk:'Clap from the rail for the unseen fiddler',
  sound:'clap',
  lines:[
   'You clap into the mist. The fiddle hangs still for a heartbeat, dips in a neat bow over the empty water, and fades with the vapour.',
   'At the sound of your hands, the bow lifts off the strings, makes a polite flourish to nobody, and the ring thins to clear air.',
   'The waltz breaks off on a high sweet note. The fiddle tilts once toward your bow as if taking a curtain call, then melts into the lake.'
  ]
 },
 lanterns:{
  id:'lanterns',
  stormSafe:false,
  nightOnly:true,
  ttl:190,
  speed:.24,
  reach:24,
  shipReach:42,
  ask:'Light the unlit paper lantern',
  shipAsk:'Light the unlit paper lantern from the rail',
  sound:'flame',
  lines:[
   'A match flares over the dark water. The last oiled-paper shade catches honey-gold, and the whole drift of lanterns turns softly toward the open islands.',
   'The wick takes on the second strike. Warm amber light blooms across the chop, and fourteen small suns fall into line behind it.',
   'Paper and cedar glow warm against the night lake. The flotilla steadies on your wake and glides quietly into the dark.'
  ]
 },
 tearaft:{
  id:'tearaft',
  stormSafe:false,
  ttl:220,
  speed:.14,
  reach:24,
  shipReach:38,
  ask:'Steady one side of the tea raft',
  shipAsk:'Take a line on the tea raft',
  farAsk:'Steady the far side to level the table',
  soloAsk:'Try pouring the tea single-handed',
  sound:'bell-ship',
  holdLines:[
   'You take the {side} painter line. The raft leans your way and the china teapot slides toward the edge. A second boat on the far side would level it.',
   'You steady the {side} rail while the tablecloth tilts toward your bow. One friend on the opposite ring would make a clean pour.'
  ],
  pairLines:[
   '{a} and {b} steady opposite sides dead level. The china teapot pours two steaming cups without spilling a drop onto the lake.',
   'With {a} on one ring and {b} on the other, the checkered table sits flat as a parlour floor. The brass bell chimes and two hot cups pour clean.'
  ],
  soloLines:[
   'You steady the rope single-handed while the teapot slides halfway down the cloth, fills half a cup, and catches itself on the rim.',
   'The raft tilts to one gunwale as you reach across; you manage half a steaming cup and a dry biscuit before the saucer slides back.'
  ]
 },
 beaver:{
  id:'beaver',
  stormSafe:false,
  ttl:170,
  speed:1.55,
  reach:26,
  shipReach:44,
  ask:'Toss a fresh cedar stick to the beaver',
  shipAsk:'Drop a fresh cedar stick for the beaver',
  sound:'splash',
  lines:[
   'The beaver pauses beside the birch bough, inspects your cedar stick with both paws, slaps the lake like a pistol shot, and tows both branches off in triumph.',
   'One flat-tailed slap throws a silver curtain across your bow. The beaver tucks the extra stick under its chin and powers on with the whole sapling.',
   'The birch tree stops dead in the water. A wet brown head pops round the trunk, collects your stick with brisk authority, slaps its tail, and resumes the crossing.'
  ]
 },
 kite:{
  id:'kite',
  stormSafe:true,
  ttl:185,
  speed:.34,
  reach:26,
  shipReach:42,
  ask:'Reel in the floating kite spool',
  shipAsk:'Hook the kite spool and haul it down',
  sound:'creak',
  lines:[
   'You haul the wooden spool in until the red box-kite dips low. Tied to the bridle: "If found past the Manitous, tell our teacher the wind took my arithmetic book too. Tommy, Callander Bay." You loose the string and it climbs back into the clouds.',
   'The linen kite drops within arm’s reach on the chop. Pencilled on the spruce spar: "Wind gauge test #4. Hold tight if west of Iron Island." It tugs free and soars high again.',
   'You wind in thirty yards of wet hemp to read the tag on the tail: "Launched from Valnairia pier at noon. Whoever catches this owes me a spruce beer." With a tug of the breeze, the box-kite vaults back overhead.',
   'The box-kite hovers bright red-and-cream beside your bow. Inside the linen cell is a folded pencil sketch of a galley. You let the spool spin and watch it climb back into the lake wind.'
  ]
 }
}

const clamp=(v,a=0,b=1)=>max(a,min(b,v))
const ease=x=>{const k=clamp(x);return k*k*(3-2*k)}

// Significant wave height in metres, from the same forecast as the lake itself.
export const meetingSea=(w,x,z)=>seaAt(x,z,w?.time||0).height

export function meetingPrompt(m,isShip=false,playerId=0,t=0,speed=0){
 if(crossings[m?.kind])return hail(m,t,speed)
 const def=MEETING_KINDS[m?.kind]
 if(!def)return ''
 if(hazards[m.kind])return hazardPrompt(m,t)
 if(m.kind==='sofa'){
  if(m.state!=='idle'||m.hailed)return ''
  return isShip?(def.shipAsk||def.ask):def.ask
 }
 if(m.kind==='hat'){
  if(m.state==='idle')return isShip?(def.shipAsk||def.ask):def.ask
  if(m.state==='owner')return isShip?(def.returnShipAsk||def.returnAsk):def.returnAsk
  return ''
 }
 if(m.kind==='tearaft'){
  if(m.state==='idle')return isShip?(def.shipAsk||def.ask):def.ask
  if(m.state==='holding'){
   if(playerId&&m.holdBy&&playerId===m.holdBy){
    return (t-(m.holdAt||0))>=TEARAFT_SOLO_DELAY?def.soloAsk:''
   }
   return def.farAsk
  }
  return ''
 }
 if(m.state!=='idle')return ''
 return isShip?(def.shipAsk||def.ask):def.ask
}

export function meetingLine(m,outcome='acted',byName='',extra=''){
 const def=MEETING_KINDS[m?.kind]
 if(!def)return ''
 const pick=list=>list[(m.seed||0)%list.length]
 if(m.kind==='moose')return pick(def.lines)
 if(m.kind==='loon'){
  if(outcome==='racing')return pick(def.startLines)
  if(outcome==='won')return (byName||'Somebody')+' '+pick(def.winLines)
  if(outcome==='lost')return pick(def.loseLines)
 }
 if(m.kind==='sofa'){
  const dir=extra||'shoreward'
  const sub=s=>s.replace('{dir}',dir)
  if(outcome==='hail')return sub(pick(def.hailLines))
  if(outcome==='start')return sub(pick(def.startLines))
  if(outcome==='half')return pick(def.halfLines)
  if(outcome==='shore')return pick(def.shoreLines)
  if(outcome==='woke')return pick(def.wakeLines)
 }
 if(m.kind==='mailbox')return pick(def.letters)
 if(m.kind==='hat'){
  if(outcome==='picked')return pick(def.pickLines)
  if(outcome==='returned')return pick(def.returnLines)
 }
 if(m.kind==='mist')return pick(def.lines)
 if(m.kind==='lanterns')return pick(def.lines)
 if(m.kind==='beaver')return pick(def.lines)
 if(m.kind==='kite')return pick(def.lines)
 if(m.kind==='tearaft'){
  if(outcome==='holding')return pick(def.holdLines).replace('{side}',extra||'port')
  if(outcome==='poured')return pick(def.pairLines).replace('{a}',m.holdByName||'One rower').replace('{b}',byName||'their friend')
  if(outcome==='solo')return pick(def.soloLines)
 }
 return ''
}

// Deterministic kinematics and animation cues evaluated purely from world time.
export function meetingAt(m,t,out={}){
 const age=max(0,t-m.t0),left=max(0,m.t0+m.ttl-t)
 const baseSpeed=hypot(m.vx||0,m.vz||0)
 const baseYaw=Number.isFinite(m.yaw)?m.yaw:atan2(m.vx||0,-(m.vz||-1))
 const dirX=sin(baseYaw),dirZ=-cos(baseYaw)
 const rightX=cos(baseYaw),rightZ=sin(baseYaw)

 if(m.kind==='sturgeon'||m.kind==='keel'){
  const wild=m.kind==='sturgeon',gone=m.actAt!=null?max(0,t-m.actAt):0
  const turn=min(PI,gone*.49)
  const forward=wild?(m.speed||0)*min(1,t-m.pt)+1.3*sin(age*.53)-max(0,4-age)*2:-(28+36*(1-ease((age-gone)/12)))+6*sin(turn)-3*max(0,gone-PI/.49)
  const side=wild?m.side+.41*sin(age*.83)+max(0,4-left):6*(1-cos(turn))
  out.x=m.x0+dirX*forward+rightX*side;out.z=m.z0+dirZ*forward+rightZ*side
  out.yaw=baseYaw+(wild?0:turn);out.age=age;out.left=left;out.hidden=false;out.speed=wild?m.speed||1:3
  return out
 }
 if(m.kind==='breakfast'){
  const tow=1.5+18.5*ease(left/12),dt=min(1,max(0,t-m.pt))
  const q=kettleAt({x:m.x0+m.vx*dt,z:m.z0+m.vz*dt,yaw:baseYaw},tow)
  out.x=q.x;out.z=q.z;out.yaw=baseYaw;out.tow=tow;out.raft=m.raft;out.hidden=false
  out.speed=baseSpeed;out.age=age;out.left=left
  return out
 }
 if(m.kind==='laundry'){
  const run=min(72,age*1.35)
  out.x=m.x0+dirX*run;out.z=m.z0+dirZ*run;out.yaw=baseYaw
  out.speed=run<72?1.35:0;out.age=age;out.left=left
  return out
 }
 if(m.kind==='moose'){
  let x,z,yaw=baseYaw
  if(m.turnAt&&t<m.turnAt&&Number.isFinite(m.px0)){
   const pAge=t-(m.pt0??m.t0)
   x=m.px0+(m.pvx??m.vx)*pAge
   z=m.pz0+(m.pvz??m.vz)*pAge
   yaw=Number.isFinite(m.pyaw)?m.pyaw:baseYaw
  }else{
   const segAge=m.turnAt?max(0,t-m.turnAt):age
   x=m.x0+m.vx*segAge
   z=m.z0+m.vz*segAge
   if(m.turnAt&&Number.isFinite(m.pyaw)){
    const u=ease((t-m.turnAt)/1.4)
    const dYaw=atan2(sin(baseYaw-m.pyaw),cos(baseYaw-m.pyaw))
    yaw=m.pyaw+dYaw*u
   }
  }
  const since=m.state==='acted'?max(0,t-(m.actAt??t)):-1
  const sinceSnort=m.snortAt?max(0,t-m.snortAt):-1
  // Unhurried glance & ear flick over ~14 s when tapped, or brief turn-away snort when crowded.
  const lookAct=since>=0&&since<14?ease(since/1.4)*(1-ease((since-10.5)/3.5)):0
  const lookShy=sinceSnort>=0&&sinceSnort<5.5?ease(sinceSnort/.8)*(1-ease((sinceSnort-3.2)/2.3))*.65:0
  const fade=min(ease(age/2.5),ease(left/6))
  out.x=x;out.z=z;out.yaw=yaw;out.speed=baseSpeed
  out.lookBack=max(lookAct,lookShy)*(m.side||1)
  const flickAct=since>=0&&since<6?sin(since*7.5)*ease(1-since/6):0
  const flickShy=sinceSnort>=0&&sinceSnort<3.5?sin(sinceSnort*8.5)*ease(1-sinceSnort/3.5):0
  out.earFlick=abs(flickShy)>abs(flickAct)?flickShy:flickAct
  const snAct=since>=0&&since<2.6?sin(clamp(since/2.6)*PI):0
  const snShy=sinceSnort>=0&&sinceSnort<2.6?sin(clamp(sinceSnort/2.6)*PI):0
  out.snort=max(snAct,snShy)
  out.submerge=0;out.fade=fade;out.age=age;out.left=left
  return out
 }

 if(m.kind==='loon'){
  const def=MEETING_KINDS.loon
  if(m.state==='idle'){
   const weave=sin(age*.42+(m.seed||0))*3.2
   const dWeave=cos(age*.42+(m.seed||0))*3.2*.42
   const dist=baseSpeed*age
   const x=m.x0+dirX*dist+rightX*weave
   const z=m.z0+dirZ*dist+rightZ*weave
   const yaw=atan2(dirX*baseSpeed+rightX*dWeave,-(dirZ*baseSpeed+rightZ*dWeave))
   // Constantly glancing back over its shoulder toward the boat behind it.
   const cycle=(age*.48+(m.seed||0)*1.3)%1
   const glance=cycle<.55?ease(cycle/.16)*(1-ease((cycle-.36)/.19)):0
   const side=((m.seed||0)&1)?1:-1
   const diveOut=left<3.5?ease((3.5-left)/2.4):0
   out.x=x;out.z=z;out.yaw=yaw;out.speed=hypot(baseSpeed,dWeave)
   out.lookBack=glance*side*(.78+.18*sin(age*1.9))
   out.submerge=diveOut
   out.fade=min(ease(age/1.8),1-diveOut)
   out.age=age;out.left=left
   return out
  }
  const rx=Number.isFinite(m.rx)?m.rx:m.x0
  const rz=Number.isFinite(m.rz)?m.rz:m.z0
  const since=max(0,t-(m.actAt??t))
  const raceYaw=Number.isFinite(m.ryaw)?m.ryaw:baseYaw
  const rdx=sin(raceYaw),rdz=-cos(raceYaw)
  const rrx=cos(raceYaw),rrz=sin(raceYaw)
  if(m.state==='racing'){
   const runT=min(since,LOON_RACE_TIME)
   // Smooth acceleration to race pace with playful surges so it stays thrilling & beatable.
   const dist=def.raceSpeed*(runT-.8*(1-ease(runT/1.6)))+.45*sin(runT*.95)
   const speed=def.raceSpeed*(.4+.6*ease(runT/1.6))+.42*cos(runT*.95)
   const sway=sin(runT*.75)*1.4
   const x=rx+rdx*dist+rrx*sway
   const z=rz+rdz*dist+rrz*sway
   // Frequent cheeky glances back over alternate shoulders while racing.
   const beat=since*.62
   const glance=max(0,sin(beat*PI))**.55
   const side=(Math.floor(beat)%2===0?1:-1)*(m.side||1)
   out.x=x;out.z=z;out.yaw=raceYaw+cos(runT*.75)*.08;out.speed=max(1.2,speed)
   out.lookBack=glance*side
   out.submerge=0;out.fade=1;out.age=age;out.left=left
   out.raceDist=dist;out.finishX=rx+rdx*LOON_RACE_DIST;out.finishZ=rz+rdz*LOON_RACE_DIST
   return out
  }
  const endDist=Number.isFinite(m.endDist)?m.endDist:LOON_RACE_DIST
  const ex=rx+rdx*endDist,ez=rz+rdz*endDist
  if(m.state==='won'){
   // Proud victory dive splash, pop back up bowing, then dive away.
   const glide=min(6,since*1.8)
   const x=ex+rdx*glide,z=ez+rdz*glide
   const diveA=since>.6&&since<4.4?sin(clamp((since-.6)/3.8)*PI):0
   const diveOut=left<3.2?ease((3.2-left)/2.2):0
   out.x=x;out.z=z;out.yaw=raceYaw+PI*ease((since-4.2)/1.8);out.speed=since<1.5?2.2*(1-since/1.5):.25
   out.lookBack=(since>4.5?.35*sin(since*2.2):0)
   out.submerge=max(diveA*.95,diveOut)
   out.fade=1-diveOut;out.age=age;out.left=left
   return out
  }
  // m.state === 'lost': brakes in a puff of spray, spins half round, waits smugly looking back.
  const coast=4.5*ease(since/2.8)
  const turn=ease(since/2.4)*2.65*(m.side||1)
  const diveOut=left<3.2?ease((3.2-left)/2.2):0
  out.x=ex+rdx*coast;out.z=ez+rdz*coast
  out.yaw=raceYaw+turn;out.speed=since<2.6?2.6*(1-since/2.6):.15
  out.lookBack=.42*sin(since*1.5)
  out.submerge=diveOut;out.fade=1-diveOut;out.age=age;out.left=left
  return out
 }

 if(m.kind==='sofa'){
  const fade=min(ease(age/2.2),ease(left/5))
  if(m.state==='idle'){
   out.x=m.x0+m.vx*age
   out.z=m.z0+m.vz*age
   out.yaw=baseYaw+.09*sin(age*.13+(m.seed||0))
   out.speed=baseSpeed
   out.stage=0;out.pose='sleep';out.since=0;out.paddle=0;out.lookAround=0
   out.submerge=0;out.fade=fade;out.age=age;out.left=left
   return out
  }
  const px=Number.isFinite(m.px)?m.px:m.x
  const pz=Number.isFinite(m.pz)?m.pz:m.z
  if(m.state==='pushed'){
   const dt=clamp(t-(m.pt??t),0,1.6)
   const damp=(1-exp(-dt*2.4))/2.4
   const vx=m.pvx||0,vz=m.pvz||0
   const curV=hypot(vx,vz)*exp(-dt*2.4)
   out.x=px+vx*damp
   out.z=pz+vz*damp
   out.yaw=baseYaw
   out.speed=curV
   out.stage=m.stage||1;out.pose='sleep';out.since=max(0,t-(m.actAt??t));out.paddle=0;out.lookAround=0
   out.submerge=0;out.fade=fade;out.age=age;out.left=left
   return out
  }
  if(m.state==='landed'){
   out.x=px;out.z=pz;out.yaw=baseYaw;out.speed=0
   out.stage=3;out.pose='landed';out.since=max(0,t-(m.actAt??t));out.paddle=0;out.lookAround=0
   out.submerge=0;out.fade=ease(left/5);out.age=age;out.left=left
   return out
  }
  // m.state === 'woke': wakes up, looks round in disbelief, grabs a cushion and paddles off!
  const since=max(0,t-(m.actAt??t))
  const wyaw=Number.isFinite(m.wyaw)?m.wyaw:baseYaw
  const wdx=sin(wyaw),wdz=-cos(wyaw)
  const lookPhase=since<3.8
  const paddleT=max(0,since-3.8)
  const pSpeed=1.95
  const dist=paddleT>0?pSpeed*(paddleT-.55*(1-ease(paddleT/1.5)))+.14*sin(paddleT*4.2):0
  const speed=paddleT>0?pSpeed*(.35+.65*ease(paddleT/1.5))+.45*max(0,cos(paddleT*4.2)):0
  const turnBlend=ease((since-2.2)/1.8)
  let dyaw=atan2(sin(wyaw-baseYaw),cos(wyaw-baseYaw))
  out.x=px+wdx*dist
  out.z=pz+wdz*dist
  out.yaw=baseYaw+dyaw*turnBlend+.05*sin(paddleT*4.2)*(paddleT>0?1:0)
  out.speed=speed
  out.stage=m.stage||0;out.pose='woke';out.since=since
  out.lookAround=lookPhase?sin(clamp((since-.4)/3.2,0,1)*PI*2.1):0
  out.paddle=paddleT>0?paddleT:0
  out.submerge=0;out.fade=ease(left/4.5);out.age=age;out.left=left
  return out
 }

 if(m.kind==='mailbox'){
  const x=m.x0+m.vx*age
  const z=m.z0+m.vz*age
  const yaw=baseYaw+.22*sin(age*.18+(m.seed||0))
  const since=m.state==='acted'?max(0,t-(m.actAt??t)):-1
  const open=since>=0?ease(since/.85):0
  const fade=min(ease(age/2),ease(left/5))
  out.x=x;out.z=z;out.yaw=yaw;out.speed=baseSpeed
  out.open=open;out.since=max(0,since)
  out.submerge=0;out.fade=fade;out.age=age;out.left=left
  return out
 }

 if(m.kind==='hat'){
  if(m.state==='idle'){
   const x=m.x0+m.vx*age
   const z=m.z0+m.vz*age
   const yaw=baseYaw+age*.28+sin(age*.6+(m.seed||0))*.35
   const fade=min(ease(age/2),ease(left/5))
   out.x=x;out.z=z;out.yaw=yaw;out.speed=baseSpeed
   out.phase='hat';out.since=0;out.hidden=false
   out.submerge=0;out.fade=fade;out.age=age;out.left=left
   return out
  }
  if(m.state==='seeking'){
   // Hat has been fished aboard; owner is rowing up in ~22 s ahead on your course.
   out.x=m.x;out.z=m.z;out.yaw=baseYaw;out.speed=0
   out.phase='seeking';out.since=max(0,t-(m.actAt??t));out.hidden=true
   out.submerge=0;out.fade=0;out.age=age;out.left=left
   return out
  }
  const ox=Number.isFinite(m.ox)?m.ox:m.x0
  const oz=Number.isFinite(m.oz)?m.oz:m.z0
  const oyaw=Number.isFinite(m.oyaw)?m.oyaw:baseYaw
  const odx=sin(oyaw),odz=-cos(oyaw)
  const orx=cos(oyaw),orz=sin(oyaw)
  const oAge=max(0,t-(m.ownerSpawnAt??m.actAt??t))
  if(m.state==='owner'){
   // Bareheaded owner rows slowly in a searching zig-zag peering over the water for their hat.
   const spd=MEETING_KINDS.hat.ownerSpeed
   const sway=sin(oAge*.32+(m.seed||0))*4.2
   const dSway=cos(oAge*.32+(m.seed||0))*4.2*.32
   const dist=spd*oAge
   const x=ox+odx*dist+orx*sway
   const z=oz+odz*dist+orz*sway
   const yaw=atan2(odx*spd+orx*dSway,-(odz*spd+orz*dSway))
   out.x=x;out.z=z;out.yaw=yaw;out.speed=hypot(spd,dSway)
   out.phase='owner';out.since=oAge;out.hidden=false;out.restored=0
   out.submerge=0;out.fade=min(ease(oAge/2),ease(left/5));out.age=age;out.left=left
   return out
  }
  // m.state === 'returned': pauses beaming with hat restored on his head, tips it, then rows happily away!
  const since=max(0,t-(m.actAt??t))
  const rx=Number.isFinite(m.rx)?m.rx:ox
  const rz=Number.isFinite(m.rz)?m.rz:oz
  const ryaw=Number.isFinite(m.ryaw)?m.ryaw:oyaw
  const rdx=sin(ryaw),rdz=-cos(ryaw)
  const moveT=max(0,since-4.2)
  const spd=moveT>0?2.35*ease(moveT/2.2):0
  const dist=moveT>0?2.35*(moveT-1.1*(1-ease(moveT/2.2))):0
  out.x=rx+rdx*dist;out.z=rz+rdz*dist;out.yaw=ryaw;out.speed=spd
  out.phase='returned';out.since=since;out.hidden=false;out.restored=ease(since/.75)
  out.submerge=0;out.fade=ease(left/5);out.age=age;out.left=left
  return out
 }

 if(m.kind==='mist'){
  const x=m.x0+m.vx*age
  const z=m.z0+m.vz*age
  const since=m.state==='acted'?max(0,t-(m.actAt??t)):-1
  // On clap: fiddle pauses, takes a graceful courtly bow (0.6..4.8 s), then dissolves into lifting mist!
  const bow=since>=0?ease((since-.4)/1.1)*(1-ease((since-4.6)/1.6)):0
  const dissolve=since>=0?ease((since-3.8)/7.5):0
  const fade=min(ease(age/3.2),ease(left/6))*(1-dissolve)
  out.x=x;out.z=z;out.yaw=baseYaw;out.speed=baseSpeed
  out.bow=bow;out.dissolve=dissolve;out.since=max(0,since)
  out.playing=since<0||since<1.1
  out.submerge=0;out.fade=fade;out.age=age;out.left=left
  return out
 }

 if(m.kind==='lanterns'){
  const x=m.x0+m.vx*age
  const z=m.z0+m.vz*age
  const since=m.state==='acted'?max(0,t-(m.actAt??t)):-1
  const lit=since>=0?ease(since/1.4):0
  const flare=since>=0&&since<1.6?sin(clamp(since/1.6)*PI):0
  const fade=min(ease(age/3),ease(left/6))
  out.x=x;out.z=z;out.yaw=baseYaw+.08*sin(age*.11+(m.seed||0));out.speed=baseSpeed
  out.lit=lit;out.flare=flare;out.since=max(0,since)
  out.submerge=0;out.fade=fade;out.age=age;out.left=left
  return out
 }

 if(m.kind==='tearaft'){
  const x=m.x0+m.vx*age
  const z=m.z0+m.vz*age
  const yaw=baseYaw+.06*sin(age*.14+(m.seed||0))
  const fade=min(ease(age/2.2),ease(left/5))
  let tilt=0,pour=0,level=0,since=0
  if(m.state==='holding'){
   since=max(0,t-(m.holdAt??t))
   tilt=(m.holdSide||1)*ease(since/.85)
  }else if(m.state==='poured'){
   since=max(0,t-(m.actAt??t))
   tilt=(m.holdSide||1)*(1-ease(since/.65))
   level=ease(since/.65)
   pour=since>.45&&since<5.2?ease((since-.45)/.8)*(1-ease((since-4.2)/1.0)):0
  }else if(m.state==='solo'){
   since=max(0,t-(m.actAt??t))
   tilt=(m.holdSide||1)*(.95-.25*ease(since/2.2))
   pour=since>.25&&since<3.8?ease((since-.25)/.65)*(1-ease((since-2.9)/.9))*.65:0
  }
  out.x=x;out.z=z;out.yaw=yaw;out.speed=baseSpeed
  out.tilt=tilt;out.pour=pour;out.level=level;out.since=since
  out.submerge=0;out.fade=fade;out.age=age;out.left=left
  return out
 }

 if(m.kind==='beaver'){
  const since=m.state==='acted'?max(0,t-(m.actAt??t)):-1
  // Pauses cleanly for ~2.6 s to inspect the stick and slap its tail, then resumes proudly!
  const pauseT=since>=0?min(since,2.6):0
  const moveAge=max(0,age-pauseT*.82)
  const sway=sin(moveAge*.55+(m.seed||0))*1.4
  const dSway=cos(moveAge*.55+(m.seed||0))*1.4*.55
  const x=m.x0+dirX*(baseSpeed*moveAge)+rightX*sway
  const z=m.z0+dirZ*(baseSpeed*moveAge)+rightZ*sway
  const pausing=since>=0&&since<2.6
  const curSpd=pausing?baseSpeed*.18:baseSpeed*(since>=2.6?1.12:1)
  const yaw=atan2(dirX*max(.4,curSpd)+rightX*dSway,-(dirZ*max(.4,curSpd)+rightZ*dSway))
  // Crisp tail raise (0.7..1.45 s) and thunderous water slap (1.45..2.05 s).
  const slap=since>=.7&&since<2.2?(since<1.45?ease((since-.7)/.75):1-ease((since-1.45)/.18)):0
  const splash=since>=1.42&&since<2.8?sin(clamp((since-1.42)/1.38)*PI):0
  const fade=min(ease(age/2),ease(left/5))
  out.x=x;out.z=z;out.yaw=yaw;out.speed=curSpd
  out.stick=since>=0?ease(since/.7):0
  out.slap=slap;out.splash=splash;out.since=max(0,since);out.pausing=pausing
  out.submerge=0;out.fade=fade;out.age=age;out.left=left
  return out
 }

 if(m.kind==='kite'){
  const x=m.x0+m.vx*age
  const z=m.z0+m.vz*age
  const since=m.state==='acted'?max(0,t-(m.actAt??t)):-1
  // Reel down from 16.5 m -> 3.4 m over 2.6 s, hover 4.2 s to read note, climb back up over 3.4 s!
  let dip=0
  if(since>=0&&since<10.5){
   if(since<2.6)dip=ease(since/2.6)
   else if(since<6.8)dip=1
   else dip=1-ease((since-6.8)/3.7)
  }
  const fade=min(ease(age/2.2),ease(left/5))
  out.x=x;out.z=z;out.yaw=baseYaw;out.speed=baseSpeed
  out.dip=dip;out.since=max(0,since);out.reel=(since>=0&&since<2.6)?1:(since>=6.8&&since<10.5?-1:0)
  out.submerge=0;out.fade=fade;out.age=age;out.left=left
  return out
 }

 out.x=m.x0+(m.vx||0)*age;out.z=m.z0+(m.vz||0)*age;out.yaw=baseYaw;out.speed=0;out.lookBack=0;out.submerge=0;out.fade=1;out.age=age;out.left=left
 return out
}

export function canMeetAction(m,pos,t,isShip=false,playerId=0){
 if(m?.kind==='reeds'&&t<m.t0+6)return false
 if(!m||!pos)return false
 if(hazards[m.kind])return canHelp(m,pos,t,isShip)
 if(m.kind==='sofa'){
  if(m.state!=='idle'||m.hailed)return false
 }else if(m.kind==='hat'){
  if(m.state!=='idle'&&m.state!=='owner')return false
 }else if(m.kind==='tearaft'){
  if(m.state!=='idle'&&m.state!=='holding')return false
  if(m.state==='holding'&&playerId&&m.holdBy&&playerId===m.holdBy&&(t-(m.holdAt||0))<TEARAFT_SOLO_DELAY)return false
 }else if(m.state!=='idle'){
  return false
 }
 const def=MEETING_KINDS[m.kind]
 if(!def)return false
 const at=meetingAt(m,t)
 if(at.left<4)return false
 let reach=isShip?(def.shipReach||def.reach):def.reach
 if(m.kind==='hat'&&m.state==='owner')reach=isShip?(def.ownerShipReach||def.ownerReach):def.ownerReach
 return hypot(pos.x-at.x,pos.z-at.z)<=reach
}

// The encounter stays with the fighter, so a change of watch cannot leave
// a second prompt on the same boat.
export function armedAtOars(w,p){
 if(overhead(w,p.id))return true
 const q=p.travel
 if(!q?.row)return false
 for(const id in w.province.tracks){
  const e=w.province.tracks[id]
  if(e.hp>0&&(e.kind==='vesksnapper'||e.kind==='marshdrake')&&hypot(e.x-q.x,e.z-q.z)<38)return true
 }
 return false
}
export function overhead(w,id){
 return w.province?.enemies?.find(e=>e.hp>0&&!e.index&&e.shadow&&e.shadow.who===id&&e.shadow.phase!=='leave')
}

// The quick key and the ordinary boat prompt answer the same knock.
export function knocking(w,id){
 return w.meetings?.find(m=>m.kind==='keel'&&m.state==='knock'&&m.hands.includes(id)&&w.time-m.t0<12)
}
