// Plans for the great places of the lake. Local metres, +Z being the front.
// Heights are above the site's own datum, y.
import {nightglass} from './siteNightglass.js'
import {ferrymen} from './siteNarrows.js'
import {camp} from './siteCamp.js'
import {music} from './siteMusic.js'
import {gullrock,duchesnay,wasi,sisters} from './sitesEast.js'
import {haven} from './siteHaven.js'
import {lavase,sturgeon,gold,fraser,wisps} from './sitesIsles.js'
import {mine,brigade} from './sitesDeep.js'
import {balloons} from './siteBalloons.js'
import {curios} from './curios.js'
import {fleche} from './siteArchery.js'
import {manitou} from './sitesManitou.js'
import {waySites} from './waySites.js'
import {settleSites} from './settle/index.js'
export const wonders=[nightglass,ferrymen,camp,music,haven,gullrock,duchesnay,wasi,sisters,lavase,sturgeon,gold,fraser,wisps,mine,brigade,...balloons,...curios,fleche,...manitou,...waySites,...settleSites]

import {from} from './plan.js'
import {hourOf,routePoints,samplePolyline,buildingSpec} from './settle/kit.js'
import {applySiteReach} from './stopReach.js'
import {mistHookCycle} from './mistHook.js'
import {weatherAt} from './skies.js'
import {dayOfYear,lakeDay,yearDays,yearStartFor} from './season.js'

const {sin,cos,PI}=Math
export const spin=t=>t*.52
const replies=[
 ['“Come in.”','“Mind the cat.”','“Did you let the cat out?”'],
 ['There is a knock at the back.','There is a knock at the front.'],
 ['A chair scrapes.','The chair goes back.'],
 ['“I am out.”','“Still out.”'],
 ['A dog wakes up.','Two dogs wake up.','“For pity’s sake.”'],
 ['“Just leave it on the step.”','“Have you brought a step?”'],
 ['Somebody draws the curtains.'],
 ['“Who is it?”','“I thought so.”']
]
// The same doors in the plan and the picture. Leave an aisle into the middle.
export const doors=Array.from({length:23},(_,i)=>{
 const a=i<15?(i+.5)*PI*2/15:(i-14.5)*PI/4,r=(i<15?11:5.8)+sin(i*7)*.65
 return {x:r*sin(a),z:r*cos(a),a:a+.4*sin(i*13),id:'door-'+(i+1)}
})
export const wonderHeight=(s,o)=>o.level!=null?o.level-s.y:(s._ground?.(o.base?.x??o.x,o.base?.z??o.z)??0)+(o.y??(o.do==='sit'?.45:0))
// Calendar gate over the 144-day year. Inclusive [start, end], wrapping round
// the new year when start > end (for example [138, 4] or [34, 25]).
export function inDays(days,w){
 if(!days)return true
 const [a,b]=days,d=dayOfYear(w||{time:0})
 return a<=b?d>=a&&d<b+1:d>=a||d<b+1
}
export const yearOf=w=>Math.floor(((w?.time??0)-(w?.yearStart??yearStartFor(0)))/(lakeDay*yearDays))

// Deterministic autumn flight over Goose Island for a given lake year.
// Five true V skeins of 9 to 35 geese crossing north to south at 35 to 70 m
// altitude, spaced 42 to 68 s apart. Computed identically on client and server.
export function gooseFlight(year){
 const y=((Math.trunc(year||0))%100000+100000)%100000
 let s=(Math.imul(y,2654435761)^0x9e3779b9)>>>0
 const next=()=>{s=(Math.imul(s^s>>>15,2246822519)+3266489917)>>>0;return (s>>>8)/16777216}
 const skeins=[]
 let at=4
 for(let i=0;i<5;i++){
  const count=9+Math.floor(next()*27)
  const altitude=36+Math.round(next()*32)
  const lateral=Math.round((next()*2-1)*18)
  const speed=13.5+next()*3
  const gap=42+Math.round(next()*26)
  const wingBias=next()<.5?-1:1
  const leg=420/speed
  skeins.push({index:i,count,altitude,lateral,speed,start:at,gap,leg,wingBias})
  at+=gap
 }
 const total=skeins.reduce((sum,k)=>sum+k.count,0)
 const last=skeins[skeins.length-1]
 const duration=Math.ceil(last.start+last.leg+2)
 return {year:Math.trunc(year||0),skeins,total,duration}
}

// Deterministic silver smelt run under the Pike Rapids jetty lanterns.
// Every 13.5 s a bright dense shoal surges through the golden pool for ~3.5 s,
// then thins to scattered stragglers. Shared by client visual and server catch.
export function smeltWave(time){
 const t=Number(time)||0,period=13.5
 const cyc=Math.floor(t/period),u=((t%period)+period)%period
 const peak=5.2+1.8*sin(cyc*2.17+.7)
 const density=Math.exp(-(((u-peak)/1.85)**2))
 return {density,peak,u,cyc,running:density>.42}
}
export function smeltCatch(time){
 const w=smeltWave(time)
 const h=Math.imul(Math.floor((Number(time)||0)*2)^0x517cc1b7,2654435761)>>>0
 const jitter=(h%5)-2 // -2..+2 natural variation
 if(w.density>=.78){
  const count=Math.max(19,Math.min(31,Math.round(21+w.density*8)+jitter))
  return {count,tier:'run',density:w.density}
 }
 if(w.density>=.42){
  const count=Math.max(8,Math.min(18,Math.round(9+(w.density-.42)/.36*8)+jitter))
  return {count,tier:'edge',density:w.density}
 }
 const count=Math.max(1,Math.min(5,Math.round(1+w.density*6)+(h%2)))
 return {count,tier:'thin',density:w.density}
}

