import {crowns} from '../shared/purse.js'
// What to do next in a town, as a list with ticks. The first one says it a step at
// a time, for somebody who has never done it: what to build, what to press, and who
// is still waiting for work. Later on it is what the place needs to grow.
import {dietOf} from '../shared/townLife.js'
import {frozenFields} from '../shared/season.js'
import {madeAt} from '../shared/routes.js'
import {DAY,lengthOf,goalsOf,grades,nextSettlers,slotsOf,isKind} from '../shared/holds.js'
import {roleOf,groups} from '../shared/works.js'
import {plans} from '../shared/rules.js'
import {buildingNeeds,townGoalAction} from '../shared/checklists.js'
const key=k=>`<kbd>${k}</kbd>`
const some=n=>n.length<2?n.join(''):n.slice(0,-1).join(', ')+' or '+n.at(-1)
const cost=k=>Object.entries(plans[k].cost).map(([g,n])=>g==='gold'?crowns(n):n+' '+({wood:'timber',ore:'iron'}[g]||g)).join(', ')

// What to press for one of them. b is the plan of it, if there is one already.
function build(kinds,t,stock){
 const b=t.builds.find(b=>!b.done&&kinds.some(k=>isKind(b,k)))
 if(b){
  const needs=buildingNeeds(b,stock)
  return {hint:needs.shortKey||b.short?`${needs.summary}${needs.missingText?'  ·  '+needs.missingText:''}`:`${t.folk?'The settlers are building it. Help them with the mallet':'Take the mallet and hold it to the plan'}  ·  ${b.count||0} of ${b.total}`,at:b}
 }
 const k=kinds[0],shelf=groups[roleOf(k)?.group||'home']
 return {hint:`Press ${key('B')}, open ${shelf} and pick ${kinds.length>1?some(kinds.map(k=>plans[k].name)):`${plans[k].name}  ·  ${cost(k)}`}`}
}
const yards=['woodyard','fishery']
function give(t,folk,stock){
 const free=slotsOf(t.done,folk).find(s=>s.has.length<s.most),idle=folk.find(q=>!q.j&&!q.kid),first=q=>q.n.split(' ')[0]
 if(!free)return build(t.grade>0?['woodyard','fishery','garden']:yards,t,stock)
 return {hint:`${idle?`${first(idle)} has no work. `:''}Press ${key('G')}, open People, pick ${idle?first(idle):'somebody'} and choose ${plans[free.b.kind]?.name||'the yard'}`,at:idle}
}
const {ceil,floor,max}=Math
export function arrivals(h,d,t,now){
 const o=nextSettlers(h,d,t,now)
 const when=at=>{const sec=max(5,ceil((at-now)/5)*5);return sec<60?sec+' s':floor(sec/60)+' min'+(sec%60?' '+sec%60+' s':'')}
 if(o.aboard)return o.aboard+(o.aboard===1?' settler':' settlers')+' coming ashore in '+when(o.in)+'.'
 if(o.need==='grade')return grades[h.grade+1]?'Full. Finish the list for '+grades[h.grade+1].name+' to make room.':'Every place in town is taken.'
 if(o.need==='beds')return 'No spare beds. A cabin sleeps two.'
 if(o.need==='food')return 'Waiting for food. Put '+o.short+' more '+(o.short===1?'ration':'rations')+' in the store.'
 if(o.need==='mood')return 'Waiting for better news. Grant a wish or call a feast.'
 if(o.need==='busy')return 'The next boat waits until the shore is clear.'
 const who=o.seats===1?'One settler':o.seats+' settlers'
 if(!d.folk.length&&o.in==null)return 'The first boat leaves in '+when(o.at)+' with '+who.toLowerCase()+'.'
 return who+(o.in==null?' due to set out in '+when(o.at):' due in about '+when(o.in))+'. '+(o.seats===1&&t.beds-d.folk.length===1&&grades[h.grade].most>d.folk.length+1?'Another bed could bring a second.':'Keep a ration for each person here.')
}

