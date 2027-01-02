// The same signals are read at the helm and by the hands on the yard.
import {isNight} from './talk.js'
import {day} from './traffic.js'
import {range,offset,hulls,boardable} from './navy.js'
export const seaPrizes={
 ox:{voice:'tooth',ship:'The Iron Ox',people:'dwarf',captain:'Brass Tooth',end:'bow',name:'Ox horns',use:'Sound a way to open water and mark hulls under ice.',
  watch:[970,1320],threat:['Steam trail · Turn off the ram','Vent scald · Keep off the bow','Twin bubbles · Clear the lane'],
  stages:['Shoot the horn valves','Hit the vent floats','Strike the boiler inside 115 m'],calls:['Open the blowpipe','Jam the diving vanes'],
  after:'The Ox blew a hole in the shelf. There’s a little time to make the sounding line.'},
 warden:{voice:'flint',ship:'The Keel-Ripper',people:'gral',captain:'Captain Urvek',mate:'Abel Flint',matePeople:'human',end:'stern',name:'Flint’s yoke',use:'Tow a drifting fleet ship to safety.',
  watch:[600,950],threat:['Port guns · Bailiff screens','Lower guns · Cut the far tow','Both decks · Face the bow'],
  stages:['Shoot Bailiff’s fairlead','Shoot Turnkey’s tow float','Fire down the ends inside 115 m'],calls:['Cast Bailiff loose','Send the wounded home'],
  after:'Bailiff put in at the first landing with the wounded under clean sheets.'},
 match:{voice:'kiln',ship:'The Red Tusk',people:'orc',captain:'Old Kiln',end:'bow',name:'Kiln’s red scoop',use:'Quench a burning deck within 85 m.',
  watch:[780,1130],threat:['Pitch runs downwind','Fire pots · Sheer away','All three pots · Keep moving'],
  stages:['Shoot the pitch pipes','Break the fuse locks','Shoot the last pot inside 115 m'],calls:['Flood the trough under sail','Rescue the ledger'],
  after:'The wreckers left the ledger in a bucket. Six names have washed out.'},
 bellows:{voice:'reed',ship:'The Bellows',people:'vesk',captain:'Reed',end:'stern',name:'Reed’s perch',use:'Show ships beyond a headland.',
  watch:[550,950],threat:['Bird marks the fall · Turn','Twin falls · Run inside 120 m','Blind mortar · Change speed'],
  stages:['Shoot the range flags','Cut the long tether inside 120 m','Hit the mortar inside 115 m'],calls:['Free the first bird','Loose the last tether'],
  after:'Eagles nest above Flintlock again. A range flag hangs from the tallest pine.'},
 needle:{voice:'squall',ship:'The Gale-Spire',people:'elf',captain:'Kit Squall',end:'bow',name:'Squall’s spindle',use:'Swing round a rock or pier under way.',
  watch:[210,640],threat:['Rudder hooks · Order marines','Screen the spar with smoke','Spar out · Keep moving'],
  stages:['Break the rudder hooks','Shoot the spar in smoke','Hit the footrope inside 115 m'],calls:['Reeve the turning line','Pin the spar to the pontoon'],
  after:'The sailmaker has cut her footrope. She’s on the Rag Fair, mending sails for her passage.'},
 queen:{voice:'crow',ship:'The Black Wake',captain:'Hester Crow',end:'stern',name:'Widow’s drum',use:'Draw a disabled foe to the beam for boarding.',
  watch:[980,1380],threat:['Chain shot · Protect the rig','Burning chain · Turn out','The drum hauls your bow'],
  stages:['Shoot the chain lockers','Shoot the brake','Break the drum inside 115 m'],calls:['Cut the sail clear','Slip under the slack end'],
  after:'Three cogs crossed the narrows together. Nobody took a toll.'},
 raid:{voice:'pike',ship:'Pike’s Pardon',name:'Pardon pennant',end:'stern',captain:'Jacob Pike',use:'Lead pursuers off a friendly ship.',
  watch:[0,320],threat:['False colours · Answer the hail','Crossfire · Drop the false staff','Pike is coming alongside'],
  stages:['Answer, then shoot the hoist','Shoot the false flag afloat','Guard the trader · Fire inside 115 m'],calls:['Ask the trader for her signal','Send the trader back at Pike'],
  after:'The deserters are asking for passage. Their pardon has the wrong names on it.'},
 assize:{voice:'grubb',ship:'The Sovereign’s Debt',name:'Grubb’s scales',end:'bow',captain:'Septimus Grubb',people:'human',use:'Give up a broadside to direct fleet guns.',
  watch:[1710,2100],threat:['Watch the signalling ship','Sentence · Break the lit scale','Stern guns · Cut across'],
  stages:['Silence the witness','Shoot the lit pan','Rake the stern inside 115 m'],calls:['Seize the writ','Unlock the debt books'],
  after:'Prisoners fished the pages out of the lake and fed them to the cook fire.'},
 night:{voice:'wick',name:'Wick’s cage',end:'bow',captain:'Ada Wick',use:'Mark wakes for every ship nearby.',
  stages:['Break the shutters','Sink the fire floats','Shoot Wick inside 115 m'],calls:['Pull the bell rope','Douse the last cage']},
 tongs:{voice:'bell',name:'Bell’s shears',end:'stern',captain:'Captain Sellik',people:'vesk',mate:'Lockjaw Bell',matePeople:'orc',use:'Cut nearby nets and hooks. If clear, release your prize tow.',
  stages:['Break Pincer’s hooks','Hit Anvil’s net drum','Shoot the flagship inside 115 m'],calls:['Hook the key from the yard','Open the prison hatches']}
}
// These five already have their own fights. Only the ten challenges
// above ask the helm to hail before engaging.
export const shipParts={...seaPrizes,
 gold:{end:'stern',name:'Paymaster’s chest',use:'Send a repair kit to a neighbour who has none.'},
 toll:{end:'bow',name:'Martha’s seal',use:'Give nearby ships safe passage past Martha for five minutes.'},
 gate:{end:'stern',name:'Flint’s brazier',use:'Raise a smoke screen for six seconds.'},
 press:{end:'bow',name:'Rissek’s drum',use:'Brace the ships around you for the next blow.'},
 snip:{end:'bow',name:'The Snip’s shuttle',use:'Mend the worst torn sail nearby.'}
}
// A flag from before the fittings were made still proves a victory.
// A copied Wakewright drawing does not.
const crowHands=['human','orc','dwarf','elf']
export function prizeMate(s,i){
 if(s.hunt&&!s.warrant&&!s.post&&i===0)return seaPrizes[s.hunt]?.mate
}
export function prizePeople(s,i){
 if(!s.hunt||s.warrant)return
 if(s.hunt==='queen')return crowHands[i%4]
 const prize=seaPrizes[s.hunt]
 return prizeMate(s,i)?prize.matePeople:prize?.people
}
export const ownsPart=(p,k)=>!!p?.seaPrizes?.[k]||!seaPrizes[k]&&p?.seaFlags?.[k]!=null
export function prizeWatch(e,t){
 if(!seaPrizes[e.hunt]||e.warrant||e.battle)return false
 const watch=seaPrizes[e.hunt].watch
 if(e.hunt==='ox'&&e.winterRun)return true
 return watch?t%day>=watch[0]&&t%day<watch[1]:e.hunt==='night'?isNight(t):t%day<400
}
export function witness(f,e){
 const q=e.ruse
 return netEnds(f,e)[(q.signal||1)-1]
}
export const bellLine=e=>offset(e,0,hulls[e.hull].L*.5+18)
export function falseLight(e,t,i=0){
 const f=Math.min(1,Math.max(0,(t-e.ruse.start)/6))
 return offset(e,Math.sin(e.ruse.start+i*3)>0?(65+i*24)*f:-(65+i*24)*f,f*(i*41-13))
}
export function netEnds(f,e){
 const wing=i=>f.enemies.find(q=>!q.warrant&&!q.battle&&q.hunt===e.hunt&&q.post===i&&q.hp>0&&!q.lock&&(!e.ruse||q.ruse?.lead===e.id))
 return [wing(1)||e,wing(2)||e]
}
export function targetOf(f,e,t){
 const q=e.ruse,part=seaPrizes[e.hunt]
 const {stage,left}=q
 let at=e
 if(!left&&stage===1&&q.slack)at=q.slack
 else if(q.float&&(left||e.hunt==='night'))at=q.float
 else if(e.hunt==='night'&&!left&&!stage)at=bellLine(e)
 else if(e.hunt==='warden'&&!stage)at=netEnds(f,e)[0]
 else if(e.hunt==='assize'&&!stage&&left)at=witness(f,e)
 else if(e.hunt==='tongs'&&(!stage||stage===1&&left))at=netEnds(f,e)[stage]
 const open=q.openUntil>t,remaining=Math.ceil(Math.max(0,(open?q.openUntil:q.strike)-t))
 return {at,open,remaining,text:q.broken?'Board or sink her':left?part.stages[stage]:part.calls[stage]}
}
// Both quick fire and the sight can pick the exposed target. A locked
// hull still takes precedence over the suggested shot.
export function prizeShot(f,s,t){
 const e=f.enemies.find(o=>o.ruse?.hands?.includes(s.id))
 const q=e?.ruse
 if(!q?.left||q.openUntil<=t||q.scored[s.id]===q.pass)return
 return targetOf(f,e,t).at
}
export function prizeOffer(f,s,t){
 if(!s||s.racing||s.shroud||s.lift||s.ballast||s.board||s.lost||s.pilotage||s.mast||s.winterCamp||s.boundUntil>t)return
 const mine=f.enemies.find(o=>o.ruse?.hands?.includes(s.id))
 for(const e of f.enemies){
  if(mine&&mine!==e)continue
  if(e.post||e.battle||e.warrant||e.retreat>t||!seaPrizes[e.hunt]||e.hp<=0||e.iced||e.lock||e.struck||e.dead||boardable(e))continue
  const q=e.ruse
  if(!q){
   if(!prizeWatch(e,t)&&!(s.rematch?.[e.hunt]>t)||range(s,e)>310)continue
   return {id:e.id,op:'pursue',text:e.pale?'Hail The Pale Lantern':seaPrizes[e.hunt].ship?'Hail '+seaPrizes[e.hunt].ship:e.hunt==='night'?'Hail Wick’s Lantern':'Challenge The Sedge-Barge'}
  }
  if(!q.hands.includes(s.id)){
   if(range(s,e)<=310)return {id:e.id,op:'pursue',text:'Join the chase'}
   continue
  }
  const {at,open,text}=targetOf(f,e,t)
  if(e.hunt==='raid'&&!q.stage&&q.left&&e.aimAt>t&&q.answer!==q.pass+1&&range(s,e)<240)return {id:e.id,op:'snatch',text:'Answer the trader'}
  // Two long iron bows can touch before the centres come within 36 m.
  const reach=e.hunt==='ox'&&!q.left&&Math.abs(s.speed)<1.6?Math.max(36,(hulls[s.hull].L+hulls[e.hull].L)*.5+2):36
  if(!open||s.snaredUntil>t||range(s,at)>reach)continue
  if(!q.left&&e.hunt==='match'&&!q.stage&&Math.abs(s.speed)<3)return
  if(!q.left)return {id:e.id,op:q.stage?'unlock':'snatch',text}
  if(hulls[s.hull].oared&&q.scored[s.id]!==q.pass)return {id:e.id,op:'snatch',text:'Cut a lashing'}
 }
}
export const rigged=(s,k)=>s?.relics?.[shipParts[k].end]===k