// Deterministic Portage Landing winter ice-harvest canal (days 10-19).
// Cut ice blocks glide from the outer saw-pit (+8.5 m) past the iron grapple
// tongs (0 m) toward the shore skid (-8.5 m). Client and server compute the
// exact same blocks from world time so players can spot prime blue heart-ice
// cakes and time their heave cleanly.
export const ICE_SLOT_DT=3.8,ICE_SPEED=1.55
export function iceSlot(k){
 const n=Math.trunc(k||0)
 const h=Math.imul(n^0x45d9f3b,2654435761)>>>0
 const u=(h&1023)/1023,v=((h>>>10)&1023)/1023
 const kind=u<.30?"prime":u<.72?"clear":u<.90?"slush":"gap"
 const baseLb=kind==="prime"?310+((h>>>10)%46):kind==="clear"?185+((h>>>10)%46):kind==="slush"?55+((h>>>10)%31):0
 const w=kind==="prime"?1.08:kind==="clear"?.86:.64
 const d=kind==="prime"?.94:kind==="clear"?.78:.62
 const th=kind==="prime"?.46:kind==="clear"?.34:.20
 return {k:n,kind,baseLb,w,d,th,phase:v*6.28318,xOff:(v-.5)*.28}
}
export function iceChannel(time){
 const t=Number(time)||0,center=Math.round(t/ICE_SLOT_DT),blocks=[]
 for(let k=center-3;k<=center+3;k++){
  const slot=iceSlot(k)
  if(slot.kind==="gap")continue
  const z=(k*ICE_SLOT_DT-t)*ICE_SPEED
  if(z>=-9.2&&z<=9.2)blocks.push({...slot,z})
 }
 return blocks
}
export function iceCatch(time){
 const t=Number(time)||0,k=Math.round(t/ICE_SLOT_DT),slot=iceSlot(k)
 const dist=Math.abs((k*ICE_SLOT_DT-t)*ICE_SPEED)
 if(slot.kind==="gap"||dist>1.25)return {lb:0,grade:"miss",kind:slot.kind,dist}
 if(dist<=.62)return {lb:slot.baseLb,grade:slot.kind,kind:slot.kind,dist}
 const lb=Math.max(40,Math.round(slot.baseLb*(.74-(dist-.62)*.26)))
 return {lb,grade:"edge",kind:slot.kind,dist}
}

// Deterministic Granite Lookout lowbush blueberry flushes (days 85-92).
// Four sunlit summit ledges ripen on staggered 26-35 s cycles; players walk
// the granite knob and pick where the blue clusters hang heaviest into a
// four-pick tin lard pail before weighing in at the rangers’ brass steelyard.
export const BERRY_LEDGES=["North Ledge","East Crack","South Moss-Shelf","West Cairn"]
const BERRY_PERIODS=[26,31,35,29],BERRY_PHASES=[.05,.38,.72,.21]
export function berryFlush(time,patch=0){
 const i=((Math.trunc(patch)||0)%4+4)%4,t=Number(time)||0
 const raw=.5-.5*Math.cos(2*PI*(t/BERRY_PERIODS[i]+BERRY_PHASES[i]))
 const ripeness=raw*raw*(3-2*raw)
 const tier=ripeness>=.68?"heavy":ripeness>=.36?"fair":"thin"
 return {patch:i,name:BERRY_LEDGES[i],ripeness,tier}
}
export function berryPick(time,patch=0){
 const f=berryFlush(time,patch)
 const qt=f.tier==="heavy"
  ?Math.round((1.5+(f.ripeness-.68)/.32*.5)*10)/10
  :f.tier==="fair"
   ?Math.round((.9+(f.ripeness-.36)/.32*.5)*10)/10
   :Math.round((.4+f.ripeness/.36*.3)*10)/10
 return {...f,qt}
}

