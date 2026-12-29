import {absent} from '../shared/citizens.js'
import {roadThreat} from '../shared/marches.js'
import {distance} from '../shared/rules.js'
import {supplies,newItem} from '../shared/kit.js'
import {fighters} from '../shared/combat.js'
import {quarry,beastScale} from '../shared/hunt.js'
import {creatures} from '../shared/wildlife.js'
import {floats} from '../shared/flush.js'
import {have,pay,reward as award} from './goods.js'
import {emptyJobs,jobById,readJob,flattenSteps,stepCost,stepTarget,locateJob,bundleText,parcelOf,missingText} from '../shared/jobs.js'

// Authoritative side-quest engine. Saves only compact progress per player
// (job id, step index, branch choices) and persistent world changes.
const {sin,cos,hypot,max,min,PI}=Math
const storeOf=w=>{
 const v=w.province??={}
 const j=v.jobs??={changes:{},parcels:{},escorts:{}}
 j.changes??={};j.parcels??={};j.escorts??={}
 return j
}
const r1=n=>Math.round(n*10)/10

const animalAliases={
 wolves:'wolf',bears:'bear',foxes:'fox',hares:'hare',rabbits:'hare',rabbit:'hare',
 stags:'deer',stag:'deer',buck:'deer',doe:'deer',elk:'moose',boar:'bear',boars:'bear',
 raccoons:'raccoon',beavers:'beaver',otters:'otter',skunks:'skunk',porcupines:'porcupine',
 herons:'heron',eagles:'eagle',ospreys:'osprey',ducks:'mallard',duck:'mallard',loons:'loon',grouse:'grouse'
}
export function normalizeAnimal(name){
 const k=String(name||'wolf').toLowerCase().trim()
 if(quarry[k])return k
 if(animalAliases[k])return animalAliases[k]
 const singular=k.endsWith('s')?k.slice(0,-1):k
 return quarry[singular]?singular:'wolf'
}
function clearRoster(grade=1){
 if(grade>=4)return ['captain','vanguard','mauler','musketeer']
 if(grade===3)return ['duelist','corsair','musketeer','outrider']
 if(grade===2)return ['outrider','bandit','archer','corsair']
 return ['bandit','bandit','archer']
}
function findSpawnSpot(world,cx,cz,rMin,rMax,seed,water=false){
 const {atlas}=world
 for(let i=0;i<18;i++){
  const a=seed+i*2.39996,r=rMin+(rMax-rMin)*((i%5)/5)
  const x=cx+sin(a)*r,z=cz+cos(a)*r,y=atlas?.height?.(x,z)??1
  if(water?y<-.2:y>.25)return {x:r1(x),y:r1(water?0:y),z:r1(z)}
 }
 const y=atlas?.height?.(cx,cz)??1
 return {x:r1(cx),y:r1(water?0:max(.2,y)),z:r1(cz)}
}
function recordChange(world,key,change,place,by,end=''){
 if(!change)return
 const store=storeOf(world.w)
 store.changes[key]={...(typeof change==='object'?change:{value:change}),place,by,end}
}

