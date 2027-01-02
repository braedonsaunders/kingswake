import {shoreStories} from './shoreMemories.js'
import {cutWay} from './shanty.js'
import {lampJob,lampHint} from './corkLine.js'
import {watchPlace} from './watchPlaces.js'
import {sundayAt,deckY} from './longSlip.js'
import {bearingIce,iceHeight} from './ice.js'
import {grove,firstTitle,fireTarget,fireTask} from './firstFire.js'
import {crowns,plusCoin} from './purse.js'
import {powderJobs} from './powderWork.js'
import {calendar} from './season.js'
import {patternTarget} from './slipPatterns.js'
import {movingToWorld,movingWaveAt} from './movingSites.js'
import {trickTarget} from './shoal.js'
import {orderJobs,rankOf} from './orders.js'
import {resident} from './regard.js'
import {peoples} from './peoples.js'
import {cargoNames,carried} from './goods.js'
import {distance} from './rules.js'
import {compass} from './wildSigns.js'
import {ours,clanOf} from './clans.js'
import {places as settlePlaces,settleSites} from './settle/index.js'
import {personAt,buildingSpec} from './settle/kit.js'
import {castMember} from './cast.js'
import {shores} from './harbors.js'
import {district,roomDoor} from './streets.js'
import {townJobs} from './townJobs.js'
import {townSite,choiceBlock} from './jobChecks.js'
import {talkReach,townKey} from './citizens.js'
import {herbsNear,standing} from './herbs.js'
import {streetTime,stopped} from './rounds.js'

// Side quests written in the region files. Both sides read the same plan;
// only compact progress (job id, step index, branch choices) goes in the save.
const {sin,cos,hypot,ceil,max,min}=Math

export const emptyJobs=()=>({rev:0,track:'',open:{},done:{}})

export const jobKinds={
 main:{label:'Main story',icon:'lantern'},
 delivery:{label:'Delivery',icon:'compass'},
 hunt:{label:'Hunt',icon:'wood'},
 mystery:{label:'Mystery',icon:'lantern'},
 rescue:{label:'Rescue',icon:'people'},
 race:{label:'Race',icon:'compass'},
 build:{label:'Build',icon:'wood'},
 bandits:{label:'Bandits',icon:'people'},
 escort:{label:'Escort',icon:'people'},
 collection:{label:'Collection',icon:'food'},
 battle:{label:'Battle',icon:'people'},
 dive:{label:'Dive',icon:'compass'},
 feud:{label:'Feud',icon:'people'},
 trial:{label:'Trial',icon:'lantern'},
 smuggling:{label:'Smuggling',icon:'compass'},
 wager:{label:'Wager',icon:'food'}
}

// Registry of places from shared/settle/* (or test fixtures).
let list=[],byPlace=new Map(),byJob=new Map(),bySite=new Map()
for(const s of settleSites||[])if(s?.id)bySite.set(s.id,s)

const dearGoods=new Set(['bar','nsteel','tools','gunparts','ammo','oil','salve','tonic','cordial','laudanum','surgeon'])

export function setPlaces(places=[],opts={level:false}){
 list=[];byPlace=new Map();byJob=new Map()
 addPlaces(places,opts)
}
export function addPlaces(places=[],opts={level:false}){
 const added=[]
 byGiver.clear();prior.clear()
 for(const p of places){
  if(!p?.id)continue
  if(byPlace.has(p.id))list=list.filter(o=>o.id!==p.id)
  list.push(p);byPlace.set(p.id,p)
  for(const j of p.jobs||[]){
   if(!j?.id)continue
   const [gp,gi]=String(j.giver||'').includes('.')?j.giver.split('.'):[p.id,j.giver||'']
   const rawGold=normalizeBundle(j.reward).gold||0
   const entry={...j,_place:p.id,_giver:{place:gp,id:gi},_rawGold:rawGold}
   byJob.set(j.id,entry)
   added.push(entry)
  }
 }
 if(opts?.level){
  // Second pass after all places are indexed so cross-place distances resolve cleanly.
  for(const j of added)if(!j.main){
   const eff=jobEffort(j)
   j._effort=eff
   const base=normalizeBundle(j.reward)
   j.reward={...base,gold:eff.gold,...j.reward?.standing&&{standing:j.reward.standing}}
  }
 }
}
// These jobs open in the journal before the first meeting. The first
// line on file is an answer, so let the player ask the question in person.
export const openingQuestions=new Set([
 'thorn.oars','lamp.glass','kiln.tally','white.stair','stair.roll','stair.tow',
 'mill.file','pine.lock','gale.quiet','crown.keys','vane.chart','spire.glass'
])
export const getPlaces=()=>list
export const placeById=id=>byPlace.get(id)||null
export const jobById=id=>byJob.get(id)||null
export const allJobs=()=>[...byJob.values()]
// Every visible marker asks about offers. Keep the candidate lists until a
// place streams in, but check the player's progress on every visit.
const byGiver=new Map(),prior=new Map()
function jobsForPerson(placeId,personId){
 const key=placeId+'.'+personId
 if(!byGiver.has(key))byGiver.set(key,allJobs().filter(j=>j._giver.place===placeId&&j._giver.id===personId))
 return byGiver.get(key)
}
// A chapter of the story opens when the one before it is finished.
function before(id){
 if(!prior.has(id))prior.set(id,allJobs().filter(j=>j.next===id))
 return prior.get(id)
}
export const storyStart=()=>allJobs().find(j=>j.main&&!before(j.id).length)
export function ready(j,book){
 if(book?.open?.[j.id]||book?.done?.[j.id])return false
 if(j.order&&rankOf({jobs:book},j.order)<(j.rank??1))return false
 if(j.requires&&!j.requires.every(k=>book?.done?.[k]))return false
 if(j.endings&&!Object.entries(j.endings).every(([id,end])=>book?.done?.[id]?.e===end))return false
 return before(j.id).every(o=>book?.done?.[o.id])
}
export const offersOf=(placeId,personId,book)=>jobsForPerson(placeId,personId).filter(j=>ready(j,book)).sort((a,b)=>(b.main||0)-(a.main||0))