// Deterministic St. Roch's Clearing Parish Box Social auction (days 62-69).
// Every 28 s a ribbon-tied supper hamper hangs from the brass spring-balance
// gallows. Heavy feast baskets visibly sag the spring and sway slowly, while
// Barnabe's hay-stuffed decoys ride high and light.
export const BOX_LOT_DT=28
export const BOX_RIBBONS=[
 {id:'crimson',name:'Crimson Ribbon',hex:0xb82e2a},
 {id:'cobalt',name:'Cobalt Ribbon',hex:0x2a5496},
 {id:'amber',name:'Amber Ribbon',hex:0xc88a24},
 {id:'emerald',name:'Emerald Ribbon',hex:0x2e7548}
]
const BOX_HEAVY=[
 {contents:'hot pork tourtiere, maple cream pie and a stoneware jar of shrub',clue:'Heavy as a cast-iron skillet; warm pastry scent and a glass jar clinking inside.'},
 {contents:'smoked whitefish loaf, wild plum preserves and buttered scones',clue:'Solid and dense on the hook, dragging the brass pointer clean past four pounds.'},
 {contents:'roast grouse pie, spiced apples and two loaves of honey bannock',clue:'Steaming right through the linen napkin; the wicker handles creak under the weight.'},
 {contents:'glazed ham, pickled beets and a thick wedge of cheddar',clue:'Sinks the spring deep with a slow, honest pendulum swing.'}
]
const BOX_FAIR=[
 {contents:'warm oatcakes, blueberry jam and a flask of sweet buttermilk',clue:'Fair picnic weight; smells of toasted oats and summer berries.'},
 {contents:'rhubarb custard tart and four brown-sugar crullers',clue:'Balanced and steady in the hand, neither a feast nor a trick.'},
 {contents:'sourdough boule, herb butter and crisp garden radishes',clue:'Honest lunch weight with a crusty loaf knocking the lid.'}
]
const BOX_DECOY=[
 {contents:'Barnabe Ouellet’s timothy hay wrapped round two raw turnips',clue:'Suspiciously light: rustles like dry timothy hay tucked under lace.'},
 {contents:'a hollow meringue shell and three painted pine cones',clue:'Bobs like a cork on the brass hook; barely nudges the spring.'},
 {contents:'folded choir bulletins weighted with one smooth creek pebble',clue:'Rattles hollow when you lift the rim. Somebody is grinning behind the porch.'}
]
export function boxLot(lotIndex){
 const n=Math.trunc(lotIndex||0)
 const h=Math.imul(n^0x517cc1b7,2654435761)>>>0
 const ribbon=BOX_RIBBONS[h&3]
 const u=((h>>>2)&1023)/1023,v=((h>>>12)&1023)/1023
 const tier=u<.36?'heavy':u<.72?'fair':'decoy'
 const lb=tier==='heavy'
  ?Math.round((4.0+v*1.8)*10)/10
  :tier==='fair'
   ?Math.round((2.6+v*1.1)*10)/10
   :Math.round((1.2+v*.7)*10)/10
 const pool=tier==='heavy'?BOX_HEAVY:tier==='fair'?BOX_FAIR:BOX_DECOY
 const pick=pool[(h>>>22)%pool.length]
 const sag=.08+((lb-1.2)/4.6)*.34
 return {lot:n,ribbon,tier,lb,sag,contents:pick.contents,clue:pick.clue}
}
export function boxAuction(time){
 const t=Number(time)||0
 const lot=Math.floor(t/BOX_LOT_DT)
 const elapsed=((t%BOX_LOT_DT)+BOX_LOT_DT)%BOX_LOT_DT
 const stage=elapsed<16?'once':elapsed<22?'twice':elapsed<26?'last':'sold'
 return {...boxLot(lot),elapsed,frac:elapsed/BOX_LOT_DT,stage}
}

// Deterministic Harrow Cove First-Ice Lantern Promenade resonance (days 134-141).
// Black ice flexes and sings on a 19 s harmonic swell: calm glass (2 pts),
// golden singing swell (3 pts), and a 3 s booming settle that snuffs a rushed match.
export const ICE_SING_PERIOD=19
export const LANTERN_STATIONS=[
 'West Spruce Turn','Cove Point Glass','Singing-Ice Crown','East Reed Lantern','Jetty Lantern Post'
]
export function iceSing(time){
 const t=Number(time)||0
 const cycle=((t%ICE_SING_PERIOD)+ICE_SING_PERIOD)%ICE_SING_PERIOD
 const phase=cycle/ICE_SING_PERIOD
 if(phase<.42)return {phase,state:'calm',intensity:.35+.15*Math.sin(phase/.42*PI),pts:2}
 if(phase<.84){
  const s=Math.sin((phase-.42)/.42*PI)
  return {phase,state:'singing',intensity:.6+.4*s,pts:3}
 }
 const b=Math.sin((phase-.84)/.16*PI)
 return {phase,state:'booming',intensity:b,pts:0}
}

