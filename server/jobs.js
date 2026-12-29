import {absent} from '../shared/citizens.js'
import {roadThreat} from '../shared/marches.js'
import {distance} from '../shared/rules.js'
import {supplies,newItem} from '../shared/kit.js'
import {have,pay,reward as award} from './goods.js'
import {emptyJobs,jobById,readJob,flattenSteps,stepCost,locateJob,bundleText,parcelOf,missingText} from '../shared/jobs.js'

// Authoritative side-quest engine. Saves only compact progress per player
// (job id, step index, branch choices) and persistent world changes.
const bookOf=p=>p.jobs??=emptyJobs()
const storeOf=w=>{
 const v=w.province??={}
 const j=v.jobs??={changes:{},parcels:{},escorts:{}}
 j.changes??={};j.parcels??={};j.escorts??={}
 return j
}
const r1=n=>Math.round(n*10)/10

export function initJobs(world){
 storeOf(world.w)
 world.jobs={active:new Map()}
}
export function joinJobs(world,p){
 if(!p?.jobs?.open)return
 const store=storeOf(world.w)
 for(const [id,rec] of Object.entries(p.jobs.open)){
  const e=readJob(id,p.jobs)
  if(!e?.step||e.step.do!=='carry')continue
  if(!parcelOf(world.w,p.id,id))spawnParcel(world,p,id,e.step,rec.d)
 }
}
export function leaveJobs(world,p){
 const store=storeOf(world.w)
 for(const [pid,bag] of Object.entries(store.parcels)){
  if(bag.owner===p.id)delete store.parcels[pid]
 }
 for(const [eid,esc] of Object.entries(store.escorts)){
  if(esc.owner===p.id)delete store.escorts[eid]
 }
}

function clearOtherTrack(p){
 if(p.quests?.track){p.quests.track='';p.quests.rev=(p.quests.rev||0)+1}
}
function spawnParcel(world,p,jobId,step,droppedAt){
 const store=storeOf(world.w),q=p.travel||p.ship||{x:0,y:0,z:0}
 const id='p.'+p.id+'.'+jobId
 const dropped=Array.isArray(droppedAt)&&droppedAt.length>=2
 const x=dropped?droppedAt[0]:q.x,z=dropped?droppedAt[1]:q.z
 const y=dropped?(world.atlas?.height?.(x,z)??0):(q.y||0)
 store.parcels[id]={id,jobId,owner:p.id,label:step.parcel||'parcel',x:r1(x),y:r1(y),z:r1(z),carrier:dropped?0:p.id,vehicle:0,dropped}
 return store.parcels[id]
}
function clearParcel(world,p,jobId){
 const store=storeOf(world.w)
 for(const [pid,bag] of Object.entries(store.parcels)){
  if(bag.owner===p.id&&bag.jobId===jobId)delete store.parcels[pid]
 }
}

function enterStep(world,p,id,rec,step){
 rec.n=0;rec.t=0;delete rec.d
 if(!step)return
 if(step.do==='carry')spawnParcel(world,p,id,step)
}

function completeJob(world,p,id,book,rec,flat,job){
 const prize=readJob(id,book)?.reward||{}
 const bundle={}
 for(const [k,v] of Object.entries(prize)){
  if(v>0)bundle[k]=v
 }
 if(Object.keys(bundle).length){
  award(world,p,bundle)
  for(const k of Object.keys(bundle))if(Object.hasOwn(supplies,k))newItem(p,k)
 }
 clearParcel(world,p,id)
 const changes=flat.changes||job.changes
 if(changes){
  const store=storeOf(world.w)
  store.changes[id]={...(typeof changes==='object'?changes:{value:changes}),place:job._place,by:p.name,end:flat.end||''}
 }
 const compact={}
 if(rec.b?.length)compact.b=[...rec.b]
 if(flat.end)compact.e=flat.end
 book.done[id]=Object.keys(compact).length?compact:1
 delete book.open[id]
 if(book.track===id)book.track=''
 book.rev++
 const after=flat.after||job.after||''
 const text=bundleText(bundle)
 world.msg(job.title+(text?' · Received '+text:''),'success',p.id)
 world.emit({type:'job',op:'done',only:p.id,id,title:job.title,reward:bundle,after,end:flat.end||'',changes:changes||null})
}

function advance(world,p,id,book,rec,step){
 const job=jobById(id)
 rec.s=(rec.s||0)+1
 const flat=flattenSteps(job.steps,rec.b||[])
 if(rec.s>=flat.list.length){
  completeJob(world,p,id,book,rec,flat,job)
  return
 }
 const next=flat.list[rec.s]
 enterStep(world,p,id,rec,next)
 book.rev++
 world.emit({type:'job',op:'step',only:p.id,id,s:rec.s,log:step?.log||'',next:next?.do||''})
}

