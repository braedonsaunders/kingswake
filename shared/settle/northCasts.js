// Pure-data + pure-pose-by-lake-clock cast definitions for our five northern & eastern landmarks,
// ready to register directly with shared/population.js once the unified registry lands:
//   for (const c of NORTH_CASTS) cast(c)
// Every pose(person, lakeTime, out) is a pure deterministic function of (person, lakeTime):
// - Returns {x, y, z, a, clip, run, prop} in the place's own local frame, or false when off-duty indoors at night.
// - Walkers always face the exact direction they stride and never jump between consecutive lake ticks.
import {hourOf} from './kit.js'

const {atan2,hypot,sin,max,min}=Math
const WALK_SPEED=1.35 // metres per lake tick (well under 2.1 m/tick cap)

// Pure station-schedule solver: walks smoothly along [x,z] waypoints between scheduled hours,
// stands with a gentle breathing/working clip & facing while on duty, and returns false when off duty.
export function solveCastPose(schedule,lakeTime,out={}){
 const hour=hourOf(lakeTime)
 // Find active leg [startHour, endHour) across the 24-hour loop
 let idx=schedule.length-1
 for(let i=0;i<schedule.length;i++){
  if(hour>=schedule[i].at)idx=i
 }
 const cur=schedule[idx]
 const prev=schedule[(idx+schedule.length-1)%schedule.length]
 if(cur.offDuty)return false

 const elapsedTicks=(hour-cur.at)*100
 const from=prev.offDuty?(cur.entry||cur.to):prev.to
 const way=cur.way&&cur.way.length>=2?cur.way:[from,cur.to]

 // Measure total polyline length
 let totalLen=0
 for(let i=1;i<way.length;i++){
  totalLen+=hypot(way[i][0]-way[i-1][0],way[i][1]-way[i-1][1])
 }
 const travel=max(0,elapsedTicks)*WALK_SPEED
 if(totalLen>.05&&travel<totalLen){
  let rem=travel
  for(let i=1;i<way.length;i++){
   const [x0,z0]=way[i-1],[x1,z1]=way[i]
   const seg=hypot(x1-x0,z1-z0)
   if(rem<=seg||i===way.length-1){
    const u=seg>1e-5?min(1,max(0,rem/seg)):1
    out.x=x0+(x1-x0)*u
    out.y=0
    out.z=z0+(z1-z0)*u
    out.a=atan2(x1-x0,z1-z0)
    out.clip='walk'
    out.run=false
    out.prop=null
    return out
   }
   rem-=seg
  }
 }

 // Settled at work station: pure subtle turn from lakeTime
 out.x=cur.to[0]
 out.y=0
 out.z=cur.to[1]
 out.a=(cur.a||0)+sin(lakeTime*.04)*.08
 out.clip=cur.clip||'idle'
 out.run=false
 out.prop=cur.prop||null
 return out
}

function makeCast(spec){
 const byId=new Map(spec.schedules.map(([id,sched])=>[id,sched]))
 return {
  id:spec.id,
  x:spec.x,
  z:spec.z,
  r:spec.r,
  yaw:spec.yaw,
  people:spec.people,
  pose(person,lakeTime,out={}){
   const sched=byId.get(person.id)
   return sched?solveCastPose(sched,lakeTime,out):false
  }
 }
}