export const SEASONAL_BOOKS={
 ice:{
  site:"portage-landing",key:"portage-landing.ice",days:[10,19],title:"Portage Ice Tally Board",
  fallback:{name:"Oskar Salo",bestLb:324,totalLb:2480}
 },
 boil:{
  site:'sugar-camp',key:'sugar-camp.boil',days:[26,33],title:'The Charron Boil-Book',
  boasts:[
   {text:'28 gallons from three maples and one fencepost',score:28},
   {text:'41 gallons before noon, and the sap ran warm',score:41},
   {text:'56 gallons, boiled so thick a mouse walked dry-shod across the pan',score:56},
   {text:'74 gallons from a single stump that remembers Confederation',score:74},
   {text:'93 gallons, plus two pails the black bear signed a receipt for',score:93},
   {text:'112 gallons and a spoon standing upright on its own',score:112}
  ],
  fallback:{name:'Gérard Charron',text:'38 gallons, sworn on a wet shingle',score:38}
 },
 smelt:{
  site:'pike-rapids-mill',key:'pike-rapids-mill.smelt',days:[46,53],title:'Pike Rapids Smelt Board',
  fallback:{name:'Baptiste Larose',count:19}
 },
 social:{
  site:'st-rochs-folly',key:'st-rochs-folly.social',days:[62,69],title:'St. Roch’s Box Social Tally',
  fallback:{name:'Marta McBride',bestLb:4.9,won:3,totalLb:13.4}
 },
 berry:{
  site:"stop-granite-lookout",key:"stop-granite-lookout.berry",days:[85,92],title:"Summit Berry Tally",
  fallback:{name:"Cyril Hawkes",bestQt:6.8,totalQt:19.4}
 },
 cider:{
  site:'mclennan-clearing',key:'mclennan-clearing.cider',days:[98,105],title:'McLennan Cider Keg Tally',
  fallback:{name:'Caleb Braddock',jugs:6}
 },
 goose:{
  site:'goose-island-landing',key:'goose-island-landing.goose',days:[112,119],title:'Goose Island Wharf Tally',
  min:1,max:999,start:50,
  target:yr=>gooseFlight(yr).total,
  fallback:{name:'Neil Carmichael',count:73}
 },
 lantern:{
  site:'harrow-cove',key:'harrow-cove.lantern',days:[134,141],title:'Harrow Cove Lantern Roll',
  fallback:{name:'Simeon Galt',rounds:2,bestScore:13}
 }
}
export function pickWinner(kind,entries,yr){
 if(!entries?.length)return null
 if(kind==="ice"){
  let best=entries[0],totalLb=0
  for(const e of entries){totalLb+=e.totalLb||e.bestLb||0;if((e.bestLb||0)>(best.bestLb||0))best=e}
  return {name:best.name,bestLb:best.bestLb||0,totalLb,year:yr}
 }
 if(kind==="berry"){
  let best=entries[0],totalQt=0
  for(const e of entries){totalQt=Math.round((totalQt+(e.totalQt||e.bestQt||0))*10)/10;if((e.bestQt||0)>(best.bestQt||0))best=e}
  return {name:best.name,bestQt:best.bestQt||0,totalQt,year:yr}
 }
 if(kind==='boil'){
  let best=entries[0]
  for(const e of entries)if(e.score>best.score)best=e
  return {name:best.name,pick:best.pick,score:best.score,text:SEASONAL_BOOKS.boil.boasts[best.pick]?.text||'',year:yr}
 }
 if(kind==='smelt'){
  let best=entries[0]
  for(const e of entries)if(e.count>best.count)best=e
  return {name:best.name,count:best.count,year:yr}
 }
 if(kind==='cider'){
  let best=entries[0],totalJugs=0
  for(const e of entries){totalJugs+=e.jugs||0;if((e.jugs||0)>(best.jugs||0))best=e}
  return {name:best.name,jugs:best.jugs||0,totalJugs,year:yr}
 }
 if(kind==='social'){
  let best=entries[0],totalLb=0,totalWon=0
  for(const e of entries){
   totalLb=Math.round((totalLb+(e.totalLb||e.bestLb||0))*10)/10
   totalWon+=e.won||1
   if((e.bestLb||0)>(best.bestLb||0))best=e
  }
  return {name:best.name,bestLb:best.bestLb||0,won:best.won||1,totalLb,totalWon,year:yr}
 }
 if(kind==='lantern'){
  let best=entries[0],totalRounds=0
  for(const e of entries){
   totalRounds+=e.rounds||1
   if((e.bestScore||0)>(best.bestScore||0)||((e.bestScore||0)===(best.bestScore||0)&&(e.rounds||0)>(best.rounds||0)))best=e
  }
  return {name:best.name,rounds:best.rounds||1,bestScore:best.bestScore||0,totalRounds,year:yr}
 }
 const want=SEASONAL_BOOKS.goose.target(yr)
 let best=entries[0],gap=Math.abs(entries[0].count-want)
 for(const e of entries){const g=Math.abs(e.count-want);if(g<gap){gap=g;best=e}}
 return {name:best.name,count:best.count,target:want,off:gap,year:yr}
}
export function ledgerBook(kind,w){
 const spec=SEASONAL_BOOKS[kind]
 if(!spec)return null
 const yr=yearOf(w),open=inDays(spec.days,w)
 const raw=w?.province?.sites?.state?.[spec.key]
 const same=raw&&raw.year===yr
 const entries=same&&Array.isArray(raw.entries)?raw.entries:[]
 const prevEntries=!same&&Array.isArray(raw?.entries)?raw.entries:[]
 const lastWinner=same?(raw.lastWinner||null):(pickWinner(kind,prevEntries,raw?.year??yr-1)||raw?.lastWinner||null)
 const winner=pickWinner(kind,entries,yr)||lastWinner
 return {spec,open,year:yr,entries,prevEntries,lastWinner,winner,target:spec.target?.(yr)}
}
export function available(d,s,w){
 if(s?.settle?.fogOnly&&!mistHookCycle(w?.time??0,w?.province?.sites?.state).active)return false
 if(typeof d?.when==='function'&&!d.when(w?.province?.sites,false,w))return false
 if(d.days&&!inDays(d.days,w))return false
 const h=((w.time+620)%2400+2400)%2400/100
 if(d.hours){
  const [a,b]=d.hours
  if(!(a>b?h>=a||h<b:h>=a&&h<b))return false
 }
 return !d.clear||weatherAt(w.time,s.x,s.z).rain<.1
}

