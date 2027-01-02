import {specs} from '../shared/navy.js'
import {crowns,plusCoin} from '../shared/purse.js'
import {settled,peoples} from '../shared/peoples.js'
import {listed} from '../shared/getaway.js'
import {assaults,scoutNote,within} from '../shared/raids.js'
import {relationAtSea,allegiance,companies,lastFlags,factions,might,disposition,terms,between,commission} from '../shared/factions.js'
import {rationsLeft,foodOutlook} from './townSteps.js'
import {camps,byRoad} from '../shared/marches.js'
import {crest} from './bandColours.js'
// The pages of the town book: what is wanted, who lives here and why they feel
// the way they do, who does what, what is in store, and everything that has
// happened since the first fire.
import {ours} from '../shared/clans.js'
import {canHireBuilders,grades,traits,wants,jobs,goalsOf,DAY,span} from '../shared/holds.js'
import {roleOf,betterment,gains,finer} from '../shared/works.js'
import {matterById,fill,asks,gifts,feelings,tableOf,meals,fuelOf,edgeOf,hone,keepOf,roomFor,storesOf,party,invite,dayOf} from '../shared/townLife.js'
import {plans,goods,distance} from '../shared/rules.js'
import {placeById} from '../shared/gazetteer.js'
import {nearby,cargoNames,suppliesAt} from '../shared/goods.js'
import {wares} from '../shared/market.js'
import {ownId} from '../shared/harbours.js'
import {buildingNeeds,townGoalAction,nextWish} from '../shared/checklists.js'
import {icon} from './icons.js'
const {max,min,round,floor,ceil}=Math
export const safe=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))
export const firstOf=q=>q.n.split(' ')[0]
const grievances={
 payroll:'They blame you for the missing payroll.',
 rescue:'They want their prisoner back.',
 strike:'They remember the attack on their crew.',
 win:'They mean to settle the last fight.'
}
const moods=[[82,'Would not live anywhere else'],[64,'Content'],[46,'Getting by'],[26,'Restless'],[0,'Thinking of leaving']]
const moodOf=m=>moods.find(([n])=>m>=n)[1]
const cost=o=>Object.entries(o).map(([k,n])=>`${k==='gold'?crowns(n,true):n}${icon(k)}`).join(' ')
const list=n=>n.length<2?n.join(''):n.slice(0,-1).join(', ')+' and '+n.at(-1)
const b_=(k,text,cls='',extra='')=>`<button class="hb-b ${cls}" data-hb="${k}" ${extra}>${text}</button>`

