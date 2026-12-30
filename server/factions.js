import {factions,companies,allegiance,terms} from '../shared/factions.js'
import {camps} from '../shared/marches.js'
import {DAY} from '../shared/holds.js'
import {store,exchange,pay} from './goods.js'

const {min,max,floor}=Math
const districts=new Map(companies.map(f=>[f.id,camps.filter(c=>c.faction===f.id)]))
const relation=(w,p,s)=>s.ties[allegiance(w,p)]??={mood:0,step:0}
const bound=n=>min(100,max(0,n))
export function standing(world,p,id){
 const {w}=world,s=w.factions[id],r=p&&s?.ties?.[allegiance(w,p)]
 return {mood:r?.mood||0,ally:!!r?.ally,gone:!!s?.gone}
}
export function initFactions(world){
 const {w}=world
 world.factions=factions
 world.factionStanding=(p,id)=>standing(world,p,id)
 world.factionEvent=(p,id,op)=>factionEvent(world,p,id,op)
 w.factions??={}
 for(const f of companies){
  const s=w.factions[f.id]??={men:36,stores:48,ties:{},day:floor(w.time/DAY)}
  s.held=camps.filter(c=>{
   const e=w.province.encounters[c.id]
   if((e.garrison||c.faction)!==f.id)return false
   if(e.cleared||e.retired||e.round)e.broken=true
   if(e.broken&&c.id===f.seat)s.beaten=true
   return !e.cleared&&!e.retired
  }).length
  // Some older lakes already cleared the whole district. There is no
  // remaining camp there to trigger the last victory on a later tick.
  if(!s.held&&!s.gone)disband(world,f)
 }
 for(const e of w.province.enemies){
  const c=camps.find(o=>o.id===e.group)
  if(c?.faction&&!e.faction)enlist(world,c,e)
 }
}
// The stores pay for fresh hands. A broken headquarters ends recruitment.
// Never replay years of missed days on the first tick of an old lake.
export function muster(world){
 const {w}=world,day=floor(w.time/DAY)
 if(day===world.musterDay||!world.active.size)return
 world.musterDay=day
 for(const f of companies){
  const s=w.factions[f.id]
  if(s.day>=day)continue
  s.day=day
  if(s.gone){
   if(!s.inroad&&day+1>=s.fell+3)inroad(world,f,s)
   continue
  }
  s.stores=bound(s.stores+s.held)
  if(!s.beaten&&s.stores>=4&&s.men<4+s.held*5){s.men+=2;s.stores-=4}
  for(const r of Object.values(s.ties))if(!r.ally&&r.mood)r.mood-=Math.sign(r.mood)
 }
}
// Three quiet days. A rival may then send one crew to a plundered
// outlying hideout. Never reclaim the road, a town or the old headquarters.
function inroad(world,f,s){
 const {w}=world,v=w.province
 const rival=companies.find(o=>{
  const r=w.factions[o.id]
  return o.rival===f.id&&!r.gone&&!r.beaten&&r.men>=8&&r.stores>=12
 })
 if(!rival)return
 for(const c of districts.get(f.id)){
  const e=v.encounters[c.id]
  if(!c.radius||f.seat===c.id||c.size===2||!e.looted||e.retired||c.prisoner&&!e.freed)continue
  const near=q=>q&&Math.hypot(c.x-q.x,c.z-q.z)<340
  if([...world.active.values()].some(p=>near(p.travel||p.ship))||v.builds.some(b=>Math.hypot(c.x-b.x,c.z-b.z)<c.radius+12))continue
  const r=w.factions[rival.id]
  r.men-=6;r.stores-=12;r.held++;s.inroad=c.id
  v.encounters[c.id]={discovered:true,broken:true,round:(e.round||0)+1,freed:e.freed,garrison:rival.id}
  world.msg(rival.name+' have moved into '+c.name+'.','toll')
  break
 }
}
const effects={
 strike:[-12,-2,-2],payroll:[-18,0,-18],rescue:[-8,-1,-4],win:[-16,-5,-6],
 pay:[12,0,8],trade:[10,0,6],aid:[16,0,4]
}
export function factionEvent(world,p,id,op){
 const w=world?.w,s=w?.factions?.[id]
 if(!s||s.gone||!p?.id||!Object.hasOwn(effects,op))return
 const [mood,hands,stores]=effects[op],r=relation(w,p,s)
 // Count a skirmish once, even with several targets or a scattergun.
 if(op==='strike'){
  if(!r.ally&&r.struck>w.time)return
  r.struck=Math.ceil(w.time+150)
 }
 r.mood=min(100,max(-100,r.mood+mood))
 s.men=bound(s.men+hands);s.stores=bound(s.stores+stores)
 if(mood>=0)return
 delete r.ally
 r.grudge=min(6,(r.grudge||0)+(op==='payroll'||op==='win'?2:1))
 // Move the next visit forward. The watch still waits for daylight and
 // somebody at home, and a letter already on the board keeps its terms.
 const key=allegiance(w,p)
 for(const h of w.province.holds||[]){
  if(!h.grade||h.warning||allegiance(w,{id:h.owner})!==key)continue
  const d=w.province.hearths?.[h.id]
  if(d&&!d.boat)d.raidAt=min(d.raidAt??Infinity,Math.ceil(w.time+180))
 }
 // Their enemies hear of the fight too.
 for(const f of companies)if(f.rival===id&&!w.factions[f.id].gone){
  const other=relation(w,p,w.factions[f.id])
  other.mood=min(100,other.mood+4)
 }
}
export function enlist(world,c,e){
 if(!c.faction||!world?.w.factions)return
 const f=factions[c.faction],s=world.w.factions[f.id]
 e.faction=f.id
 if(e.beast)return
 if(!e.index&&c.id===f.seat){
  if(!s.beaten){e.chief=true;e.name=f.leader}
  else if(e.name===f.leader)e.name='Deputy'
 }
 if(c.size&&e.index>0){
  if(c.dog&&e.index===1)e.special='handler'
  if(e.index===2)e.special='bugler'
  if(e.index===min(4,c.members.length-c.reserve-1))e.special='medic'
  if(e.special)e.name=e.special==='bugler'?'Bugler':e.special==='handler'?'Dog handler':'Field surgeon'
 }
 if(world.w.province.encounters[c.id].fortified)e.hp+=12
}
// A camp can be retaken, but the first defeat counts for good. A town built
// over a captured camp never needs to be torn down to finish the campaign.
export function taken(game,c,p){
 const world=game.world,w=world?.w,s=w?.factions?.[c.faction]
 if(!s||s.gone)return
 const f=factions[c.faction],v=w.province,state=v.encounters[c.id]
 s.held=max(0,s.held-1);state.broken=true
 factionEvent(world,p,f.id,'win')
 if(state.garrison){delete state.back;return}
 if(f.seat===c.id)s.beaten=true
 const district=districts.get(f.id)
 if(!district.every(o=>v.encounters[o.id].broken||v.encounters[o.id].retired))return
 disband(world,f,p)
}
function disband(world,f,p){
 const {w}=world,v=w.province,s=w.factions[f.id]
 s.gone=true;s.held=s.men=s.stores=0;s.fell=floor(w.time/DAY)+1
 const held=districts.get(f.id).concat(camps.filter(o=>v.encounters[o.id].garrison===f.id))
 for(const o of held){
  const e=v.encounters[o.id]
  // Leave unopened chests and bound prisoners in place.
  if(!e.cleared)e.looted=true
  e.cleared=e.spawned=true;e.due=0;delete e.back
 }
 v.enemies=v.enemies.filter(e=>!held.some(o=>o.id===e.group))
 if(!p)return
 s.by=p.id
 world.msg(f.name+' have fallen. The roads are open. Their colours belong to the lake.','victory')
 world.emit({type:'hold',op:'raid',ev:'fallen',faction:f.id,day:s.fell,by:p.id})
}
export function reoccupy(game,c,state){
 const {w,world}=game,s=world?.w.factions?.[c.faction]
 if(s){
  // A surviving crew may reclaim its headquarters under a deputy once.
  // The company can no longer raise new hands or rebuild outlying posts.
  const lastWatch=c.id===factions[c.faction].seat&&!state.round
  if(s.gone||s.beaten&&!lastWatch||s.men<5||s.stores<10){state.back=w.time+DAY;return}
  s.stores-=10;s.men-=4;s.held++
 }
 w.enemies=w.enemies.filter(e=>e.group!==c.id)
 w.encounters[c.id]={discovered:true,round:(state.round||0)+1,...s&&{broken:true,fortified:s.stores>=25}}
}

