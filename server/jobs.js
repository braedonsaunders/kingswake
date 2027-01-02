import {waitAtDusk,tickEvening,ridgeDusk} from './duskWatch.js'
import {markedLink,firstWitness} from '../shared/corkLine.js'
import {keelJob,proofJob} from '../shared/powderWork.js'
import {clearCradle,launch,proofClock,prove} from './powderWork.js'
import {later} from '../shared/spells.js'
import {slipOf} from '../shared/skiffs.js'
import {hasPrint} from '../shared/slipPatterns.js'
import {traceAt,atRig,inviteHand,signalHand,sling,winch,yardReach,yardWork} from './longSlip.js'
import {planks,slip,testBoat,hullStage,spareNote} from '../shared/longSlip.js'
import {frozenFields} from '../shared/season.js'
import {movingSiteById} from '../shared/movingSites.js'
import {workTrick,rigTrick,dropLine,answerHail} from './shoal.js'
import {iceState,bearingIce} from '../shared/ice.js'
import {watchFire} from './firstFire.js'
import {westBook,openWarren} from './westWaters.js'
import {giveFlag} from './colours.js'
import {dens} from '../shared/greatBeasts.js'
import {denSeason,refuge} from '../shared/encounters.js'
import {seenBy,viewOf} from './season.js'
import {seasonAt,daylightSpan,sinceDawn} from '../shared/season.js'
import {spawn} from './navy.js'
import {recordOffence} from './reputation.js'
import {join,leave,credit,apprentice,nextLesson} from './orders.js'
import {siteById,toWorld} from '../shared/sites.js'
import {fleetLog,freeSkiff,buySloop} from './flotilla.js'
import {earn} from '../shared/regard.js'
import {progressOf} from '../shared/jobChecks.js'
import {beside} from './together.js'
import {absent,escorted} from '../shared/citizens.js'
import {roadThreat} from '../shared/marches.js'
import {distance} from '../shared/rules.js'
import {supplies,newItem} from '../shared/kit.js'
import {putFighter} from './muster.js'
export {putFighter}
import {fighters} from '../shared/combat.js'
import {companyHealth,remembered} from '../shared/greatBeasts.js'
import {quarry,beastScale,animalSpec} from '../shared/hunt.js'
import {creatures} from '../shared/wildlife.js'
import {floats} from '../shared/flush.js'
import {machines,seats,travelSeat,ahead} from '../shared/transport.js'
import {have,pay,reward as award} from './goods.js'
import {roleOf} from '../shared/settle/kit.js'
import {shipless} from '../shared/start.js'
import {
 optionBlock,emptyJobs,jobById,readJob,stepLog,flattenSteps,stepCost,stepTarget,locateJob,stepWorldPos,stepTask,
 bundleText,parcelOf,escortOf,resolvePerson,missingText,sameCompany,ready,setTowns,storyStart
} from '../shared/jobs.js'

