import {chainStriderPose,chainStriderSnagAt} from '../chainStrider.js'
import {houseBargePose} from '../houseBarge.js'
import {mistHookCycle} from '../mistHook.js'
import {planWonders} from '../wonders.js'
import road01 from './road01.js'
import road02 from './road02.js'
import road03 from './road03.js'
import road04 from './road04.js'
import road05 from './road05.js'
import road06 from './road06.js'
import road07 from './road07.js'
import road08 from './road08.js'
import road09 from './road09.js'
import road10 from './road10.js'
import road11 from './road11.js'
import road12 from './road12.js'
// Every village, camp and farm on the lake, all of them made by kit.js.
import heights from './heights.js'
import westArm from './westArm.js'
import trail from './trail.js'
import openLake from './openLake.js'
import {planPlace} from './kit.js'

// One file to a chapter of the story.
export const regions={westArm,trail,openLake,heights,road01,road02,road03,road04,road05,road06,road07,road08,road09,road10,road11,road12}
export const settleSites=Object.values(regions).flat().map(p=>planPlace(p,{register:true}))
for(const site of settleSites)if(site.settle.roadside){
 const p=site.settle
 if(site.id==='chain-strider'){
  site.crawler=(t,w)=>chainStriderPose(t,w?.province?.sites?.state)
  for(const m of site.marks)if(m._find)m.when=(_book,_night,w)=>chainStriderSnagAt(w?.time??0,w?.province?.sites?.state).id===m._find.id
 }
 if(site.id==='house-barge')site.crawler=(t,w)=>houseBargePose(t,w?.province?.sites?.state)
 if(p.fogOnly)for(const m of site.marks)if(m._find)m.when=(book,_night,w)=>{
  const fog=mistHookCycle(w?.time??0,book?.state)
  return m._find===p.finds[0]?fog.hornCalled:!fog.active
 }
 planWonders(site)
}
// As built, not as drawn up: the plan may have moved the houses closer
// together, and whoever asks for a house or a person means where they are.
export const places=settleSites.map(s=>s.settle)
export const placeById=new Map(places.map(p=>[p.id,p]))
export const allJobs=places.flatMap(p=>(p.jobs||[]).map(j=>({...j,place:p.id})))
