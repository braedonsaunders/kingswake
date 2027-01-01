// Check the published coordinates against the same floors and approaches a
// fresh world uses. Player wrecks and castaways have no fixed coordinates.
import {loadAtlas} from '../server/atlas.js'
import {realmLand,nearbyGround,walkable} from '../shared/lakeside.js'
import {reserveAt} from '../shared/reserves.js'
import {hoards,reachChest} from '../shared/treasure.js'
import {portFinds,diveBed} from '../shared/dives.js'
import {dens} from '../shared/greatBeasts.js'
import {camps} from '../shared/marches.js'
import {coves} from '../shared/anchorages.js'
import {prisonerPoint} from '../shared/campLife.js'
import {seaPosts} from '../shared/rovers.js'
import {offset} from '../shared/navy.js'
import {district} from '../shared/streets.js'
import {boardAt} from '../shared/notices.js'
import {castLane} from '../shared/angling.js'
import {sites,siteById,toWorld,markAt,reachMark} from '../shared/sites.js'
import banks from '../shared/pastures.js'
import {habitat} from '../shared/wildlife.js'
import {regions} from '../shared/settle/index.js'
import {allJobs,allBranches,flattenSteps,stepTarget} from '../shared/jobs.js'
import {drained} from '../shared/longSlip.js'
import {validatePlaces} from './settle.mjs'

