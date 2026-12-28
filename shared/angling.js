// Metres, seconds, centimetres and whole grams. The player sees the same
// soundings and casting lane the server will use to settle a cast.
import {townAt} from './lakeside.js'

export const clamp=(n,lo=0,hi=1)=>Math.max(lo,Math.min(hi,n))
export const ranks=[
 {xp:0,name:'Willow & flax',reach:17,drag:1,benefit:'Waxed flax line'},
 {xp:12,name:'Ash & brass',reach:20,drag:1.09,benefit:'Brass reel · +3 m'},
 {xp:36,name:'Split cane',reach:23,drag:1.2,benefit:'Silk line · softer runs'},
 {xp:84,name:'Kingfisher',reach:26,drag:1.32,benefit:'Fine drag · longer strikes'}
]
export const rank=xp=>ranks.findLastIndex(r=>xp>=r.xp)
export const lures=[
 {name:'Earthworm',hint:'Perch & sunfish',xp:0,action:'Lift the worm',sink:.31},
 {name:'Tin minnow',hint:'Bass & walleye',xp:0,action:'Twitch the minnow',sink:.13},
 {name:'Copper spoon',hint:'Pike & muskie',xp:12,action:'Flash the spoon',sink:.21},
 {name:'Glow jig',hint:'Deep & night fish',xp:36,action:'Bounce the jig',sink:.46}
]
// Species profiles are gameplay tuning. In order, the coefficients describe
// lure affinity, depth preference, feeding light, length and body condition.
export const species={
 perch:{name:'Yellow perch',weight:28,bait:[1,.46,.04,.3],depth:1.7,light:'day',min:17,max:41,body:1.28,power:.74,style:'dart',hint:'On the shelf, a worm at first light.'},
 sunfish:{name:'Pumpkinseed',weight:16,bait:[1,.15,.02,.15],depth:.9,light:'day',min:12,max:26,body:2,power:.57,style:'dart',hint:'A worm in sunlit shallows.'},
 bass:{name:'Smallmouth bass',weight:20,bait:[.4,1,.5,.35],depth:2.6,light:'day',min:24,max:57,body:1.55,power:1.02,style:'jump',hint:'Work a minnow down a rocky ledge.'},
 large:{name:'Largemouth bass',weight:12,bait:[.5,.9,.59,.2],depth:1.4,light:'low',min:23,max:59,body:1.63,power:1.08,style:'jump',hint:'Minnows along the weed line at dusk.'},
 walleye:{name:'Walleye',weight:24,bait:[.28,1,.41,.75],depth:3.6,light:'low',min:32,max:85,body:.98,power:1.14,style:'dive',hint:'A minnow over the drop at twilight.'},
 pike:{name:'Northern pike',weight:13,bait:[.035,.61,1,.1],depth:2,light:'day',min:42,max:112,body:.66,power:1.27,style:'run',hint:'Flash copper across a shallow bay.'},
 whitefish:{name:'Lake whitefish',weight:13,bait:[.36,.1,.07,1],depth:5.7,light:'low',min:29,max:68,body:1.03,power:1,style:'dive',hint:'Let a jig sink into cold water.'},
 burbot:{name:'Burbot',weight:14,bait:[.3,.4,.02,1],depth:4.8,light:'night',min:31,max:88,body:.67,power:1.23,style:'dive',hint:'Fish the bottom after dark.'},
 rockbass:{name:'Rock bass',weight:15,bait:[.95,.5,.06,.4],depth:1.3,light:'low',min:13,max:31,body:1.9,power:.7,style:'dart',hint:'Any pile of rocks has one, and he has red eyes and a low opinion of you.'},
 cisco:{name:'Cisco',weight:13,bait:[.25,.45,.1,.95],depth:5.2,light:'day',min:19,max:46,body:.98,power:.79,style:'jump',hint:'Lake herring. They school over the deep water; let a jig down to them.'},
 sturgeon:{name:'Lake sturgeon',weight:1.9,bait:[1,.05,.02,.45],depth:6.4,light:'low',min:84,max:183,body:.79,power:1.72,style:'dive',keep:false,hint:'A worm on the bottom of the deepest water there is. She may be older than the town. She goes back.'},
 muskie:{name:'Muskellunge',weight:1.65,bait:[0,.18,1,0],depth:3.4,light:'low',min:74,max:139,body:.68,power:1.58,style:'run',hint:'Copper over a ledge as the sun sets.'}
}
export const kg=g=>g<1000?g+' g':(g/1000).toFixed(3)+' kg'
export function sunlight(time){
 const t=(time+110)%2400
 return t<220||t>2340?'Dawn':t<1360?'Day':t<1640?'Dusk':'Night'
}
export const cupLength=300
export function canStand(q){
 return !!q&&!q.swim&&(!!q.row||q.y>=-.45)&&!(q.lift>.02)
}
// Don't cast through a headland or into a dry hole. At harbour piers
// consult the walking surface too. A bare atlas only covers the lake bed.
// The level of the water to fish in here: the lake is nought, a pond its own.
export const waterLevel=(t,x,z)=>t.water(x,z)?0:t.still?.(x,z)??null
export function openWater(t,x,z){
 if(!t.water(x,z)){
  const pool=t.still?.(x,z)??null
  return pool!==null&&t.floor(x,pool,z)<pool-.22
 }
 const town=townAt(t,x,z)
 if(town?.reserved(x,z)&&(town.blocked(x,z)||town.ground(x,z)>0))return false
 // Off a wild shore the first of it is stones with a little water between.
 return t.floor(x,0,z)<-.45
}
export function castLane(t,q,level,yaw=q.yaw){
 const dx=Math.sin(yaw),dz=-Math.cos(yaw),max=ranks[level].reach
 let min=0,end=0
 for(let i=1;i<=max*2;i++){
  const d=i*.5,x=q.x+dx*d,z=q.z+dz*d
  // Over the reeds and the shallows is still fishing.
  if(!min&&d>15)break
  if(d>=2&&openWater(t,x,z)&&q.y-waterLevel(t,x,z)<7){
   if(!min)min=d
   end=d
  }else if(min)break
  else if(t.solid(x,q.y+1.5,z))break
 }
 if(!min)return null
 return {min,end,yaw,dx,dz}
}
export function findLane(t,q,level){
 if(!t||!canStand(q))return null
 let short
 for(let i=0;i<32;i++){
  const lane=castLane(t,q,level,q.yaw+(i%2?1:-1)*Math.ceil(i/2)*Math.PI/16)
  if(!lane)continue
  if(lane.end>=lane.min+2)return lane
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
export function spot(t,q,lane,power,time){
 const distance=lane.min+(lane.end-lane.min)*power
 const x=q.x+lane.dx*distance,z=q.z+lane.dz*distance
 const level=waterLevel(t,x,z)||0,pond=level?t.country?.waterAt(x,z):null
 const sounding=level?0:t.sounding(x,z)
 const depth=sounding>.25?sounding:level-t.floor(x,level,z)
 const place=pond?pond.name||(pond.half?'A nameless creek':'A nameless '+(pond.kind||'water').toLowerCase()):t.nearest(x,z).name
 const zone=depth<1.6?'Shallows':depth<3.1?'Shelf':depth<4.7?'Drop-off':'Deep water'
 return {x,z,depth,distance,place,zone,light:sunlight(time),...level?{level,fish:pond?.fish||''}:{}}
}
// Habitats use a continuous bed gradient and local cover that varies from
// point to point. Neighbouring casts share the same feeding ground.
export function habitat(a){
 return .5+.25*(Math.sin(a.x*.142+a.z*.099)+Math.cos(a.z*.23-a.x*.08))
}
export function feeding(a,lure){
 const cover=habitat(a),day=a.light==='Day',night=a.light==='Night'
 return Object.entries(species).map(([id,s])=>{
  const light=s.light==='night'?(night?2:day?.012:.22):s.light==='day'?(night?.11:day?1:.78):night?.75:day?.45:1.33
  const depth=Math.exp(-Math.abs(Math.log((a.depth+.15)/(s.depth+.15)))*2.3)
  const structure=['large','pike','sunfish'].includes(id)?.34+1.48*cover:['bass','walleye','muskie'].includes(id)?1.82-1.48*cover:1
  // Every inland water holds the fish the biologists found in it.
  const here=a.fish?a.fish.toLowerCase().includes(s.name.toLowerCase())?1.6:.004:1
  // What sturgeon there are keep to the water off Sandy Island, as they always did.
  const home=id==='sturgeon'&&Math.hypot(a.x-1300,a.z-1100)<5200?2.8:1
  return {id,weight:s.weight*s.bait[lure]*depth*light*structure*here*home}
 }).sort((a,b)=>b.weight-a.weight)
}
export function specimen(a,lure,accurate,rng,worked=false,luck=0){
 const options=feeding(a,lure)
 let roll=rng()*options.reduce((n,o)=>n+o.weight,0)
 const {id}=options.find(o=>(roll-=o.weight)<=0)||options[0]
 const s=species[id],trophy=rng()<(accurate?.052:.014)+(worked?.035:0)
 const size=Math.min(1,luck+(trophy?.905+rng()*.095:.05+Math.pow(rng(),worked?1.18:1.75)*.81+(accurate?.035:0)))
 const cm=Math.round((s.min+size*(s.max-s.min))*10)/10
 const g=Math.round(s.body*cm**3*(.91+rng()*.18)/100)
 const points=Math.round(1000*g/(s.body*s.max**3/100))
 return {id,g,cm,trophy,points}
}
// Sturgeon were here with the glaciers, and there are not enough of them left.
export const kept=id=>species[id]?.keep!==false
export function yieldFor(f){
 const value=Math.sqrt(f.g*.001)
 if(!kept(f.id))return {food:0,gold:0,xp:f.trophy?16:10}
 return {food:Math.min(8,1+Math.floor(value*2)),gold:Math.min(6,Math.ceil(value)+(f.trophy?1:0)),xp:f.trophy?4:2}
}
