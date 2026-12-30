// All settlements across the five regions of Lake Nipissing.
import farWest from './farWest.js'
import west from './west.js'
import middle from './middle.js'
import east from './east.js'
import farEast from './farEast.js'
import wildNorth from './wild-north.js'
import wildSouth from './wild-south.js'
import wildWest from './wild-west.js'
import swCountry from './sw-country.js'
import reedPath from './reedPath.js'
import {planPlace} from './kit.js'

export const regions={farWest,west,middle,east,farEast,wildNorth,wildSouth,wildWest,swCountry,reedPath}
export const settleSites=Object.values(regions).flat().map(p=>planPlace(p,{register:true}))
// As built, not as drawn up: the plan may have moved the houses closer
// together, and whoever asks for a house or a person means where they are.
export const places=settleSites.map(s=>s.settle)
export const placeById=new Map(places.map(p=>[p.id,p]))
export const allJobs=places.flatMap(p=>(p.jobs||[]).map(j=>({...j,place:p.id})))
