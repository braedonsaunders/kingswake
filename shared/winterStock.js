import {breeds} from './pens.js'
import {calendar,frozenFields,frozenPeriods,lakeDay} from './season.js'

// Each gate has its own rack. One measure feeds that yard for one
// milking. The keeper never takes food from the town's winter stores.
export const rackSize=120
export const ration={
 byre:{hay:true,need:'Hay under the byre roof',key:'grain'},
 sheepfold:{hay:true,lee:true,need:'Hay and a lee wall',key:'grain'},
 pigsty:{lee:true,need:'Mash and a lee wall',key:'food'},
 henHouse:{need:'Grain in the dry coop',key:'grain'}
}
export const sheltered=b=>!ration[b.kind]?.lee||!!b.lee
export const hayDay=w=>Math.floor((w.time-w.yearStart)/lakeDay)
export const cutting=w=>w.yearStart!=null&&calendar(w).season==='Summer'
export const canCut=(w,b)=>cutting(w)&&ration[b.kind]?.hay&&b.cut!==hayDay(w)&&(b.rack||0)<rackSize
export const wellFed=(b,t)=>b.herd?.fed>t||b.rack>0
export function penMood(w,b){
 if(!frozenFields(w))return ''
 if(!wellFed(b,w.time))return 'Hungry'
 if(!sheltered(b))return 'Shivering'
 return 'Content'
}

// Count by the end of each half-day. Summer pasture, a paid meal or
// a previous keeper visit takes precedence over the reserve in the rack.
export function penYield(w,b,n){
 const s=b.herd
 const fed=Math.min(n,Math.max(0,Math.floor((s.fed-s.at)/(lakeDay/2))))
 const cold=frozenPeriods(w,s.at,n)
 const covered=frozenPeriods(w,s.at,fed)
 const used=Math.min(b.rack||0,cold-covered)
 const full=covered+used
 const good=Math.ceil(s.n*breeds[b.kind].yield/2)
 const usual=Math.ceil(good/2)
 const output=(high,low)=>(fed-covered)*high+(n-cold-fed+covered)*low+
  full*(sheltered(b)?high:Math.floor((high+low)/2))+(cold-full)*Math.floor(low/2)
 return {used,food:output(good,usual),cloth:b.kind==='sheepfold'?output(s.n,Math.ceil(s.n/2)):0}
}