export function jobAction(world,p,a){
 if(!p||world.active.get(p.id)!==p||a?.type!=='job'||p.hp<=0)return
 const {w}=world,fail=text=>world.msg(text,'',p.id)
 if(p.justice?.until>w.time)return fail('Wait until you are free.')
 const {op,id}=a
 if(op==='decline')return
 const book=p.jobs||emptyJobs()
 if(a.rev!==book.rev)return fail('Your journal has changed. Read the latest entry.')
 if(typeof id!=='string')return
 const job=jobById(id)
 if(!job)return

 if(op==='track'){
  if(!book.open[id])return
  book.track=book.track===id?'':id
  if(book.track)clearOtherTrack(p)
  book.rev++
  return
 }

 if(op==='abandon'){
  if(!book.open[id])return
  clearParcel(world,p,id)
  delete book.open[id]
  if(book.track===id)book.track=''
  book.rev++
  world.emit({type:'job',op:'abandon',only:p.id,id})
  return
 }

 if(op==='accept'){
  if(book.open[id]||book.done[id])return
  if(!p.travel||p.travel.swim)return fail('Stand on land first.')
  if(roadThreat(w,p.travel))return fail('Get clear of the fighting.')
  const offer=readJob(id,book),spot=locateJob(offer,p,w.time,w)
  if(!spot.here)return fail('Go to '+(spot.name||'the giver')+'.')
  if(spot.personKey&&absent(w,spot.personKey))return fail('They are recovering. Come back tomorrow.')
  p.jobs=book
  const rec=book.open[id]={s:0,b:[],n:0}
  book.track=id
  clearOtherTrack(p)
  const flat=flattenSteps(job.steps,[])
  if(!flat.list.length){completeJob(world,p,id,book,rec,flat,job);return}
  enterStep(world,p,id,rec,flat.list[0])
  book.rev++
  world.emit({type:'job',op:'accept',only:p.id,id,title:job.title})
  return
 }

 const rec=book.open[id]
 if(!rec)return
 const entry=readJob(id,book)
 const step=entry?.step
 if(!step)return

 if(op==='dropParcel'){
  if(step.do!=='carry')return
  if(!p.travel||p.travel.swim)return fail('Stand on land first.')
  const bag=parcelOf(w,p.id,id)
  if(!bag||bag.dropped||bag.carrier!==p.id)return
  bag.dropped=true;bag.carrier=0;bag.vehicle=0
  bag.x=r1(p.travel.x);bag.y=r1(p.travel.y);bag.z=r1(p.travel.z)
  rec.d=[bag.x,bag.z]
  book.rev++
  world.emit({type:'job',op:'parcel',only:p.id,id,dropped:true})
  return
 }

 if(op==='pickupParcel'){
  if(step.do!=='carry')return
  if(!p.travel||p.travel.swim)return fail('Stand on land first.')
  const bag=parcelOf(w,p.id,id)
  if(!bag||!bag.dropped)return
  if(distance(p.travel,bag)>4.5)return fail('Move closer to pick it up.')
  bag.dropped=false;bag.carrier=p.id;bag.vehicle=0
  delete rec.d
  book.rev++
  world.emit({type:'job',op:'parcel',only:p.id,id,dropped:false})
  return
 }

 if(op!=='step')return
 if(p.travel&&roadThreat(w,p.travel)&&step.do!=='choose')return fail('Get clear of the fighting.')

 if(step.do==='find'){
  if(!p.travel||p.travel.swim)return fail('Stand on land first.')
  const spot=locateJob(entry,p,w.time,w)
  if(!spot.here)return fail('Move closer to '+(step.label||'the spot')+'.')
  return advance(world,p,id,book,rec,step)
 }

 if(step.do==='ask'){
  if(!p.travel||p.travel.swim)return fail('Stand on land first.')
  const spot=locateJob(entry,p,w.time,w)
  if(!spot.here)return fail('Go to '+(spot.name||'them')+'.')
  if(spot.personKey&&absent(w,spot.personKey))return fail('They are recovering. Come back tomorrow.')
  return advance(world,p,id,book,rec,step)
 }

 if(step.do==='bring'){
  if(!p.travel||p.travel.swim)return fail('Stand on land first.')
  const spot=locateJob(entry,p,w.time,w)
  if(!spot.here)return fail('Go to '+(spot.name||'them')+'.')
  if(spot.personKey&&absent(w,spot.personKey))return fail('They are recovering. Come back tomorrow.')
  const cost=stepCost(step)
  if(!have(p,cost))return fail(missingText(p,cost)||'You do not have enough.')
  pay(p,cost)
  return advance(world,p,id,book,rec,step)
 }

 if(step.do==='carry'){
  if(!p.travel||p.travel.swim)return fail('Stand on land first.')
  const bag=parcelOf(w,p.id,id)
  if(!bag||bag.dropped)return fail('Pick up '+(step.parcel||'the parcel')+' first.')
  const spot=locateJob(entry,p,w.time,w)
  if(!spot.here)return fail('Go to '+(spot.name||'them')+'.')
  if(spot.personKey&&absent(w,spot.personKey))return fail('They are recovering. Come back tomorrow.')
  clearParcel(world,p,id)
  delete rec.d
  return advance(world,p,id,book,rec,step)
 }

 if(step.do==='choose'){
  const opts=step.options||[]
  if(!Number.isInteger(a.choice)||a.choice<0||a.choice>=opts.length)return
  const spot=locateJob(entry,p,w.time,w)
  if(!spot.here)return fail('Go to '+(spot.name||'the right place')+'.')
  if(spot.personKey&&absent(w,spot.personKey))return fail('They are recovering. Come back tomorrow.')
  rec.b??=[]
  rec.b.push(a.choice)
  const opt=opts[a.choice]
  return advance(world,p,id,book,rec,{...step,log:opt.log||opt.say||step.log})
 }
}

export function tickJobs(world){
 const store=world.w.province?.jobs
 if(!store)return
 // Keep carried parcel positions in sync with their carrier.
 for(const bag of Object.values(store.parcels)){
  if(bag.dropped||!bag.carrier)continue
  const owner=world.active.get(bag.carrier)
  const q=owner?.travel||owner?.ship
  if(q){bag.x=r1(q.x);bag.y=r1(q.y||0);bag.z=r1(q.z)}
 }
}