// Lake clock reads 06:12 at world time 0, 2400 s per day.
const clockHour=time=>(((time||0)/100+6.2)%24+24)%24
export function placeWorld(p,lx=0,lz=0){
 const c=cos(p.yaw||0),n=sin(p.yaw||0)
 return {x:p.x+c*lx+n*lz,z:p.z-n*lx+c*lz}
}
function spotInPlace(p,target){
 if(Array.isArray(target))return placeWorld(p,target[0],target[1])
 const b=(p.buildings||[]).find(o=>o.id===target)
 if(b){
  const a=b.a||0
  return placeWorld(p,(b.x||0)+sin(a)*3.4,(b.z||0)+cos(a)*3.4)
 }
 const prop=(p.props||[]).find(o=>o.id===target||o.type===target)
 if(prop){
  if(prop.type==='jetty'&&Array.isArray(prop.to))return placeWorld(p,((prop.x||0)+prop.to[0])*.5,((prop.z||0)+prop.to[1])*.5)
  return placeWorld(p,prop.x||0,prop.z||0)
 }
 return placeWorld(p,0,0)
}
export function personSpot(p,person,time=0,estimate=false,w=null){
 if(!p||!person)return null
 const site=bySite.get(p.id)
 if(site&&site.settle===p&&!(estimate&&p.roadside)){
  const loc=personAt(site,person,time,undefined,p.id==='shanty-bay'||person.fromShanty||p.gathering||person.returns||p.id==='long-slip'||p.id==='kestrel-mill'?w:undefined)
  const pose=site.crawler?.(w?.time??time,w)
  const at=pose?movingToWorld(loc.x,loc.z,pose):placeWorld(p,loc.x||0,loc.z||0)
  const y=pose?(loc.y||0)+movingWaveAt(loc.x,loc.z,pose):site._ground&&loc.y!=null?(site.y||0)+loc.y:undefined
  let room=loc.indoors&&!loc.hidden&&p.buildings?.find(b=>b.id===loc.building)?.name
  if(p.id==='shanty-bay'&&person.id==='pip'&&!room){
   if(loc.towardJetty==='landing')room='On the way to the landing'
   else if(loc.jetty?.id==='landing')room='At the landing'
   else if(loc.moving&&loc.building==='smokehouse')room='On the way to the smokehouse'
  }
  return {...at,y,room,act:loc.act||'',hidden:!!loc.hidden,placeId:p.id,placeName:p.name,personId:person.id,name:person.name,key:p.id+'.'+person.id,person,place:p}
 }
 const h=clockHour(time),day=person.day||[]
 let pick=day[day.length-1]||null
 for(const row of day)if(row[0]<=h)pick=row
 const dest=pick?pick[1]==='home'?person.home:pick[1]:person.home
 const at=dest?spotInPlace(p,dest):placeWorld(p,0,0)
 return {...at,act:pick?.[2]||'',hidden:false,placeId:p.id,placeName:p.name,personId:person.id,name:person.name,key:p.id+'.'+person.id,person,place:p}
}
// Somebody with a post in a harbour town: 'west.market', 'oak.court', 'elm.local'.
let chart=null,localLake=null
// Games share the surveyed shore, but each has its own sheet of ice.
const lakes=new WeakMap()
export const setTowns=(c,w)=>{chart=c.source||c;if(w)lakes.set(w,c);else localLake=c}
function iceBank(step,w){
 const atlas=lakes.get(w)||localLake||chart
 return step.bank&&atlas&&bearingIce(atlas,...step.bank)
}
function townPerson(pid,role){
 const port=shores[pid],who=castMember(pid,role)
 if(!who)return null
 const d=chart&&district(chart,port),i=d?d.npc.findIndex(n=>n.role===role):-1,at=d?.npc[i]
 return {x:at?.x??port.landX,z:at?.z??port.landZ,y:at?.y,act:'',hidden:false,placeId:pid,placeName:port.name,personId:role,name:who.name,
  key:at?townKey(pid,i):pid+'.'+role,person:{id:role,name:who.name,craft:who.title},town:true}
}
export function resolvePerson(ref,homePlace='',time=0,estimate=false,w=null){
 if(!ref||typeof ref!=='string')return null
 const [pid,id]=ref.includes('.')?ref.split('.'):[homePlace,ref]
 const p=byPlace.get(pid)
 if(!p)return townPerson(pid,id)
 const person=p?.people?.find(o=>o.id===id)
 // A greeting holds a walker in place. The same delay applies while
 // they catch up with their rounds after the conversation.
 return person?personSpot(p,person,streetTime(w?.province?.justice,pid+'.'+id,time),estimate,w):null
}
export function stepWorldPos(job,step){
 const p=step.at?byPlace.get(step.at):job?byPlace.get(job._place):null
 if(step.at&&!p)return null
 if(step.at&&p){
  if(step.x==null&&step.z==null)return {x:p.x,z:p.z,area:p.name}
  const local=hypot(step.x,step.z)<=max((p.r||60)*2.5,400)
  const at=local?placeWorld(p,step.x,step.z):{x:step.x,z:step.z}
  return {...at,area:p.name}
 }
 // An absolute destination may be kilometres from the settlement whose
 // file contains the story. Name the ground the player is heading for.
 if(step.x!=null&&step.z!=null){
  const {x,z}=step,port=shores[job?._giver?.place]
  let area=watchPlace(x,z)||'The wilds'
  if(p&&hypot(x-p.x,z-p.z)<=max(120,p.r||0))area=p.name
  else if(port&&hypot(x-port.landX,z-port.landZ)<=300)area=port.name
  return {x,z,area}
 }
 if(p)return {x:p.x,z:p.z,area:p.name}
 return null
}