// The brass rail and the floor underneath it share the same measure.
export const flights=Array.from({length:5},(_,i)=>({x:i%2?1.5:-1.5,y:i*3,a:i%2?PI:0}))
function landmark(s,pr,built){
 const a=pr.a||0
 const floor=(x,z,w,d,y,to,turn=0)=>s.floors.push({...from(pr,x,z),w,d,y,to,a:a+turn,_on:pr,_y0:y,_to0:to})
 const wall=(x,z,w,d,top,y=0)=>s.solids.push({...from(pr,x,z),w,d,a,y,top,_on:pr,_y0:y,_h:top-y})
 const post=(x,z,r,top,y=0)=>s.solids.push({...from(pr,x,z),r,y,top,_on:pr,_y0:y,_h:top-y})
 const point=([x,z,y,turn=0])=>({...from(pr,x,z),y,base:pr,a:a+turn})
 const act=(id,verb,label,at,opts={})=>built.set(id,{id,do:verb,label,...point(at),...opts})
 const climb=(id,label,at,to)=>act(id,'climb',label,at,{to:point(to)})
 switch(pr.custom){
 case 'lending-raft':
  act('board','board','Go aboard and borrow a book',[0,1.7,0],{reach:5,lines:['A sprig of cedar marks the place.','The sprig has kept its colour.'],sound:'page'})
  break
 case 'sleeper':
  act('tow','tow','Take his boat in tow',[0,1.8,0],{reach:5,to:{x:0,z:0},lines:'He draws the coat over his ears.',finish:'“Leave him by the steps, please.”'})
  act('board','board','Sit in the stern',[0,-1.6,0],{reach:4,lines:'He makes room without waking.'})
  break
 case 'cord-map':
  s.clear.push({...from(pr,0,0),a,w:43,d:19,lawn:true})
  break
 case 'echo-rock':
  s.tall=21
  for(let i=-6;i<=6;i++)post(i*2.25,.065*(i*2.25)**2,2.32,18)
  for(const f of [-1,1])for(let i=0;i<12;i++)post(f*(7+.67*i),7+i*.64,1.6,1.3)
  break
 case 'goose':
  for(const f of [-1,1])post(f*3,0,.16,1.5)
  act('biscuit','bribe','Offer a biscuit',[0,1,0],{cost:{food:1},sound:'goose',short:'She inspects the empty hand.',lines:['She lifts the bar.','She counts the crumbs.']})
  break
 case 'pickerel':
  wall(0,1,2.8,8.9,1.76)
  wall(0,1,2.8,2.4,4.7)
  for(const f of [-1,1])wall(f*1.37,3.84,.12,3.36,4.8,1.75)
  floor(0,4.07,1.88,3.85,1.8)
  floor(0,7.4,1.58,2.9,1.8,0)
  climb('enter','Climb into the mouth',[0,8.16,0],[0,3.38,1.8,PI/2])
  climb('leave','Climb down',[0,3.45,1.8],[0,8.98,0])
  act('measure','measure','Check the length',[2,5,0],{lines:'The one he put back was {feet} feet long.',feet:39})
  break
 case 'grand-stair':
  wall(1.5,-2.84,2.75,.11,16,15)
  s.tall=17
  for(const {x,y,a:turn} of flights){
   const step={x,z:0,a:turn}
   floor(x,0,2.7,5.6,y+3,y,turn)
   floor(0,from(step,0,-3.85).z,5.8,2.14,y+3)
   for(const f of [-1,1]){
    for(let i=0;i<8;i++)wall(x+f*1.32,from(step,0,2.45-i*.7).z,.12,.7,y+1.3+i*.375,y+i*.375)
    wall(f*2.82,from(step,0,-3.85).z,.12,2.15,y+4,y+3)
   }
   wall(0,from(step,0,-4.88).z,5.8,.12,y+4,y+3)
  }
  break
 case 'inland-light':
  s.tall=27;s.view=790
  s.solids.push({...from(pr,0,0),ring:3.05,t:.08,y:20,top:21,_on:pr,_y0:20,_h:1})
  post(0,0,3.22,19.98)
  post(0,0,1.62,25,20)
  s.floors.push({...from(pr,0,0),r:3.1,y:20,_on:pr,_y0:20})
  s.beacon=[{x:pr.x,z:pr.z,get y(){return wonderHeight(s,pr)+22.2},colour:0xffd48c,size:17,sweep:.38,reach:4500}]
  climb('ascend','Climb to the lantern',[0,3.88,0],[0,2.4,20])
  climb('descend','Go down the tower',[0,2.4,20],[0,3.88,0])
  break
 case 'wolseley-lookout-tower':
  s.tall=14
  floor(0,0,5.20,5.20,10.09)
  for(const f of [-1,1]){
   wall(f*2.54,0,.12,5.20,11.20,10.09)
   wall(0,f*2.54,5.20,.12,11.20,10.09)
  }
  wall(0,0,3.02,3.02,12.6,10.09)
  for(const sx of [-2.45,2.45])for(const sz of [-2.45,2.45])post(sx,sz,.40,3.2)
  climb('climb-tower','Climb the lookout tower stairs to the heliograph catwalk',[0,2.85,0],[0,2.02,10.09,-1.47])
  climb('descend-tower','Climb down the lookout tower stairs',[0,2.02,10.09],[0,2.95,0])
  break
 case 'mary-bright':
  s.tall=12
  wall(0,-.25,4.5,12,2.75)
  wall(0,-.7,2.9,7.5,5.35,2.8)
  floor(0,-.25,5.25,12.5,2.8)
  climb('board','Go aboard',[3.25,0,0],[2,0,2.8,PI])
  climb('disembark','Go ashore',[2,0,2.8],[3.25,0,0,PI/2])
  act('watch','sign-on','Sign on for a watch',[0,4,2.8],{lines:['“Stand by the lead. Sing out when you get a depth.”','“Take the wheel. Keep her between those two birches.”','“Keep a light in the stern. There might be others.”'],sound:'bell-ship'})
  break
 case 'carousel':
  post(0,0,1,10)
  s.floors.push({...from(pr,0,0),r:4.1,y:.32,_on:pr,_y0:.32})
  act('ride','ride','Ride the striped horse',[0,4,.32],{centre:point([0,0,0]),radius:3,lines:['Both ears point to Africa.','The stripes go all the way round.']})
  break
 case 'ballroom':
  s.tall=22
  floor(0,0,12,12,.38)
  for(const x of [-1,1])for(const z of [-1,1])post(x*5.65,z*5.65,.54,17)
  act('dance','dance','Take the last dance',[0,0,.38],{hours:[20,5],clear:true,reach:5.2,lines:['A hand in the small of your back.','They have kept your place.'],pair:{wait:10,reach:9.5,leave:6.8,resident:'beatrice',residentName:'Beatrice Cowl',verb:'Dance with',solo:'Dance with Beatrice Cowl',secs:24}})
  break
 case 'drowned-roof':
  s.tall=15
  ;(s.beacon??=[]).push({...from(pr,0,4.35),get y(){return .09-s.y},night:true,flame:true,size:5,colour:0x67d4c2})
  break
 case 'ice-hill':
  wall(0,-2,8.1,9,4.9)
  wall(0,4,1.9,5.7,1.45)
  act('slide','slide','Go down the slide',[0,8,0],{centre:point([0,0,0]),sound:'step-wood'})
  break
 case 'doors':break
 default:return
 }
 const glow={'mary-bright':6.4,'grand-stair':16,carousel:4,pickerel:3.4,'ice-hill':4.8,doors:1,'drowned-roof':2.4,ballroom:5}[pr.custom]
 if(glow)(s.beacon??=[]).push({...from(pr,0,pr.custom==='pickerel'?3.47:0),get y(){return (pr.custom==='drowned-roof'?-s.y:wonderHeight(s,pr))+glow},night:true,far:true,size:7,colour:['ice-hill','drowned-roof'].includes(pr.custom)?0x81dcff:0xffb966})
 s.view=Math.max(s.view,520+Math.hypot(pr.x,pr.z)*1.7)
 if(pr.custom!=='drowned-roof')s.clear.push({x:pr.x,z:pr.z,r:pr.custom==='doors'?16:10,lawn:true})
}