export function initJobs(world){
 storeOf(world.w)
 world.jobs={active:new Map()}
}
export function joinJobs(world,p){
 if(!p?.jobs?.open)return
 storeOf(world.w)
 for(const [id,rec] of Object.entries(p.jobs.open)){
  const e=readJob(id,p.jobs)
  if(!e?.step)continue
  if(e.step.do==='carry'&&!parcelOf(world.w,p.id,id))spawnParcel(world,p,id,e.step,rec.d)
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
 clearHunt(world,p.id)
 clearEnemies(world,p.id)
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
function clearHunt(world,playerId,jobId=''){
 const hunt=world.marches?.hunt,tracks=world.w.province?.tracks
 if(!hunt)return
 for(const [id,e] of Object.entries(hunt.animals)){
  if(e.jobSpawn?.owner===playerId&&(!jobId||e.jobSpawn.jobId===jobId)){
   delete hunt.animals[id]
   hunt.herds.delete(id)
   if(tracks)delete tracks[id]
  }
 }
}
function clearEnemies(world,playerId,jobId=''){
 const list=world.w.province?.enemies
 if(!list?.length)return
 world.w.province.enemies=list.filter(e=>!(e.jobSpawn?.owner===playerId&&(!jobId||e.jobSpawn.jobId===jobId)))
}
function ensureHuntSpawns(world,p,id,entry,rec){
 const hunt=world.marches?.hunt,step=entry.step
 if(!hunt||!p.travel)return
 const tgt=stepTarget(entry,world.w.time,world.w,p.id)
 if(!tgt)return
 const need=max(0,(step.n||1)-(rec.n||0))
 const radius=max(step.r||80,90)
 const d=distance(p.travel,tgt)
 if(!need||d>radius+130){clearHunt(world,p.id,id);return}
 if(d>radius+90)return
 const group='job:'+p.id+':'+id
 const live=Object.values(hunt.animals).filter(e=>e.jobSpawn?.owner===p.id&&e.jobSpawn.jobId===id&&e.hp>0)
 if(live.length>=need)return
 const kind=normalizeAnimal(step.animal),water=floats(kind),info=quarry[kind]
 const herd={id:group,kind,x:tgt.x,z:tgt.z,r:min(step.r||60,55),n:need,seed:(p.id*17+id.length*31)%997}
 for(let k=0;live.length<need&&k<need+6;k++){
  const aid=group+'/'+k
  if(hunt.animals[aid])continue
  const spot=findSpawnSpot(world,tgt.x,tgt.z,6,min(step.r||45,42),k*1.7+p.id,water)
  const e={
   id:aid,group,index:k,beast:true,kind,name:creatures[kind]?.name||kind,
   hp:info.hp,scale:beastScale(herd,k),x:spot.x,y:spot.y,z:spot.z,yaw:(k*1.3)%(2*PI),
   speed:0,beat:0,next:0,jobSpawn:{owner:p.id,jobId:id}
  }
  hunt.herds.set(aid,herd)
  hunt.animals[aid]=e
  ;(world.w.province.tracks??={})[aid]=e
  live.push(e)
 }
}
function ensureClearSpawns(world,p,id,entry,rec){
 const v=world.w.province,step=entry.step
 if(!v||!p.travel)return
 const tgt=stepTarget(entry,world.w.time,world.w,p.id)
 if(!tgt)return
 const need=max(0,(step.n||1)-(rec.n||0))
 const d=distance(p.travel,tgt)
 if(!need||d>150){clearEnemies(world,p.id,id);return}
 if(d>110)return
 const group='job:'+p.id+':'+id
 v.enemies??=[]
 const live=v.enemies.filter(e=>e.jobSpawn?.owner===p.id&&e.jobSpawn.jobId===id&&e.hp>0)
 if(live.length>=need)return
 const roster=clearRoster(step.grade||1)
 for(let k=live.length;k<need;k++){
  const kind=roster[k%roster.length],base=fighters[kind]
  const spot=findSpawnSpot(world,tgt.x,tgt.z,4,min(step.r||18,16),k*2.1+p.id,false)
  const hp=base.hp+(step.grade||1)*6
  const e={
   ...spot,id:++world.w.serial,kind,wild:true,group,index:k,
   name:step.who&&need===1?step.who:base.name,hp,full:hp,gun:base.gun,
   angle:(k*1.7)%(2*PI),walk:0,wind:0,next:world.w.time+.7,beat:k%3,
   jobSpawn:{owner:p.id,jobId:id,cx:tgt.x,cz:tgt.z,r:step.r||36}
  }
  v.enemies.push(e)
 }
}

function enterStep(world,p,id,rec,step){
 rec.n=0;delete rec.t;delete rec.d;delete rec.expired;delete rec.sx;delete rec.sz
 if(!step)return
 if(step.do==='carry')spawnParcel(world,p,id,step)
 if(step.do==='reach'){
  const q=p.travel||p.ship||{x:0,z:0}
  rec.t=world.w.time
  rec.sx=r1(q.x);rec.sz=r1(q.z)
 }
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
 clearHunt(world,p.id,id)
 clearEnemies(world,p.id,id)
 const changes=flat.changes||job.changes
 if(changes)recordChange(world,id,changes,job._place,p.name,flat.end||'')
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
 clearHunt(world,p.id,id)
 clearEnemies(world,p.id,id)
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

export function onJobHuntKill(world,killer,animal){
 if(!world||!animal)return
 const actor=killer?.id?world.active.get(killer.id):null
 for(const p of world.active.values()){
  const book=p.jobs
  if(!book?.open)continue
  for(const [id,rec] of Object.entries(book.open)){
   const e=readJob(id,book)
   if(!e?.step||e.step.do!=='hunt')continue
   const ownSpawn=animal.jobSpawn?.owner===p.id&&animal.jobSpawn.jobId===id
   let match=ownSpawn
   if(!match&&p===actor&&normalizeAnimal(e.step.animal)===animal.kind){
    const tgt=stepTarget(e,world.w.time,world.w,p.id)
    if(tgt&&distance(animal,tgt)<=max(e.step.r||80,120)+40)match=true
   }
   if(!match)continue
   const goal=e.step.n||1
   rec.n=(rec.n||0)+1
   if(rec.n>=goal){
    advance(world,p,id,book,rec,e.step)
   }else{
    book.rev++
    world.msg(e.job.title+' · '+rec.n+'/'+goal,'',p.id)
    world.emit({type:'job',op:'progress',only:p.id,id,n:rec.n,goal})
   }
  }
 }
}

export function onJobClearKill(world,killer,enemy){
 if(!world||!enemy?.jobSpawn)return
 const {owner,jobId}=enemy.jobSpawn
 const p=world.active.get(owner)
 const book=p?.jobs,rec=book?.open?.[jobId]
 if(!rec)return
 const e=readJob(jobId,book)
 if(!e?.step||e.step.do!=='clear')return
 const goal=e.step.n||1
 rec.n=(rec.n||0)+1
 if(rec.n>=goal){
  advance(world,p,jobId,book,rec,e.step)
 }else{
  book.rev++
  world.msg(e.job.title+' · '+rec.n+'/'+goal,'',p.id)
  world.emit({type:'job',op:'progress',only:p.id,id:jobId,n:rec.n,goal})
 }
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
  clearHunt(world,p.id,id)
  clearEnemies(world,p.id,id)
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

 if(op==='retry'){
  if(step.do!=='reach')return
  const q=p.travel||(p.ship?.active?p.ship:null)
  if(!q)return
  const start=rec.sx!=null?{x:rec.sx,z:rec.sz}:locateJob({job,step:null},p,w.time,w).target
  if(start&&distance(q,start)>18)return fail('Return to the starting point to try again.')
  rec.t=w.time;delete rec.expired
  book.rev++
  world.msg(job.title+' · Timer started.','',p.id)
  world.emit({type:'job',op:'retry',only:p.id,id})
  return
 }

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

 if(step.do==='mend'){
  if(!p.travel||p.travel.swim)return fail('Stand on land first.')
  const spot=locateJob(entry,p,w.time,w)
  if(!spot.here)return fail('Move closer to '+(step.label||'the spot')+'.')
  const cost=stepCost(step)
  if(!have(p,cost))return fail(missingText(p,cost)||'You do not have enough.')
  pay(p,cost)
  if(step.changes)recordChange(world,step.changeKey||(id+':mend:'+rec.s),step.changes,step.at||job._place,p.name)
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
 const {w}=world
 // Keep carried parcel positions in sync with their carrier.
 for(const bag of Object.values(store.parcels)){
  if(bag.dropped||!bag.carrier)continue
  const owner=world.active.get(bag.carrier)
  const q=owner?.travel||owner?.ship
  if(q){bag.x=r1(q.x);bag.y=r1(q.y||0);bag.z=r1(q.z)}
 }
 // Active hunt/clear spawns and timed reach steps.
 for(const p of world.active.values()){
  const book=p.jobs
  if(!book?.open)continue
  for(const [id,rec] of Object.entries(book.open)){
   const entry=readJob(id,book)
   const step=entry?.step
   if(!step)continue
   if(step.do==='hunt')ensureHuntSpawns(world,p,id,entry,rec)
   else if(step.do==='clear')ensureClearSpawns(world,p,id,entry,rec)
   else if(step.do==='reach'){
    const q=p.travel||(p.ship?.active?p.ship:null)
    if(!q)continue
    if(rec.expired){
     if(rec.sx!=null&&hypot(q.x-rec.sx,q.z-rec.sz)<=12){
      rec.t=w.time;delete rec.expired;book.rev++
      world.msg(entry.job.title+' · Timer started.','',p.id)
      world.emit({type:'job',op:'retry',only:p.id,id})
     }
     continue
    }
    if(step.within&&rec.t!=null&&w.time-rec.t>step.within){
     rec.expired=true;delete rec.t;book.rev++
     world.msg(entry.job.title+' · Time ran out. Head back to try again.','',p.id)
     world.emit({type:'job',op:'timeout',only:p.id,id})
     continue
    }
    const tgt=stepTarget(entry,w.time,w,p.id)
    if(tgt&&distance(q,tgt)<=(tgt.r||12))advance(world,p,id,book,rec,step)
   }
  }
 }
 // Prune orphaned job spawns whose owner disconnected or moved off the step.
 const hunt=world.marches?.hunt
 if(hunt){
  for(const [aid,e] of Object.entries(hunt.animals)){
   if(!e.jobSpawn)continue
   const owner=world.active.get(e.jobSpawn.owner)
   const st=owner?.jobs?.open?.[e.jobSpawn.jobId]&&readJob(e.jobSpawn.jobId,owner.jobs)?.step
   if(!owner||st?.do!=='hunt'){delete hunt.animals[aid];hunt.herds.delete(aid);if(w.province.tracks)delete w.province.tracks[aid]}
  }
 }
 if(w.province.enemies?.length){
  w.province.enemies=w.province.enemies.filter(e=>{
   if(!e.jobSpawn)return true
   const owner=world.active.get(e.jobSpawn.owner)
   const st=owner?.jobs?.open?.[e.jobSpawn.jobId]&&readJob(e.jobSpawn.jobId,owner.jobs)?.step
   return !!owner&&st?.do==='clear'
  })
 }
}