// Goods formatting and cost helpers shared by client and server.
export const normalizeBundle=bundle=>{
 if(!bundle||typeof bundle!=='object')return {}
 const out={}
 for(const [k,v] of Object.entries(bundle)){
  const key=k==='marks'?'gold':k
  if(Number.isFinite(v)&&v>0)out[key]=key==='gold'?plusCoin(out[key]||0,v):(out[key]||0)+Math.floor(v)
 }
 return out
}
export function stepCost(step){
 if(!step)return {}
 if(step.do==='bring'){
  if(typeof step.good==='string')return normalizeBundle({[step.good]:step.n??1})
  return normalizeBundle(step.good||step.goods)
 }
 if(step.do==='mend')return normalizeBundle(step.good||step.goods)
 return {}
}
function goodName(k,n=1){
 const base=cargoNames[k]||k
 if(n===1)return base.replace(/berries$/,'berry').replace(/(tools|rations|furs|arrows|oatcakes|ribs|caltrops)$/,word=>word.slice(0,-1))
 if(base.endsWith('s')||base.endsWith('fish')||base.endsWith('trout')||base.endsWith('grease')||base==='pemmican'||base==='hard maple'||base==='timber'||base==='stone'||base==='iron'||base==='cloth'||base==='grain'||base==='fish'||base==='furs'||base==='maple sugar'||base==='stew'||base==='beacon oil'||base==='leather'||base==='charcoal'||base==='gum'||base==='soapstone'||base==='ammo'||base==='grease'||base==='ink'||base==='laudanum'||base==='spirit'||base==='yarrow'||base==='juniper'||base==='hemlock'||base==='willow'||base==='game meat'||base==='blueberries')return base
 return base+'s'
}
export const bundleText=bundle=>{
 const clean=normalizeBundle(bundle)
 const parts=Object.entries(clean).map(([k,n])=>k==='gold'?crowns(n):n+' '+goodName(k,n))
 for(const [k,n] of Object.entries(bundle?.standing||{}))if(peoples[k])parts.push(peoples[k].many+' '+(n>0?'+':'')+n)
 return parts.join(' · ')
}
export const hasCost=(p,cost)=>{
 const held=carried(p)
 return Object.entries(normalizeBundle(cost)).every(([k,n])=>(k==='gold'?p.gold||0:held[k]||0)>=n)
}
export const missingText=(p,cost)=>{
 const held=carried(p),need={}
 for(const [k,n] of Object.entries(normalizeBundle(cost))){
  const have=k==='gold'?p.gold||0:held[k]||0
  if(have<n)need[k]=n-have
 }
 return Object.keys(need).length?'Need '+bundleText(need):''
}

// Flatten a job's step tree along saved branch choices. Stops right after any
// undecided choose step so future branches stay hidden until picked.
export function flattenSteps(steps,branches=[]){
 const list=[],history=[]
 let bi=0,end='',reward=null,after='',changes=null,blocked=false
 function walk(arr){
  for(const page of arr||[]){
   if(blocked)return
   // A hunt can close as before, with no answer recorded. A sailor who
   // stayed on the pier has a real choice and its own ending in the book.
   const st=page.or&&bi<branches.length?page.or:page
   list.push(st)
   if(st.do==='choose'){
    if(bi<branches.length){
     const idx=branches[bi++],opts=st.options||[]
     const opt=opts[idx]||opts[0]
     if(opt){
      history.push({step:st,choice:idx,opt})
      if(opt.end)end=opt.end
      if(opt.reward)reward=opt.reward
      if(opt.after)after=opt.after
      if(opt.changes)changes=opt.changes
      if(opt.then?.length)walk(opt.then)
     }
    }else blocked=true
   }
  }
 }
 walk(steps)
 return {list,used:bi,end,reward,after,changes,history}
}

export function readJob(id,book,atHand=false,w){
 const job=byJob.get(id)
 if(!job)return null
 const done=book?.done?.[id]||null,record=done?null:book?.open?.[id]||null
 const branches=done?(Array.isArray(done)?done:done.b||[]):record?.b||[]
 const flat=flattenSteps(job.steps,branches)
 // A later scene can remember the player's decision without adding
 // a branch to the saved route or changing another player's dialogue.
 if(job.order)for(const [i,st] of flat.list.entries()){
  const flag=st.ifDone
  if(flag&&(flag.end==null?book?.done?.[flag.id]:book?.done?.[flag.id]?.e===flag.end))flat.list[i]=flag.other
  if(st.unless&&book?.done?.[st.unless.id]?.e===st.unless.end)flat.list[i]=st.unless.other
  const route=(record||done)?.routes?.[i]
  if(route&&flat.list[i][route])flat.list[i]=flat.list[i][route]
 }
 const reward=normalizeBundle(flat.reward||job.reward)
 const standing=flat.reward?.standing||job.reward?.standing
 if(standing)reward.standing=standing
 const after=flat.after||job.after||''
 const changes=flat.changes||job.changes||null
 const end=(typeof done==='string'?done:done?.e)||flat.end||''
 if(done){
  const logs=buildLogs(flat.list,flat.list.length,branches,w)
  return {id,job,done,record:null,step:null,index:flat.list.length,total:flat.list.length,end,reward,after,changes,logs}
 }
 if(!record)return {id,job,done:null,record:null,step:null,offer:true,index:0,total:flat.list.length,end:'',reward,after,changes,logs:[]}
 const index=min(max(0,record.s||0),flat.list.length)
 if(id===grove&&!index&&record.fire){
  const step={do:'settle',fire:record.fire}
  const logs=[record.fire.id?'We lit a fire in West Bay. At night you can see it from the far bank.':'The mark is a suggestion. Find free ground in West Bay and use Build to place a bonfire with two timber.']
  if(record.fire.id&&!record.fire.guest&&w)logs.push(fireTask(record.fire,null,w))
  return {id,job:{...job,title:firstTitle},done:null,record,step,index,total:1,reward:{},after:'',changes:null,logs}
 }
 const first=flat.list[index]
 let step=(record.iced===index&&first?.ice)||first||null
 if(atHand&&step)step=step.or||step.peace||step
 if(step?.memory){
  const line=step.memory[book.done[step.memory.id]?.e]
  if(line)step={...step,text:line+'\n\n'+step.text}
 }
 const logs=buildLogs(flat.list,index,branches,w)
 if(id===lampJob&&index===1&&w)logs.push(lampHint(w))
 if(id===grove&&book.firstNight)logs.unshift('We have a camp in West Bay.')
 return {id,job,done:null,record,step,index,total:flat.list.length,end,reward,after,changes,logs}
}
// Keep seasonal directions out of the stored record. A journal opened
// after the thaw should give the way across the water as it is today.
export const stepLog=(step,w)=>step.winterLog&&w&&calendar(w).season==='Winter'?step.winterLog:step.log
function buildLogs(list,upto,branches,w){
 const out=[];let bi=0
 for(let i=0;i<min(upto,list.length);i++){
  const st=list[i]
  if(st.do==='choose'){
   const opt=(st.options||[])[branches[bi++]]
   if(opt)out.push(opt.log||opt.say)
  }else if(st.log)out.push(stepLog(st,w))
 }
 return out
}