export function townSteps(h,d,t,stock=null,time=0){
 const folk=d.folk||[];t={...t,grade:h.grade}
 const next=grades[h.grade+1];if(!next)return null
 let list
 if(h.grade===0){
  const yard=slotsOf(t.done,folk).length>0,cabin=t.count('cabin')>0,store=t.count('store')>0
  const handCottage=cabin&&t.done.some(b=>b.kind==='room'&&(b.beds>0||b.ownBeds>0))&&!t.done.some(b=>b.kind==='cabin')
  list=[
   {id:'store',text:'Build a storeyard',done:store,how:()=>build(['store'],t,stock)},
   {id:'folk',text:'Welcome the first settlers',done:folk.length>0,how:()=>({hint:arrivals(h,d,t,time),boat:!!d.boat})},
   {id:'cabin',text:handCottage?'Build a cottage, so that more can stay':'Build a cabin or cottage, so that more can stay',done:cabin,how:()=>build(['cabin'],t,stock)},
   {id:'yard',text:'Build a yard for them to work in',done:yard,how:()=>build(yards,t,stock)},
   {id:'work',text:'Give a settler work there',done:t.working>0,how:()=>folk.length?give(t,folk,stock):{hint:'As soon as somebody has arrived'}}
  ]
 }else list=goalsOf(t,h.grade).map(o=>({id:o.id,kind:o.kind,text:o.text+(o.of>1&&!o.ok?`  ·  ${o.n} of ${o.of}`:''),done:o.ok,how:()=>
  o.kind?build([o.kind],t,stock):
  o.id==='food'?build(['fishery','garden'],t,stock):
  o.id==='roofs'?build(['cabin'],t,stock):
  /^folk/.test(o.id)?t.beds<=t.folk&&!(d.boat?.k==='settlers'&&d.boat.in>time)?build(['cabin'],t,stock):{hint:arrivals(h,d,t,time)}:
  /^(jobs|work)/.test(o.id)?give(t,folk,stock):
  /^wishes/.test(o.id)?{hint:`Press ${key('G')} and open People to see what each of them wishes for`}:
  /^food/.test(o.id)?{hint:slotsOf(t.done,folk).some(s=>s.job==='fisher'||s.job==='grower')?'Fishers and growers fill it. You can put food in yourself':'Somebody has to bring it in. Build a fishing stage or a garden'}:{hint:''}}))
 const now=list.findIndex(o=>!o.done),how=now<0?null:list[now].how()
 const action=now<0?null:townGoalAction(list[now],h,d,t,stock)
 return {title:`${h.name}  ·  ${next.name==='Landing'?'First steps':'To become a '+next.name.toLowerCase()}`,list,now,hint:how?.hint||'',at:how?.at||null,boat:!!how?.boat,left:list.filter(o=>!o.done).length,action}
}
export const stepsHTML=(s,note='')=>`<ol class="steps">${s.list.map((o,i)=>`<li class="${o.done?'done':i===s.now?'now':''}">${o.text}${i===s.now&&s.hint?`<small>${s.hint}</small>`:''}</li>`).join('')}</ol>${note?`<small>${note}</small>`:''}`

// The stewards count children at half a ration. Use the same estimate
// at the sending end of a route as in the receiving town.
export function rationsLeft(h,d,now,kitchen){
 const food=Math.floor(h.stock.food),n=d.folk.length+(d.kids?.length||0)*.5
 const daily=dietOf(n,h.grade,kitchen&&d.table?.bread>now-DAY),days=daily?food/daily:Infinity
 const time=!n?'':days<1?'under a day':days<2?'1 day':Math.floor(days)+' days'
 return {daily,days,line:food+(food===1?' ration':' rations')+(time?' · '+time:'')}
}

// A garden with nobody tending it buys no time. A working town can
// ride out a smaller reserve, but should see the next basket coming.
export function foodWarning(h,d,t,w){
 const {days,line}=rationsLeft(h,d,w.time,t.count('kitchen'))
 if(days>=1)return ''
 const slots=slotsOf(t.done,d.folk),food=slots.filter(s=>feeds(s,w))
 const working=food.some(s=>s.has.length)
 if(working&&days>=.5)return ''
 const stock=h.stock.food?line:'No food in store'
 if(working||d.folk.some(q=>q.rations&&q.p))return stock+'. '+foodOutlook(slots,d.folk,w)
 if(food.length)return stock+'. Assign a '+food[0].job+' in Work.'
 return stock+'. '+(h.grade&&!frozenFields(w)?'Build a garden or bring food.':'Bring food to the store.')
}
const feeds=({job,b},w)=>(job==='fisher'||job==='grower'&&!frozenFields(w))&&['','food'].includes(madeAt(b))

// Only time a delivery once somebody is walking to the store. A basket
// of fish can also be going to the drying rack.
export function foodOutlook(slots,folk,w){
 let open=0,next=Infinity,ripe=Infinity
 for(const q of folk)if(q.rations&&q.p&&q.v>0&&!q.held)next=Math.min(next,q.at+lengthOf(q.p)/q.v+1.1-w.time)
 for(const slot of slots){
  if(!feeds(slot,w))continue
  const {b,has,most}=slot
  open+=max(0,most-has.length)
  if(has.length&&b.crop?.at&&!b.crop.pause)ripe=Math.min(ripe,b.crop.at+b.crop.of-w.time)
 }
 const wait=t=>t<60?max(5,ceil(t/5)*5)+' s':ceil(t/60)+' min'
 const news=next<Infinity?'Delivery in about '+wait(next)+'.':ripe<=0?'Ready to harvest.':ripe<Infinity?'Harvest ready in '+wait(ripe)+'.':'No rations on the way.'
 return news+(open?' '+open+' open food '+(open===1?'job':'jobs')+' in Work.':'')
}
