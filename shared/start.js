// Where everybody begins: on the landing at Shanty Bay. Marrow shows
// how to build a canoe. The first one is bought at Still Water.
import {places} from './settle/index.js'
import {placeWorld} from './jobs.js'
import {floats} from './skiffs.js'
import {siteFloor} from './sites.js'
export const startPlace='shanty-bay'
// Annis Holt will show anybody who has finished the cutlass how to stop a
// blow. There is no watch here to ask.
export const bayLesson=(p,q)=>{
 const home=places.find(o=>o.id===startPlace)
 return !!p?.jobs?.done?.['shanty.morning']&&Math.hypot(q.x-home.x,q.z-home.z)<70
}
export const shipless=p=>!!p?.shipless
// Nobody needs a boat of their own while they sail with a friend.
export const boatless=p=>!p?.mate&&shipless(p)
export const needsCanoe=p=>boatless(p)&&!!p.gear?.skiff&&!!(p.jobs?.open?.['shanty.watch']||p.jobs?.open?.['shanty.morning']||p.jobs?.open?.['shanty.cut']||p.jobs?.open?.['corkwater.line'])
export const noShip='You have no ship yet. Osric Grey sells them on the pier at Still Water.'
// Metres to the right of the landing and out onto the water. Yaw 0 looks at the village.
export const startFrame=()=>{const p=places.find(o=>o.id===startPlace);return {yaw:-p.yaw,at:(x,z)=>placeWorld(p,x,z)}}
// Out on the landing stage, facing the village. A company stands in a row.
export function startSpot(chart,n=0){
 const {yaw,at}=startFrame(),row=Math.floor(n%8/2)
 const q=at(4.38-row*.124+(n%2?.61:-.61),45.5-row*1.3)
 return {...q,y:siteFloor(q.x,q.z,3),yaw,pitch:.03,steps:0}
}
// Tied up alongside, and the later ones off the beach. Bow to the lake.
const slips=[[2.2,45.5],[1.75,40.5],[-5,40],[-8,40],[-11,40],[-14,40],[-5,45],[-8,45],[-11,45],[-14,45]]
export function canoeSpot(chart,land,taken=[]){
 const {yaw,at}=startFrame()
 for(const [x,z] of slips){
  const b={...at(x,z),yaw:yaw+Math.PI,y:0}
  if(!taken.some(o=>Math.hypot(o.x-b.x,o.z-b.z)<2.6)&&floats(chart,land,b))return b
 }
 return null
}