// The same walk in both directions. Take the last dry steps under the
// trees, so even a squall doesn't whisk a guest off the dance floor.
function nightGuest(s,p,time,intention){
 const dusk=Math.floor((time-1380)/2400)*2400+1380
 let since=time-dusk,left=900-since
 const hidden={x:0,y:0,z:0,hidden:true}
 if(left<=0)return hidden
 if(p.nightOnly==='clear'||p.clear){
  if(s._dry?.dusk!==dusk){
   const spans=[]
   let start
   for(let t=dusk;t<=dusk+900;t+=4){
    if(t<dusk+900&&weatherAt(t,s.x,s.z).rain<.1)start??=t
    else if(start!=null){spans.push([start,t]);start=null}
   }
   s._dry={dusk,spans}
  }
  const window=s._dry.spans.find(([a,b])=>time>=a&&time<b)
  if(!window)return hidden
  since=time-window[0];left=window[1]-time
 }
 const [x,z]=p.arrive||s._entry,gate={x,z},speed=1.42
 const walk=(step,back=false)=>({...step,y:s._ground?.(step.x,step.z)??0,a:step.a+(back?PI:0),moving:true,hidden:false,act:'walking',tool:'lantern'})
 const start=time-since,end=time+left
 let stop=intention(s,p,hourOf(start),false),way=routePoints(s,gate,stop.spot)
 const first=samplePolyline(way,Math.min(since,left)*speed)
 if(first.len>since*speed||first.len>(end-start)*speed/2)return walk(first,left<since)
 let arrived=start+first.len/speed
 // A later call can be after midnight. Miss it if there isn't time to
 // cross the floor and still be back under the trees before the rain.
 const calls=(p.day||[]).map(([h])=>dusk+((h+4)%24)*100).filter(t=>t>start&&t<=time).sort((a,b)=>a-b)
 for(const t of calls){
  const go=Math.max(t,arrived),next=intention(s,p,hourOf(t+.001),false)
  const across=routePoints(s,stop.spot,next.spot),home=routePoints(s,gate,next.spot)
  const step=samplePolyline(across,(time-go)*speed)
  if(go+(step.len+samplePolyline(home,0).len)/speed>end)continue
  if(time<go+step.len/speed)return walk(step)
  arrived=go+step.len/speed
  stop=next;way=home
 }
 const back=samplePolyline(way,left*speed)
 if(left*speed<back.len)return walk(back,true)
 const {spot,pose,tool,act}=stop
 return {...spot,pose,tool,act,moving:false}
}

// A water stop is anchored on the chart at its first waypoint. Its real
// position belongs to a particular lake, never to the shared plan.
function waterPlan(s){
 const points=s.settle.waypoints?.length?s.settle.waypoints:[[0,0]],loop=[...points,points[0]]
 const {len}=samplePolyline(loop,0),period=s.settle.period||2400
 s.settle.wild=true
 s.clear=[];s.dirt=[];s.beacon=null
 // The shore end stays put, even with the skiff half a mile away.
 if(s.settle.landing){
  const pr=s.landing={type:'jetty',...s.settle.landing},[x,z]=pr.to
  s.floors.push({x:(x+pr.x)/2,z:(z+pr.z)/2,a:Math.atan2(pr.x-x,pr.z-z),w:pr.w,d:Math.hypot(pr.x-x,pr.z-z),y:.45,_prop:pr})
  s.clear.push({x0:x,z0:z,x1:pr.x,z1:pr.z,r:2})
 }
 s.drift=(time,w)=>{
  const state=w?.province?.sites?.state?.[s.id+'.drift']
  if(state?.boat&&time<state.until){
   const b=w.province.skiffs?.[state.boat]
   if(b)return {x:b.x-6*sin(b.yaw),z:b.z+6*cos(b.yaw),yaw:PI-b.yaw,towed:true}
  }
  const t=time-(state?.delay||0)-(state?Math.min(time,state.until)-state.pause:0)
  const {x,z}=samplePolyline(loop,len*((t%period+period)%period)/period)
  const at={x:s.x+s.c*x+s.n*z,z:s.z-s.n*x+s.c*z,yaw:s.yaw}
  if(state?.moored&&time<state.until+24){
   const k=Math.max(0,(time-state.until)/24),b=state.moored,a=at.yaw-b.yaw
   return {x:b.x+k*(at.x-b.x),z:b.z+k*(at.z-b.z),yaw:b.yaw+k*Math.atan2(sin(a),cos(a))}
  }
  return at
 }
 for(const m of s.marks){
  const d=m.doing
  if(!d)continue
  m.at=(time,w)=>{
   const q=s.drift(time,w),p=from({...q,a:q.yaw},d.x,d.z)
   const x=p.x-s.x,z=p.z-s.z
   return {x:s.c*x-s.n*z,z:s.n*x+s.c*z,y:(d.level??.36)-s.y}
  }
 }
}