// Enumerate every branch path through a job (used by tests and validators).
export function allBranches(job){
 const paths=[]
 function walk(steps,b,depth){
  if(depth>12)throw Error('Cyclic job '+job.id)
  for(let i=0;i<(steps||[]).length;i++){
   const st=steps[i]
   if(st.or){paths.push(b);return walk([st.or],b,depth+1)}
   if(st.do==='choose'){
    const rest=steps.slice(i+1)
    for(let k=0;k<(st.options||[]).length;k++){
     walk([...(st.options[k].then||[]),...rest],[...b,k],depth+1)
    }
    return
   }
  }
  paths.push(b)
 }
 walk(job.steps||[],[],0)
 return paths.length?paths:[[]]
}

// Estimate time (minutes), danger, material cost, and strictly monotonic levelled pay.
export function jobEffort(job){
 const home=byPlace.get(job._place)
 const g=resolvePerson(job.giver,job._place,600,true)||home||{x:0,z:0}
 let best={mins:0,danger:0,mat:0,dist:0,score:0}
 const travelSecs=(d,escort)=>escort?d/5.5:d<150?d/4.5:d<4000?d/16:250+(d-4000)/24
 for(const b of allBranches(job)){
  const flat=flattenSteps(job.steps,b)
  let cur={x:g.x,z:g.z},secs=30,danger=0,dist=0,mat=0
  for(const st of flat.list){
   let to=null
   if(st.do==='slay'||st.do==='find'||st.do==='mend'||st.do==='hunt'||st.do==='clear'||st.do==='reach'){
    const at=stepWorldPos(job,st)
    if(at)to=at;else{dist+=1500;secs+=travelSecs(1500,false)}
   }else if(st.do==='ask'){
    const who=resolvePerson(st.who,job._place,600,true)
    if(who)to=who;else{dist+=1600;secs+=travelSecs(1600,false)}
   }else if(st.do==='bring'||st.do==='carry'){
    const who=resolvePerson(st.to,job._place,600,true)||byPlace.get(st.to)
    if(who)to=who;else{dist+=1800;secs+=travelSecs(1800,false)}
   }else if(st.do==='escort'){
    const who=resolvePerson(st.who,job._place,600,true)
    if(who){const d0=distance(cur,who);dist+=d0;secs+=d0/5;cur=who}
    const dest=byPlace.get(st.to)||resolvePerson(st.to,job._place,600,true)||(st.x!=null?{x:st.x,z:st.z}:null)
    if(dest)to=dest;else{dist+=2200;secs+=travelSecs(2200,true)}
   }
   if(to){
    const d=distance(cur,to)
    dist+=d;secs+=travelSecs(d,st.do==='escort');cur=to
   }
   if(st.do==='find'||st.do==='ask'||st.do==='choose')secs+=20
   if(st.do==='bring'||st.do==='mend'){
    const c=stepCost(st)
    for(const [k,v] of Object.entries(c)){mat+=v*(dearGoods.has(k)?4:2);secs+=12*v}
    secs+=30
   }
   if(st.do==='carry')secs+=35
   if(st.do==='reach')secs+=min(st.within||120,240)*.2
   if(st.do==='slay'){danger+=6;secs+=180}
   if(st.do==='hunt'){
    const n=st.n||1,big=/bear|moose/i.test(st.animal||'')?3.5:/wolf/i.test(st.animal||'')?2.0:1.0
    danger+=n*big;secs+=60+n*45
   }
   if(st.do==='clear'){
    const n=st.n||1,gr=st.grade||1
    danger+=n*(1.2+gr*.8);secs+=75+n*40
   }
   if(st.do==='escort'){danger+=2.0;secs+=60}
  }
  const mins=secs/60
  const score=mins*2.2+danger*2.8+mat*.7
  if(score>best.score)best={mins,danger,mat,dist,score}
 }
 const gold=max(10,Math.round(10+best.score*1.05))
 return {
  mins:Math.round(best.mins*10)/10,
  danger:Math.round(best.danger*10)/10,
  mat:best.mat,dist:Math.round(best.dist),
  score:Math.round(best.score*10)/10,gold
 }
}

