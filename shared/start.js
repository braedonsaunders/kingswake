// Where everybody begins: on the shingle at Shanty Bay, with a canoe drawn up
// beside them and no sailing boat. The first one is bought at Still Water.
import {places} from './settle/index.js'
import {placeWorld} from './jobs.js'
import {floats} from './skiffs.js'
export const startPlace='shanty-bay'
export const shipless=p=>!!p?.shipless
// Nobody needs a boat of their own while they sail with a friend.
export const boatless=p=>!p?.mate&&shipless(p)
export const noShip='You have no ship yet. Osric Grey sells them on the pier at Still Water.'
// Metres to the right of the landing and out onto the water. Yaw 0 looks at the village.
export const startFrame=()=>{const p=places.find(o=>o.id===startPlace);return {yaw:-p.yaw,at:(x,z)=>placeWorld(p,x,z)}}
// Facing the village, a few steps up from the water. A company stands in a row.
export function startSpot(chart,n=0){
 const {yaw,at}=startFrame(),q=at(-6+(n%5)*1.3,29.5)
 return {...q,y:chart.height(q.x,q.z),yaw,pitch:0,steps:0}
}
// Bow to the lake, afloat, and clear of everybody else's.
export function canoeSpot(chart,land,taken=[]){
 const {yaw,at}=startFrame()
 for(let z=39;z<46;z+=.5)for(const x of [-5,-8,-11,-14,-17,-20]){
  const b={...at(x,z),yaw:yaw+Math.PI,y:0}
  if(!taken.some(o=>Math.hypot(o.x-b.x,o.z-b.z)<2.6)&&floats(chart,land,b))return b
 }
 return null
}