// She makes the same crossing in reverse in the evening. A ring during
// the day brings her across early, then she goes back for the clover.
export function dairy(t,age){
 const limit=x=>Math.min(1,Math.max(0,x))
 const day=(t+620)%2400
 let f=limit((day-572)/75)-limit((day-1753)/75)
 if(age>=0&&age<220&&day-age>=647&&day-age<1753)f=Math.min(f,Math.max(1-age/75,(age-145)/75))
 const z=2.5+54*f,x=2.6-.9*Math.max(0,z-15)
 return {x,z,f}
}

export function planWonders(s){
 s.inDays=inDays
 if(s.settle.people?.some(p=>p.nightOnly)){
  s.nightGuest=nightGuest
  const ends=(s.settle.paths||[]).flatMap(([a,b,c,d])=>[[a,b],[c,d]])
  s._entry=ends.sort((a,b)=>Math.hypot(...b)-Math.hypot(...a))[0]||[0,32]
 }
 const {props=[],doings=[]}=s.settle
 if(s.settle.on!=='water'&&!s.settle.wild&&!s.settle.sight&&!doings.length&&!props.some(o=>o.custom||o.days)&&!s.settle.people?.some(p=>p.days))return
 const built=new Map()
 for(const pr of props){
  if(pr.custom)landmark(s,pr,built)
  if(s.id==='the-tuned-hives'&&pr.type==='beehives'&&!pr.custom)pr.custom='tuned-hives'
  if(pr.custom==='doors')for(const [i,o] of doors.entries()){
   const p={...from(pr,o.x,o.z),a:(pr.a||0)+o.a}
   s.solids.push({...p,w:1.38,d:.2,y:0,top:2.5,_prop:pr})
   s.clear.push({...p,r:2,lawn:true})
   built.set(o.id,{...p,id:o.id,do:'knock',label:i?'Knock':'Knock back',first:!i,answer:i%3===2?0:1+i%3,lines:replies[i%8]})
  }
 }
 // A wild stop leaves only its footpath. A view takes out tall things
 // without turning the flowers under them into a village lawn.
 if(s.settle.wild){
  s.clear=[]
  s.dirt=(s.settle.paths||[]).map(p=>[...p])
 }
 for(const [x,z,width] of s.settle.sight||[])s.clear.push({x0:x,z0:z,x1:0,z1:0,r:width/2,sight:true})
 for(const [x,z,r] of s.settle.bare||[])s.clear.push({x,z,r})
 for(const d of doings)built.set(d.id,{...built.get(d.id),...d})
 for(const d of built.values()){
  // On the oars the bow reaches the jetty well before the rower.
  const afloat=d.to&&['race','tow','row'].includes(d.do)
  const mark={id:'do.'+d.id,doing:d,x:d.x,z:d.z,label:d.label,reach:d.reach||(afloat?4.5:2.4),
   at:()=>({x:d.x,z:d.z,y:wonderHeight(s,d)}),when:(_book,_night,w)=>available(d,s,w)}
  // The site learns its own height later, so this one is worked out when asked.
  if(d.level!=null)Object.defineProperty(mark,'y',{get:()=>d.level-s.y,enumerable:true})
  s.marks.push(mark)
  // A pole across a path uses the ordinary fence footprint until lifted.
  if(d.do==='turn'&&d.id==='lift-bar'){
   const bar=s.solids.find(o=>o._prop?.type==='fence'&&o.x===d.x&&o.z===d.z)
   if(bar){
    bar.gate=d.id
    bar._prop.custom='lifting-bar'
    s.bar=mark
   }
  }
  if(d.do==='shout'&&typeof d.words==='string'){
   mark.label=d.label||'Shout “'+d.words+'”'
   ;(s.calls??=[]).push(mark)
  }
  if(d.first)s.knocker=mark
 }
 if(s.settle.on==='water'&&!s.settle.floating&&!s.settle.decks?.length)waterPlan(s)
 applySiteReach(s,buildingSpec)
}

for(const s of settleSites)planWonders(s)