export function parcelOf(w,playerId,jobId){
 const all=w?.province?.jobs?.parcels||{}
 return Object.values(all).find(o=>o.owner===playerId&&o.jobId===jobId)||null
}
export function escortOf(w,playerId,jobId){
 const all=w?.province?.jobs?.escorts||{}
 return Object.values(all).find(o=>o.owner===playerId&&o.jobId===jobId)||null
}
const jobChanges=w=>w?.province?.jobs?.changes||{}
export const hasChange=(w,key)=>jobChanges(w)[key]||null
export function sameCompany(w,a,b){
 if(!a||!b)return false
 if(a.id===b.id)return true
 if(ours(b.id,a)||ours(a.id,b))return true
 const ca=clanOf(w,a)
 return !!ca&&ca===clanOf(w,b)
}
export function placeChanges(w,placeId){
 return Object.entries(jobChanges(w)).filter(([,v])=>v&&v.place===placeId).map(([id,v])=>({id,...v}))
}

// Only the two hands that have done the work can ask Sella for the boat.
// The journal follows the next unpicked willow if somebody reached it first.
const banks=new WeakMap()
function supper(entry,chart,w){
 if(entry.id!=='corkwater.line'||entry.index!==5||entry.record?.supper===3)return
 const target=(x,z,name)=>({x,z,name,r:2.5,kind:'work',area:'Corkwater'})
 if(!(entry.record?.supper&1))return target(-35153,4964,'Land a fish · K or Fish on the wheel')
 const x=-35144,z=5006
 if(chart?.country&&w?.province?.builds){
  let bank=banks.get(chart)
  const plants=r=>herbsNear(chart,x,z,r).filter(h=>h.k==='willow')
   .sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z))
  if(!bank)banks.set(chart,bank={near:plants(220)})
  const h=bank.near.find(h=>standing(w,h))||(bank.far??=plants(510)).find(h=>standing(w,h))
  if(h)return target(h.x,h.z,'Gather willow bark')
 }
 return target(-35234,4995,'Gather willow bark')
}

// Preserve the speaker's floor. At a floating settlement the lake bed
// may be many metres below the deck on which the conversation happens.
function speakerTarget(g,kind,r=5.5){
 return g?{x:g.x,y:g.y,z:g.z,r,name:g.name,room:g.room,area:g.placeName,who:g.person,personKey:g.key,hidden:!!g.hidden,kind}:null
}
export function stepTarget(entry,time=0,w=null,playerId=0){
 const work=supper(entry,chart,w)
 if(work)return work
 const {job,step}=entry
 if(!step){
  const g=resolvePerson(job.giver,job._place,time,false,w)
  return speakerTarget(g,'giver')
 }
 if(step.onSunday){
  const pose=sundayAt(time,w)
  return {...movingToWorld(step.x,step.z,pose),y:deckY+pose.y,area:'Sunday · High gallery',name:step.label,r:step.r,kind:step.do}
 }
 if(iceBank(step,w)){
  const [x,z]=step.bank
  return {x,z,y:iceHeight,r:step.r,area:'On the ice',kind:step.do,name:step.winter||step.label,ice:true}
 }
 if(step.trace)return patternTarget(step,time,w)
 if(step.do==='settle')return step.fire?fireTarget(step.fire):null
 if(step.site&&['find','mend','choose'].includes(step.do)){
  const port=shores[step.site.split('.')[0]]
  const at=chart?townSite(step,district(chart,port),w):{x:port.landX,z:port.landZ,area:port.name,name:step.label,r:0}
  return at&&{...at,kind:step.do}
 }
 if(step.do==='find'||step.do==='mend'){
  const at=stepWorldPos(job,step)
  return at?{...at,r:step.r||4.5,name:step.label||(step.do==='mend'?'Mend':'Inspect'),kind:step.do}:null
 }
 if(step.do==='ask'){
  const g=resolvePerson(step.who,job._place,time,false,w)
  return speakerTarget(g,'ask')
 }
 if(step.do==='bring'){
  const g=resolvePerson(step.to,job._place,time,false,w)
  if(g)return speakerTarget(g,'bring')
  const dp=byPlace.get(step.to)
  return dp?{x:dp.x,z:dp.z,r:step.r||max(12,(dp.r||40)*.4),name:dp.name,area:dp.name,kind:'bringPlace'}:null
 }
 if(step.do==='carry'){
  const bag=playerId&&parcelOf(w,playerId,job.id)
  if(bag?.dropped)return {x:bag.x,z:bag.z,r:3.5,name:step.parcel||'Parcel',area:byPlace.get(job._place)?.name||'Ground',kind:'parcel',parcel:bag}
  const g=resolvePerson(step.to,job._place,time,false,w)
  if(g)return speakerTarget(g,'carry')
  const dp=byPlace.get(step.to)
  return dp?{x:dp.x,z:dp.z,r:step.r||max(14,(dp.r||40)*.45),name:dp.name,area:dp.name,kind:'carryPlace'}:null
 }
 if(step.do==='choose'){
  if(step.who){
   const g=resolvePerson(step.who,job._place,time,false,w)
   return speakerTarget(g,'choose')
  }
  if(step.at||step.x!=null){
   const at=stepWorldPos(job,step)
   const pose=bySite.get(step.at)?.crawler?.(time,w)
   if(at&&pose)Object.assign(at,movingToWorld(step.x,step.z,pose),{y:(pose.y||0)+(step.y||0)})
   return at?{...at,r:step.r||5.5,name:step.label||'Decide',kind:'choose'}:null
  }
  const home=byPlace.get(job._place)
  return {anywhere:true,name:'Decide',area:home?.name||'',kind:'choose'}
 }
 if(step.do==='slay')return {...stepWorldPos(job,step),r:step.r,name:step.label,kind:'slay'}
 if(step.do==='hunt'){
  const at=stepWorldPos(job,step)
  return at?{...at,r:step.r||120,name:step.animal||'Quarry',kind:'hunt'}:null
 }
 if(step.do==='clear'){
  const enemy=step.ship&&w?.fleet?.enemies?.find(e=>e.contract?.id===job.id&&e.hp>0&&(e.contract.owner===playerId||sameCompany(w,{id:playerId},{id:e.contract.owner})))
  if(enemy)return {x:enemy.x,z:enemy.z,name:enemy.name,r:20,kind:'clear'}
  const at=stepWorldPos(job,step)
  return at?{...at,r:step.r||36,name:step.who||'Armed camp',kind:'clear'}:null
 }
 if(step.do==='reach'){
  if(entry.record?.expired&&entry.record?.sx!=null){
   const home=byPlace.get(job._place)
   return {x:entry.record.sx,z:entry.record.sz,r:12,name:'Start',area:home?.name||'Start',kind:'reachRetry'}
  }
  const at=stepWorldPos(job,step)
  if(step.trick&&at){
   const pose=bySite.get(step.at)?.crawler?.(time,w)
   if(pose)Object.assign(at,movingToWorld(step.x,step.z,pose))
   return trickTarget(entry,at,time,w)
  }
  return at?{...at,r:step.r||12,name:step.label||'Finish',kind:'reach'}:null
 }
 if(step.do==='escort'){
  const esc=playerId&&escortOf(w,playerId,job.id)
  if(!esc){
   const g=resolvePerson(step.who,job._place,time,false,w)
   return speakerTarget(g,'escortStart')
  }
  const destPlace=byPlace.get(step.to)
  if(destPlace)return {x:destPlace.x,z:destPlace.z,r:step.r||max(16,(destPlace.r||40)*.5),name:destPlace.name,area:destPlace.name,kind:'escort'}
  const g=resolvePerson(step.to,job._place,time,false,w)
  if(g)return speakerTarget(g,'escort',step.r||8)
  if(step.x!=null&&step.z!=null)return {x:step.x,z:step.z,r:step.r||12,name:step.label||'Destination',area:'The wilds',kind:'escort'}
 }
 return null
}

