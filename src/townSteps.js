// What to do next in a town, as a list with ticks. The first one says it a step at
// a time, for somebody who has never done it: what to build, what to press, and who
// is still waiting for work. Later on it is what the place needs to grow.
import {goalsOf,grades,slotsOf,isKind} from '../shared/holds.js'
import {roleOf,groups} from '../shared/works.js'
import {plans} from '../shared/rules.js'
const key=k=>`<kbd>${k}</kbd>`,low=s=>s[0].toLowerCase()+s.slice(1)
const some=n=>n.length<2?n.join(''):n.slice(0,-1).join(', ')+' or '+n.at(-1)
const cost=k=>Object.entries(plans[k].cost).map(([g,n])=>n+' '+({wood:'timber',ore:'iron',gold:'crowns'}[g]||g)).join(', ')

// What to press for one of them. b is the plan of it, if there is one already.
function build(kinds,t){
 const b=t.builds.find(b=>!b.done&&kinds.some(k=>isKind(b,k)))
 if(b)return {hint:b.short?`Bring ${low(b.short)} to the ${plans[b.kind].name.toLowerCase()}`:`${t.folk?'The settlers are building it. Help them with the mallet':'Take the mallet and hold it to the plan'}  ·  ${b.count||0} of ${b.total}`,at:b}
 const k=kinds[0],shelf=groups[roleOf(k)?.group||'home']
 return {hint:`Press ${key('B')}, open ${shelf} and pick ${kinds.length>1?some(kinds.map(k=>plans[k].name)):`${plans[k].name}  ·  ${cost(k)}`}`}
}
const yards=['woodyard','fishery']
function give(t,folk){
 const free=slotsOf(t.done,folk).find(s=>s.has.length<s.most),idle=folk.find(q=>!q.j&&!q.kid),first=q=>q.n.split(' ')[0]
 if(!free)return build(t.grade>0?['woodyard','fishery','garden']:yards,t)
 return {hint:`${idle?`${first(idle)} has no work. `:''}Press ${key('G')}, open People, pick ${idle?first(idle):'somebody'} and choose ${plans[free.b.kind]?.name||'the yard'}`,at:idle}
}
const people=t=>t.beds<=t.folk?build(['cabin'],t):t.stock.food<Math.max(1,t.folk)?{hint:'Nobody sails to a place without food. Put some in the storeyard'}:{hint:'There is a bed and there is food. A boat will come by itself'}

export function townSteps(h,d,t){
 const folk=d.folk||[];t={...t,grade:h.grade}
 const next=grades[h.grade+1];if(!next)return null
 let list
 if(h.grade===0){
  const yard=slotsOf(t.done,folk).length>0,cabin=t.count('cabin')>0,store=t.count('store')>0
  const handCottage=cabin&&t.done.some(b=>b.kind==='room'&&(b.beds>0||b.ownBeds>0))&&!t.done.some(b=>b.kind==='cabin')
  list=[
   {id:'store',text:'Build a storeyard',done:store,how:()=>build(['store'],t)},
   {id:'folk',text:'Welcome the first settlers',done:folk.length>0,how:()=>d.boat&&!d.boat.ok?{hint:'Their boat is coming in. Follow the diamond',boat:true}:{hint:'They have seen the smoke. Their boat comes by itself'}},
   {id:'cabin',text:handCottage?'Build a cottage, so that more can stay':'Build a cabin or cottage, so that more can stay',done:cabin,how:()=>build(['cabin'],t)},
   {id:'yard',text:'Build a yard for them to work in',done:yard,how:()=>build(yards,t)},
   {id:'work',text:'Give a settler work there',done:t.working>0,how:()=>folk.length?give(t,folk):{hint:'As soon as somebody has arrived'}}
  ]
 }else list=goalsOf(t,h.grade).map(o=>({id:o.id,text:o.text+(o.of>1&&!o.ok?`  ·  ${o.n} of ${o.of}`:''),done:o.ok,how:()=>
  o.kind?build([o.kind],t):
  o.id==='food'?build(['fishery','garden'],t):
  o.id==='roofs'?build(['cabin'],t):
  /^folk/.test(o.id)?people(t):
  /^(jobs|work)/.test(o.id)?give(t,folk):
  /^wishes/.test(o.id)?{hint:`Press ${key('G')} and open People to see what each of them wishes for`}:
  /^food/.test(o.id)?{hint:slotsOf(t.done,folk).some(s=>s.job==='fisher'||s.job==='grower')?'Fishers and growers fill it. You can put food in yourself':'Somebody has to bring it in. Build a fishing stage or a garden'}:{hint:''}}))
 const now=list.findIndex(o=>!o.done),how=now<0?null:list[now].how()
 return {title:`${h.name}  ·  ${next.name==='Landing'?'First steps':'To become a '+next.name.toLowerCase()}`,list,now,hint:how?.hint||'',at:how?.at||null,boat:!!how?.boat,left:list.filter(o=>!o.done).length}
}
export const stepsHTML=(s,note='')=>`<ol class="steps">${s.list.map((o,i)=>`<li class="${o.done?'done':i===s.now?'now':''}">${o.text}${i===s.now&&s.hint?`<small>${s.hint}</small>`:''}</li>`).join('')}</ol>${note?`<small>${note}</small>`:''}`