// Each line is the whole entry. Leave an unvisited line entirely blank.
export const oddThings=new Map(`the-pickerel|tin|The sign measures the other fish.
after-you|wheels|Both drivers are still giving way.
the-doors|knock|One door was expecting me.
miss-pells-school|school|The pupil took off his hat.
first-bell|school|The first bell gives you eight kilometres.
tin-dipper|water|The cup was cold before the water reached it.
lesson-outside|wood|The thrush has had lessons.
bee-linen|hives|The sleeves were occupied.
the-warm-rock|water|The stone kept the afternoon.
the-steeple|steeple|The front pews are under water.
pike-museum|wood|The boot has a catalogue number.
the-tuned-hives|hives|Eleven hives. All in tune.
the-gate|gate|There is a charge for going round.
the-hermits|knock|The two hermits share a clothesline.
cedar-point-ledge|wind|The cedars lean out over the drop.
the-dogs-ferry|water|The dog knows both landings.
the-scarecrow-conference|cloth|There was a motion to adjourn.
the-waiting-room|clock|A waiting room. No railway.
the-lost-mile|wood|Mile fifteen is missing.
the-porch|wood|The kettle was already on.
the-sumac-bank|leaves|Red sumac over the river.
the-beaver-pond|water|The dam held.
the-fireweed-burn|leaves|The wind ran down the cattails.
still-bay-shelf|water|A ripple went the length of the bay.
grand-nipissing|desk|A fine view from the fourth.
the-magistrate|goose|The goose has the papers.
full-size-map|cord|I stood dry-shod on the lake.
hatch-and-dispatch|desk|One bell serves both ends of a life.
eastwater|water|Still light on Eastwater.
windmill-carousel|organ|The mill has gone over to zebras.
july-ice|drip|I found a piece of January.
weather-office|clock|Yesterday carried by one vote.
bears-seat|wood|They keep an end seat for him.
fireweed-burn|leaves|The hill has come up rose.
beaver-pond|water|A line of bubbles crossed the pond.
noon-ghost|clock|I hope I looked surprised.
listening-poles|wires|My name had got there ahead of me.
standing-argument|gate|Both sides have built porches.
lost-milestone|wood|The stone has lost its road.
sun-shelf|water|The last of the sun was on the shelf.
spruce-mirror|leaves|A spruce as deep as it was tall.
quiet-choir|cord|I stood at the back and listened.
lone-apple-tree|leaves|Mist up to the fern tips.
birch-cathedral|wind|The bench faces the first light.
inland-light|fog|No ship has ever struck the tower.
mary-bright|steam|The watch was kept in the woods.
pine-ballroom|piano|They were one partner short.
slow-echo|echo|Yesterday’s voice was quite clear.
black-pool|water|A cedar dipped its tip in the pool.
portage-constable|pipe|He let both canoes through.
six-oclock-cow|cow|The cow goes by water.
lantern-lilies|water|A light circled in the eddy.
bathtub-regatta|pipe|It takes longer to read the rules.
heron-island|water|A heron rose from the shallows.
birch-tarn|wind|A ring of birches in the water.
half-bridge|wood|I went to the end of the bridge.
foghorn-point|fog|The point made itself known.
ice-out-post|tin|A man takes bets on the spring.
cinder-tarn|water|Dark stone under clear water.
lone-apple|leaves|One apple tree. No house.
beaver-dusk|water|A wake went upstream in the dusk.
lending-raft|pages|The library went downwind.
mr-amory|sleep|Mr. Amory was not available.
highway-69-toll-arch|gate|The toll-arch still stands. The bridge moved ten miles south in 1904.
hwy17-moose-mirror|wind|A moose checked his antlers by Highway 17.
hwy17-pothole-monument|drip|The puddle has velvet ropes and a miniature rowboat.
hwy17-honesty-pie-box|tin|A bear paid for a blueberry pie with a pinecone.
hwy17-wrong-way-signpost|wood|Every arrow pointed somewhere worse.
hwy17-tin-telephone-booth|wires|Two feet of wire and an instruction to shout east.
hwy17-tall-mailbox|wood|Rural Route 3, mounted four metres above bear reach.
hwy534-shortcut-gate|gate|Two granite pillars, one white gate, and zero fence.
hwy654-upside-down-canoe|wood|A red canoe turned upside down makes a dry bus shelter.
hwy654-boot-tree|wind|Fourteen mismatched boots and one red slipper swayed in the pine.
hwy654-beaver-toll-pile|wood|The beaver stacked its logs fairer than most road crews.
hwy654-giant-fishing-chair|wood|A twelve-foot Muskoka chair with a tiny stool beside the leg.
hwy654-granite-anvil-stump|tin|A chained anvil on an iron-banded pine stump still rings true.
hwy654-upside-down-stovepipe|camp|A granite fireplace standing alone with not one wall left round it.
hwy654-sawhorse-horse|wood|A saddled pine-log horse tied politely to a granite hitching post.
hwy654-bottle-organ|wind|Nine coloured glass bottles played a dry chord over Highway 654.
hwy654-wheelbarrow-planter|wood|A retired road barrow blooming with goldenrod in a stone collar.
hwy654-copper-horn-post|fog|A hand-pumped brass foghorn thirty miles from the nearest fog.
tide-table|water|Four tides a day. I saw one of them.
singing-bar|water|The wet granite held a single note.
reed-mirror|leaves|Only the tips of the reeds moved.
chaudiere-gong|tin|One bang for fog. No bacon came.
decoy-committee|wood|All in favour nodded.
net-float-chime|wind|Eleven floats, one slow chord.
up-ended-skiff|water|It was exactly skiff o’clock.
weather-stone|gate|Still there. No tornado.
trestle-handcar|wheels|We pumped a railway out over the lake.
fallen-pine-saw|wood|It takes two to open that road.
nightglass|wind|The tower keeps its light out.
ferrymen|water|Two men taller than the trees.
camp|wood|A little smoke above Round Bay.
music|piano|The sound carried across the bay.
haven|water|Nothing stirred at Black Rock.
gullrock|fog|The light came round again.
duchesnay|falls|Three falls, one below another.
wasi|falls|A river fell into the lake.
sisters|cord|The rocks held a note between them.
lavase|gate|The fort is still on duty.
sturgeon|water|It took a long time to pass.
gold|water|It is a very little island.
fraser|fog|A lamp on the Goose Islands.
wisps|wind|I saw the lights move.
mine|tin|The needle would not settle.
brigade|echo|There were voices out on the bay.
westair|steam|I saw a balloon over West Reach.
roundair|steam|A blue balloon above the bay.
eastair|steam|The green balloon rose at Callander.
fleche|cord|A small mark from this end.
grand|water|I passed the islands before dark.
voices|echo|The rock spoke.
crater|drip|The shaft is still shut.
lots|wood|There are twenty-nine cottages.
road.circus|circus|One man has a road of wire.
road.house|house|The washing came by at a walk.
road.band|band|The bass stands on his case.
road.moose|moose|The road was in use.
road.race|race|Daisy has the inside of the turn.
road.postman|post|The letter has outlasted two bags.`.split('\n').map(row=>{
 const [id,voice,line]=row.split('|')
 return [id,{voice,line}]
}))