export function locateJob(entry,p,time=0,w=null){
 const target=stepTarget(entry,time,w,p?.id||0)
 if(!target)return {target:null,range:Infinity,here:false,area:'',name:''}
 if(target.anywhere)return {target,range:0,here:true,area:target.area,name:target.name}
 const q=p?.travel||p?.ship||p
 if(!q||!Number.isFinite(q.x))return {target,range:Infinity,here:false,area:target.area||'',name:target.name||''}
 // Someone taking cover may start walking home while the player reads.
 // Only the person the speaker stopped for may answer at their meeting point.
 const hold=target.personKey&&stopped(w?.province?.justice,target.personKey,time)
 const range=hold?.by===p?.id&&Number.isFinite(hold?.x)&&Number.isFinite(hold.z)
  ?min(distance(q,hold),distance(q,target)):distance(q,target)
 const onBoat=(!p?.travel&&entry.step?.afloat||target.kind==='reach'||target.kind==='reachRetry')&&p?.ship?.active
 const here=(!!p?.travel&&(!p.travel.swim||entry.step?.wet||entry.step?.trick==='bid')||onBoat)&&range<=target.r
 // A fight counts across the whole clearing. Keep pointing through
 // the trees until the tents or the ice house are close at hand.
 const camp=(entry.id==='shanty.cut'||entry.id==='drift.things')&&target.kind==='clear'&&range>8&&range<=120?
  'Camp '+metres(range)+' '+compass(target.x-q.x,target.z-q.z):''
 return {target,range,here,area:target.area||'',name:target.name||'',who:target.who,personKey:target.personKey,camp}
}

export const metres=n=>!Number.isFinite(n)?'':n>999?(n/1000).toFixed(1)+' km':ceil(n)+' m'