// Authoritative side-quest engine. Saves only compact progress per player
// (job id, step index, branch choices) and persistent world changes.
const {sin,cos,atan2,hypot,max,min,PI}=Math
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
function normalizeAnimal(name){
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
function figureFor(person){
 return person?roleOf(person):'clerk'
}
export function findSpawnSpot(world,cx,cz,rMin,rMax,seed,water=false){
 const {atlas}=world
 for(let i=0;i<18;i++){
  const a=seed+i*2.39996,r=rMin+(rMax-rMin)*((i%5)/5)
  const x=cx+sin(a)*r,z=cz+cos(a)*r,y=atlas?.height?.(x,z)??1
  if(water?y<-.2:y>.25)return {x:r1(x),y:r1(water?0:y),z:r1(z)}
 }
 const y=atlas?.height?.(cx,cz)??1
 return {x:r1(cx),y:r1(water?0:max(.2,y)),z:r1(cz)}
}
export function recordChange(world,key,change,place,by,end=''){
 if(!change)return
 const store=storeOf(world.w)
 // A later subscription adds to the same yard, even when another
 // family installed the first pattern and chose the other payment.
 if(key==='sunday.launch')world.w.province.sites.state['long-slip.'+end]=true
 if(change.sunday&&store.changes[key])return
 if(key==='sunday.feet')world.w.province.sites.state[planks]=true
 store.changes[key]={...(typeof change==='object'?change:{value:change}),place,by,end}
 if(change.linger)store.changes[key].until=world.w.time+change.linger
}

export function initJobs(world){
 setTowns(world.atlas,world.w)
 storeOf(world.w)
 world.jobs={active:new Map()}
}
export function joinJobs(world,p,fresh=false){
 storeOf(world.w)
 const book=p.jobs??=emptyJobs()
 westBook(world,p,fresh)
 if(!fresh)clearCradle(world,p)
 // Players who already passed the Cut under the old order never have
 // to turn back to a new lamp or net. Preserve the open page verbatim.
 if(book.done['shanty.cut']&&!book.open['corkwater.line']&&!book.open['haddo.light']){
  for(let j=jobById('still.witness');j;j=j.next&&jobById(j.next)){
   if(!book.done[j.id]&&!book.open[j.id])continue
   for(const id of ['corkwater.line','haddo.light'])if(!book.done[id]){book.done[id]=1;book.rev++}
   break
  }
 }
 // Anyone already past the White Stair made the crossing in the old book.
 if(book.done['white.stair']&&(book.open['pine.lock']||book.done['pine.lock']||book.open['crown.keys']||book.done['crown.keys'])){
  for(const id of ['stair.roll','stair.tow'])if(!book.done[id]&&!book.open[id]){book.done[id]=1;book.rev++}
 }
 if(book.done['still.boat'])delete p.shipless
 if(!Object.keys(book.open).some(id=>jobById(id)?.main)){
  let j=storyStart()
  while(j&&book.done[j.id])j=j.next&&jobById(j.next)
  if(j)begin(world,p,j.id,!!book.track)
 }
 for(const [id,rec] of Object.entries(p.jobs.open)){
  const e=readJob(id,p.jobs)
  if(!e?.step)continue
  if(e.step.do==='carry'&&!parcelOf(world.w,p.id,id))spawnParcel(world,p,id,e.step,rec.d)
 }
}
export function leaveJobs(world,p){
 dropLine(world,p,'shoal.wake')
 dropLine(world,p,'shoal.belly')
 const store=storeOf(world.w)
 for(const [pid,bag] of Object.entries(store.parcels)){
  if(bag.owner===p.id)delete store.parcels[pid]
  else if(bag.carrier===p.id){
   // A clanmate carrying someone else's parcel drops it cleanly on disconnect.
   bag.dropped=true;bag.carrier=0;bag.vehicle=0
  }
 }
 for(const [eid,esc] of Object.entries(store.escorts)){
  if(esc.owner===p.id)delete store.escorts[eid]
 }
 clearHunt(world,p.id)
 clearEnemies(world,p.id)
}

function spawnParcel(world,p,jobId,step,droppedAt){
 const store=storeOf(world.w),q=p.travel||p.ship||{x:0,y:0,z:0}
 const id='p.'+p.id+'.'+jobId
 const dropped=Array.isArray(droppedAt)&&droppedAt.length>=2
 const x=dropped?droppedAt[0]:q.x,z=dropped?droppedAt[1]:q.z
 const y=dropped?(world.atlas?.height?.(x,z)??0):(q.y||0)
 store.parcels[id]={
  id,jobId,owner:p.id,label:step.parcel||'parcel',
  x:r1(x),y:r1(y),z:r1(z),yaw:q.yaw||0,lastX:r1(x),lastZ:r1(z),
  carrier:dropped?0:p.id,vehicle:0,dropped
 }
 return store.parcels[id]
}
function clearParcel(world,p,jobId){
 const store=storeOf(world.w)
 for(const [pid,bag] of Object.entries(store.parcels)){
  if(bag.owner===p.id&&bag.jobId===jobId)delete store.parcels[pid]
 }
}
function spawnEscort(world,p,jobId,job,step){
 const store=storeOf(world.w)
 const id='e.'+p.id+'.'+jobId
 const g=resolvePerson(step.who,job._place,world.w.time)
 const base=g||p.travel||{x:0,z:0}
 const y=world.atlas?.height?.(base.x,base.z)??(p.travel?.y||0)
 const esc={
  id,jobId,owner:p.id,who:g?.key,
  name:g?.name||step.who||'Traveller',
  as:figureFor(g?.person),
  x:r1(base.x),y:r1(y),z:r1(base.z),yaw:p.travel?.yaw||0,
  homeX:r1(base.x),homeZ:r1(base.z),
  hp:60,maxHp:60,state:'follow',ride:0,seat:0,boat:0,walk:0,hurtAt:-10
 }
 store.escorts[id]=esc
 return esc
}
function clearEscort(world,playerId,jobId=''){
 const store=storeOf(world.w)
 for(const [eid,esc] of Object.entries(store.escorts)){
  if(esc.owner===playerId&&(!jobId||esc.jobId===jobId))delete store.escorts[eid]
 }
}
function spareSeatForEscort(v,world,ignoreEscortId){
 if(!seats[v.kind]||v.air)return 0
 const used=new Set()
 for(const pl of world.active.values())if(pl.travel?.ride===v.id&&pl.travel.passenger)used.add(pl.travel.passenger)
 for(const o of Object.values(storeOf(world.w).escorts))if(o.id!==ignoreEscortId&&o.ride===v.id&&o.seat)used.add(o.seat)
 const idx=seats[v.kind].findIndex((_,i)=>!used.has(i+1))
 return idx>=0?idx+1:0
}
export function hurtEscort(world,esc,dmg=12){
 if(!esc||dmg<=0)return false
 const p=world.active.get(esc.owner)
 esc.hp=max(0,esc.hp-dmg)
 esc.hurtAt=world.w.time
 esc.state='scared'
 if(esc.hp<=0){
  clearEscort(world,esc.owner,esc.jobId)
  if(p?.jobs?.open?.[esc.jobId]){
   p.jobs.rev++
   world.msg(esc.name+' had to turn back. Meet them again to try once more.','',p.id)
   world.emit({type:'job',op:'escortReset',only:p.id,id:esc.jobId,name:esc.name})
  }
  return true
 }
 if(p){
  world.msg(esc.name+' is hurt ('+esc.hp+'/'+esc.maxHp+'). Protect them!','',p.id)
  world.emit({type:'job',op:'escortHurt',only:p.id,id:esc.jobId,hp:esc.hp,maxHp:esc.maxHp})
 }
 return false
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
 // Let the navy retire or finish a fight already under way. A later
 // commission must never be credited for an old, abandoned opponent.
 for(const e of world.w.fleet?.enemies||[])if(e.contract?.owner===playerId&&(!jobId||e.contract.id===jobId)&&e.hp>0)delete e.contract
 const list=world.w.province?.enemies
 if(!list?.length)return
 world.w.province.enemies=list.filter(e=>!(e.jobSpawn?.owner===playerId&&(!jobId||e.jobSpawn.jobId===jobId)))
}
function ensureHuntSpawns(world,p,id,entry,rec){
 const hunt=world.marches?.hunt,step=entry.step
 if(!hunt||!p.travel||step.den)return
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
 const kind=normalizeAnimal(step.animal),water=floats(kind)
 const herd={id:group,kind,x:tgt.x,z:tgt.z,r:min(step.r||60,55),n:need,seed:(p.id*17+id.length*31)%997}
 // One already shot today keeps its name for the day, and nothing answering to
 // that name can be hurt: whoever takes its place is called something else.
 for(let k=0;live.length<need&&k<need+40;k++){
  const aid=group+'/'+k
  if(hunt.animals[aid]||world.w.province.taken?.[aid]>world.w.time)continue
  const spot=findSpawnSpot(world,tgt.x,tgt.z,6,min(step.r||45,42),k*1.7+p.id,water)
  live.push(putAnimal(world,herd,spot,k,{jobSpawn:{owner:p.id,jobId:id}}))
 }
}
export function putAnimal(world,herd,spot,k,source){
 const {kind,id:group}=herd,id=group+'/'+k,{hunt}=world.marches
 const e={
  id,group,index:k,beast:true,kind,name:creatures[kind]?.name||kind,
  hp:animalSpec(kind).hp,scale:beastScale(herd,k),...spot,yaw:(k*1.3)%(2*PI),
  speed:0,beat:0,next:0,...source
 }
 hunt.herds.set(id,herd)
 hunt.animals[id]=e
 ;(world.w.province.tracks??={})[id]=e
 return e
}
// A contract ship uses the ordinary fleet, boarding, damage and pursuit.
function intercept(world,p,id,entry){
 const {w}=world,s=p.ship,step=entry.step
 if(!s?.active||p.travel||s.hp<=0||s.board||s.down||refuge(world,s,true))return
 const target=stepWorldPos(entry.job,step)
 if(!target||distance(s,target)>step.r)return
 if(w.fleet.enemies.some(e=>e.contract?.id===id&&e.hp>0&&sameCompany(w,p,world.active.get(e.contract.owner))))return
 if(step.convoy&&!p.ships?.some(o=>o.escort===p.id&&o.active&&o.hp>0&&!o.limp&&distance(o,s)<360))return
 if((entry.record.tryAt||0)>w.time)return
 entry.record.tryAt=w.time+4
 spawn(world,s,true,undefined,undefined,{id,owner:p.id,hull:step.ship,name:step.who,ambush:step.ambush,convoy:step.convoy})
}
export function onJobShipKill(world,enemy,killer,prize){
 const {id,owner}=enemy.contract,lead=world.active.get(owner)
 if(!lead||!sameCompany(world.w,lead,killer))return
 const step=readJob(id,lead.jobs)?.step
 if(!step?.ship)return
 for(const p of world.active.values()){
  const q=p.travel||(p.ship?.active?p.ship:null)
  if(!q||distance(q,enemy)>720||!sameCompany(world.w,lead,p)||readJob(id,p.jobs)?.step!==step)continue
  if(step.prize&&!prize){
   p.jobs.open[id].tryAt=world.w.time+20
   world.msg('The evidence went down. Return to the mark to intercept the next boat. Board her this time.','',p.id)
   continue
  }
  advance(world,p,id,p.jobs,p.jobs.open[id],step)
 }
}

// Invitees can witness the first pages together. Public lakes, other
// jobs, personal choices and ownership all keep the usual company rules.
const openingParty=(world,id)=>world.openingParty&&firstWitness(id)
function listeners(world,p,id,r,at=p.travel){
 if(!openingParty(world,id))return beside(world,p,r,at)
 if(!at||!p.travel)return []
 return [...world.active.values()].filter(o=>o!==p&&o.hp>0&&!o.down&&o.travel&&
  Math.abs(o.travel.y-p.travel.y)<3&&distance(o.travel,at)<=
  (sameCompany(world.w,p,o)?r:Math.min(9,r)))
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
 // Count the camp once even if companions enter from opposite sides.
 // Each owner's guards already leave at 150 m. The next tick supplies
 // only the ones still owed.
 const allies=new Map()
 const live=v.enemies.filter(e=>{
  if(e.jobSpawn?.jobId!==id||e.hp<=0)return false
  if(e.jobSpawn.owner===p.id)return true
  // Different choices can converge on the very same fight.
  const o=world.active.get(e.jobSpawn.owner)
  if(!o?.travel)return false
  if(!allies.has(o))allies.set(o,(openingParty(world,id)||sameCompany(world.w,p,o))&&readJob(id,o.jobs)?.step===step)
  return allies.get(o)
 })
 if(live.length>=need)return
 const roster=step.roster||clearRoster(step.grade||1)
 const watch=entry.job.order==='cutwardens'&&!entry.job.contact&&step.grade
 const hands=watch?
  1+beside(world,p,90,tgt).filter(o=>readJob(id,o.jobs)?.step===step).length:1
 for(let k=live.length;k<need;k++){
  const kind=roster[k%roster.length],base=fighters[kind]
  const spot=findSpawnSpot(world,tgt.x,tgt.z,4,min(step.r||18,16),k*2.1+p.id,false)
  if(entry.job.order&&(refuge(world,spot)||spot.y<.25))continue
  const hp=companyHealth(base.hp+(step.grade||1)*6,hands)
  putFighter(world,kind,spot,group,k,{...watch&&{tier:2*step.grade-1},name:step.who&&need===1?step.who:base.name,hp,full:hp,
   jobSpawn:{owner:p.id,jobId:id,cx:tgt.x,cz:tgt.z,r:step.r||36}})
 }
}

function enterStep(world,p,id,rec,step){
 rec.n=0;delete rec.tryAt;delete rec.t;delete rec.d;delete rec.expired;delete rec.sx;delete rec.sz
 if(!step)return
 if(step.do==='carry')spawnParcel(world,p,id,step)
 if(step.do==='reach'){
  const q=p.travel||p.ship||{x:0,z:0}
  rec.t=world.w.time
  if(step.trick)rigTrick(p,rec,step.trick)
  if(step.use)rec.visits=p.wonders?.[step.use]||0
  rec.sx=r1(q.x);rec.sz=r1(q.z)
 }
 if(step.do==='escort'){
  const job=jobById(id)
  const g=resolvePerson(step.who,job._place,world.w.time)
  const q=p.travel||p.ship
  if(!g||q&&distance(q,g)<=12)spawnEscort(world,p,id,job,step)
 }
}

function payBundle(world,p,{standing,...bundle}){
 earn(p,standing)
 if(!Object.keys(bundle).length)return
 award(world,p,bundle)
 for(const k of Object.keys(bundle))if(Object.hasOwn(supplies,k))newItem(p,k)
}

// A short errand can finish at the very moment it is taken, for instance
// when the traveller already has a town. Keep the story in sight.
function finishTracking(book,id){
 if(book.track===id)book.track=Object.keys(book.open).find(k=>jobById(k)?.main)||''
}
function* partners(world,leader){
 const q=leader.travel||leader.ship
 if(!q)return
 for(const ally of world.active.values()){
  if(ally===leader||!sameCompany(world.w,leader,ally))continue
  const aq=ally.travel||ally.ship
  if(!aq||distance(q,aq)>85)continue
  yield ally
 }
}
// A returning crew can have bought the sloop or visited the grove
// before freeing Tam. Keep each sailor’s actual last words in the journal.
function westernEnding(book,id,compact){
 if(id==='oak.stone'&&!book.done['drift.things'])compact.west='beforeRescue'
 if(id==='drift.things'&&book.done['still.boat'])compact.west=book.done['oak.stone']?'afterGrove':'afterSail'
}
function shareResult(world,leader,id,bundle,flat,job,companions){
 const text=bundleText(bundle)
 for(const ally of openingParty(world,id)?companions:partners(world,leader)){
  // In the story a bid or a choice belongs to the person making it.
  if((job.main||job.order||job.personal||id==='still.colours')&&!companions.includes(ally))continue
  const ab=ally.jobs??=emptyJobs()
  if(ab.done[id]){
   world.msg('Helped '+leader.name+' finish '+job.title+'.','',ally.id)
   continue
  }
  clearParcel(world,ally,id)
  clearEscort(world,ally.id,id)
  clearHunt(world,ally.id,id)
  clearEnemies(world,ally.id,id)
  payBundle(world,ally,bundle)
  const compact={}
  if(flat.end)compact.e=flat.end
  if(flat.used)compact.b=[...leader.jobs.done[id].b]
  if(id==='stair.tow')compact.castOff=leader.jobs.done[id].castOff
  if(ally.jobs.open[id]?.service)compact.service=true
  if(ally.jobs.open[id]?.routes)compact.routes=ally.jobs.open[id].routes
  westernEnding(ab,id,compact)
  ab.done[id]=Object.keys(compact).length?compact:1
  if(id==='elm.chain')fleetLog(world,ally)
  delete ab.open[id]
  const tracked=ab.track===id
  finishTracking(ab,id)
  ab.rev++
  world.msg(job.title+' (shared with '+leader.name+')'+(text?' · Received '+text:''),'success',ally.id)
  world.emit({type:'job',op:'done',only:ally.id,id,title:job.title,reward:bundle,after:readJob(id,ab).after,end:flat.end||'',sharedWith:leader.name})
  followOn(world,ally,job,tracked)
 }
}

function completeJob(world,p,id,book,rec,flat,job,companions){
 const prize=readJob(id,book)?.reward||{}
 const bundle={}
 for(const [k,v] of Object.entries(prize)){
  if(v>0||k==='standing')bundle[k]=v
 }
 // A second hand must have signed on and still be there at delivery.
 if(job.together&&!(job.order==='redwake'&&flat.reward?.gold===0)&&Array.from(partners(world,p)).some(a=>a.jobs?.open[id]&&(!job.order||path(a.jobs.open[id])===path(rec)))){
  for(const [k,n] of Object.entries(job.together))bundle[k]=(bundle[k]||0)+n
 }
 payBundle(world,p,bundle)
 clearParcel(world,p,id)
 clearEscort(world,p.id,id)
 clearHunt(world,p.id,id)
 clearEnemies(world,p.id,id)
 const changes=flat.changes||job.changes
 if(changes)recordChange(world,id,changes,job._place,p.name,flat.end||'')
 const compact={}
 if(id==='stair.tow')compact.castOff=world.w.time
 if(rec.b?.length)compact.b=[...rec.b]
 if(rec.service)compact.service=true
 if(rec.routes)compact.routes=rec.routes
 if(flat.end)compact.e=flat.end
 westernEnding(book,id,compact)
 book.done[id]=Object.keys(compact).length?compact:1
 if(id==='elm.chain')fleetLog(world,p)
 delete book.open[id]
 const tracked=book.track===id
 finishTracking(book,id)
 book.rev++
 const after=readJob(id,book).after
 const text=bundleText(bundle)
 if(id!=='night.watch')world.msg(job.title+(text?' · Received '+text:''),'success',p.id)
 world.emit({type:'job',op:'done',only:p.id,id,title:job.title,reward:bundle,after,end:flat.end||'',changes:changes||null})
 shareResult(world,p,id,bundle,flat,job,companions)
 followOn(world,p,job,tracked)
}
function followOn(world,p,job,tracked){
 if(job.id==='oak.stone')world.msg('Moss gives you Timber Ice-Yacht plans. Open Workshop to see what you need.','page',p.id)
 if(job.id==='still.boat')world.msg('Runner Skiff plans received. Build by a bonfire in Workshop.','page',p.id)
 if(job.id===keelJob||job.id===proofJob)launch(world,p,job.id)
 // Keep Lord Alder's story open. Point out the two yards on the route
 // to the chain without accepting an apprenticeship on the player's behalf.
 if(tracked&&(job.id==='thorn.oars'||job.id===keelJob)){
  const b=p.jobs,lead=job.id==='thorn.oars'&&!b.done[keelJob]?keelJob:proofJob
  if(!b.done[lead])b.track=lead
 }
 if(job.order==='tidecallers')for(const a of Object.values(later))if(job.id===a.job)world.msg(a.name+' learned · '+a.hint,'page',p.id)
 if(job.id==='tide.plait')apprentice(world,p)
 if(job.id==='tide.wash'||job.id==='red.late'){
  p.gear.cloak=Math.max(job.id==='red.late'?2:1,p.gear.cloak||0)
  ;(p.worn??={}).cloak??='cloak'
 }
 if(job.order&&!job.contact)credit(world,p,job.order)
 if(tracked&&job.order==='tidecallers'&&!job.contact&&!job.next)nextLesson(p.jobs)
 if(job.id==='corkwater.line'){
  const s=siteById.get('corkwater')
  freeSkiff(world,p,i=>toWorld(s,4.5+6*(i%6),42+12*Math.floor(i/6)))
 }
 if(job.boat)buySloop(world,p)
 if(job.id==='still.colours'){
  giveFlag(world,p,'elf')
  return
 }
 if(job.id==='oak.stone')openWarren(world,p)
 // A lead never closes the old route, even in an unfinished book.
 if(job.onward)begin(world,p,job.onward,!tracked)
 if(!job.next)return
 const b=p.jobs
 let id=job.next
 // A saved auction or grove can precede the still unfinished ice house.
 if(['still.boat','oak.stone'].includes(job.id)&&!b.done['drift.things'])id='drift.things'
 while(id&&b.done[id])id=jobById(id)?.next
 // Returning the rubbing starts the crossing immediately. Keep a
 // tracked invitation on the compass even with the main story open.
 if(id)begin(world,p,id,!!b.track&&!(tracked&&job.order==='tidecallers'))
}
// Take it on, here and now.
export function begin(world,p,id,quiet=false){
 const job=jobById(id),book=p.jobs
 if(!job||!ready(job,book))return
 // Nobody is sold a first boat twice.
 if(id==='oak.stone'&&!book.warren&&!book.done['still.colours'])
  begin(world,p,'still.colours',quiet)
 if(job.boat&&!shipless(p)&&!p.auction){book.done[id]=1;book.rev++;return job.next&&begin(world,p,job.next,quiet)}
 const rec=book.open[id]={s:0,b:[],n:0},flat=flattenSteps(job.steps,[])
 if(job.changes?.sunday<=hullStage(world.w)){
  rec.service=true
  world.msg(spareNote,'page',p.id)
 }
 if(job.rumour)rec.base=progressOf(p)
 if(!quiet&&!(id==='oak.stone'&&book.open['still.colours']))book.track=id
 enterStep(world,p,id,rec,flat.list[0])
 book.rev++
 world.emit({type:'job',op:'accept',only:p.id,id,title:job.title})
}

// Somebody beside you who is just as far with it goes on with you. A choice is
// each person's own, a run against the clock is too, and a hunt or a fight has
// already been counted for everybody by the time it gets here.
const alone=new Set(['choose','reach','hunt','slay','clear','settle'])
const path=rec=>(rec?.b||[]).join()
function abreast(world,p,id,rec,step){
 if(step?.personal)return []
 // A passenger and the hand at the oars share a passage, never a choice.
 if(!step?.frozen&&p.travel?.row&&['stroke','lid','picket','oar','halyard','warp'].includes(step?.trick)){
  return beside(world,p,6).filter(o=>{
   const r=o.jobs?.open?.[id]
   return r&&o.travel?.row===p.travel.row&&r.s===rec.s&&path(r)===path(rec)
  })
 }
 if(step?.trick==='sheets'&&rec.shade){
  const hand=beside(world,p,12).find(o=>o.id===rec.shade)
  delete rec.shade
  if(hand&&readJob(id,hand.jobs)?.step?.trick==='sheets'&&hand.jobs.open[id]?.s===rec.s)return [hand]
 }
 if(step?.rite||alone.has(step?.do)&&!step?.relay)return []
 return listeners(world,p,id,85).filter(o=>{
  const r=o.jobs?.open?.[id]
  if(!r||(r.s||0)!==(rec.s||0)||path(r)!==path(rec))return false
  if(r.fire)return false
  if(id==='corkwater.line'&&rec.s===5&&r.supper!==3)return false
  // A berth in the same skiff, or both hands at the same pillow. The
  // other pillow is only 36 metres away, inside the usual sharing radius.
  if(step.onSunday)return o.travel?.rideSite?.id==='sunday'&&readJob(id,o.jobs)?.step===step
  if(step.work){
   // One may handle both signals or a companion can take the second.
   // Only witnesses at the same task share progress. Answers stay personal.
   const q=o.travel
   if(!q||q.row||q.ride||q.deck||q.swim&&!step.wet)return false
   const own=readJob(id,o.jobs,true)
   if(step.tow){
    // The hand on the other end can stay there. A bystander on the
    // beach, or a crew on another sheet of ice, cannot take a turn.
    const other=own.job.steps[own.index+(own.index%2?-1:1)]
    const target=stepTarget(own,world.w.time,world.w,o.id)
    const turn=stepTarget({...own,step:other},world.w.time,world.w,o.id)
    return !q.swim&&(distance(q,target)<=target.r||distance(q,turn)<=turn.r)
   }
   return (!step.wet||!p.travel.swim||q.swim&&q.depth>=1.05)&&locateJob(own,o,world.w.time,world.w).here
  }
  if(id==='carry.cradle'){
   if(!o.travel||o.travel.swim||o.travel.row!==p.travel?.row)return false
   return locateJob(readJob(id,o.jobs),o,world.w.time,world.w).here
  }
  if(!step?.relay){
   if(!jobById(id).order)return true
   const own=readJob(id,o.jobs)?.step
   return own===step||!!step.memory&&own?.memory===step.memory
  }
  // Let a partner wait at the other rope. The two timed records still
  // expire independently, and neither person can answer from off site.
  const other=readJob(id,o.jobs)
  if(other?.step!==step||r.expired||step.within&&world.w.time-r.t>step.within)return false
  const station=stepWorldPos(other.job,other.job.steps[r.s+(step.within?-1:1)])
  return station&&o.travel&&distance(o.travel,station)<=step.r
 })
}
function offerJob(world,p,id,list=beside(world,p,85)){
 const job=jobById(id);let n=0
 for(const o of list)if(ready(job,o.jobs)){n++;world.emit({type:'job',op:'offer',only:o.id,id,title:job.title,by:p.id,name:p.name})}
 return n
}
function advance(world,p,id,book,rec,step,led=null){
 const job=jobById(id),with_=led?[]:abreast(world,p,id,rec,step)
 clearHunt(world,p.id,id)
 clearEnemies(world,p.id,id)
 clearEscort(world,p.id,id)
 if(job.order==='wakewrights'&&(step?.rig||step?.trace&&step.station!=='trail'))rec.drawing=step.rig||step.trace
 rec.s=(rec.s||0)+1
 const flat=flattenSteps(job.steps,rec.b||[])
 if(rec.s>=flat.list.length){
  completeJob(world,p,id,book,rec,flat,job,with_)
  return
 }
 const next=flat.list[rec.s]
 enterStep(world,p,id,rec,next)
 if(step?.give)payBundle(world,p,step.give)
 book.rev++
 world.emit({type:'job',op:'step',only:p.id,id,s:rec.s,log:step&&stepLog(step,world.w)||'',next:next?.do||'',...(led&&{by:led.name})})
 for(const o of with_){
  const mine=o.jobs.open[id]
  if(id==='carry.cradle'&&rec.s===1)mine.helping=1
  if(step.do==='carry'){clearParcel(world,o,id);delete mine.d}
  advance(world,o,id,o.jobs,mine,step,p)
  world.msg(p.name+' went on with '+job.title+', and you with them.','page',o.id)
 }
}

// Spell lessons advance only on a server release or impact, never on a journal click.
export function lessonCast(world,p,key,hit){
 const book=p.jobs,q=p.travel,{w}=world
 if(!q||q.swim||q.ride||q.row||!book)return
 for(const [id,rec] of Object.entries(book.open)){
  if(!id.startsWith('tide.'))continue
  const entry=readJob(id,book),step=entry?.step
  if(step?.rite!==key||!locateJob(entry,p,w.time,w).here)continue
  if(id==='tide.plait'&&(!p.relief?.last&&key!=='release'||key==='unclasp'&&!p.earthPin))continue
  if(step.at==='inland-light'&&q.y<20)continue
  if(step.aim){
   const [x,z,r]=step.aim,goal=stepWorldPos(entry.job,{at:step.at,x,z})
   if(!hit||distance(goal,hit)>r||id==='tide.crossing'&&hit.y>.65)return world.msg(step.label,'',p.id)
  }
  advance(world,p,id,book,rec,step)
  const next=readJob(id,book)
  if(key==='listen')world.msg(step.log,'page',p.id)
  else if(next?.step&&book.track!==id)world.msg(stepTask(next,p,w),'page',p.id)
  return
 }
}

export function onJobHuntKill(world,killer,animal){
 if(!world||!animal)return
 const actor=killer?.id?world.active.get(killer.id):null
 for(const p of world.active.values()){
  const book=p.jobs
  if(!book?.open)continue
  const allied=actor&&sameCompany(world.w,p,actor)&&p.travel&&distance(p.travel,animal)<=100
  for(const [id,rec] of Object.entries(book.open)){
   const e=readJob(id,book)
   if(!e?.step||e.step.do!=='hunt')continue
   const ownSpawn=animal.jobSpawn?.owner===p.id&&animal.jobSpawn.jobId===id
   let match=ownSpawn&&(p===actor||allied||!actor)
   if(e.step.den)match=(p===actor||allied)&&animal.den===e.step.den&&!animal.index
   else if(!match&&(p===actor||allied)&&normalizeAnimal(e.step.animal)===animal.kind){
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
 const actor=killer?.id?world.active.get(killer.id):null
 const {owner,jobId}=enemy.jobSpawn
 const p=world.active.get(owner)
 if(!p)return
 // Owner or nearby company/clan friend can clear the camp.
 if(actor&&actor!==p&&!openingParty(world,jobId)&&!sameCompany(world.w,p,actor))return
 const step=readJob(jobId,p.jobs)?.step
 if(step?.do!=='clear')return
 for(const pl of world.active.values()){
  if(pl!==p&&(!openingParty(world,jobId)&&!sameCompany(world.w,p,pl)||!pl.travel||distance(pl.travel,enemy)>90))continue
  const book=pl.jobs,rec=book?.open?.[jobId]
  if(!rec)continue
  const e=readJob(jobId,book)
  if(e?.step!==step)continue
  const goal=e.step.n||1
  rec.n=(rec.n||0)+1
  if(rec.n>=goal){
   advance(world,pl,jobId,book,rec,e.step)
  }else{
   book.rev++
   world.msg(e.job.title+' · '+rec.n+'/'+goal,'',pl.id)
   world.emit({type:'job',op:'progress',only:pl.id,id:jobId,n:rec.n,goal})
  }
 }
}

// Shelve the original record, including choices, counters and dropped parcel.
// Nothing in the world should keep fighting or walking for an absent member.
export function shelveJobs(world,p,order){
 const book=p.jobs,card=book.orders[order]
 if(jobById(book.track)?.order===order)finishTracking(book,book.track)
 for(const [id,rec] of Object.entries(book.open)){
  if(jobById(id)?.order!==order)continue
  dropLine(world,p,id)
  clearParcel(world,p,id)
  clearEscort(world,p.id,id)
  clearHunt(world,p.id,id)
  clearEnemies(world,p.id,id)
  card.held??={}
  card.held[id]=rec
  delete book.open[id]
 }
 if(card.held)card.since=world.w.time
}
export function resumeJobs(world,p,order){
 const book=p.jobs,card=book.orders[order]
 for(const [id,rec] of Object.entries(card.held||{})){
  if(book.done[id])continue
  if(rec.t!=null)rec.t+=world.w.time-card.since
  book.open[id]=rec
  const step=readJob(id,book)?.step
  if(step?.do==='carry')spawnParcel(world,p,id,step,rec.d)
 }
 delete card.held
 delete card.since
}
// One sailor can listen from the other side of the fire. Resolve every
// line here, including Sella's questions. No client text goes on the air.
const speaking=new WeakMap()
function witness(world,p,id,page){
 const {w}=world,entry=readJob(id,p.jobs)
 if(entry?.step?.do!=='ask'||!p.travel)return
 const {target,who,here,personKey}=locateJob(entry,p,w.time,w)
 if(!here||!who||!personKey)return
 let text
 if(page==='step'){
  text=entry.step.text
  if(id==='still.witness'&&!entry.index&&p.jobs.done['corkwater.line']?.b?.[0]===1)text=markedLink+text
 }else if(id==='corkwater.line'&&!entry.index){
  for(const [key,,lines] of who.lines.questions)for(const [i,line] of lines.entries())if(page===key+i)text=line
 }
 if(!text)return
 const last=speaking.get(p)
 if(last&&w.time-last.time<(last.text===text?6:.42))return
 speaking.set(p,{text,time:w.time})
 for(const o of listeners(world,p,id,9,target)){
  if(!o.travel||o.jobs?.open?.[id]?.s!==entry.index||Math.abs(o.travel.y-p.travel.y)>3)continue
  world.emit({type:'job',op:'listen',only:o.id,id,key:personKey,name:who.name,text,at:{x:target.x,y:(target.y??p.travel.y)+1.4,z:target.z}})
 }
}

export function jobAction(world,p,a){
 if(!p||world.active.get(p.id)!==p||a?.type!=='job'||p.hp<=0)return
 const {w}=world,fail=text=>world.msg(text,'',p.id)
 if(p.justice?.until>w.time)return fail('Wait until you are free.')
 const {op,id}=a
 if(op==='decline')return
 if(op==='listen'){
  if(a.rev===p.jobs?.rev&&firstWitness(id))witness(world,p,id,a.page)
  return
 }
 const book=p.jobs||emptyJobs()
 if(a.rev!==book.rev)return fail('Your journal has changed. Read the latest entry.')
 if(typeof id!=='string')return
 if(op==='waitDusk'||op==='stand')return waitAtDusk(world,p,id,op==='stand')
 if(op==='joinOrder'||op==='atone'||op==='leaveOrder'){
  p.jobs=book
  if(op==='leaveOrder')return leave(world,p,id)
  return join(world,p,id,op==='atone')
 }
 const job=jobById(id)
 if(!job)return

 if(op==='lend'&&id==='sunday.line'){
  const lead=world.active.get(a.by),e=lead&&readJob(id,lead.jobs)
  if(!lead||lead===p||lead.down||lead.hp<=0||!sameCompany(w,p,lead)||!e?.step?.hand||
     !atRig(lead.travel,winch)||!atRig(p.travel,sling))return fail('One hand at the west winch, the other at the yellow sling.')
  signalHand(world,lead,p)
  return advance(world,lead,id,lead.jobs,e.record,e.step)
 }
 if(op==='track'){
  if(!book.open[id]&&!ready(job,book))return
  book.track=book.track===id?'':id
  book.rev++
  return
 }

 if(op==='abandon'){
  if(job.main||!book.open[id])return
  dropLine(world,p,id)
  clearParcel(world,p,id)
  clearEscort(world,p.id,id)
  clearHunt(world,p.id,id)
  clearEnemies(world,p.id,id)
  delete book.open[id]
  finishTracking(book,id)
  book.rev++
  world.emit({type:'job',op:'abandon',only:p.id,id})
  return
 }

 if((op==='accept'||op==='join')&&job.order==='tidecallers'&&!p.awakened)return fail('Let the Cut wake your hand first.')
 if(op==='accept'){
  if(!ready(job,book))return
  if(!p.travel||p.travel.swim)return fail('Stand on land first.')
  if(roadThreat(w,p.travel))return fail('Get clear of the fighting.')
  const offer=readJob(id,book),spot=locateJob(offer,p,w.time,w)
  if(!spot.here)return fail('Go to '+(spot.name||'the giver')+'.')
  if(spot.personKey&&absent(w,spot.personKey))return fail(escorted(w,spot.personKey)?'They are out with somebody. Come back later.':'They are recovering. Come back tomorrow.')
  p.jobs=book
  begin(world,p,id)
  offerJob(world,p,id)
  return
 }

 if(op==='share'){
  if(!book.open[id])return
  const to=world.active.get(a.to),n=to&&beside(world,p,85).includes(to)?offerJob(world,p,id,[to]):0
  return world.msg(n?to.name+' can join '+job.title+' now.':'Only a clan member beside you, who does not have it yet, can join.','',p.id)
 }

 // They start where their friend has got to, with their own part still to do.
 if(op==='join'){
  if(!ready(job,book))return
  if(!p.travel||p.travel.swim)return fail('Stand on land first.')
  const friend=beside(world,p,85).filter(o=>o.jobs?.open?.[id])[0]
  if(!friend)return fail('Stand beside somebody who is doing it.')
  // Joining a lesson lends directions, never the other hand's casts or choices.
  if(job.order==='tidecallers'||job.order==='redwake'&&(friend.jobs.open[id].b?.length||id==='red.widow'))return begin(world,p,id)
  const from=friend.jobs.open[id],flat=flattenSteps(job.steps,from.b||[])
  // Rehearse the manoeuvre on your own hull, or wind your own brake.
  // A fresh hand cannot inherit another boat's seal or a running clock.
  if(['gate','mail','snag','garden','gavel'].includes(flat.list[from.s]?.trick))return begin(world,p,id)
  p.jobs=book
  const rec=book.open[id]={s:from.s||0,b:[...from.b||[]],n:0}
  if(from.hail)rec.hail={...from.hail}
  book.track=id
  if(job.rumour)rec.base=progressOf(p)
  enterStep(world,p,id,rec,flat.list[rec.s])
  book.rev++
  world.emit({type:'job',op:'accept',only:p.id,id,title:job.title,by:friend.name})
  return world.msg(p.name+' has joined '+job.title+'.','success',friend.id)
 }

 // Allow a clanmate to pick up or drop a friend's parcel even without the job open.
 if(op==='pickupParcel'){
  if(!p.travel||p.travel.swim)return fail('Stand on land first.')
  const store=storeOf(w)
  const bag=parcelOf(w,p.id,id)||Object.values(store.parcels).find(o=>o.jobId===id&&o.dropped&&sameCompany(w,p,world.active.get(o.owner)))
  if(!bag||!bag.dropped)return
  if(distance(p.travel,bag)>4.5)return fail('Move closer to pick it up.')
  bag.dropped=false;bag.carrier=p.id;bag.vehicle=0
  const owner=world.active.get(bag.owner)
  if(owner?.jobs?.open?.[id])delete owner.jobs.open[id].d
  if(p.jobs)p.jobs.rev++
  if(owner&&owner!==p&&owner.jobs)owner.jobs.rev++
  world.emit({type:'job',op:'parcel',only:p.id,id,dropped:false})
  return
 }

 if(op==='dropParcel'){
  if(!p.travel||p.travel.swim)return fail('Stand on land first.')
  const store=storeOf(w)
  const bag=Object.values(store.parcels).find(o=>o.jobId===id&&!o.dropped&&o.carrier===p.id)
  if(!bag)return
  bag.dropped=true;bag.carrier=0;bag.vehicle=0
  bag.x=r1(p.travel.x);bag.y=r1(p.travel.y);bag.z=r1(p.travel.z)
  const owner=world.active.get(bag.owner)
  if(owner?.jobs?.open?.[id])owner.jobs.open[id].d=[bag.x,bag.z]
  if(p.jobs)p.jobs.rev++
  if(owner&&owner!==p&&owner.jobs)owner.jobs.rev++
  world.emit({type:'job',op:'parcel',only:p.id,id,dropped:true})
  return
 }

 const rec=book.open[id]
 if(!rec)return
 const entry=readJob(id,book,!(id==='white.stair'&&rec.s===2&&!a.cook))
 const step=entry?.step
 if(!step)return

 if(op==='surrender'&&id==='red.decline'&&step.trick==='duel'){
  // Leave the bout immediately. A delayed cut cannot reopen it.
  ;(rec.routes??={})[rec.s+1]='yielded'
  return advance(world,p,id,book,rec,step)
 }
 if(step.wet&&!stepTarget(entry,w.time,w,p.id)?.ice&&!(p.travel?.swim&&p.travel.depth>=1.05))return fail('Dive down to the mark.')
 if(step.work&&(!p.travel||p.travel.row||p.travel.swim&&!step.wet||p.travel.ride||p.travel.deck))return fail('Find your feet on shore first.')

 if(step.post&&p.travel?.floatPost!==step.post&&!stepTarget(entry,w.time,w,p.id)?.ice)
  return fail('Anchor alongside and cross the plank.')
 if(op==='hail'&&step.trick)return answerHail(world,p,entry,a.choice,stepTarget(entry,w.time,w,p.id))

 if(op==='relaunch'&&step.row&&job.order==='wakewrights'){
  const at=slipOf(world.atlas,step.row)
  if(!p.travel||distance(p.travel,at)>4.5)return fail('Go back to the slip.')
  const why=yardWork(world,p,{launch:step.row})
  if(why)return fail(why)
  if(step.within){rec.t=w.time;delete rec.expired}
  book.rev++
  return
 }
 if(op==='retry'){
  if(step.do!=='reach'||step.trick)return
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

 if(op==='restartEscort'){
  if(step.do!=='escort')return
  clearEscort(world,p.id,id)
  book.rev++
  world.msg('Escort reset. Meet them at the start to try again.','',p.id)
  world.emit({type:'job',op:'escortReset',only:p.id,id})
  return
 }

 if(op!=='step')return
 const lamp=id==='haddo.light'&&step.do==='find'
 if(p.travel&&roadThreat(w,p.travel)&&step.do!=='choose'&&!lamp)return fail('Get clear of the fighting.')

 if(step.do==='find'){
  if(step.rite)return fail(step.label)
  if(id==='carry.cradle'&&p.travel?.row&&!p.travel.seat){
   for(const mate of partners(world,p)){
    if(mate.travel?.row===p.travel.row&&mate.travel.seat&&mate.jobs?.open[id]?.s===rec.s)
     return fail('Keep the boat steady. Let the one in the stern take him.')
   }
  }
  if(lamp&&!ridgeDusk(world,p)&&!denSeason(world.atlas,dens.borrower,w.time,w))
   return fail('Sit by the lamp to wait for dusk.')
  if(p.travel?p.travel.swim&&!step.wet:!step.afloat||!p.ship?.active)return fail(step.afloat?'Come alongside in a boat.':'Stand on land first.')
  const spot=locateJob(entry,p,w.time,w)
  if(!spot.here)return fail('Move closer to '+(step.label||'the spot')+'.')
  if(step.proof)prove(world)
  if(job.order==='wakewrights'){
   const why=yardWork(world,p,step)
   if(why)return fail(why)
  }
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

 if(step.do==='escort'){
  if(!p.travel||p.travel.swim)return fail('Stand on land first.')
  if(escortOf(w,p.id,id))return
  const spot=locateJob(entry,p,w.time,w)
  if(!spot.here)return fail('Go to '+(spot.name||'them')+'.')
  if(spot.personKey&&absent(w,spot.personKey))return fail(escorted(w,spot.personKey)?'They are out with somebody. Come back later.':'They are recovering. Come back tomorrow.')
  spawnEscort(world,p,id,job,step)
  book.rev++
  world.emit({type:'job',op:'escortStart',only:p.id,id})
  return
 }

 if(step.do==='ask'){
  if(id==='corkwater.line'&&rec.s===5&&rec.supper!==3)
   return fail(rec.supper&1?'Gather willow bark by the water.':'Land a fish off the long pier.')
  if(!p.travel||p.travel.swim)return fail('Stand on land first.')
  const spot=locateJob(entry,p,w.time,w)
  if(!spot.here)return fail('Go to '+(spot.name||'them')+'.')
  if(spot.personKey&&absent(w,spot.personKey))return fail(escorted(w,spot.personKey)?'They are out with somebody. Come back later.':'They are recovering. Come back tomorrow.')
  return advance(world,p,id,book,rec,step)
 }

 if(step.do==='bring'){
  if(!p.travel||p.travel.swim)return fail('Stand on land first.')
  const spot=locateJob(entry,p,w.time,w)
  if(!spot.here)return fail('Go to '+(spot.name||'them')+'.')
  if(spot.personKey&&absent(w,spot.personKey))return fail(escorted(w,spot.personKey)?'They are out with somebody. Come back later.':'They are recovering. Come back tomorrow.')
  const cost=stepCost(step)
  if(!have(p,cost))return fail(missingText(p,cost)||'You do not have enough.')
  pay(p,cost)
  return advance(world,p,id,book,rec,step)
 }

 if(step.do==='carry'){
  if(!p.travel||p.travel.swim)return fail('Stand on land first.')
  const bag=parcelOf(w,p.id,id)
  if(!bag||bag.dropped)return fail('Pick up '+(step.parcel||'the parcel')+' first.')
  const carrier=world.active.get(bag.carrier)
  if(carrier&&carrier!==p&&(!sameCompany(w,p,carrier)||!carrier.travel||distance(p.travel,carrier.travel)>8)){
   return fail('Your friend carrying '+(step.parcel||'the parcel')+' needs to be nearby.')
  }
  const spot=locateJob(entry,p,w.time,w)
  if(!spot.here)return fail('Go to '+(spot.name||'them')+'.')
  if(spot.personKey&&absent(w,spot.personKey))return fail(escorted(w,spot.personKey)?'They are out with somebody. Come back later.':'They are recovering. Come back tomorrow.')
  clearParcel(world,p,id)
  delete rec.d
  return advance(world,p,id,book,rec,step)
 }

 if(step.do==='choose'){
  const opts=step.options||[]
  if(!Number.isInteger(a.choice)||a.choice<0||a.choice>=opts.length)return
  const spot=locateJob(entry,p,w.time,w)
  if(!spot.here)return fail('Go to '+(spot.name||'the right place')+'.')
  if(spot.personKey&&absent(w,spot.personKey))return fail(escorted(w,spot.personKey)?'They are out with somebody. Come back later.':'They are recovering. Come back tomorrow.')
  if(step.floor!=null&&job.order==='wakewrights'&&!yardReach(world,p,{floor:step.floor,foot:true}))return fail('Step inside the proof frame first.')
  const opt=opts[a.choice],why=optionBlock(w,p,entry,opt)
  if(why)return fail(why)
  if(opt.end==='dead'&&id==='red.decline'&&!(w.time-rec.confirmAt>=1.5))return fail('Take a breath. Decide again when you are sure.')
  if(id==='red.decline'&&opt.then?.[0]?.options?.some(o=>o.end==='dead'))rec.confirmAt=w.time
  if(opt.cost)pay(p,opt.cost)
  rec.b??=[]
  if(id==='red.pine'&&opt.end==='own')recordOffence(world,p,'salt','smuggling',24)
  rec.b.push(a.choice)
  return advance(world,p,id,book,rec,{...step,log:opt.log||opt.say||step.log})
 }
}

function tickParcels(world,store){
 const {w}=world,vehicles=w.province?.vehicles||{}
 for(const bag of Object.values(store.parcels)){
  if(bag.dropped||!bag.carrier)continue
  const carrier=world.active.get(bag.carrier)
  if(!carrier){bag.dropped=true;bag.carrier=0;bag.vehicle=0;continue}
  const q=carrier.travel||carrier.ship
  // Knocked down, dead, or swimming drops the parcel on the last dry ground.
  if(carrier.hp<=0||carrier.down||carrier.travel?.swim){
   bag.dropped=true;bag.carrier=0;bag.vehicle=0
   bag.x=r1(bag.lastX??q?.x??bag.x);bag.z=r1(bag.lastZ??q?.z??bag.z)
   bag.y=r1(world.atlas?.height?.(bag.x,bag.z)??bag.y??0)
   const owner=world.active.get(bag.owner)
   if(owner?.jobs?.open?.[bag.jobId]){
    owner.jobs.open[bag.jobId].d=[bag.x,bag.z]
    owner.jobs.rev++
   }
   world.msg('You dropped '+bag.label+'. Pick it up to continue.','',carrier.id)
   world.emit({type:'job',op:'parcel',only:carrier.id,id:bag.jobId,dropped:true})
   continue
  }
  if(!q)continue
  if(carrier.travel?.ride&&vehicles[carrier.travel.ride]){
   const v=vehicles[carrier.travel.ride]
   const back=-(machines[v.kind]?.back||1.1)*.72
   const at=ahead(v,back,0)
   bag.vehicle=v.id
   bag.x=r1(at.x);bag.y=r1((v.y||0)+.9);bag.z=r1(at.z);bag.yaw=v.yaw||0
   bag.lastX=bag.x;bag.lastZ=bag.z
  }else{
   bag.vehicle=0
   bag.x=r1(q.x);bag.y=r1(q.y||0);bag.z=r1(q.z);bag.yaw=q.yaw||0
   if(carrier.travel&&!carrier.travel.swim){bag.lastX=bag.x;bag.lastZ=bag.z}
  }
 }
}

function tickEscorts(world,store){
 const {w,atlas}=world,vehicles=w.province?.vehicles||{}
 const enemies=w.province?.enemies||[]
 const beasts=Object.values(world.marches?.hunt?.animals||{})
 for(const [eid,esc] of Object.entries(store.escorts)){
  const p=world.active.get(esc.owner)
  const book=p?.jobs,rec=book?.open?.[esc.jobId]
  const entry=rec&&readJob(esc.jobId,book)
  if(!p||!entry?.step||entry.step.do!=='escort'){delete store.escorts[eid];continue}
  const key='escort.'+eid
  if(absent(w,key)||!esc.ride&&!esc.boat&&w.province.casualties?.[key]?.alarm>w.time)continue
  const step=entry.step
  const q=p.travel||(p.ship?.active?p.ship:null)

  // Check for nearby threats (armed enemies or aggressive beasts).
  let threat=null,threatDist=14
  for(const e of enemies){
   if(e.hp<=0||e.calm)continue
   const d=distance(esc,e)
   if(d<threatDist){threatDist=d;threat=e}
  }
  for(const e of beasts){
   if(e.hp<=0||!e.target)continue
   const d=distance(esc,e)
   if(d<threatDist){threatDist=d;threat=e}
  }
  if(threat){
   esc.state='scared';esc.walk=0
   if(threatDist<2.8&&w.time>=(esc.hurtAt??-10)+1.4){
    if(hurtEscort(world,esc,12))continue
   }
   if(!esc.ride&&!esc.boat){
    const away=atan2(esc.x-threat.x,esc.z-threat.z)
    const nx=esc.x+sin(away)*.16,nz=esc.z+cos(away)*.16
    const ny=atlas?.height?.(nx,nz)??esc.y
    if(ny>.15){esc.x=r1(nx);esc.z=r1(nz);esc.y=r1(ny);esc.yaw=atan2(sin(away),-cos(away));esc.walk=.45}
   }
  }

  // Ride in a spare seat in the player's vehicle, or aboard their boat/skiff.
  if(p.travel?.ride&&vehicles[p.travel.ride]){
   const v=vehicles[p.travel.ride]
   if(esc.ride!==v.id&&distance(esc,v)<9){
    const seat=spareSeatForEscort(v,world,eid)
    if(seat){esc.ride=v.id;esc.seat=seat;esc.boat=0}
   }
   if(esc.ride===v.id&&esc.seat){
    const s=travelSeat(v,esc.seat)
    esc.x=r1(s.x);esc.y=r1(s.y);esc.z=r1(s.z);esc.yaw=s.yaw;esc.walk=0
    if(!threat)esc.state='ride'
   }
  }else if(esc.ride){
   esc.ride=0;esc.seat=0
   if(p.travel&&!p.travel.swim){
    esc.x=r1(p.travel.x+1.4);esc.z=r1(p.travel.z);esc.y=r1(p.travel.y);esc.state='follow'
   }
  }

  const onBoat=(!p.travel&&p.ship?.active)||p.travel?.row||step.ferry&&!!movingSiteById(p.travel?.rideSite?.id)
  if(!esc.ride&&onBoat){
   const b=p.travel||p.ship
   if(esc.boat===p.id||distance(esc,b)<16){
    const aft=ahead({x:b.x,z:b.z,yaw:b.yaw||0},-1.5,.45)
    esc.boat=p.id;esc.x=r1(aft.x);esc.y=r1((b.y||0)+.5);esc.z=r1(aft.z);esc.yaw=b.yaw||0;esc.walk=0
    if(!threat)esc.state='boat'
   }
  }else if(esc.boat&&p.travel&&!p.travel.row&&!p.travel.swim){
   esc.boat=0;esc.x=r1(p.travel.x+1.4);esc.z=r1(p.travel.z);esc.y=r1(p.travel.y);esc.state='follow'
  }

  // Walking / waiting behavior when on foot and not scared.
  if(!esc.ride&&!esc.boat&&!threat&&p.travel&&!p.travel.swim){
   const d=distance(esc,p.travel)
   if(d>28){
    esc.state='wait';esc.walk=0
   }else if(d>2.4){
    const speed=d>8?.52:.38,stepDist=min(speed,d-2)
    const dir=atan2(p.travel.x-esc.x,p.travel.z-esc.z)
    const nx=esc.x+sin(dir)*stepDist,nz=esc.z+cos(dir)*stepDist
    const ny=atlas?.height?.(nx,nz)??esc.y
    if(ny>.12||p.travel.y>.12){esc.x=r1(nx);esc.z=r1(nz);esc.y=r1(ny>.12?ny:p.travel.y);esc.yaw=atan2(sin(dir),-cos(dir));esc.walk=d>8?1.2:.85;esc.state='follow'}
   }else{
    esc.walk=0;esc.state='follow'
   }
  }

  // Check arrival at destination.
  const dest=stepTarget(entry,w.time,w,p.id)
  if(dest&&dest.kind==='escort'&&distance(esc,dest)<=max(dest.r||10,12)&&(!q||distance(q,dest)<=max(dest.r||10,18))){
   advance(world,p,esc.jobId,book,rec,step)
  }
 }
}

export function tickJobs(world){
 tickEvening(world)
 proofClock(world)
 const store=world.w.province?.jobs
 if(!store)return
 const {w}=world
 tickParcels(world,store)
 tickEscorts(world,store)
 // Active hunt/clear spawns and timed reach steps.
 for(const p of world.active.values()){
  const book=p.jobs
  if(!book?.open)continue
  if(book.open['oak.stone'])watchFire(world,p)
  for(const [id,rec] of Object.entries(book.open)){
   const entry=readJob(id,book)
   const step=entry?.step
   if(!step)continue
   // Let the normal recovery clear the body even with both travellers still here.
   if(shipless(p)&&entry.job.main&&p.travel&&w.province.casualties&&['ask','bring','choose','carry'].includes(step.do)){
    const mark=stepTarget(entry,w.time,w,p.id),key=mark?.personKey,c=w.province.casualties[key]
    if(c?.back>w.time&&distance(p.travel,mark)<25&&!escorted(w,key))c.back=Math.min(c.back,c.at+8)
   }
   if(id==='sunday.weight'&&rec.s===5&&p.travel&&hypot(p.travel.x-slip.x+8.2,p.travel.z-slip.z-84)<9){
    const state=w.province.sites.state
    if(!(state['long-slip.witness']?.until>w.time+3))state['long-slip.witness']={who:rec.b[0]?'kee':'doss',until:w.time+10}
   }
   if(step.fire)continue
   if(id==='sunday.proof'&&rec.s>=3&&rec.s<=5&&p.travel&&hypot(p.travel.x-slip.x-testBoat.x,p.travel.z-slip.z-testBoat.z)<12){
    const state=w.province.sites.state
    if(!(state['long-slip.proof']>w.time+3))state['long-slip.proof']=w.time+10
   }
   if(step.trace&&hasPrint(p,step.trace)){advance(world,p,id,book,rec,step);continue}
   if(step.hand&&id==='sunday.line')inviteHand(world,p,id)
   // The water steps have no spawned enemy. Follow the current footing
   // if the lake thaws or freezes before the player reaches the mark.
   if(step.frozen||step.ice?.frozen){
    const mark=stepTarget(entry,w.time,w,p.id)
    const frozen=seenBy(world,p,()=>bearingIce(world.atlas,mark.x,mark.z))
    if(frozen!==!!step.frozen){
     if(frozen)(rec.routes??={})[entry.index]='ice'
     else delete rec.routes[entry.index]
     book.rev++
     continue
    }
   }else if(step.ice&&seenBy(world,p,()=>{
    // Combat stays pinned. A thaw must not turn a landing party into a fresh ship.
    if(entry.job.order==='wakewrights'){
     if(frozenFields(viewOf(world,p)?.w||w))return true
     if(step.trace){
      const f=w.fleet,r=f.hunts?.[step.trace]
      return !!(r?.lost?.[0]&&!f.wrecks.some(o=>o.pattern===step.trace&&o.until>w.time)||step.trace==='match'&&w.factions?.cinder?.gone||step.trace==='tongs'&&w.factions?.chain?.gone)
     }
    }
    if(step.ship)return iceState(world.atlas)?.level>.3
    const q=stepWorldPos(entry.job,step)
    return bearingIce(world.atlas,q.x,q.z)
   })){
    ;(rec.routes??={})[entry.index]='ice'
    // Once the crew starts a haul on runners they finish it that way,
    // even if open water returns between signing out and coming back.
    if(entry.job.order==='wakewrights'){
     const list=flattenSteps(entry.job.steps,rec.b).list
     for(let i=entry.index+1;list[i]?.ice;i++)rec.routes[i]='ice'
    }
    book.rev++
    continue
   }
   if(step.taken&&step.den&&w.province.taken?.['den:'+step.den+'/0']>w.time){
    ;(rec.routes??={})[entry.index]='taken'
    book.rev++
    continue
   }
   if(step.rite==='climb'||step.rite==='board'){
    const q=p.travel
    if(!q||q.swim||q.ride||q.row||q.deck||q.lift||q.fall||p.down||distance(q,stepTarget(entry,w.time,w,p.id))>step.r)continue
    if(step.rite==='climb'?q.y>=20&&p.tales?.includes('inland-watch'):Math.abs(q.y-.45)<.17&&p.hushed?.inside){
     advance(world,p,id,book,rec,step)
     world.msg(step.log,'page',p.id)
    }
   }
   else if(['pipes','yards'].includes(step.rite)){
    const q=p.travel
    if(!q||q.ride||q.row||q.deck||q.swim||p.down||p.hp<=0)continue
    const d=distance(q,stepTarget(entry,w.time,w,p.id))
    if(step.rite==='yards'?d>=45.72&&d<60:d<=step.r&&p.tales?.includes('stump-chord')){
     advance(world,p,id,book,rec,step)
     world.msg(step.log,step.rite==='yards'?'note':'page',p.id)
    }
   }
   else if(['wick','dive','plate'].includes(step.rite)){
    const q=p.travel
    if(!q||q.ride||q.row||q.deck||p.down||p.hp<=0||distance(q,stepTarget(entry,w.time,w,p.id))>step.r)continue
    const onIce=!q.swim&&Math.abs(q.y-.075)<.32&&bearingIce(world.atlas,q.x,q.z)
    if(step.rite==='wick'?p.tales?.includes('shoal-trimmed'):
     onIce||step.rite==='dive'&&q.swim&&q.depth>.72){
     advance(world,p,id,book,rec,step)
     world.msg(step.log,'page',p.id)
    }
   }
   else if(step.rite==='window'&&locateJob(entry,p,w.time,w).here&&p.travel&&!p.travel.ride&&!p.travel.row){
    if(p.wisp?.until>w.time&&!p.wisp.at)advance(world,p,id,book,rec,step)
    else if(!world.cool.has('palm'+p.id)||world.cool.get('palm'+p.id)<w.time){
     world.msg('Look down. Cast Weak Light again.','',p.id);world.cool.set('palm'+p.id,w.time+4)
    }
   }
   else if(step.do==='slay'&&remembered(p,step.beast))advance(world,p,id,book,rec,step)
   else if(step.do==='hunt'){
    // If the party arrives between a den kill and the next spawn,
    // follow the abandoned chain rather than demanding a second kill.
    if(step.den&&w.province.taken?.['den:'+step.den+'/0']>w.time&&p.travel&&distance(p.travel,stepWorldPos(entry.job,step))<step.r)advance(world,p,id,book,rec,step)
    else ensureHuntSpawns(world,p,id,entry,rec)
   }
   else if(step.do==='clear'&&step.ship)intercept(world,p,id,entry)
   else if(step.do==='clear')ensureClearSpawns(world,p,id,entry,rec)
   else if(step.do==='settle'){if(w.province.holds?.some(h=>h.owner===p.id||h.with?.includes(p.id)))advance(world,p,id,book,rec,step)}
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
    if(step.light){
     // Match the local sky. Midsummer still has full sunlight at eight.
     if(p.tool!=='lantern')continue
     const span=daylightSpan(seasonAt(viewOf(world,p)?.w||w).cold)
     const pastSunset=sinceDawn(w.time,span)-span
     if(step.light==='dusk'?pastSunset < -120||pastSunset>70:pastSunset<0)continue
    }
    if(step.trace){
     if(traceAt(world,p,entry))advance(world,p,id,book,rec,step)
     continue
    }
    if(entry.job.order==='wakewrights'&&!yardReach(world,p,step))continue
    if(step.depth&&!(q.swim&&q.depth>=step.depth))continue
    if(step.above&&!(tgt&&q.y>=world.atlas.height(tgt.x,tgt.z)+step.above))continue
    if(tgt&&(step.trick?workTrick(world,p,entry,tgt):distance(q,tgt)<=(tgt.r||12)))advance(world,p,id,book,rec,step)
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
