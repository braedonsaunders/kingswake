import {crowns,plusCoin} from '../shared/purse.js'
import {relationAtSea,factions,companies,lastFlags,allegiance,terms,between,commission} from '../shared/factions.js'
import {camps} from '../shared/marches.js'
import {toRoad} from '../shared/roads.js'
import {DAY} from '../shared/holds.js'
import {store,exchange,pay} from './goods.js'

const {min,max,floor}=Math
const districts=new Map(companies.map(f=>[f.id,camps.filter(c=>c.faction===f.id)]))
const relation=(w,p,s)=>s.ties[allegiance(w,p)]??={mood:0,step:0}
const bound=n=>min(100,max(0,n))
function standing(world,p,id){
 const {w}=world,s=w.factions[id],r=p&&relationAtSea(w,p,id)
 return {mood:r?.mood||0,ally:!!r?.ally,gone:!!s?.gone,truce:r?.truce||0,grudge:r?.grudge||0,job:r?.job?.until>w.time?r.job:undefined}
}
export function initFactions(world){
 const {w}=world
 world.factions=factions
 world.factionStanding=(p,id)=>standing(world,p,id)
 world.factionEvent=(p,id,op,camp)=>factionEvent(world,p,id,op,camp)
 w.factions??={}
 w.rumours??=[]
 world.musterDay=floor(w.time/DAY)
 world.companyStanding=(a,b)=>between(w,a,b)
 world.companyEvent=(a,b,op)=>companyEvent(w,a,b,op)
 world.rumour=text=>rumour(w,text)
 world.readRumour=(p,text)=>readRumour(w,p,text)
 for(const f of companies){
  const s=w.factions[f.id]??={men:36,stores:48,ties:{},day:floor(w.time/DAY)}
  s.day=world.musterDay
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
// A first hand account goes to every inn. Only the listener turns the page.
function rumour(w,text){
 if(!text||w.rumours.some(o=>o.text===text))return
 w.rumours.unshift({n:(w.rumours[0]?.n||0)+1,day:floor(w.time/DAY)+1,text})
 w.rumours.length=min(w.rumours.length,8)
}
function readRumour(w,p,text){
 const line=w.rumours.find(o=>(!text||o.text===text)&&!p.newsHeard?.includes(o.n))
 if(!line)return ''
 p.newsHeard=[line.n,...(p.newsHeard||[]).filter(n=>n>=w.rumours.at(-1).n)]
 return line.text
}
function companyEvent(w,a,b,op){
 if(a===b||!Object.hasOwn(factions,a)||!Object.hasOwn(factions,b)||w.factions[a].gone||w.factions[b].gone)return
 if(a>b)[a,b]=[b,a]
 const debts=w.factions[a].debts??={},r=debts[b]??=between(w,a,b)
 if(op==='fight'){r.grudge=min(6,r.grudge+1);r.truce=0}
 if(op==='trade')r.grudge=max(0,r.grudge-1)
 if(op==='peace'){r.truce=w.time+2*DAY;r.grudge=max(0,r.grudge-2)}
}

// The lake remembers one incident a day. A single clock also keeps the
// five companies from all claiming the same empty post before breakfast.
export function muster(world){
 const {w}=world,day=floor(w.time/DAY)
 if(day===world.musterDay)return
 world.musterDay=day
 if(!world.active.size)return
 const active=[],fallen=[]
 for(const f of companies){
  const s=w.factions[f.id]
  if(s.day>=day)continue
  s.day=day
  if(s.gone){
   if(!s.inroad&&day+1>=s.fell+3)fallen.push(f)
   continue
  }
  s.stores=bound(s.stores+Math.ceil(s.held*.8)-Math.ceil(s.men/9))
  if(!s.beaten&&s.stores>=9&&s.men<4+s.held*5){s.men+=2;s.stores-=4}
  if(!s.beaten&&s.held)active.push(f)
  for(const r of Object.values(s.ties)){
   if(!r.ally&&r.mood)r.mood-=Math.sign(r.mood)
   if(r.job?.until<=w.time)delete r.job
  }
 }
 delete w.quarrel
 for(const f of fallen){
  const rival=active.find(o=>o.rival===f.id&&canMarch(w.factions[o.id]))
  if(rival&&takePost(world,rival,f,true))return
 }
 if(active.length<2)return
 const state=f=>w.factions[f.id],short=f=>state(f).stores<12
 const restless=f=>short(f)||state(f).losses>=3
 const order=active.slice(day%active.length).concat(active.slice(0,day%active.length))
 const a=order.find(f=>restless(f)&&!(state(f).split>day))||order[0],s=state(a)
 const debt=b=>between(w,a.id,b.id)
 const others=order.filter(b=>b!==a).sort((b,c)=>debt(c).grudge-debt(b).grudge)
 const enemy=others.find(b=>debt(b).truce<=w.time&&(debt(b).grudge||b.id===a.rival))
 // Keep a travelling reserve. No quartermaster trades away the last boat load.
 const buyer=others.find(b=>state(b).stores>=16)
 if(enemy&&canMarch(s)&&takePost(world,a,enemy))return
 // An unpaid or defeated watch changes sides, taking its captain's best kettle.
 if((s.stores<5||s.losses>=3)&&s.men>=6&&buyer&&!(s.split>day)){
  const count=min(5,s.men-3,100-state(buyer).men)
  if(count>0){
   const reason=s.stores<5?'unpaid hands':'hands tired of losing'
   s.men-=count;state(buyer).men+=count;s.split=day+5;s.losses=0
   companyEvent(w,a.id,buyer.id,'fight')
   return report(world,'split',a,buyer,post(w,a,day),count+' '+reason+' left '+a.leader+' for '+buyer.name+'. They took the cook. And the stove.')
  }
 }
 if(enemy&&(s.men<10||debt(enemy).grudge>=5)){
  companyEvent(w,a.id,enemy.id,'peace')
  const term=['Both signed the back of the same apology.','Nobody is to sing the third verse.','The stove goes back on Sunday.'][day%3]
  return report(world,'peace',a,enemy,null,a.leader+' offered '+enemy.leader+' two days of peace. '+term)
 }
 if(buyer&&(!enemy||short(a)||day%3===0)){
  const t=state(buyer),load=min(9,t.stores-12,100-s.stores)
  if(load>0){
   t.stores-=load;s.stores+=load
   companyEvent(w,a.id,buyer.id,'trade')
   const wares=['a stolen anchor','a brass bed','a stolen church bell','a very familiar safe'][day%4]
   return report(world,'trade',a,buyer,null,a.leader+' sold '+buyer.leader+' '+wares+' at the Rag Fair for '+load+' stores. It still bore the buyer’s initials.')
  }
 }
 if(!enemy)return
 const t=state(enemy),place=post(w,enemy,day,true)||post(w,a,day,true)
 if(!place)return
 const win=s.men+s.stores/3+debt(enemy).grudge>t.men+t.stores/3
 const winner=win?s:t,loser=win?t:s,loot=min(8,max(0,loser.stores-3),100-winner.stores)
 winner.losses=0;loser.losses=(loser.losses||0)+1
 winner.men=max(0,winner.men-1);loser.men=max(0,loser.men-4)
 winner.stores+=loot;loser.stores-=loot
 companyEvent(w,a.id,enemy.id,'fight')
 const cause=['a stolen stove','a song about the cook','a disputed barrel of nails','a counterfeit moustache'][day%4]
 report(world,'fight',a,enemy,place,a.leader+' and '+enemy.leader+' fought over '+cause+' at the landing by '+place.name+'. '+(win?a.leader:enemy.leader)+' kept the landing.')
}
// These camps have a navigable shore within two hundred metres.
const landings=new Set(['cards','farm','toll','still','mine','post','birch','ashpit','driftwood','mouth','wreck'])
function post(w,f,day,shore=false){
 const sites=districts.get(f.id).filter(c=>{
  const e=w.province.encounters[c.id]
  return c.radius&&(!shore||landings.has(c.kind))&&!e.retired&&!e.cleared&&!e.garrison
 })
 return sites.length?sites[day%sites.length]:null
}
function report(world,kind,a,b,c,text){
 const {w}=world
 w.quarrel={kind,a:a.id,b:b.id,camp:c?.id,until:(floor(w.time/DAY)+1)*DAY,text}
 if(c){
  const at=toRoad(c.x,c.z,150)
  if(at)w.quarrel.verge={x:at.x-at.tz*at.r*.87,z:at.z+at.tx*at.r*.87,yaw:Math.atan2(at.tz,-at.tx)}
 }
 world.rumour(text)
}
const canMarch=s=>s.men>=8&&s.stores>=12
// No flag changes while a traveller can see it. Keep the roads, the
// strongholds and every unopened chest out of the bargain.
function takePost(world,a,b,fallen=false){
 const {w}=world,v=w.province
 for(const c of districts.get(b.id)){
  const e=v.encounters[c.id]
  if(!c.radius||b.seat===c.id||c.size===2||!e.cleared||!e.looted||e.retired||e.garrison||c.prisoner&&!e.freed)continue
  const near=q=>q&&Math.hypot(c.x-q.x,c.z-q.z)<340
  if([...world.active.values()].some(p=>near(p.travel||p.ship))||v.builds.some(o=>Math.hypot(c.x-o.x,c.z-o.z)<c.radius+12)||v.holds?.some(near))continue
  const s=w.factions[a.id]
  s.men-=6;s.stores-=12;s.held++
  if(fallen)w.factions[b.id].inroad=c.id
  v.enemies=v.enemies.filter(o=>o.group!==c.id)
  v.encounters[c.id]={discovered:true,broken:true,round:(e.round||0)+1,freed:e.freed,garrison:a.id}
  report(world,'claim',a,b,c,a.name+' raised their flag over '+c.name+'. '+b.name+' left the key under the mat.')
  return true
 }
}
const effects={
 strike:[-12,-2,-2],payroll:[-18,0,-18],rescue:[-8,-1,-4],win:[-16,-5,-6],
 pay:[12,0,8],trade:[10,0,6],aid:[16,0,4]
}
export function passage(world,p,id){
 const r=world?.factionStanding?.(p,id)
 return r&&(r.ally||r.truce>world.w.time)
}
function settle(world,p,id,op,camp){
 const {w}=world,key=allegiance(w,p)
 for(const f of companies){
  const s=w.factions[f.id],r=s.ties[key],j=r?.job
  if(!j||j.against!==id||j.camp!==camp||j.op!==op||j.until<=w.time||s.gone)continue
  const worker=world.active.get(p.id)
  if(!worker)return
  delete r.job
  worker.gold=plusCoin(worker.gold,terms.fee)
  factionEvent(world,p,f.id,'aid')
  companyEvent(w,f.id,id,'fight')
  world.msg(f.name+' paid '+crowns(terms.fee)+'. '+factions[id].leader+' knows who did it.','success',p.id)
  return
 }
}
export function factionEvent(world,p,id,op,camp){
 const w=world?.w,s=w?.factions?.[id]
 if(!s||!p?.id||!Object.hasOwn(effects,op))return
 if(camp)settle(world,p,id,op,camp)
 if(s.gone)return
 const [mood,hands,stores]=effects[op],r=relation(w,p,s)
 // Count a skirmish once, even with several targets or a scattergun.
 if(op==='strike'){
  if(!r.ally&&!(r.truce>w.time)&&r.struck>w.time)return
  r.struck=Math.ceil(w.time+150)
 }
 r.mood=min(100,max(-100,r.mood+mood))
 s.men=bound(s.men+hands);s.stores=bound(s.stores+stores)
 if(mood>=0)return
 delete r.ally;delete r.truce;delete r.season;delete r.job
 // A letter already delivered keeps its reason, even if the same
 // crew has a new grievance by the time it reaches the landing.
 r.cause=op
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
 disband(world,f,p,c)
}
function disband(world,f,p,c){
 const {w}=world,v=w.province,s=w.factions[f.id]
 s.gone=true;s.held=s.men=s.stores=0;s.fell=floor(w.time/DAY)+1
 // Take their letters down even at unattended towns. Nobody else
 // inherits the appointment on the board.
 for(const h of v.holds||[])if(h.warning?.id===f.id){
  delete h.warning
  const d=v.hearths?.[h.id]
  if(d){delete d.soon;d.raidAt=w.time+DAY}
 }
 const held=camps.filter(o=>(v.encounters[o.id].garrison||o.faction)===f.id)
 for(const o of held){
  const e=v.encounters[o.id]
  // Leave unopened chests and bound prisoners in place.
  if(!e.cleared)e.looted=true
  e.cleared=e.spawned=true;e.due=0;delete e.back
 }
 v.enemies=v.enemies.filter(e=>!held.some(o=>o.id===e.group))
 if(!p)return
 s.by=p.id;s.last=c.id
 const last=companies.every(o=>w.factions[o.id].gone)
 rumour(w,f.name+' lost their last flag at '+c.name+'. '+lastFlags[f.id])
 world.msg(last?'All five companies are gone. Every town flies their colours.':f.name+' have fallen. Their colours fly in every town.','victory')
 world.emit({type:'hold',op:'raid',ev:'fallen',faction:f.id,day:s.fell,by:p.id,camp:c.id,last})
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
 const key=allegiance(w,p),r=relation(w,p,s),rival=w.factions[f.rival]
 const say=t=>world.msg(t,'page',p.id)
 if(a.say==='season'){
  if(key!==allegiance(w,{id:c.h.owner}))return say('Only the founding clan can sign for the town.')
  const live=Object.values(w.factions).filter(o=>!o.gone)
  if(c.call?.k==='raid')return say('The boat is already out. Settle this raid first.')
  if(live.some(o=>o.ties[key]?.season>w.time))return say('Your season is already paid for.')
  if(!pay(account,{gold:terms.season}))return say('The store is short.')
  const season=w.time+terms.days*DAY
  for(const other of live)Object.assign(relation(w,p,other),{season,truce:season,grudge:0})
  for(const h of w.province.holds||[])if(h.warning&&allegiance(w,{id:h.owner})===key){
   delete h.warning
   delete w.province.hearths[h.id].soon
  }
  return say('The companies signed for '+terms.days+' days. Strike one and you lose its word.')
 }
 if(a.say==='drop'){delete r.job;return}
 if(a.say==='job'){
  if(companies.some(o=>w.factions[o.id].ties[key]?.job?.until>w.time&&!w.factions[o.id].gone))return say('Finish the other contract first.')
  const task=commission(w,f,camps)
  if(!task||task.camp!==a.target)return say('The offer has changed.')
  r.job={...task,until:w.time+3*DAY}
  return say(f.leader+' gives you three days.')
 }
 if(r.next>w.time)return say('Your messenger is still on the road.')
 if(a.say==='trade'){
  if(!exchange(account,{[f.want]:terms.trade},{gold:6}))return say('The store is short.')
  factionEvent(world,p,id,'trade')
 }else if(a.say==='bribe'){
  if(r.truce>w.time||r.ally)return
  if(!pay(account,{gold:terms.bribe}))return say('The store is short.')
  factionEvent(world,p,id,'pay');r.grudge=0;r.truce=w.time+DAY
 }else if(a.say==='ally'){
  if(r.ally||standing(world,p,id).mood<terms.pact)return
  r.ally=true;r.grudge=0
  delete rival.ties[allegiance(w,p)]?.ally
 }else if(a.say==='tip'){
  const foe=a.target??f.rival
  if(typeof foe!=='string'||!Object.hasOwn(factions,foe)||foe===id||w.factions[foe].gone||s.men<5||s.stores<4)return
  if(between(w,id,foe).truce>w.time)return say('They signed a truce.')
  s.men-=3;s.stores-=4
  companyEvent(w,id,foe,'fight')
  factionEvent(world,p,foe,'payroll')
  factionEvent(world,p,id,'aid')
  say(f.name+' ambushed the pay cart. '+factions[foe].name+' know who told them.')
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
