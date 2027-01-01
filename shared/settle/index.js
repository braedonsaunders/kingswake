import longSlip from './longSlip.js'
import {house,houseAt} from '../driftingHouse.js'
import lowWater from './lowWater.js'
import driftingHouse from './driftingHouse.js'
import corkwater from './corkwater.js'
import secondBell from './secondBell.js'
import {chainStriderPose,chainStriderSnagAt} from '../chainStrider.js'
import {houseBargePose} from '../houseBarge.js'
import {mistHookCycle,mistHookHintText} from '../mistHook.js'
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
import stillPool from './stillPool.js'
import road12 from './road12.js'
// Every village, camp and farm on the lake, all of them made by kit.js.
import heights from './heights.js'
import westArm from './westArm.js'
import trail from './trail.js'
import openLake from './openLake.js'
import {planPlace} from './kit.js'

// One file to a chapter of the story.
export const regions={westArm,trail,openLake,heights,road01,road02,road03,road04,road05,road06,road07,road08,road09,road10,road11,road12,corkwater,secondBell,stillPool,lowWater,driftingHouse,longSlip}
// Seasonal visitors keep the people of their household. Their short stay
// (usually eight days) at the fair or landing does not change their family.
const stops=Object.values(regions).flat(),home=new Map()
for(const place of stops)for(const p of place.people||[])if(p.days){
 const [a,b]=p.days,span=(b-a+144)%144
 if(span>72)home.set(p.name,p.people||p.race||place.race||'human')
}
for(const place of stops)for(const p of place.people||[])if(p.days&&home.has(p.name)){
 const people=home.get(p.name)
 if(people!==(p.people||p.race||place.race||'human'))p.people=people
}
export const settleSites=stops.map(p=>planPlace(p,{register:true}))
// The client reads these plans from JSON. Restore the live deck pose here.
settleSites.find(site=>site.id===house).crawler=houseAt
for(const site of settleSites)if(site.settle.roadside||site.id==='low-water'){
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
 if(site.id==='survey-barge')site.marks.find(m=>m._find===p.finds[1]).read=w=>[
     'Fog-Bell Keeper’s Mist Log (Manitou Shoal)',
     'A salt-stiff oilskin notebook tied to the Survey Barge rail with brass wire. Entries in cramped pencil note an uncharted fog rendezvous. "Two miles southeast of Gull Rock, halfway between this barge and Sunset Point Pavilion. Never ink it on a Crown chart. Every three hours a cold white wall settles for fifteen minutes. Listen for a slow bronze bell, dipped oars, and a voice calling lot numbers. Ten boats lash in a ring, and one black gig keeps no bow lamp. Two hands on the twin brass horns bring an eleventh hull out of the north." Live watch note: '+mistHookHintText(w?.time??0,w?.province?.sites?.state)
    ]
 if(site.id==='mist-hook')site.marks.find(m=>m._find===p.finds[1]).read=w=>[
      'The Mist-Hook Cork-Float (Left Behind in Clear Water)',
      'Empty open water stretches in every direction, except for a single carved cedar net-float wrapped with a pale soaked rag and a corked copper canister bobbing quietly on the swell. It still smells faintly of pine-pitch and burnt lamp-oil. Inside lies a chalk-smudged tally slip stamped "LOT 14, TEN BOATS, ONE UNLIT GIG". '+mistHookHintText(w?.time??0,w?.province?.sites?.state)
     ]
 planWonders(site)
}
// As built, not as drawn up: the plan may have moved the houses closer
// together, and whoever asks for a house or a person means where they are.
export const places=settleSites.map(s=>s.settle)
export const placeById=new Map(places.map(p=>[p.id,p]))
export const allJobs=places.flatMap(p=>(p.jobs||[]).map(j=>({...j,place:p.id})))