export function checkGround(atlas=loadAtlas()){
 const chart=realmLand(atlas),counts={},faults=[]
 function check(group,id,ok){
  counts[group]=(counts[group]||0)+1
  if(!ok)faults.push(group+' '+id)
 }
 const dry=({x,z},min=0)=>chart.height(x,z)>Math.max(min,chart.still(x,z)??0)
 const wet=({x,z},depth=.4)=>chart.water(x,z)&&chart.height(x,z)<-depth
 // A pin can be inside a solid prop. Find room to step up beside it,
 // within interaction range, including boards over an otherwise wet bed.
 function approach(t,r=2,accept=()=>true,w){
  if(!t||!Number.isFinite(t.x+t.z))return false
  for(const d of [0,.4,.8,.97])for(let i=0;i<(d?16:1);i++){
   const x=t.x+r*d*Math.sin(i*Math.PI/8),z=t.z+r*d*Math.cos(i*Math.PI/8)
   const y=nearbyGround(chart,{y:t.y??Math.max(1,chart.height(x,z))},x,z,w)
   // The floor of the dry dock lies below the lake, pumped out.
   if(!drained(x,z)&&!(y>=(chart.still(x,z)??0)))continue
   const q={x,y,z}
   if(!accept(q)||!walkable(chart,q,x,z,w))continue
   for(const [dx,dz] of [[.6,0],[-.6,0],[0,.6],[0,-.6]]){
    const h=nearbyGround(chart,q,x+dx,z+dz,w)
    if(Math.abs(h-y)<.64&&walkable(chart,{x:x+dx,y:h,z:z+dz},x,z,w))return true
   }
  }
  return false
 }
 for(const [id,t] of Object.entries(hoards)){
  const w={time:t.noon?580:1600,province:{sites:{found:{}}}},p={hp:100,maps:[id],tales:['joined.'+t.half]}
  const reachable=q=>reachChest(w,p,q,chart)?.id===id
  const ok=t.bed==null?dry(t,.3)&&approach(t,2,t.cache||t.grave?reachable:undefined):
   wet(t)&&Array.from({length:16},(_,i)=>{
    const x=t.x+Math.cos(i*Math.PI/8),z=t.z+Math.sin(i*Math.PI/8),depth=Math.max(0,-t.bed-1.3)
    return chart.water(x,z)&&chart.height(x,z)<-.59-depth&&reachable({x,z,y:-.59-depth,swim:true,depth})
   }).some(Boolean)
  check('hoard',id,!reserveAt(t.x,t.z)&&ok)
 }
 for(const s of sites)if(s.land){
  for(const m of s.marks){
   const at=markAt(s,m)
   check('wayside',s.id+'.'+m.id,approach(at,m.reach||2,q=>reachMark(q,s,m)))
  }
 }
 for(const t of portFinds)check('dive',t.id,diveBed(chart,t)!==null&&wet(t)&&t.bed>=-10)
 for(const t of seaPosts)check('wreck',t.id,[-1,0,1].every(side=>wet(offset(t,side*(t.B/2+2),0))))
 for(const c of [...camps,...coves]){
  check('camp',c.id,dry(c,.45)&&approach(c,4))
  if(c.prisoner)check('rescue',c.id,approach(prisonerPoint(c),2.4))
  if(c.sloop)check('sloop',c.id,wet(c.sloop))
  for(const [i,b] of (c.berths||[]).entries()){
   let clear=true
   for(let j=-12;j<=235;j+=3)if(!wet(offset(b,0,-j),1.6))clear=false
   check('berth',c.id+'.'+i,clear)
  }
 }
 const ports=new Map(atlas.ports.map(p=>[p.id,p]))
 for(const p of ports.values()){
  const t=district(atlas,p),q=t.spawn
  check('spawn',p.id,Math.abs(t.ground(q.x,q.z)-q.y)<.1&&walkable(chart,q,q.x,q.z))
  check('dock',p.id,wet(p)&&approach(q))
  // Each pier has a sloping approach and a level end over water.
  for(const deck of t.piers)if(deck.back>8){
   const end=t.world(deck.x,deck.front-.8)
   check('pier',p.id+'.'+deck.x,wet(t.world(deck.x,deck.front+1),0)&&approach({...end,y:deck.y},.7))
  }
  for(const boat of t.boats)check('boat',p.id+'.'+boat.x,wet(t.world(boat.x,boat.z)))
  check('fishing',p.id,castLane(chart,{...q,yaw:t.yaw+Math.PI},0))
  for(const l of t.lots)if(l.type==='gate'){
   const {x,z}=boardAt(l)
   check('board',p.id,approach({...t.world(x,z),y:l.y},2.85))
  }
 }
 for(const job of allJobs()){
  const steps=new Set([null])
  for(const branch of allBranches(job))for(const s of flattenSteps(job.steps,branch).list)steps.add(s)
  for(const step of steps){
   // Settling is the choice of a new site, with no fixed destination.
   if(step?.do==='settle')continue
   const entry={job,step},clock={time:600,builds:[],felled:{}},t=stepTarget(entry,clock.time)
   // Done from a boat, under the water or on ice you make there yourself.
   const onWater=step?.do==='slay'&&dens[step.beast]?.water||step?.afloat||step?.ship||['dive','plate','frost','hold'].includes(step?.rite)
   const reachable=t&&(onWater&&wet(t,.2)||t.anywhere||t.kind==='reach'&&wet(t)||approach(t,t.r,undefined,clock))
   check('job',job.id+'.'+(step?.do||'giver'),reachable)
   if(step?.do==='escort'){
    const escorts=[{owner:1,jobId:job.id}],end=stepTarget(entry,600,{province:{jobs:{escorts}}},1)
    check('escort',job.id,end&&approach(end,end.r))
   }
  }
 }
 for(const [id,list] of Object.entries(banks))for(const [k,x,z] of list){
  check('pasture',id+'.'+k,habitat(atlas,{kind:k==='ducks'?'mallard':k,id},x,z))
 }
 const entries=Object.entries(regions).flatMap(([region,list])=>list.map(place=>({region,place})))
 for(const {place:p} of entries)for(const b of p.beasts||[]){
  const t=toWorld(siteById.get(p.id),b.x,b.z)
  check('animal',p.id+'.'+b.kind,b.kind==='duck'&&wet(t,0)||approach(t,1.5))
 }
 // The settlement validator walks the approaches and checks boat prompts,
 // landings, people, routes and water stops against their actual layouts.
 counts.stops=entries.length
 faults.push(...validatePlaces(entries,{atlas,allEntries:entries}))
 return {counts,faults}
}

if(import.meta.url===`file://${process.argv[1]}`){
 const timer=setTimeout(()=>process.exit(2),120000)
 try{
  const {counts,faults}=checkGround()
  console.log(counts)
  for(const f of faults)console.error(f)
  if(faults.length)process.exitCode=1
 }finally{clearTimeout(timer)}
}