export function bargain(world,p,c,a){
 const {w}=world,id=a.company
 if(typeof id!=='string'||!Object.hasOwn(factions,id))return
 const f=factions[id],s=w.factions[id],account=store(w,c.h)
 if(s.gone)return
 const r=relation(w,p,s),rival=w.factions[f.rival]
 const say=t=>world.msg(t,'page',p.id)
 if(r.next>w.time)return say('Your messenger is still on the road.')
 if(a.say==='trade'){
  if(!exchange(account,{[f.want]:terms.trade},{gold:6}))return say('The store is short.')
  factionEvent(world,p,id,'trade')
 }else if(a.say==='bribe'){
  if(!pay(account,{gold:terms.bribe}))return say('The store is short.')
  factionEvent(world,p,id,'pay');r.grudge=0;r.truce=w.time+DAY
 }else if(a.say==='ally'){
  if(r.ally||r.mood<terms.pact)return
  r.ally=true;r.grudge=0
  delete rival.ties[allegiance(w,p)]?.ally
 }else if(a.say==='tip'){
  if(rival.gone||s.men<5||s.stores<4)return
  s.men-=3;s.stores-=4
  factionEvent(world,p,f.rival,'payroll')
  factionEvent(world,p,id,'aid')
  say(f.name+' ambushed the pay cart. '+factions[f.rival].name+' know who told them.')
 }else return
 r.next=Math.ceil(w.time+90)
}

