// All settlements across the five regions of Lake Nipissing.
import farWest from './farWest.js'
import west from './west.js'
import middle from './middle.js'
import east from './east.js'
import farEast from './farEast.js'
import {planPlace} from './kit.js'

export const regions={farWest,west,middle,east,farEast}
export const places=[...farWest,...west,...middle,...east,...farEast]
export const placeById=new Map(places.map(p=>[p.id,p]))
export const settleSites=places.map(p=>planPlace(p,{register:true}))
export const allJobs=places.flatMap(p=>(p.jobs||[]).map(j=>({...j,place:p.id})))
