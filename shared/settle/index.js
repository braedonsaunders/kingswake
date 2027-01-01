// Every village, camp and farm on the lake, all of them made by kit.js.
import heights from './heights.js'
import westArm from './westArm.js'
import trail from './trail.js'
import openLake from './openLake.js'
import {planPlace} from './kit.js'

// One file to a chapter of the story.
export const regions={westArm,trail,openLake,heights}
export const settleSites=Object.values(regions).flat().map(p=>planPlace(p,{register:true}))
// As built, not as drawn up: the plan may have moved the houses closer
// together, and whoever asks for a house or a person means where they are.
export const places=settleSites.map(s=>s.settle)
export const placeById=new Map(places.map(p=>[p.id,p]))
export const allJobs=places.flatMap(p=>(p.jobs||[]).map(j=>({...j,place:p.id})))