// Plain words: what to do, how far, what for.
export function stepTask(entry,p,w){
 const work=supper(entry,chart,w)
 if(work)return work.name
 const {step,record,job}=entry
 if(!step)return 'Talk to '+(resolvePerson(job.giver,job._place,w?.time)?.name||'the giver')
 if(job.id===lampJob&&step.do==='find'&&w)return lampHint(w)
 if(step.winter&&(step.bank?iceBank(step,w):w&&calendar(w).season==='Winter'))return step.winter
 if(step.hand)return 'West winch pinned · A friend can set the east sling, or go round and set it yourself'
 if(job.id==='tide.stair'&&step.do==='slay'){
  if(w?.province?.tracks?.['den:drowned/0']?.hp>0)return 'Dive at flood · throw the harpoon at ebb'
  if(p?.gifts?.mistmire)return 'After dark · Mist & Mire over the bell, then dive and ring'
 }
 if(step.rite==='board'&&!p?.hushed?.inside)return 'Cast Hush on the gangplank again'
 if(step.rite==='listen'&&!p?.hushed?.inside)return 'Stand by the bowl and cast Hush'
 switch(step.do){
  case 'find':return step.label||'Look around'
  case 'ask':{
   const g=resolvePerson(step.who,job._place,w?.time)
   return 'Talk to '+(g?.name||step.who)
  }
  case 'bring':{
   const g=resolvePerson(step.to,job._place,w?.time)||byPlace.get(step.to),cost=stepCost(step)
   return 'Bring '+bundleText(cost)+' to '+(g?.name||step.to)
  }
  case 'carry':{
   const bag=p?.id&&parcelOf(w,p.id,job.id)
   if(bag?.dropped)return 'Pick up '+(step.parcel||'the parcel')
   const g=resolvePerson(step.to,job._place,w?.time)||byPlace.get(step.to)
   return 'Carry '+(step.parcel||'the parcel')+' to '+(g?.name||step.to)
  }
  case 'slay':return step.label
  case 'hunt':{
   const n=step.n||1,got=record?.n||0
   return (step.label||'Hunt '+n+' '+(step.animal||'quarry'))+(n>1?' ('+got+'/'+n+')':'')
  }
  case 'clear':{
   const n=step.n||1,got=record?.n||0
   if(step.ship)return step.label
   return 'Drive off '+(step.who||'armed men')+' ('+got+'/'+n+')'
  }
  case 'escort':{
   const esc=p?.id&&escortOf(w,p.id,job.id)
   const g=resolvePerson(step.who,job._place,w?.time)
   const who=esc?.name||g?.name||step.who
   const to=byPlace.get(step.to)?.name||resolvePerson(step.to,job._place,w?.time)?.name||step.label||'destination'
   if(!esc)return 'Meet '+who+' to start the escort'
   const note=esc.state==='scared'?' (scared)':esc.state==='wait'?' (waiting)':esc.state==='ride'?' (riding)':esc.state==='boat'?' (aboard)':''
   return 'Escort '+who+' to '+to+note
  }
  case 'reach':{
   if(step.trick)return stepTarget(entry,w?.time,w)?.name||step.label
   if(record?.expired)return 'Time ran out · Return to start to retry'
   const left=record?.t!=null?max(0,ceil(step.within-((w?.time||0)-record.t))):step.within
   return (step.label||'Reach the mark')+(step.within?' · '+left+' s left':'')
  }
  case 'settle':return step.fire?fireTask(step.fire,p,w):'Press B and light a fire where nobody lives'
  case 'mend':return (step.label||'Mend')+' ('+bundleText(stepCost(step))+')'
  case 'choose':return step.label||(step.who?'Talk to '+(resolvePerson(step.who,job._place,w?.time)?.name||step.who):'Make a choice')
  default:return job.title
 }
}
// Aim into the bends. A straight bearing on the camp takes the canoe
// into the north bank twice, especially hard to read in snow at dusk.
export function cutPassage(q,boat,key,w,home=false){
 if(!q||q.aboard||q.deck||q.gang)return
 const from=bySite.get(home?'shanty-bay':'big-cut')
 const winter=calendar(w).season==='Winter'
 if(home&&q.row){
  // The shore doubles back at Little Cut. Find the nearest leg, then
  // lead the bow through the next turn, irrespective of heading.
  let leg=0,gap=185
  for(let i=1;i<cutWay.length;i++){
   const [x,z]=cutWay[i-1],[X,Z]=cutWay[i],u=X-x,v=Z-z
   const k=Math.max(0,Math.min(1,((q.x-x)*u+(q.z-z)*v)/(u*u+v*v)))
   const d=Math.hypot(q.x-x-k*u,q.z-z-k*v)
   if(d<gap){gap=d;leg=i}
  }
  if(!leg||q.x> -35430)return
  let [x,z]=cutWay[leg]
  if(leg<cutWay.length-1&&Math.hypot(q.x-x,q.z-z)<10)[x,z]=cutWay[++leg]
  const name=z>5500?'Little Cut':x< -35525?'The Big Cut':'The narrows'
  const text=name+' · '+(x>=-35525?'Keep to the middle':winter?'Follow the dark water':'Follow the channel')+' '+compass(x-q.x,z-q.z)
  return {text,target:{x,z,y:.5,name},person:false}
 }
 if(!from||distance(q,from)>(home?100:165))return
 const way=(home?'north':'east')+(winter?' along the dark water':'')
 const goal=way+(home?' via Little Cut to the Big Cut':' to Corkwater’s long pier')
 if(q.row)return {text:'Paddle '+goal+' · Find Sella'}
 const d=boat?distance(q,boat):Infinity
 if(d<(home?90:40)){
  const dir=d>3?' '+compass(boat.x-q.x,boat.z-q.z):''
  return {text:'Canoe · '+metres(d)+dir+' · '+key+' to board · Paddle '+goal,
   target:{x:boat.x,z:boat.z,y:(boat.y||0)+.8,name:'Canoe'},person:false}
 }
 return {text:'At the shallows, '+key+' to launch your canoe · Paddle '+goal}
}