export const NORTH_CASTS=[
 makeCast({
  id:'escarpment-signal-tower',x:32910,z:-15055,r:34,yaw:2.62,
  people:[
   {id:'evariste',as:'watchman',name:'Évariste Lépine',role:'escarpment signalman',seed:711,saved:true,
    look:'brass-rimmed field glasses, sun-faded navy coat, rolled signal-code chart',hat:'cap'}
  ],
  schedules:[
   ['evariste',[
    {at:0,offDuty:true},
    {at:6,entry:[-4.8,3.6],to:[2.2,10.6],a:.42,clip:'work',prop:'mirror',way:[[-4.8,3.6],[-1.2,7.2],[2.2,10.6]]},
    {at:10,to:[6.4,9.8],a:-.55,clip:'read',prop:'books',way:[[2.2,10.6],[4.4,10.2],[6.4,9.8]]},
    {at:14,to:[0.6,2.8],a:2.4,clip:'gaze',prop:'spyglass',way:[[6.4,9.8],[3.2,6.2],[0.6,2.8]]},
    {at:18,to:[-4.6,5.2],a:.85,clip:'idle',prop:'lantern',way:[[0.6,2.8],[-2.4,4.2],[-4.6,5.2]]},
    {at:21,offDuty:true}
   ]]
  ]
 }),

 makeCast({
  id:'snow-plough-depot',x:32270,z:-9885,r:34,yaw:-.38,
  people:[
   {id:'wilbrod',as:'carpenter',name:'Wilbrod Lajoie',role:'snow-plough foreman',seed:722,saved:true,
    look:'red wool toque in July, chalk-dusted canvas coat, brass calipers',hat:'toque'}
  ],
  schedules:[
   ['wilbrod',[
    {at:0,offDuty:true},
    {at:6,entry:[-7.2,5.6],to:[4.8,7.4],a:-.62,clip:'work',prop:'shovel',way:[[-7.2,5.6],[-1.4,6.8],[4.8,7.4]]},
    {at:10,to:[1.8,3.2],a:0.25,clip:'work',prop:'hammer',way:[[4.8,7.4],[3.4,5.2],[1.8,3.2]]},
    {at:14,to:[-6.4,8.6],a:.48,clip:'gaze',prop:null,way:[[1.8,3.2],[-2.6,6.4],[-6.4,8.6]]},
    {at:18,to:[-4.8,4.4],a:-.35,clip:'idle',prop:'lantern',way:[[-6.4,8.6],[-5.6,6.2],[-4.8,4.4]]},
    {at:21,offDuty:true}
   ]]
  ]
 }),

 makeCast({
  id:'mile-zero-quarry',x:19750,z:-13220,r:34,yaw:1.12,
  people:[
   {id:'gedeon',as:'mason',name:'Gédéon Brassard',role:'master quarryman',seed:733,saved:true,
    look:'granite-dusted leather apron, iron mallet tucked in belt, squint of a man who carved ZREO',hat:'cap'}
  ],
  schedules:[
   ['gedeon',[
    {at:0,offDuty:true},
    {at:6,entry:[-7.6,6.2],to:[0.8,5.8],a:2.8,clip:'work',prop:'hammer',way:[[-7.6,6.2],[-3.4,6.0],[0.8,5.8]]},
    {at:10,to:[4.6,8.2],a:-1.1,clip:'read',prop:'books',way:[[0.8,5.8],[2.8,7.2],[4.6,8.2]]},
    {at:14,to:[-2.4,9.4],a:.55,clip:'work',prop:'pick',way:[[4.6,8.2],[1.2,9.0],[-2.4,9.4]]},
    {at:18,to:[-6.2,6.8],a:.95,clip:'idle',prop:'lantern',way:[[-2.4,9.4],[-4.4,8.0],[-6.2,6.8]]},
    {at:21,offDuty:true}
   ]]
  ]
 }),

 makeCast({
  id:'veuve-flagmans-trestle',x:-16555,z:-17665,r:34,yaw:0,
  people:[
   {id:'zotique',as:'watchman',name:'Zotique Plouffe',role:'railway crossing flagman',seed:744,saved:true,
    look:'brass-buttoned railway cap, rolled red signal flag tucked under one arm, pocket watch on chain',hat:'cap'}
  ],
  schedules:[
   ['zotique',[
    {at:0,offDuty:true},
    {at:6,entry:[-6.2,9.0],to:[-1.6,10.6],a:1.2,clip:'work',prop:'wrench',way:[[-6.2,9.0],[-3.8,9.8],[-1.6,10.6]]},
    {at:10,to:[-3.6,11.2],a:-.35,clip:'read',prop:'books',way:[[-1.6,10.6],[-2.6,11.0],[-3.6,11.2]]},
    {at:14,to:[-1.4,-5.4],a:.45,clip:'work',prop:'oilcan',way:[[-3.6,11.2],[-3.0,3.2],[-1.4,-5.4]]},
    {at:18,to:[-3.2,4.6],a:2.9,clip:'gaze',prop:'lantern',way:[[-1.4,-5.4],[-2.6,-.2],[-3.2,4.6]]},
    {at:21,offDuty:true}
   ]]
  ]
 }),

 makeCast({
  id:'highway-69-toll-arch',x:40569,z:18144,r:34,yaw:-2.763,
  people:[
   {id:'ovide',as:'clerk',name:'Ovide Lajeunesse',role:'retired county weighmaster',seed:755,saved:true,
    look:'green visor, brass penny-changer clipped to his waistcoat, pockets clinking with unissued 1904 toll tokens',hat:'visor',
    lines:{
     hello:[
      'Whoa there, exact penny ready! The county bridge moved ten miles south in 1904, but the arch stayed put and nobody sent me a letter cancelling the toll.',
      'Step onto the oak weighbridge if you want a certified tare weight. The chained one-ton boulder on the east pier never lies, except in a strong crosswind.'
     ],
     pass:[
      'Mind the striped boom, friend. Two wagons tolled this year and both of them were my own buckboard coming back from Callander.'
     ],
     again:[
      'Back for another weighing, eh? Drop your boots in the hanging brass pan inside the stone alcove, I will call them to the half-ounce.'
     ]
    }}
  ],
  schedules:[
   ['ovide',[
    {at:0,offDuty:true},
    {at:6,entry:[-5.2,2.2],to:[-2.6,2.2],a:.65,clip:'work',prop:'bell',way:[[-5.2,2.2],[-3.8,2.2],[-2.6,2.2]]},
    {at:10,to:[-3.8,4.2],a:.42,clip:'read',prop:'books',way:[[-2.6,2.2],[-3.2,3.2],[-3.8,4.2]]},
    {at:14,to:[3.6,1.6],a:-1.1,clip:'work',prop:'wrench',way:[[-3.8,4.2],[0.0,3.2],[3.6,1.6]]},
    {at:18,to:[-4.6,-.8],a:1.4,clip:'idle',prop:'lantern',way:[[3.6,1.6],[-.8,.6],[-4.6,-.8]]},
    {at:21,offDuty:true}
   ]]
  ]
 })
]

export const NORTH_CAST_BY_ID=new Map(NORTH_CASTS.map(c=>[c.id,c]))