// No instant reinforcements or healing. The raised horn and opened bag buy
// two seconds to interrupt the job. Nobody can be brought back from the dead.
export function support(game,e,p,crew,ops){
 const now=game.w.time
 if(!['medic','bugler'].includes(e.special)||e.spent||e.wind||e.stun>now||!p)return false
 const fit=o=>o!==e&&o.group===e.group&&o.hp>0&&!o.fled&&!o.surrendered&&!o.yield
 const gap=o=>Math.hypot(o.x-e.x,o.z-e.z)
 const horn=e.special==='bugler'
 const patient=!horn&&crew.find(o=>fit(o)&&!o.beast&&o.hp<o.full-20&&gap(o)<9&&(!e.patient||e.patient===o.id))
 if(!horn&&!patient){delete e.working;delete e.patient;return false}
 if(!horn&&gap(patient)>2.2){
  if(e.working){delete e.working;delete e.patient;return false}
  if(Math.hypot(p.x-e.x,p.z-e.z)<3)return false
  ops.approach(game,e,patient,3.1);return true
 }
 if(!e.working){
  e.working=now+2;e.patient=patient?.id;e.walk=0;e.guard=false
  game.msg(horn?'Stop the horn. It will call the whole watch.':'The surgeon is binding a wound. Hit the white pack.','toll',p.id)
 }
 if(now<e.working)return true
 e.spent=true;delete e.working;delete e.patient
 if(horn){
  for(const o of crew)if(fit(o)&&gap(o)<50&&!o.wind){
   ops.wake(o,now);o.target=p.id;o.sore=o.alert=now+14;o.relief=now+14
  }
  game.emit({type:'combat',kind:'alarm',at:{x:e.x,y:e.y+1.5,z:e.z}})
 }else patient.hp=min(patient.full,patient.hp+35)
 return true
}