// The straight line from the landing ends in Rush’s cabin. Turn inland
// between the two drying racks, then pass the well on the house side.
function homeward(q){
 if(!q||q.row||q.swim)return
 const place=byPlace.get('shanty-bay'),a=place.yaw,dx=q.x-place.x,dz=q.z-place.z
 const x=dx*cos(a)-dz*sin(a),z=dx*sin(a)+dz*cos(a)
 if(x< -10||x>12||z<6||z>54)return
 const point=(u,v)=>({...placeWorld(place,u,v),name:'Path'})
 if(z>44)return point(3.96,42.8)
 if(z>30)return point(3.1,29)
 if(z>18&&x> -2)return point(-3.6,25)
 if(z>14)return point(-3.2,13)
 if(x>1&&z>8)return point(2,16.5)
}
// A winter evening can put Sella at the window beside the door.
// Aim at the porch first, then straight across the threshold.
function corkDoor(q,target){
 if(!q||q.row||!target?.room||!target.personKey?.startsWith('corkwater.'))return
 const site=byPlace.get('corkwater'),b=site.buildings.find(b=>b.name===target.room)
 if(!b)return
 const sp=buildingSpec(b)
 if(!sp.open||sp.pavilion)return
 const at=placeWorld(site,b.x,b.z),a=site.yaw+(b.a||0),c=cos(a),s=sin(a)
 const x=(q.x-at.x)*c-(q.z-at.z)*s,z=(q.x-at.x)*s+(q.z-at.z)*c
 if(Math.abs(x)<sp.w/2&&z<sp.d/2-.65&&z> -sp.d/2)return
 const aligned=Math.abs(x)<sp.door*.35&&z>0
 const d=sp.d/2+(aligned?-1.1:sp.porch+.85)
 return {x:at.x+s*d,z:at.z+c*d,name:b.name}
}
export function guideLine(entry,p,w,live,town,talkKey){
 const spot=locateJob(entry,p,w?.time,w)
 if(entry.step?.rite==='yards'&&spot.range<=60){
  const left=Math.max(0,Math.ceil(50-spot.range/.9144))
  return {title:entry.job.title,text:'Walk away from the pipes · '+left+' yards left',target:null,person:false,spot}
 }
 if(entry.id==='shanty.morning'&&entry.index===2&&!hasCost(p,stepCost(entry.step))){
  return {title:entry.job.title,text:'Firewood · Fell a tree with the axe, split the trunk and take 4 timber',target:null,person:false,spot}
 }
 const task=spot.target?.dive?spot.name:spot.target?.hidden&&entry.step?.do==='ask'?'Knock for '+spot.name:stepTask(entry,p,w)
 // The speaker may be between stops. Show the same person the player
 // can talk to, and keep the server's allowance for a delayed reply.
 const seen=!spot.target?.hidden&&spot.personKey&&live?.get(spot.personKey)
 if(seen&&p.travel){
  if(spot.target.room&&distance(seen,spot.target)>4)spot.target.room=null
  spot.target={...spot.target,x:seen.x,z:seen.z}
  spot.range=distance(p.travel,seen)
  spot.here=!p.travel.swim&&spot.range<=spot.target.r
 }
 const here=spot.here&&(!spot.who||spot.range<=talkReach)&&!(p.travel?.row&&spot.target?.kind==='clear')
 const door=town&&spot.who&&!p.travel?.aboard&&roomDoor(town,p.travel,spot.target)||corkDoor(p.travel,spot.target)
 // On foot, “Here” for a settlement speaker means E will actually talk to
 // that person. The chart and journal have no interaction prompt.
 let dist=here?'Here':metres(spot.range)
 if(here&&talkKey!==undefined&&spot.personKey&&!spot.target.hidden&&talkKey!==spot.personKey&&
   (bySite.has(spot.personKey.split('.')[0])||spot.personKey.startsWith('town.'))){
  const q=p.travel,dx=spot.target.x-q.x,dz=spot.target.z-q.z
  dist=dx*sin(q.yaw)-dz*cos(q.yaw)<0?'Turn around':metres(spot.range)+' '+compass(dx,dz)
 }
 if(door?.name==='Corner')dist='Round the corner · '+metres(distance(p.travel,door))
 else if(door&&spot.range<12)dist='Through the door'
 if(spot.camp)dist=spot.camp
 // Nobody looks for the people they have lost for six rations.
 const pay=entry.job.main||entry.job.personal?'':bundleText(entry.reward)
 const room=spot.target?.room
 const place=spot.range>120&&spot.area&&!task.includes(spot.area)?spot.area:room&&!task.includes(room)?room:''
 const firstDoor=entry.id==='shanty.morning'&&entry.index===0&&homeward(p.travel)
 const parts=[firstDoor?'Keep left off the pier':null,task,place,dist,pay?'For '+pay:''].filter(Boolean)
 return {title:entry.job.title,text:parts.join(' · '),target:firstDoor||door||(spot.target&&!spot.target.anywhere?{x:spot.target.x,z:spot.target.z,name:spot.name}:null),person:!!spot.who,spot}
}

// What mark sits over a person's head: active step target ('step') beats a new offer ('offer').
export function personMark(placeId,personId,book,w,playerId=0,targets=null){
 const key=byPlace.has(placeId)?placeId+'.'+personId:townPerson(placeId,personId)?.key
 if(targets?.has(key))return 'step'
 if(!targets)for(const id of Object.keys(book?.open||{})){
  const e=readJob(id,book);if(!e?.step)continue
  const t=stepTarget(e,w?.time,w,playerId)
  if(t?.personKey===key)return 'step'
 }
 return offersOf(placeId,personId,book).length?'offer':''
}

// Register all region settlements and level pay on load.
setPlaces(settlePlaces,{level:true})
for(const j of [...townJobs,...orderJobs,...powderJobs,...shoreStories]){
 if(byJob.has(j.id))throw Error('Duplicate job '+j.id)
 const [place,id]=j.giver.split('.')
 if(j.contact&&!castMember(place,id))throw Error('Unknown port contact '+j.giver)
 const reward=j.order||j.id.startsWith('shore.')?j.reward:{standing:{[resident(place,id)]:5},...j.reward}
 byJob.set(j.id,{...j,reward,_place:place,_giver:{place,id}})
}
// A posting uses the same eligibility, live target and journal id as
// talking to the officer. Tracking it never signs on or pays from afar.
export function boardJobs(place,p,w){
 const book=p?.jobs
 if(!book)return []
 const out=[]
 for(const j of orderJobs){
  if(!j.board||!j.contact)continue
  const job=jobById(j.id)
  if(job._giver.place!==place||!book.open[j.id]&&!ready(job,book))continue
  const e=readJob(j.id,book),t=stepTarget(e,w.time,w,p.id)
  if(!t||t.anywhere)continue
  out.push({id:j.id,name:j.title,kind:j.board,reward:j.reward?.gold||0,x:t.x,z:t.z,who:stepTask(e,p,w),journal:true})
 }
 return out
}
export const optionBlock=(w,p,e,o)=>choiceBlock(w,p,e,o)||missingText(p,o.cost)
export const hospitality=(book,port)=>!book?.stays?.includes(port)&&Object.keys(book?.done||{}).some(id=>byJob.get(id)?._giver.place===port)
