import {rank} from './growth.js'
import {fishingHole} from './iceRig.js'
import {calendar} from './season.js'
import {greatFish} from './greatFish.js'
import {castRoom} from './fishingTraffic.js'
// Metres, seconds, centimetres and whole grams. The player sees the same
// soundings and casting lane the server will use to settle a cast.
import {iceHeight,bearingIce,iceMargin} from './ice.js'
import {townAt} from './lakeside.js'

export const clamp=(n,lo=0,hi=1)=>Math.max(lo,Math.min(hi,n))
export const ranks=[
 {level:1,name:'Willow & flax',reach:17,drag:1,benefit:'Waxed flax line'},
 {level:10,name:'Ash & brass',reach:20,drag:1.09,benefit:'Brass reel · +3 m'},
 {level:20,name:'Split cane',reach:23,drag:1.2,benefit:'Silk line · softer runs'},
 {level:45,name:'Kingfisher',reach:26,drag:1.32,benefit:'Fine drag · longer strikes'}
]
export const rod=p=>ranks.findLastIndex(r=>rank(p,'fishing')>=r.level)
export const lureSkill=p=>Math.max(rank(p,'fishing'),p.angling?.spoon?10:1)
export const lures=[
 {name:'Earthworm',hint:'Perch, sunfish & bullhead',level:1,action:'Lift the worm',sink:.31},
 {name:'Silvered minnow',hint:'Bass & pickerel',level:1,action:'Twitch the minnow',sink:.13},
 {name:'Copper spoon',hint:'Pike & muskie',level:10,action:'Flash the spoon',sink:.21},
 {name:'Glow jig',hint:'Deep & night fish',level:20,action:'Bounce the jig',sink:.46}
]
// The fish of Lake Nipissing, from the province's netting and creel surveys and
// its list of what lives here: how common, how long and how heavy they really
// run. In order, bait is worm, minnow, spoon and jig. body is Fulton's
// condition: grams, times 100, over centimetres cubed. An inland fish is not in
// the big lake at all, but it is in the creeks and small lakes that list it.
export const species={
 perch:{name:'Yellow perch',latin:'Perca flavescens',weight:30,bait:[1,.7,.06,.6],depth:2.6,light:'day',min:14,max:39,body:1.24,power:.74,style:'dart',hint:'Where there is one there are forty. A worm or a minnow, off the edge of the shelf, in daylight.'},
 walleye:{name:'Pickerel',also:'Walleye',latin:'Sander vitreus',weight:26,bait:[.6,1,.4,.9],depth:3.6,light:'low',min:26,max:78,body:.97,power:1.14,style:'dive',hint:'The fish everybody came for. Those eyes are made for bad light: a minnow over the drop as the sun goes down.'},
 bass:{name:'Smallmouth bass',latin:'Micropterus dolomieu',weight:18,bait:[.6,1,.5,.6],depth:2.6,light:'day',min:21,max:53,body:1.55,power:1.05,style:'jump',hint:'Rocks. Any rocks. It will jump, and it will do it twice.'},
 rockbass:{name:'Rock bass',also:'Red-eye',latin:'Ambloplites rupestris',weight:14,bait:[1,.6,.08,.45],depth:1.4,light:'low',min:11,max:28,body:2.05,power:.7,style:'dart',hint:'Any pile of rocks has one, and he has red eyes and a low opinion of you.'},
 sunfish:{name:'Pumpkinseed',also:'Sunfish',latin:'Lepomis gibbosus',weight:14,bait:[1,.12,.02,.15],depth:.9,light:'day',min:9,max:23,body:2.1,power:.57,style:'dart',hint:'A worm in sunlit shallows, over weeds. Everybody’s first fish.'},
 smelt:{name:'Rainbow smelt',latin:'Osmerus mordax',weight:8,bait:[.66,.49,.08,1],depth:3.3,light:'low',min:11,max:25,body:.61,power:.52,style:'dart',hint:'Listen for the patter under the ice at last light. Lower a glow jig through three metres of water. The whole shoal turns silver together.'},
 cisco:{name:'Lake herring',also:'Cisco',latin:'Coregonus artedi',weight:14,bait:[.25,.35,.15,1],depth:5.2,light:'day',min:21,max:46,body:1,power:.79,style:'jump',hint:'They school over the deep water, and everything else in the lake follows them. Let a jig down.'},
 pike:{name:'Northern pike',also:'Jackfish',latin:'Esox lucius',weight:13,bait:[.05,.65,1,.15],depth:1.9,light:'day',min:38,max:112,body:.67,power:1.27,style:'run',hint:'Lies in the weeds like a dropped oar. Flash copper across a shallow bay.'},
 burbot:{name:'Ling',also:'Burbot',latin:'Lota lota',weight:12,bait:[.45,.7,.04,1],depth:4.8,light:'night',min:31,max:86,body:.74,power:1.1,style:'dive',hint:'A cod that never went to sea. On the bottom, in the dark. It will wrap itself around your arm.'},
 whitefish:{name:'Lake whitefish',latin:'Coregonus clupeaformis',weight:11,bait:[.4,.12,.1,1],depth:5.7,light:'low',min:29,max:66,body:1.08,power:1,style:'dive',hint:'A small mouth and a soft one. Let a jig sink into cold water, and do not haul.'},
 sucker:{name:'White sucker',latin:'Catostomus commersonii',weight:11,bait:[1,.03,.01,.12],depth:2.4,light:'low',min:24,max:56,body:1.07,power:.9,style:'run',hint:'A worm, lying quite still on the bottom. It hoovers.'},
 bullhead:{name:'Brown bullhead',also:'Barbotte',latin:'Ameiurus nebulosus',weight:9,bait:[1,.15,0,.2],depth:1.5,light:'night',min:16,max:38,body:1.35,power:.82,style:'dive',hint:'A worm on a mud bottom after dark. Mind the three spines when you pick it up.'},
 large:{name:'Largemouth bass',latin:'Micropterus salmoides',weight:8,bait:[.5,1,.6,.25],depth:1.3,light:'low',min:22,max:52,body:1.6,power:1.08,style:'jump',hint:'The weediest corner of the quietest bay, at dusk. Minnows.'},
 drum:{name:'Freshwater drum',also:'Sheephead',latin:'Aplodinotus grunniens',weight:5,bait:[1,.45,.15,.7],depth:3.4,light:'day',min:24,max:64,body:1.2,power:1.12,style:'dive',hint:'It grunts when you lift it out. There is a lucky stone in each side of its head.'},
 sturgeon:{name:'Lake sturgeon',latin:'Acipenser fulvescens',weight:1.2,bait:[1,.05,.01,.3],depth:6.4,light:'low',min:88,max:215,body:.68,power:1.72,style:'dive',keep:false,hint:'A worm on the bottom of the deepest water there is. She may be older than the town. She goes back.'},
 muskie:{name:'Muskellunge',also:'Muskie',latin:'Esox masquinongy',weight:1.65,bait:[0,.22,1,.02],depth:3.2,light:'low',min:80,max:147,body:.74,power:1.58,style:'run',hint:'The fish of ten thousand casts. Copper over a ledge as the sun sets, and then again tomorrow.'},
 gar:{name:'Longnose gar',also:'Garpike',latin:'Lepisosteus osseus',weight:1.5,bait:[.05,1,.35,.02],depth:1.1,light:'day',min:52,max:112,body:.255,power:1.05,style:'jump',bony:true,hint:'Lies at the top of warm, still water like a stick with teeth. Its mouth is all bone: strike quick, or not at all.'},
 bowfin:{name:'Bowfin',also:'Dogfish',latin:'Amia calva',weight:1.3,bait:[.7,1,.4,.2],depth:1.1,light:'night',min:38,max:74,body:.98,power:1.35,style:'run',hint:'Older than the hills, and it breathes air. In the weeds at the back of a bay, and never pleased to see you.'},
 brook:{name:'Speckled trout',also:'Brook trout',latin:'Salvelinus fontinalis',weight:16,bait:[1,.5,.55,.3],depth:.9,light:'low',min:11,max:44,body:1.08,power:.86,style:'dart',inland:true,hint:'Not in the big lake. Up the cold creeks, under the bank, with a worm and no shadow.'},
 laker:{name:'Lake trout',also:'Laker',latin:'Salvelinus namaycush',weight:9,bait:[.1,.5,1,.9],depth:6,light:'low',min:34,max:92,body:.98,power:1.2,style:'dive',inland:true,hint:'Nipissing is too shallow and too warm for it. The deep cold lakes back in the hills are not.'}
}
// Spring, summer, autumn, winter. Depths in metres and relative feeding
// rates are play values for our soundings, not observations or catch limits.
// www.ontario.ca/page/lake-nipissing-fisheries-management-plan
// www.ontario.ca/page/learn-fish-guide
export const seasons=['Spring','Summer','Autumn','Winter']
const shoals={
 perch:    [[1.4,2.6,3.4,3.1],[1.5,1,1.2,1.4]],
 walleye:  [[1.9,3.6,4.5,4.1],[1.2,1,1.5,1.1]],
 bass:     [[1.5,2.6,3.7,5.5],[.7,1.4,1,.1]],
 rockbass: [[1,1.4,2.1,3.4],[.8,1.4,.9,.25]],
 sunfish:  [[.7,.9,1.8,2.9],[1,1.5,.7,.25]],
 smelt:    [[1.6,4.8,3.8,3],[.7,.32,.66,1.25]],
 cisco:    [[3.8,5.2,3.1,5.4],[1,1,1.25,1.5]],
 pike:     [[.9,1.9,2.6,2.2],[1.6,1,1.4,1.2]],
 burbot:   [[3.4,4.8,4,3.6],[.8,.35,1.2,2.2]],
 whitefish:[[3.5,5.7,2.8,5.3],[1,.65,1.4,1.7]],
 sucker:   [[1.1,2.4,3,3.6],[1.7,1,.85,.6]],
 bullhead: [[1.1,1.5,2,3.6],[1.1,1.5,.8,.08]],
 large:    [[1,1.3,2.3,4.2],[.85,1.6,1,.08]],
 drum:     [[2.3,3.4,3.8,5],[.8,1.5,1,.22]],
 sturgeon: [[3.6,6.4,5.6,6.8],[1,1,1,.25]],
 muskie:   [[1.8,3.2,3.7,4.8],[.7,1,1.65,.08]],
 gar:      [[.8,1.1,2,3.9],[1.2,1.6,.6,.03]],
 bowfin:   [[.8,1.1,1.9,3],[1.3,1.65,.65,.05]],
 brook:    [[.7,.9,.8,1.2],[1.5,.8,1.1,.7]],
 laker:    [[2,6,3.5,4.4],[1.5,.7,1,1.25]]
}
export function shoal(id,season){
 const i=seasons.indexOf(season)
 const [depth,rate]=shoals[id]
 return i<0?{depth:species[id].depth,rate:1}:{depth:depth[i],rate:rate[i]}
}
export const gramsAt=(s,cm)=>s.body*cm**3/100
// What turns up in water nobody has ever put a net in.
const small={brook:1,perch:.8,sunfish:.8,sucker:.6,bullhead:.6,rockbass:.4,large:.3,pike:.25}
export const kg=g=>g<1000?g+' g':(g/1000).toFixed(3)+' kg'
export function sunlight(time){
 const t=(time+110)%2400
 return t<220||t>2340?'Dawn':t<1360?'Day':t<1640?'Dusk':'Night'
}
export const cupLength=300
export function canStand(q){
 return !!q&&!q.swim&&!q.deck&&!q.ride&&!q.gang&&(!!q.row||q.y>=-.45)&&!(q.lift>.02)
}
// Don't cast through a headland or into a dry hole. At harbour piers
// consult the walking surface too. A bare atlas only covers the lake bed.
// The level of the water to fish in here: the lake is nought, a pond its own.
export const waterLevel=(t,x,z)=>t.water(x,z)?0:t.still?.(x,z)??null
export function openWater(t,x,z,hole=false){
 if(bearingIce(t,x,z)!==hole)return false
 if(!t.water(x,z)){
  const pool=t.still?.(x,z)??null
  return pool!==null&&t.floor(x,pool,z)<pool-.22
 }
 const town=townAt(t,x,z)
 if(town?.reserved(x,z)&&(town.blocked(x,z)||town.ground(x,z)>0))return false
 // Off a wild shore the first of it is stones with a little water between.
 return t.floor(x,0,z)<-.45
}
export function castLane(t,q,level,yaw=q.yaw,boats=[]){
 // Keep the float on the water side of the rail, even at minimum power.
 const outward=q.rail?Math.cos(yaw-q.out):1
 if(outward<.57)return null
 const dx=Math.sin(yaw),dz=-Math.cos(yaw),max=castRoom(q,dx,dz,ranks[level].reach,boats)
 // A hole keeps the line vertical. Keep the same timing game for how
 // gently the bait enters the water, without casting across the sheet.
 if(q.keel||!q.row&&Math.abs(q.y-iceHeight)<.02&&bearingIce(t,q.x,q.z)){
  const hole=!q.keel&&fishingHole(t,q)
  if(hole){
   const u=hole.x-q.x,v=hole.z-q.z,d=Math.hypot(u,v)
   if(d<.15||!openWater(t,hole.x,hole.z,true))return null
   return {ice:true,min:d,end:d,yaw:Math.atan2(u,-v),dx:u/d,dz:v/d}
  }
  const d=q.keel?2.8:1.45,x=q.x+dx*d,z=q.z+dz*d
  return iceMargin(t,x,z)>.055&&openWater(t,x,z,true)?{ice:true,...q.keel?{keel:true}:{},min:d,end:d,yaw,dx,dz}:null
 }
 let min=0,end=0
 for(let i=1;i<=max*2;i++){
  const d=i*.5,x=q.x+dx*d,z=q.z+dz*d
  // Over the reeds and the shallows is still fishing.
  if(!min&&d>15)break
  if(d>=2&&d*outward>=1.55&&openWater(t,x,z)&&q.y-waterLevel(t,x,z)<7){
   if(!min)min=d
   end=d
  }else if(min)break
  else if(t.solid(x,q.y+1.5,z))break
 }
 if(!min)return null
 return {min,end,yaw,dx,dz}
}
export function findLane(t,q,level,boats=[]){
 if(!t||!canStand(q))return null
 let short
 for(let i=0;i<32;i++){
  const lane=castLane(t,q,level,q.yaw+(i%2?1:-1)*Math.ceil(i/2)*Math.PI/16,boats)
  if(!lane)continue
  if(lane.ice||lane.end>=lane.min+2)return lane
  short??=lane
 }
 return short||null
}
// A moving seam of feeding fish. Close placements disturb less water and
// improve the chance of a trophy. The seam moves every two lake minutes.
export function seam(q,lane,time){
 const period=Math.floor(time/120)
 return .59+.175*Math.sin(q.x*.15+q.z*.23+lane.yaw*2+period*2.1)
}
export function charge(seconds){
 const turn=seconds/1.32%2
 return .5-.5*Math.cos(Math.PI*turn)
}
export function spot(t,q,lane,power,time,world){
 const distance=lane.min+(lane.end-lane.min)*power
 const x=q.x+lane.dx*distance,z=q.z+lane.dz*distance
 const level=waterLevel(t,x,z)||0,pond=level?t.country?.waterAt(x,z):null
 const sounding=level?0:t.sounding(x,z)
 const depth=sounding>.25?sounding:level-t.floor(x,level,z)
 const place=pond?pond.name||(pond.half?'A nameless creek':'A nameless '+(pond.kind||'water').toLowerCase()):t.nearest(x,z).name
 const zone=depth<1.6?'Shallows':depth<3.1?'Shelf':depth<4.7?'Drop-off':'Deep water'
 return {x,z,depth,distance,place,zone,...world?{season:calendar(world).season}:{},...lane.ice?{ice:true,...lane.keel?{keel:true}:{}}:{},light:sunlight(time),...level?{level,fish:pond?.fish||''}:{}}
}
// Habitats use a continuous bed gradient and local cover that varies from
// point to point. Neighbouring casts share the same feeding ground.
function habitat(a){
 return .5+.25*(Math.sin(a.x*.142+a.z*.099)+Math.cos(a.z*.23-a.x*.08))
}
const surveyed=(list,s)=>list.includes(s.name.toLowerCase())||!!s.also&&list.includes(s.also.toLowerCase())
// A moving band under the winter ice. The sounding in the book, the
// bubbles at the hole and the draw on the server all use this same run.
export const smeltRun=a=>a?.ice&&a.season==='Winter'&&a.level==null&&a.depth>=2&&a.depth<=4.3&&
 a.light!=='Day'&&Math.sin(a.x*.009+a.z*.016+(a.light==='Dawn'?2:a.light==='Dusk'?0:1))>-.28