export function chaseHint(f,s,t){
 const e=f.enemies.find(o=>o.ruse?.hands?.includes(s.id))
 if(!e)return ''
 const q=e.ruse,night=e.hunt==='night'
 if(q.broken)return q.lowered>t?'She strikes · Hold fire to board':'Board within 70 m or sink her'
 if(s.fire>0&&s.order!=='pump')return 'Oil on deck · Order carpenters'
 const {open,remaining,text}=targetOf(f,e,t)
 const n=q.stage+1+' / 3 · '
 if(!open){
  const threat=seaPrizes[e.hunt].threat?.[q.stage]??(night?q.stage?'Burning oil · Turn away':'Raking fire':q.stage===2?'Crush · Clear the bow':'Net · Steer outside')
  return n+threat+' · '+(s.brace>7?'Braced':remaining<=2?'Brace B':'Brace in '+(remaining-1)+' s')
 }
 if(e.hunt==='raid'&&!q.stage&&q.left&&q.answer!==q.pass)return n+'Missed hail · Answer the next bell'
 if(e.hunt==='needle'&&q.stage===1&&q.left&&!q.pinned)return n+'Smoke or marines inside 30 m'
 if(!q.left&&e.hunt==='match'&&!q.stage&&Math.abs(s.speed)<3)return n+'Raise sail · Flood the trough at 7 mph'
 if(!q.left)return n+text+' · 36 m'
 if(q.scored[s.id]===q.pass)return n+'Line cut · Make room to turn'
 if(hulls[s.hull].oared)return n+'Cut the line · 36 m · '+q.left+' left'
 return n+text+' · '+Math.ceil(q.left/2)+' left · '+remaining+' s'
}
