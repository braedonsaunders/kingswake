import './jobs.css'
import * as T from 'three'
import {distance} from '../shared/rules.js'
import {absent} from '../shared/citizens.js'
import {roadThreat} from '../shared/marches.js'
import {machines,ahead} from '../shared/transport.js'
import {settleSites} from '../shared/settle/index.js'
import {makePerson} from './people.js'
import {dressed,present} from './figures.js'
import {likeness} from './visages.js'
import {ensurePlaceById} from './dialogueStream.js'

import {
 emptyJobs,getPlaces,allJobs,jobsForPerson,jobById,readJob,stepCost,stepTarget,
 locateJob,stepTask,guideLine,personMark,personSpot,resolvePerson,
 bundleText,hasCost,missingText,parcelOf,escortOf,metres,jobKinds,sameCompany
} from '../shared/jobs.js'

const {sin,cos,atan2,hypot,abs,max}=Math
const women=new Set(['captain','goodwife','crone','deckhand','maid','abbess'])

export function createJobs(g,api){
 const blank=emptyJobs()
 const state=()=>g.p?.jobs||blank
 const player=()=>g.walker?{...g.p,travel:g.walker}:g.p
 const siteById=new Map((settleSites||[]).map(s=>[s.id,s]))
 let waiting=null

 function moreFor(placeId,personId){
  const s=siteById.get(placeId),m=s?.marks?.find(o=>o.id===personId&&o.talk)
  return m?()=>api.converse(s,m):null
 }

 function trackedEntry(){
  const b=state()
  if(!b.track)return null
  const e=readJob(b.track,b)
  return e?.step?e:null
 }

 function guide(){
  const e=trackedEntry()
  if(!e)return null
  return guideLine(e,player(),g.w)
 }

 function pin(){
  const info=guide()
  if(!info?.target)return null
  return {x:info.target.x,z:info.target.z,name:info.title,job:true}
 }

 function list(){
  const b=state(),p=player(),w=g.w
  const Nearby=[],Active=[],Resolved=[]
  for(const id of Object.keys(b.open||{})){
   const e=readJob(id,b);if(!e?.step)continue
   e.spot=locateJob(e,p,w?.time,w)
   e.task=stepTask(e,p,w)
   e.isJob=true
   Active.push(e)
   if(e.spot.here||e.spot.range<180)Nearby.push(e)
  }
  for(const id of Object.keys(b.done||{})){
   const e=readJob(id,b);if(!e)continue
   e.isJob=true
   Resolved.push(e)
  }
  const rank=e=>(e.spot.here?0:1)*100+(e.id===b.track?0:20)+Math.min(19,(e.spot.range||0)*.05)
  Nearby.sort((a,b)=>rank(a)-rank(b))
  Active.sort((a,b)=>rank(a)-rank(b))
  return {Nearby,Active,Resolved:Resolved.reverse()}
 }

 function sendOp(id,op,extra={}){
  const b=state(),rev=b.rev
  api.send('job',{id,op,rev,...extra})
  return rev
 }

 function waitChange(rev,onDone){
  const from=performance.now()
  if(waiting)clearInterval(waiting)
  waiting=setInterval(()=>{
   const b=state()
   if(b.rev!==rev){clearInterval(waiting);waiting=null;onDone(b);return}
   if(performance.now()-from>2400){clearInterval(waiting);waiting=null}
  },50)
 }

 function talkDone(site,mark,entry,after,reward){
  const text=after||entry.after||'Thank you for the help.'
  const gain=bundleText(reward||entry.reward)
  api.converse(site,{...mark,talk:{name:mark.talk?.name||entry.job.title,title:entry.job.title,tale:entry.job.title,
   nodes:{first:{text,tail:gain?'Received  ·  '+gain:'',leave:'Continue',choices:[]}}}})
 }

 async function showOffer(place,person,job,face,more){
  if(job?._slim){
   if(g.walker&&face)g.parley?.face(face)
   try{await ensurePlaceById(place.id)}catch{return}
   job=jobById(job.id)||job
  }
  const site={id:place.id,name:place.name}
  const occ=person.craft||person.role||(typeof person.trade==='string'?person.trade:'')
  const title=occ?person.name+', '+occ:person.name
  const pay=bundleText(job.reward)
  const choices=[
   {say:job.ask||'I will do it.',accept:1,step:true,extra:pay?'Reward: '+pay:''},
   ...(more?[{say:'Something else',more:1}]:[])
  ]
  api.converse(site,{id:person.id,face,
   talk:{name:title,title:job.title,tale:job.title,nodes:{first:{text:job.offer||'Could you lend a hand?',leave:'Not right now',choices}}},
   leave(){sendOp(job.id,'decline')},
   pick:c=>{
    if(c.more){more();return true}
    if(!c.accept)return false
    const rev=sendOp(job.id,'accept')
    waitChange(rev,b=>{
     const next=readJob(job.id,b)
     api.resume()
     if(next?.step){
      const line=guideLine(next,player(),g.w)
      g.places?.say?.(job.title,stepTask(next,player(),g.w),{kind:'Job taken',time:6,note:line.text})
     }
    })
    return true
   }})
 }

 async function showStep(entry,face,more){
  if(entry?.job?._slim){
   if(g.walker&&face)g.parley?.face(face)
   try{await ensurePlaceById(entry.job._place)}catch{return}
   entry=readJob(entry.id,state())||entry
   if(!entry?.step)return
  }
  const {id,job,step}=entry,w=g.w,p=player()
  const spot=locateJob(entry,p,w?.time,w)
  const place=getPlaces().find(o=>o.id===job._place)||{id:job._place,name:spot.area||'Settlement'}
  const who=spot.who
  const site={id:place.id,name:spot.area||place.name}
  const whoOcc=who&&(who.craft||who.role||(typeof who.trade==='string'?who.trade:''))
  const name=who?(whoOcc?who.name+', '+whoOcc:who.name):step.label||job.title
  const mark={id:who?.id||'step',face,talk:{name,title:job.title,tale:job.title,nodes:{}}}

  if(step.do==='choose'){
   const choices=(step.options||[]).map((o,i)=>({say:o.say,choice:i,step:true}))
   if(more)choices.push({say:'Something else',more:1})
   mark.talk.nodes.first={text:step.text||'What will you do?',leave:'Decide later',choices}
   mark.pick=c=>{
    if(c.more){more();return true}
    if(c.choice===undefined)return false
    const rev=sendOp(id,'step',{choice:c.choice})
    waitChange(rev,b=>{
     const next=readJob(id,b)
     if(!next||next.done)return talkDone(site,mark,next||entry)
     const ns=locateJob(next,player(),g.w?.time,g.w)
     if(ns.here&&(next.step?.do==='choose'||ns.personKey&&ns.personKey===spot.personKey))return showStep(next,face,more)
     api.resume()
     g.places?.say?.(job.title,stepTask(next,player(),g.w),{kind:'Updated',time:6,note:guideLine(next,player(),g.w).text})
    })
    return true
   }
   api.converse(site,mark)
   return
  }

  let say='Continue',why='',extra='',cost=null
  if(step.do==='find'){say=step.label||'Note it down'}
  else if(step.do==='ask'){say='Go on'}
  else if(step.do==='bring'){
   cost=stepCost(step)
   say='Hand over '+bundleText(cost)
   why=missingText(p,cost)
  }else if(step.do==='mend'){
   cost=stepCost(step)
   say=(step.label||'Mend')+(cost&&Object.keys(cost).length?' ('+bundleText(cost)+')':'')
   why=missingText(p,cost)
  }else if(step.do==='escort'){
   say='Come along with me'
  }else if(step.do==='carry'){
   const bag=parcelOf(w,p.id,id)
   if(bag?.dropped)why='Pick up '+(step.parcel||'the parcel')+' first'
   say='Deliver '+(step.parcel||'the parcel')
  }
  const choices=[{say,doStep:1,step:true,why,extra,cost},...(more?[{say:'Something else',more:1}]:[])]
  mark.talk.nodes.first={text:step.text||stepTask(entry,p,w),leave:'Leave',choices}
  mark.pick=c=>{
   if(c.more){more();return true}
   if(!c.doStep)return false
   const rev=sendOp(id,'step')
   waitChange(rev,b=>{
    const next=readJob(id,b)
    if(!next||next.done)return talkDone(site,mark,next||entry)
    const ns=locateJob(next,player(),g.w?.time,g.w)
    if(ns.here&&(next.step?.do==='choose'||ns.personKey&&ns.personKey===spot.personKey))return showStep(next,face,more)
    api.resume()
    g.places?.say?.(job.title,step.log||stepTask(next,player(),g.w),{kind:'Updated',time:6,note:guideLine(next,player(),g.w).text})
   })
   return true
  }
  api.converse(site,mark)
 }

 // Hook for talking to a settlement person (returns true if a job screen opened).
 function talkPerson(placeId,personId,face=null,more=null){
  const b=state(),w=g.w,p=player(),key=placeId+'.'+personId
  if(absent(w,key))return false
  for(const id of Object.keys(b.open||{})){
   const e=readJob(id,b);if(!e?.step)continue
   const t=stepTarget(e,w?.time,w,p.id)
   if(t?.personKey===key){showStep(e,face,more);return true}
  }
  const place=getPlaces().find(o=>o.id===placeId)
  const person=place?.people?.find(o=>o.id===personId)
  if(!place||!person)return false
  const avail=jobsForPerson(placeId,personId).find(j=>!b.open?.[j.id]&&!b.done?.[j.id])
  if(avail){showOffer(place,person,avail,face,more);return true}
  return false
 }

 // Nearest interactive job prompt in the world (dropped parcel, find/mend spot, giver, active step NPC).
 function offer(){
  const q=g.walker,w=g.w,p=player()
  if(!q||q.swim||q.ride||q.deck||p.hp<=0||roadThreat(w,q))return null
  const b=state()
  let best=null,score=9
  const consider=(v,at,item)=>{
   const d=at?hypot(at.x-q.x,at.z-q.z):0
   const turn=at?abs(atan2(sin(atan2(at.x-q.x,q.z-at.z)-q.yaw),cos(atan2(at.x-q.x,q.z-at.z)-q.yaw))):0
   const s=v+d+turn*.9
   if(at&&(d>1&&turn>1.35)||s>=score)return
   score=s;best={at,...item}
  }
  // Dropped parcels belonging to the player or a nearby company/clan friend.
  for(const bag of Object.values(w.province?.jobs?.parcels||{})){
   if(!bag.dropped||hypot(bag.x-q.x,bag.z-q.z)>4)continue
   const owner=bag.owner===p.id?p:(g.players||[]).find(o=>o.id===bag.owner)
   if(bag.owner===p.id||sameCompany(w,p,owner)){
    consider(.4,bag,{focus:true,text:'Pick up '+(bag.label||'parcel'),go:()=>sendOp(bag.jobId,'pickupParcel')})
   }
  }
  for(const id of Object.keys(b.open||{})){
   const e=readJob(id,b);if(!e?.step)continue
   const t=stepTarget(e,w?.time,w,p.id)
   if(!t||t.anywhere||t.hidden)continue
   const d=hypot(t.x-q.x,t.z-q.z)
   if(d>max(t.r||4.5,3.5))continue
   if(t.kind==='find'||t.kind==='mend'){
    consider(.8,t,{focus:true,text:'<em class="tale">'+(e.step.label||(t.kind==='mend'?'Mend':'Look closely'))+'</em>',go:()=>showStep(e,null,null)})
   }else if(t.kind==='reachRetry'){
    consider(.7,t,{focus:true,text:'<em class="tale">Try again  ·  '+e.job.title+'</em>',go:()=>sendOp(id,'retry')})
   }else if(t.kind==='carryPlace'||t.kind==='bringPlace'){
    const act=t.kind==='carryPlace'?'Deliver '+(e.step.parcel||'parcel'):'Bring '+bundleText(stepCost(e.step))
    consider(.95,null,{focus:false,text:act+'  ·  <em class="tale">'+e.job.title+'</em>',go:()=>showStep(e,null,null)})
   }else if(['ask','bring','carry','choose','escortStart'].includes(t.kind)&&t.personKey&&!absent(w,t.personKey)){
    const [pl,pe]=t.personKey.split('.')
    consider(.9,t,{focus:true,text:t.name+'  ·  <em class="tale">'+e.job.title+'</em>',go:()=>showStep(e,null,moreFor(pl,pe))})
   }
  }
  for(const place of getPlaces()){
   if(hypot(place.x-q.x,place.z-q.z)>(place.r||60)+12)continue
   for(const person of place.people||[]){
    const mark=personMark(place.id,person.id,b,w,p.id)
    if(mark!=='offer')continue
    const spot=personSpot(place,person,w?.time)
    if(!spot||spot.hidden||hypot(spot.x-q.x,spot.z-q.z)>4.2||absent(w,spot.key))continue
    const j=jobsForPerson(place.id,person.id).find(o=>!b.open?.[o.id]&&!b.done?.[o.id])
    if(j)consider(1.0,spot,{focus:true,text:person.name+'  ·  <em class="tale">'+j.title+'</em>',go:()=>showOffer(place,person,j,null,moreFor(place.id,person.id))})
   }
  }
  return best
 }

 // Something a friend has taken on, and there is still time to say yes to.
 const offered=new Map()
 const invited=()=>{const b=state();for(const [id,o] of offered)if(b.open?.[id]||b.done?.[id]||performance.now()>o.until)offered.delete(id);return [...offered.values()]}
 function event(m){
  if(m.op==='offer'){
   offered.set(m.id,{...m,until:performance.now()+300000})
   g.places?.say?.(m.title,m.name+' has taken this on. You can do it together.',{kind:'Side quest',time:7,note:'Stand beside '+m.name+' to join, or join in the menu',aside:true})
  }
  if(m.op==='done'&&g.mode!=='dialog'){
   const gain=bundleText(m.reward)
   g.places?.say?.(m.title,m.after||'Job complete.',{kind:'Completed',time:7,note:gain?'Received '+gain:''})
  }
 }

 return {
  state,pinned:()=>!!trackedEntry(),guide,pin,list,offer,talkPerson,event,
  track:id=>sendOp(id,'track'),
  abandon:id=>sendOp(id,'abandon'),
  titleOf:id=>readJob(id,state())?.job.title,
  invited,join:id=>sendOp(id,'join'),share:(id,to)=>sendOp(id,'share',{to}),
  choose:(id,choice)=>sendOp(id,'step',{choice}),
  dropParcel:id=>sendOp(id,'dropParcel'),
  pickupParcel:id=>sendOp(id,'pickupParcel'),
  retry:id=>sendOp(id,'retry'),
  restartEscort:id=>sendOp(id,'restartEscort'),
  escortOf:id=>escortOf(g.w,g.p?.id||0,id),
  changes:()=>g.w?.province?.jobs?.changes||{},
  markOf:(placeId,personId)=>personMark(placeId,personId,state(),g.w,g.p?.id||0),
  kindInfo:k=>jobKinds[k]||{label:'Job',icon:'compass'},
  metres,bundleText,stepCost,hasCost,missingText,
  refresh(){}
 }
}