export function feeding(a,lure){
 const list=a.fish?.toLowerCase(),cover=habitat(a),day=a.light==='Day',night=a.light==='Night'
 return Object.entries(species).map(([id,s])=>{
  const light=s.light==='night'?(night?2.5:day?.012:.25):s.light==='day'?(night?.11:day?1:.78):night?.68:day?.45:1.4
  const pref=shoal(id,a.season)
  const depth=pref.rate*Math.exp(-Math.abs(Math.log((a.depth+.15)/(pref.depth+.15)))*2.3)
  const structure=['large','pike','sunfish','bullhead','gar','bowfin'].includes(id)?.34+1.48*cover:['bass','walleye','muskie'].includes(id)?1.82-1.48*cover:1
  // Every inland water holds the fish the biologists found in it.
  const here=list?surveyed(list,s)?1.6:s.inland?0:.004:a.level!==undefined?small[id]||0:s.inland?0:1
  // What sturgeon there are keep to the water off Sandy Island, as they always did.
  const home=id==='smelt'&&smeltRun(a)?9:id==='sturgeon'&&Math.hypot(a.x-1300,a.z-1100)<5200?2.8:1
  return {id,weight:s.weight*s.bait[lure]*depth*light*structure*here*home}
 }).sort((a,b)=>b.weight-a.weight)
}
const tales=Object.entries(greatFish)
export function haunt(a,lure){
 if(!a)return
 for(const [id,g] of tales){
  if(g.lure!==lure||g.light&&a.light!==g.light||g.ice&&!a.ice)continue
  if(!(Math.hypot(a.x-g.x,a.z-g.z)<65)||a.depth<g.depth[0]||a.depth>g.depth[1])continue
  if(g.water){
   if(a.level==null||a.place!==g.water||!surveyed(a.fish?.toLowerCase()||'',species[id]))continue
  }else if(a.level!=null)continue
  if(g.cover&&habitat(a)<g.cover)continue
  return id
 }
}
export function specimen(a,lure,accurate,rng,worked=false,luck=0,fortune=1){
 const options=feeding(a,lure)
 let roll=rng()*options.reduce((n,o)=>n+o.weight,0)
 const {id}=options.find(o=>(roll-=o.weight)<=0)||options[0]
 const s=species[id],trophy=rng()<((accurate?.052:.014)+(worked?.035:0))*(1+.02*(fortune-1))
 const size=Math.min(1,luck+(trophy?.905+rng()*.095:.05+Math.pow(rng(),worked?1.18:1.75)*.81+(accurate?.035:0)))
 const cm=Math.round((s.min+size*(s.max-s.min))*10)/10
 const g=Math.round(gramsAt(s,cm)*(.91+rng()*.18))
 const points=Math.round(1000*g/gramsAt(s,s.max))
 return {id,g,cm,trophy,points}
}
// Sturgeon were here with the glaciers, and there are not enough of them left.
export const kept=id=>species[id]?.keep!==false
export function yieldFor(f){
 const value=Math.sqrt(f.g*.001)
 if(f.great||!kept(f.id))return {food:0,gold:0,xp:f.trophy?16:10}
 return {food:Math.min(8,1+Math.floor(value*2)),gold:Math.min(6,Math.ceil(value)+(f.trophy?1:0)),xp:f.trophy?4:2}
}

// The point of the net must reach the fish. A friend in the next skiff
// can help, someone in a room above the angler cannot.
export function netReach(q,f){
 return canStand(q)&&f?.phase==='net'&&Math.abs(q.y-(f.level||0))<2.5&&Math.hypot(q.x-f.x,q.z-f.z)<=5
}