export function makeTownBook({g,send,slots,called,jobName,arrivals,trade,seek,chart}){
 let open=0,sendWord='',sure='',wanted=false,goalActions=new Map(),siteActions=new Map()
 const stateOf=(d,t,h)=>{const now=g.w.time,comfort=min(26,t.done.reduce((s,b)=>s+(roleOf(b)?.comfort||0),0)),cheer=max(-8,min(8,d.folk.reduce((s,q)=>s+(traits[q.t].mood||0),0)));return {hungry:d.hungry,cold:d.cold,variety:tableOf(d,now).length,comfort,cheer,grade:h.grade}}
 const can=(h,o)=>Object.entries(o).every(([k,n])=>h.stock[k]>=n)

 // ---- The town --------------------------------------------------------------
 function matter(h,d){
  const m=d.matter&&matterById.get(d.matter.id),A=m&&d.folk.find(q=>q.id===d.matter.a),B=m&&d.folk.find(q=>q.id===d.matter.b);if(!m||!A||!B)return ''
  const o={A:firstOf(A),B:firstOf(B),x:d.matter.x}
  return `<div class="hb-matter"><small>Something to settle</small><h3>${m.title}</h3><p>${fill(m.text,o)}</p><div>${m.answers.map((a,i)=>{const pay=Object.fromEntries(Object.entries(a.stock||{}).filter(([,n])=>n<0).map(([k,n])=>[k,-n]));return b_('settle/'+i,`<span>${fill(a.text,o)}</span>${Object.keys(pay).length?`<em>${cost(pay)}</em>`:''}`,'wide',can(h,pay)?'':'disabled')}).join('')}</div></div>`
 }
 const pinOf=o=>{
  if(o.k==='fell')return {name:'The leaning tree',x:o.at[0],z:o.at[1]}
  if(o.seen)return null
  if(o.k==='visit'){const p=placeById.get(o.a);return p&&{name:p.name,x:p.x,z:p.z}}
  if(o.k==='greet'){const p=g.shore.ports.find(p=>p.id===o.a);return p&&{name:p.name,x:p.x,z:p.z}}
 }
 function requests(h,d){
  const l=d.asks||[]
  return `<h3>Asked for today</h3><p>These favours earn coin. They do not count towards staying for good. See People for wishes.</p>${l.map(o=>{const q=d.folk.find(q=>q.id===o.q);if(!q)return '';const take=asks[o.k].take,pin=pinOf(o)
   return `<div class="hb-ask"><p>“${o.text}”</p><small><b>${safe(firstOf(q))}</b> · ${o.seen?o.k==='tale'?'You have a story. Tell it at the fire in the evening':'Now go home and tell them':o.hint}${o.got?' · '+o.got+' of '+o.n:''}</small><span>${take?b_('give/'+o.id,'Give '+cost({[take]:o.n}),'',h.stock[take]>=o.n?'':'disabled'):pin?b_('pin/'+o.id,'Mark it'):''}<i>+${crowns(o.gold,true)}${icon('gold')}</i></span></div>`}).join('')||`<p class="hb-note">${d.folk.length?'Nobody has asked for anything. They will think of something by morning.':'There is nobody here to ask for anything yet.'}</p>`}`
 }
 function how(h,d,t){
  const n=d.folk.length,s=h.stock,row=(k,name,v,tone='')=>`<div class="hb-how ${tone}"><i>${icon(k)}</i><span>${name}<small>${v}</small></span></div>`;if(!n)return ''
  const {daily:eat,days}=rationsLeft(h,d,g.w.time,t.count('kitchen')),fare=d.fare,fuel=fuelOf(t.done,d.folk),burn=fuel.reduce((a,f)=>a+f.n,0),nights=s.wood/max(1,burn),[,edge]=edgeOf(d.edge??100),on=tableOf(d,g.w.time),mean=round(d.folk.reduce((a,q)=>a+q.m,0)/n)
  const take=s.food>=1&&nearby(g.w,g.p).some(o=>o.at==='store'&&o.hold===h.id&&o.mayTake)
  const span_=(x,one,many)=>x<.75?'less than a '+one:x<1.5?'about a '+one:x>30?'a long time':'about '+round(x)+' '+many
  return row('people',mean>81?'They would not live anywhere else':mean>63?'People are content':mean>45?'Getting by':mean>25?'People are restless':'They are thinking of leaving',t.beds<n?`${n} people and ${t.beds} ${t.beds===1?'bed':'beds'}`:`${n} ${n===1?'person':'people'}, a bed for everybody`,mean<46?'bad':'')+
   row('food',(d.hungry&&!s.food?'Nothing to eat':'Food for '+span_(days,'day','days'))+(take?' '+b_('ration','Take one','in'):''),`They eat about ${round(eat)} rations a day.${fare?.was?` Yesterday ${round(fare.was[0])} came in and ${round(fare.was[1])} were eaten.`:''}${fare?` Today so far: ${round(fare.in)} in, ${round(fare.out)} eaten.`:' A day is forty minutes.'}${days<1.5?' '+foodOutlook(slots(h),d.folk,g.w):''}`,d.hungry||days<.75?'bad':'')+
   row('wood',d.cold?'The fires went out last night':'Wood for '+span_(nights,'day','days'),fuel.length?`The fires take ${round(burn)} timber a day`:'',d.cold||nights<.75?'bad':'')+
   row('ore','Tools: '+edge.toLowerCase(),(d.edge??100)<66?t.count('smithy')?'The forge sees to them, if there is iron':`They blunt with use. ${b_('hone','Sharpen them '+cost({ore:hone.ore,wood:hone.wood}),'in',can(h,{ore:hone.ore,wood:hone.wood})?'':'disabled')}`:'Work goes at full speed',(d.edge??100)<14?'bad':'')+
   row('compass','On the table: '+(on.length?list(on.map(k=>meals[k].toLowerCase())):'whatever there is'),on.length<2?'A second kind of food would cheer everybody up':on.length<4?'Something different would still be welcome':'Nobody can think of anything to complain about')
 }
 // A ship pier: who lies there, and what it has brought in.
 function pier(h,d,t){
  const piers=t.done.filter(b=>b.kind==='harbour');if(!piers.length)return ''
  const ships=[g.p.ship,...g.players.map(p=>p.ship),...g.w.province.berths||[]]
  const who=d.folk.find(q=>piers.some(b=>q.j===b.id))
  const lines=piers.map(b=>{
   const id=ownId(b),ship=ships.find(s=>s&&(s.destination===id||s.port===id&&!s.active&&!s.waiting&&!s.eta))
   return (b.span||40)+' m berth · '+(ship?safe(ship.name)+(ship.eta?' (on the way)':''):'Available')
  })
  return `<h3>Ship piers</h3><p>${lines.join('<br>')}</p><p>${d.dues?`${d.dues.n===1?'One boat has':d.dues.n+' boats have'} tied up and paid ${crowns(d.dues.gold)} between them.`:who?safe(firstOf(who))+' keeps the book. The first page is still empty.':'With a harbourmaster, passing traders will tie up here and pay for it.'}</p>`
 }
 function freeTown(h,d,t,onHand){
  const projects=[
   ['harbour','Give a ship a berth here. Large hulls need deep water.'],
   ['wharf','Send a barge to trade with another harbour.'],
   ['slipway','Mend a ship at anchor with timber from the store.']
  ]
  for(const [kind,text] of projects){
   if(t.count(kind))continue
   const act=townGoalAction({kind},h,d,t,onHand)
   goalActions.set(0,act)
   return '<p>'+text+'</p>'+b_('go-goal/0',safe(act.label))
  }
  return '<p>Read what happened here while you were away.</p>'+b_('tab/tale','Open the chronicle')
 }
 function builders(h){
  const now=h.builders||'human'
  if(h.owner!==g.p.id)return '<p>Built by the '+peoples[now].many+'</p>'
  return '<h3>Town builders</h3><p>Choose who builds and refits the whole town. The floor plans stay the same. Earn Welcome with a people to hire their builders.</p>'+
   settled.map(id=>{
    const hired=now===id,locked=!hired&&!canHireBuilders(g.p,id)
    return b_('builders/'+id,peoples[id].name+(locked?' · Welcome needed':''),hired?'in':'',(hired||locked?'disabled ':'')+'aria-pressed="'+hired+'"')
   }).join(' ')
 }
 function town(h,d,t){
  const goals=goalsOf(t,h.grade),next=grades[h.grade+1],n=d.folk.length,feast=d.feast>g.w.time,gift=gifts.find(x=>!(d.gifts||[]).includes(x.id))
  const onHand=suppliesAt(g.w,g.p,h)
  goalActions=new Map()
  const boat=d.boat
  const chase=boat?.out&&boat.got&&!boat.sunk?`<div class="hb-matter"><h3>Leaving by boat</h3><p>Still aboard · ${safe(listed(boat.got))}. Stop the boat to get it back.</p></div>`:''
  return `${chase}${warning(h)}${matter(h,d)}<div class="hb-two"><section><h3>${next?'To become a '+next.name.toLowerCase():'A free town'}</h3>${goals.map((o,i)=>{
   const act=!o.ok&&townGoalAction(o,h,d,t,onHand)
   const actBtn=act&&!(act.op==='book'&&act.tab==='town')?(goalActions.set(i,act),b_('go-goal/'+i,safe(act.label),'in')):''
   return `<div class="hb-goal ${o.ok?'ok':''}"><i>${o.ok?'✓':''}</i><span>${o.id==='work1'?'Assign a settler to a job':o.text}</span><div class="hb-goal-end">${o.of>1||!o.ok?`<b>${o.n} / ${o.of}</b>`:''}${actBtn}</div></div>`
  }).join('')||freeTown(h,d,t,onHand)}</section>
  <section><h3>${n?'Town supplies and morale':'Settlers'}</h3>${how(h,d,t)}<p>${arrivals(h,d,t)}</p>${!n&&!h.grade?'<p>Build a work yard, then choose a settler under People to give them a job.</p>':''}${pier(h,d,t)}${builders(h)}${n>2?`<h3>For everybody</h3><div class="hb-row">${feast?'<p class="hb-note\">There is a feast tonight.</p>':b_('feast','Call a feast '+cost({food:party.food,gold:party.gold}),'',can(h,party)&&d.feastDay!==d.day?'':'disabled')}${d.invite?`<p class="hb-note">Word is out for somebody: ${traits[d.invite].name.toLowerCase()}.</p>`:b_('wanted','Send word for somebody '+cost({gold:invite}),wanted?'on':'')}</div>${wanted&&!d.invite?`<div class="hb-chips">${Object.entries(traits).map(([k,o])=>b_('invite/'+k,o.name,'chip',can(h,{gold:invite})?'':'disabled')).join('')}</div><p class="hb-note">Whoever is on the next boat will be like that.</p>`:''}`:''}${d.favours?`<p class="hb-note">${d.favours} ${d.favours===1?'thing':'things'} done for people here.${gift?' They are up to something.':''}</p>`:''}</section></div>`
 }

 // ---- People ----------------------------------------------------------------
 function sign(q,room){
  if(!room||q.kid||q.wed)return ''
  return sure==='sail/'+q.id?b_('sign/'+q.id,safe(firstOf(q))+' leaves town for good<em>Yes, join the crew</em>','chip')+b_('no','Stay','chip'):
   b_('sail/'+q.id,'Sign on at the fire<em>For a share of the prize</em>','chip')
 }
 function folk(h,d,t){
  if(!d.folk.length)return '<p>Nobody lives here yet. A boat will turn in when somebody sees the smoke.</p>'
  const s=stateOf(d,t,h),all=slots(h),first=nextWish(h,d.folk,suppliesAt(g.w,g.p,h))
  const {p}=g,ship=p.ship,room=ship&&!p.mate&&!p.shipless&&h.owner===p.id&&ship.crew<specs(ship).hands
  const hint=room?`<p class="hb-note">${safe(ship.name)} · ${ship.crew}/${specs(ship).hands} hands. Stand by the fire and open a settler’s job to sign them on.</p>`:''
  return `${hint}<p class="hb-note">Grant a wish and they will stay for good. Daily requests are separate.</p><div class="hb-folk">${[...d.folk].sort((a,b)=>(b===first)-(a===first)||a.m-b.m||a.id-b.id).map(q=>{
   const on=open===q.id,wed=q.wed&&d.folk.find(o=>o.id===q.wed),job=jobName(q)
   return `<article class="${on?'on':''}"><div class="hb-name"><strong>${safe(q.n)}</strong><small>${traits[q.t].name}${wed?' · married to '+safe(firstOf(wed)):''}</small></div>
    <div class="hb-feel"><b style="--m:${q.m}%"></b><small>${moodOf(q.m)}</small></div>${b_('open/'+q.id,job.name+' <u>▾</u>','job','aria-expanded="'+on+'"')}${b_('find/'+q.id,'Find')}
    ${on?`<div class="hb-more"><section><small>Work</small><div class="hb-chips">${sign(q,room)}${all.map(o=>{const has=o.has.includes(q),full=o.has.length>=o.most&&!has;return b_(`assign/${q.id}/${o.b.id}`,`${jobs[o.job].name}${o.job==='militia'&&!q.militia?' · '+crowns(6):''}<em>${o.has.length}/${o.most}${full?' · instead of '+safe(firstOf(o.has[0])):''}</em>`,'chip'+(has?' on':''),`title="${safe(called(o.b))}"`)}).join('')}${b_(`assign/${q.id}/0`,'Helping hand<em>wherever needed</em>','chip'+(q.j?'':' on'))}</div>${all.length?'':'<p class="hb-note">Build a yard and there will be other work.</p>'}</section>
    <section><small>Why they feel like that</small><div class="hb-why">${feelings(q,s,g.w.time).sort((a,b)=>b.n-a.n).map(o=>`<span class="${o.n<0?'bad':''}"><b>${o.n>0?'+':'−'}${Math.abs(o.n)}</b>${o.text}</span>`).join('')}</div></section></div>`:''}
    <p class="${q.g?'done':''}">${q.g?'“'+wants[q.w].thanks+'”':'“'+wants[q.w].ask+'”<span>'+wants[q.w].hint+'</span>'}</p></article>`}).join('')}</div>${small(d)}`
 }
 // Underfoot.
 function small(d){
  const kids=d.kids||[];if(!kids.length)return ''
  return `<h3>Underfoot</h3><div class="hb-kids">${kids.map(q=>{const of=d.folk.filter(o=>q.of.includes(o.id)).map(firstOf);return `<div><strong>${safe(firstOf(q))}</strong><small>${of.length?'With '+of.map(safe).join(' and '):''}</small>${b_('find/'+q.id,'Find')}</div>`}).join('')}</div><p class="hb-note">They have no work and no intention of finding any. Go up to one and it will want to be chased.</p>`
 }

 // ---- Work ------------------------------------------------------------------
 function work(h,d,t){
  const all=slots(h),site=t.builds.filter(b=>!b.done&&b.kind!=='room'),up=t.builds.filter(b=>b.up),done=t.builds.filter(b=>b.done&&b.kind!=='camp'&&b.kind!=='room'&&roleOf(b)),own=t.builds.filter(b=>b.kind==='room'),idle=d.folk.filter(q=>!q.j).length
  const fleetWork=(b,o)=>g.p.fleetFund&&o.cost.gold?b_('fleetwork/'+b.id,'Use fleet fund · '+cost(o.cost),'',Object.entries(o.cost).every(([k,n])=>(k==='gold'?g.p.fleetFund.gold:h.stock[k])>=n)?'':'disabled'):''
  const away=b=>sure==='down/'+b.id?`<span class="hb-sure">Take it down? ${b_('yes/'+b.id,'Yes')}${b_('no','No')}</span>`:b_('down/'+b.id,b.done?'Take down':'Withdraw','quiet')
  siteActions=new Map()
  return `<div class="hb-two"><section><h3>Yards and trades</h3>${all.map(s=>`<div class="hb-goal hb-staff ${s.has.length>=s.most?'ok':''}"><span>${safe(called(s.b))}<small>${s.has.map(firstOf).map(safe).join(' and ')||'Nobody yet'} · ${jobs[s.job].verb}</small></span><div>${b_('less/'+s.b.id,'−','round',s.has.length?'':'disabled aria-label="One fewer"')}<b>${s.has.length} / ${s.most}</b>${b_('more/'+s.b.id,'+','round',s.has.length<s.most&&d.folk.length>s.has.length?'':'disabled aria-label="One more"')}</div></div>${trade.made(s.b,h,d)}`).join('')||'<p>No yards yet. B opens the survey.</p>'}<p class="hb-note">${idle?idle+(idle===1?' person helps':' people help')+' wherever something needs doing: building, hauling, fishing.':'Everybody has work of their own. Nobody is left over to build.'}</p></section>
  <section>${site.length?`<h3>Being built</h3>${site.map((b,i)=>{
   const needs=buildingNeeds(b,suppliesAt(g.w,g.p,b))
   siteActions.set(b.id,needs.action)
   const pills=needs.rows.map(r=>`<em class="hb-mat${r.done?' done':r.short?' short':''}">${r.name} ${r.progress}</em>`).join(' ')
   return `<div class="hb-goal hb-site"><span>${plans[b.kind].name}<small class="hb-mats">${pills}${needs.missingText?' · '+needs.missingText:''}</small></span><div>${b_('go-site/'+b.id,safe(needs.action.label),'in')}${i?b_('first/'+b.id,'First'):''}${away(b)}</div></div>`
  }).join('')}`:''}
  <h3>What stands here</h3>${done.map(b=>{const o=betterment(b),lock=o&&h.grade<o.grade;return `<div class="hb-goal hb-site"><img class="hb-pic" src="/art/plans/${b.kind}${b.level||''}.webp" alt=""><span>${plans[b.kind].name}${b.level?` <em>${finer[b.level]}</em>`:''}<small>${b.up?'Being done up · '+b.up.count+' of '+b.up.total:o?lock?'Can be done up when this is a '+grades[o.grade].name.toLowerCase():'Doing it up: '+gains(b):b.level?'It could not be finer':''}</small></span><div>${o&&!b.up&&!lock?b_('improve/'+b.id,'Do up '+cost(o.cost),'',can(h,o.cost)?'':'disabled')+fleetWork(b,o):''}${away(b)}</div></div>`}).join('')||'<p>Only a fire, so far.</p>'}
  ${own.length?`<h3>Drawn by hand</h3>${own.map(b=>{const who=d.folk.filter(q=>q.h===b.id).map(firstOf).map(safe).join(', '),parts=[b.beds?b.beds+(b.beds===1?' bed':' beds')+(who?' ('+who+')':''):'',b.ownBeds?'your bed':'',b.role?.jobs?'work for '+b.role.jobs:''].filter(Boolean);return `<div class="hb-goal hb-site"><span>${safe(b.name)}<small>${parts.join(' · ')}</small></span></div>`}).join('')}`:''}</section></div>`
 }

 // ---- Stores ----------------------------------------------------------------
 function stores(h,d,t){
  const n=storesOf(g.w.province,h),fuel=fuelOf(t.done,d.folk),was=d.stood||{},sell=t.count('market')
  const names=new Set([...h.with,...Object.entries(g.w.roll||{}).filter(([id])=>!ours(+id,g.p)).map(([,name])=>name)])
  const share=h.owner!==g.p.id?'':`<section><h3>Share this town</h3><p>Your clan shares all your towns. Players you choose here can build and use the store in this town only.</p>${[...names].map(name=>h.with.includes(name)?b_('unshare/'+safe(name),'Stop sharing with '+safe(name)):b_('share/'+safe(name),'Share with '+safe(name))).join('')||'Nobody else to share with yet. Players appear here once they have joined this lake.'}</section>`
  return `${share}<div class="hb-stock">${Object.entries(h.stock).filter(([k,v])=>goods[k]||v>0&&(wares[k]||cargoNames[k])).map(([k,v])=>{
   const room=roomFor(k,n),full=v>=room-.5,change=was[k]===undefined?0:k==='gold'?plusCoin(v,-was[k]):floor(v-was[k])
   return `<div class="${full?'full':''}">${icon(k)}<strong>${goods[k]||wares[k]?.name||cargoNames[k]}</strong><b>${k==='gold'?crowns(v,true):floor(v)}${Number.isFinite(room)?'<small> / '+round(room)+'</small>':''}</b>${Number.isFinite(room)?`<i style="--f:${min(100,v/room*100)}%"></i>`:'<i class="none"></i>'}<span>${change?(change>0?'+':'−')+(k==='gold'?crowns(Math.abs(change),true):Math.abs(change))+' since dawn':'The same as at dawn'}${full?' · <u>No room for more</u>':''}</span>${Object.hasOwn(wares,k)?`<div class="hb-keep"><small>Keep at least</small>${b_('keep/'+k+'/-10','−','round')}<b>${keepOf(d,k)}</b>${b_('keep/'+k+'/10','+','round')}</div>`:''}</div>`}).join('')}</div>
   <div class="hb-two"><section><h3>What the fires take</h3>${fuel.map(f=>`<div class="hb-goal"><span>${f.name}</span><b>${f.n} a day</b></div>`).join('')||'<p>Nothing is burning.</p>'}</section>
   <section><h3>Room</h3><p>${n?'Every storeyard makes room for more. Doing one up makes room for half as much again.':'A heap by the fire does not hold much. Build a storeyard.'}</p><p>${sell?'Traders call at the stall and take what is above the line.':'With a market stall and somebody in it, passing boats buy what is above the line.'}</p></section></div>`
 }

 // ---- What has happened -----------------------------------------------------
 function tale(h,d){
  const days=new Map();for(const [time,text,k] of d.log||[]){const n=dayOf(h,time);if(!days.has(n))days.set(n,[]);days.get(n).push([time,text,k])}
  return days.size?`<div class="hb-tale">${[...days].reverse().map(([n,l])=>`<section><h3>Day ${n}</h3>${l.reverse().map(([,text,k])=>`<p class="k-${k}">${safe(text)}</p>`).join('')}</section>`).join('')}</div>`:'<p>Nothing has been written down yet.</p>'
 }

 // A pin for each camp still standing. Put the ones the player has not yet
 // broken first, so a new watch is never mistaken for a new objective.
 function warning(h){
  const {w}=g,o=h.warning
  if(!o)return ''
  const f=factions[o.id],a=assaults[o.stage],q=g.walker
  const ask=(op,label,off=false)=>b_('parley/'+o.id+'/'+op,label,'chip',off?'disabled':'')
  const time=max(0,ceil((o.at-w.time)/5)*5)
  const boat=g.hearths?.[h.id]?.boat
  const due=time>90?ceil(time/60)+' min to launch':time?time+' s to launch':boat?.k==='trade'?'Waiting for the trader to leave the landing':boat?'Waiting for the landing to clear':'Waiting for daylight, open water and someone home'
  const ally=o.friend&&w.factions[o.friend].ties[allegiance(w,{id:h.owner})]?.ally&&!w.factions[o.friend].gone&&factions[o.friend]
  const night=span(w.time)>=1390&&span(w.time)<=2290
  return `<div class="hb-matter"><small>${f.name} · ${o.grudge?'Reprisal':'Raid'} · ${due}</small>
   <h3>${a.name}</h3><p>${grievances[o.cause]||a.sign+' at the town board.'} ${o.first?'Talk for peace or make the captain yield.':o.tactic?'From the '+scoutNote(o)+'.':a.hint}</p>
   <p class="hb-note">Talk costs nothing and gives a day of peace. Paying improves relations but raises the next demand.${o.id==='gull'||o.id==='cinder'?' This company comes back sooner if paid.':''}</p>
   ${ally?'<p>'+ally.name+(o.doubt?' · Black ribbon. No reply to our signal.':' · An archer will defend the fire unless you send them to intercept.')+'</p>':''}
   <div class="hb-chips">${ask('talk','Talk · a day of peace')}${ask('pay','Pay '+cost({gold:o.price}),h.stock.gold<o.price)}
   ${ask('bluff',o.tried?'Bluff failed':'Bluff',o.tried)}${ally&&!o.doubt?ask('help','Intercept · '+ally.name):''}
   ${o.camp?b_('siege','Mark siege camp','chip')+ask('burn','Burn supplies',!night||!q||distance(q,o.camp)>4):''}
   </div><p class="hb-note">You can leave. They wait for a defender on foot within ${within} m of the fire. The clock pauses when everyone who runs the town is offline.</p></div>`
 }
 function companyPage(h,d,t){
  const {w,p}=g,key=allegiance(w,p),all=w.factions
  if(!all)return ''
  const live=companies.filter(f=>!all[f.id].gone),ties=f=>relationAtSea(w,p,f.id)
  const client=live.find(f=>ties(f).job?.until>w.time)
  const job=client&&ties(client).job
  const work=j=>(j.op==='rescue'?'Free the captive at ':'Take the payroll at ')+byRoad.get(j.camp).name
  const risk=j=>{
   const f=factions[j.against],r=ties(f)
   return r.ally?'This breaks your alliance with '+f.name+'.':r.truce>w.time?'This ends your peace with '+f.name+'.':f.leader+' will remember.'
  }
  const contract=job?`<div class="hb-matter"><small>${client.name} · ${ceil((job.until-w.time)/60)} min left</small>
   <p>${work(job)} · ${cost({gold:terms.fee})}. ${risk(job)}</p>
   <div class="hb-chips">${b_('camp/'+job.camp,'Mark camp','chip')}${b_('company/'+client.id+'/drop','Give up contract','chip')}</div></div>`:''
  const paid=live.filter(f=>ties(f).season>w.time)
  const season=paid.length?`<p>Paid peace · ${ceil((ties(paid[0]).season-w.time)/DAY)} days left with ${list(paid.map(f=>f.name))}.</p>`:
   live.length&&key===allegiance(w,{id:h.owner})?b_('company/'+live[0].id+'/season','Peace with all companies · '+terms.days+' days · '+cost({gold:terms.season}),'chip',h.stock.gold<terms.season||d.call?.k==='raid'?'disabled':''):''
  const food=floor(h.stock.food)-terms.trade
  const after=food>=0&&rationsLeft({...h,stock:{food}},d,w.time,t.count('kitchen')).line
  const entries=companies.map(f=>{
   const s=all[f.id],r=ties(f)
   const list=camps.filter(c=>c.faction===f.id),state=c=>w.province.encounters[c.id]||{}
   const left=list.filter(c=>!state(c).broken&&!state(c).retired)
   const posts=camps.filter(c=>state(c).garrison===f.id&&!state(c).cleared&&!state(c).retired)
   const button=(op,label,off=false)=>b_('company/'+f.id+'/'+op,label,'chip',off?'disabled':'')
   const head=crest(f)+' '+f.name
   if(s.gone){
    const last=byRoad.get(s.last)
    return `<section><h3>${head}</h3><p>Day ${s.fell} · ${safe(w.roll?.[s.by]||'A traveller')} took the last flag${last?' at '+safe(last.name):''}.</p><p>${lastFlags[f.id]}</p></section>`
   }
   const task=!client&&commission(w,f,camps)
   const foes=live.filter(o=>o!==f),plot=sendWord===f.id
   const sendTo=o=>{
    const debt=between(w,f.id,o.id),quiet=debt.truce>w.time
    return button('tip/'+o.id,o.name+' · '+(quiet?'Truce':'Grudge '+debt.grudge+'/6'),quiet||s.men<5||s.stores<4)
   }
   const cooldown=ceil(((r.next||0)-w.time)/5)*5
   return `<section><h3>${head} · ${disposition(r)} ${r.mood||0}</h3>
    <p>${f.leader} · ${s.beaten?'Defeated':f.temper} · Fears ${f.fear}<br>“${f.quip}”</p>
    <p>${s.held} camps held · ${s.men} hands · ${s.stores} stores · Strength ${might(s)}<br>${f.tactic} ${r.ally?'Your clan can pass freely.':r.season>w.time?'Covered by the paid peace.':r.truce>w.time?'Peace for '+ceil((r.truce-w.time)/60)+' min.':r.grudge?grievances[r.cause]||'Scouts saw them gathering for revenge.':''}</p>
    ${f.want==='food'&&after&&cooldown<=0?'<p class="hb-note">After a sale · '+after+'</p>':''}
    ${cooldown>0?`<p class="hb-note">Messenger back in ${cooldown} s</p>`:`<div class="hb-chips">
    ${button('trade','Sell '+cost({[f.want]:terms.trade})+' for '+cost({gold:6}),h.stock[f.want]<terms.trade)}
    ${r.ally?'':(r.truce>w.time?'':button('bribe','Buy a day '+cost({gold:terms.bribe}),h.stock.gold<terms.bribe))+button('ally','Ally at +'+terms.pact,!(r.mood>=terms.pact))}
    ${foes.length?b_('word/'+f.id,plot?'Close':'Tip off…','chip'):''}</div>
    ${plot?'<p>Choose a pay cart. Its owners will blame you.</p><div class="hb-chips">'+foes.map(sendTo).join('')+'</div>':''}`}
    ${task?`<p>${work(task)} in three days. ${risk(task)}</p>${button('job/'+task.camp,'Take job · '+cost({gold:terms.fee}))}`:''}
    ${posts.length?'<p>New outposts</p>'+posts.map(c=>b_('camp/'+c.id,c.name,'chip')).join(''):''}
    <p class="hb-note">Mark a camp · ${left.length} left to break</p>
    <div class="hb-chips">${left.map(c=>b_('camp/'+c.id,(c.id===f.seat?'★ ':'')+c.name,'chip')).join('')}</div></section>`
  })
  const news=(w.rumours||[]).slice(0,3).map(o=>'<p>Day '+o.day+' · '+safe(o.text)+'</p>').join('')
  const where=w.quarrel?.camp
  return warning(h)+contract+season+news+(where?b_('camp/'+where,'Mark '+byRoad.get(where).name,'chip'):'')+`<p>Break each camp once, including the leader’s ★. Taking the headquarters stops recruitment. A deputy may return there once. Attack a company and you break its peace or pact.</p><div class="hb-two">${entries.join('')}</div>`
 }
 const pages={companies:companyPage,town,folk,requests,work,stores,routes:trade.routes,market:trade.market,tale}
 const tabs=(h,d,t)=>[['town','Town',d.matter],['folk','People'],['requests','Requests',d.asks?.some(o=>asks[o.k].take&&h.stock[asks[o.k].take]>=o.n)],['work','Work'],['stores','Stores'],['companies','Factions',h.warning],...t.count('market')?[['market','Market']]:[],...t.count('wharf')?[['routes','Routes',trade.idle(h,t)]]:[],...d.log?.length?[['tale','Chronicle']]:[]]
 // Everything a button can ask for. True when the page should be drawn again.
 function click(k,h,d){
  const [op,a,b,target]=k.split('/'),say=(o,x={})=>send('hold',{hold:h.id,op:o,...x})
  if(op!=='down'&&op!=='yes')sure=''
  const traded=trade.click(k,h);if(traded!==undefined)return traded
  if(op==='sail'){sure=k;return true}
  if(op==='sign'){say('sail',{id:+a});return true}
  if(op==='builders'){say('builders',{people:a});return false}
  if(op==='parley'){say('parley',{company:a,say:b});return false}
  if(op==='siege'&&h.warning?.camp){g.lakePin={...h.warning.camp,name:'Siege camp'};return 'leave'}
  if(op==='word'){sendWord=sendWord===a?'':a;return true}
  if(op==='company'){sendWord='';say('company',{company:a,say:b,target});return false}
  if(op==='camp'){const c=byRoad.get(a);if(c){g.lakePin={name:c.name,x:c.x,z:c.z};return 'leave'}}
  if(op==='go-goal'){const act=goalActions.get(+a);if(act)g.goChecklist?.(act);return false}
  if(op==='go-site'){const act=siteActions.get(+a);if(act)g.goChecklist?.(act);return false}
  if(op==='open'){open=open===+a?0:+a;return true}
  if(op==='find'){seek(h.id,+a);return false}
  if(op==='assign'){say('assign',{id:+a,to:+b});return false}
  if(op==='more'||op==='less'){say('staff',{to:+a,n:op==='more'?1:-1});return false}
  if(op==='settle'){say('settle',{n:+a});g.sound?.play('stamp',.7);return false}
  if(op==='ration'){send('goods',{op:'move',from:'store',to:'pack',hold:h.id,key:'food',n:1});return false}
  if(op==='give'){say('give',{ask:+a});return false}
  if(op==='hone'||op==='feast'){say(op);return false}
  if(op==='wanted'){wanted=!wanted;return true}
  if(op==='invite'){say('invite',{t:a});wanted=false;return false}
  if(op==='improve'||op==='fleetwork'){say('improve',{b:+a,fund:op==='fleetwork'});return false}
  if(op==='keep'){say('keep',{k:a,n:max(0,keepOf(d,a)+ +b)});return false}
  if(op==='first'){send('expedition',{op:'priority',id:+a});return false}
  if(op==='down'){sure=k;return true}
  if(op==='no')return true
  if(op==='yes'){const q=g.w.province.builds.find(b=>b.id===+a);sure='';if(q)send('expedition',{op:q.done?'salvage':'cancel',id:q.id});return true}
  if(op==='pin'){const o=d.asks?.find(o=>o.id===+a),p=o&&pinOf(o);if(p){g.lakePin=p;return 'leave'}}
  return false
 }
 return {pages,tabs,click,reset(){sure='';wanted=false;trade.reset()},get open(){return open},focus(id){open=id}}
}