// 3D overhead marks, visible carried/vehicle/dropped parcels, and live escorted NPCs.
// Built lazily when near and disposed on leave. Shared geometries and materials; no new shadow lights.
export function makeJobMarks(scene,chart,g){
 const root=new T.Group();root.name='Job marks';scene.add(root)
 const items=new Map(),escorts=new Map()
 const geoDiamond=new T.OctahedronGeometry(.18,0)
 const geoBar=new T.BoxGeometry(.09,.36,.09)
 const geoDot=new T.BoxGeometry(.1,.1,.1)
 const geoSpot=new T.OctahedronGeometry(.22,0)
 const geoParcel=new T.BoxGeometry(.44,.32,.34)
 const geoStrap=new T.BoxGeometry(.46,.07,.36)
 const matOffer=new T.MeshBasicMaterial({color:0xffd36b})
 const matStep=new T.MeshBasicMaterial({color:0x8be6c8})
 const matSpot=new T.MeshBasicMaterial({color:0xffe49e,transparent:true,opacity:.85})
 const matParcel=new T.MeshStandardMaterial({color:0x8c643b,roughness:.9})
 const matStrap=new T.MeshStandardMaterial({color:0x473322,roughness:.85})

 function buildParcelMesh(withGlint){
  const grp=new T.Group()
  const box=new T.Mesh(geoParcel,matParcel);box.position.y=.16
  const strap=new T.Mesh(geoStrap,matStrap);strap.position.y=.16
  grp.add(box,strap)
  if(withGlint){
   const glint=new T.Mesh(geoDiamond,matOffer);glint.position.y=.68
   grp.add(glint)
  }
  return grp
 }

 function build(kind){
  const grp=new T.Group()
  if(kind==='offer'){
   const bar=new T.Mesh(geoBar,matOffer);bar.position.y=.22
   const dot=new T.Mesh(geoDot,matOffer);dot.position.y=-.08
   grp.add(bar,dot)
  }else if(kind==='step'){
   grp.add(new T.Mesh(geoDiamond,matStep))
  }else if(kind==='parcel'||kind==='pack'){
   grp.add(buildParcelMesh(kind==='parcel'))
  }else{
   grp.add(new T.Mesh(geoSpot,matSpot))
  }
  grp.userData.kind=kind
  root.add(grp)
  return grp
 }

 function findCarrierPose(id){
  if(g.p?.id===id)return g.walker||g.p.ship
  const other=(g.players||[]).find(o=>o.id===id)
  return other?.travel||other?.ship||null
 }

 function update(dt,camera){
  const q=g.walker||camera.position,b=g.p?.jobs,w=g.w
  if(!q||!w){
   for(const m of items.values())m.visible=false
   for(const a of escorts.values())a.group.visible=false
   return
  }
  const want=new Map(),t=g.clock||0,vehicles=w.province?.vehicles||{}

  // Active step spots (find, mend, reach, settlement drop-offs)
  for(const id of Object.keys(b?.open||{})){
   const e=readJob(id,b);if(!e?.step)continue
   const tgt=stepTarget(e,w.time,w,g.p?.id||0)
   if(!tgt||tgt.anywhere||hypot(tgt.x-q.x,tgt.z-q.z)>120)continue
   if(tgt.kind==='find'||tgt.kind==='mend'||tgt.kind==='reach'||tgt.kind==='reachRetry'||tgt.kind==='carryPlace'||tgt.kind==='bringPlace'){
    const high=tgt.kind==='reach'||tgt.kind==='reachRetry'||tgt.kind==='carryPlace'||tgt.kind==='bringPlace'
    const y=chart.height(tgt.x,tgt.z)+(high?1.8:.9)
    want.set('s:'+id,{kind:high?'step':'spot',x:tgt.x,y,z:tgt.z})
   }
  }

  // Visible carried parcels (dropped on ground, stowed in a vehicle, or carried on a player's back)
  for(const [pid,bag] of Object.entries(w.province?.jobs?.parcels||{})){
   if(bag.dropped){
    if(hypot(bag.x-q.x,bag.z-q.z)>120)continue
    const y=chart.height(bag.x,bag.z)
    want.set('bag:'+pid,{kind:'parcel',x:bag.x,y,z:bag.z,yaw:-(bag.yaw||0)})
   }else if(bag.vehicle&&vehicles[bag.vehicle]){
    const v=vehicles[bag.vehicle]
    if(hypot(v.x-q.x,v.z-q.z)>120)continue
    const at=ahead(v,-(machines[v.kind]?.back||1.1)*.72,0)
    want.set('bag:'+pid,{kind:'pack',x:at.x,y:(v.y||chart.height(at.x,at.z))+.86,z:at.z,yaw:-(v.yaw||0)})
   }else if(bag.carrier){
    const cp=findCarrierPose(bag.carrier)
    if(!cp||hypot(cp.x-q.x,cp.z-q.z)>110)continue
    // Hide directly inside the local player's first-person eye camera; visible in 3rd-person or on friends.
    const selfFirst=bag.carrier===g.p?.id&&hypot(camera.position.x-cp.x,camera.position.z-cp.z)<.75
    if(selfFirst)continue
    const yaw=cp.yaw||0
    const back=ahead({x:cp.x,z:cp.z,yaw},-.28,0)
    want.set('bag:'+pid,{kind:'pack',x:back.x,y:(cp.y??chart.height(cp.x,cp.z))+1.12,z:back.z,yaw:-yaw})
   }
  }

  // Overhead marks over nearby settlement people
  for(const place of getPlaces()){
   if(hypot(place.x-q.x,place.z-q.z)>(place.r||60)+120)continue
   for(const person of place.people||[]){
    const kind=personMark(place.id,person.id,b,w,g.p?.id||0)
    if(!kind)continue
    const spot=personSpot(place,person,w.time)
    if(!spot||spot.hidden||hypot(spot.x-q.x,spot.z-q.z)>95||absent(w,spot.key))continue
    if(g.mode==='dialog')continue
    const y=(spot.y??chart.height(spot.x,spot.z))+2.18
    want.set('p:'+spot.key,{kind,x:spot.x,y,z:spot.z})
   }
  }

  // Live escorted NPCs (lazily created when near, disposed on leave)
  const seenEsc=new Set()
  for(const [eid,esc] of Object.entries(w.province?.jobs?.escorts||{})){
   if(hypot(esc.x-q.x,esc.z-q.z)>115)continue
   seenEsc.add(eid)
   let a=escorts.get(eid)
   if(!a){
    const role=esc.as||'clerk',as=present(role,women.has(role))
    a=makePerson('settler',as)
    dressed(a.group,as,likeness(esc.name||eid,as),esc.name||eid)
    a.group.scale.setScalar(women.has(role)?.95:1)
    a.group.position.set(esc.x,esc.y,esc.z)
    a.group.rotation.y=-(esc.yaw||0)
    root.add(a.group)
    escorts.set(eid,a)
   }
   a.group.visible=true
   const lag=1-Math.exp(-dt*12)
   const ty=esc.ride||esc.boat?esc.y:chart.height(esc.x,esc.z)
   a.group.position.x+=(esc.x-a.group.position.x)*lag
   a.group.position.y+=(ty-(esc.state==='scared'?.22:0)-a.group.position.y)*lag
   a.group.position.z+=(esc.z-a.group.position.z)*lag
   const turn=-(esc.yaw||0)-a.group.rotation.y
   a.group.rotation.y+=atan2(sin(turn),cos(turn))*lag
   a.update(t,esc.walk||0,0,false,{},w.time,chart)
   if(g.mode!=='dialog')want.set('e:'+eid,{kind:'step',x:a.group.position.x,y:a.group.position.y+2.18,z:a.group.position.z})
  }
  for(const [eid,a] of escorts){
   if(!seenEsc.has(eid)){a.group.traverse(o=>o.release?.());a.group.children[0]?.skeleton?.dispose?.();a.group.removeFromParent();escorts.delete(eid)}
  }

  for(const [k,m] of items){
   if(!want.has(k)||m.userData.kind!==want.get(k).kind){m.removeFromParent();items.delete(k)}
  }
  for(const [k,info] of want){
   let m=items.get(k)
   if(!m){m=build(info.kind);items.set(k,m)}
   m.visible=true
   const staticMesh=info.kind==='parcel'||info.kind==='pack'
   const bob=staticMesh?0:sin(t*2.8)*.08
   m.position.set(info.x,info.y+bob,info.z)
   m.rotation.y=staticMesh?(info.yaw||0):t*1.6
  }
 }

 function dispose(){
  for(const m of items.values())m.removeFromParent()
  for(const a of escorts.values()){a.group.traverse(o=>o.release?.());a.group.children[0]?.skeleton?.dispose?.();a.group.removeFromParent()}
  items.clear();escorts.clear();root.removeFromParent()
  for(const g of [geoDiamond,geoBar,geoDot,geoSpot,geoParcel,geoStrap])g.dispose()
  for(const m of [matOffer,matStep,matSpot,matParcel,matStrap])m.dispose()
 }

 return {update,dispose,get count(){return items.size+escorts.size}}
}
