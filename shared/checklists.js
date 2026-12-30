// Next-step checklists for first light, a town's needs, and a building's materials.
// Each item resolves to a concrete one-press action: show it on the map or open
// the page where it gets done.
import {roleOf} from './works.js'
import {plans,goods} from './rules.js'
import {slotsOf,isKind,wants} from './holds.js'

const {max,floor}=Math
export const materialWord=k=>({wood:'timber',ore:'iron',gold:'crowns',food:'food',stone:'stone'}[k]||goods[k]?.toLowerCase()||k)
export const materialTitle=k=>({wood:'Timber',ore:'Iron',gold:'Crowns',food:'Food',stone:'Stone'}[k]||goods[k]||k)

// Exact material breakdown and next one-press action for an unfinished building.
export function buildingNeeds(b,stock=null){
 const cost=b?.cost||plans[b?.kind]?.cost||{},paid=b?.paid||{},rows=[]
 for(const [key,need] of Object.entries(cost)){
  const put=paid[key]||0,left=max(0,need-put),have=stock?floor(stock[key]||0):null
  const short=have==null?(b?.short===key?left:0):max(0,left-have)
  rows.push({key,name:materialTitle(key),word:materialWord(key),need,paid:put,left,have,short,done:left<=0})
 }
 const leftTotal=rows.reduce((s,r)=>s+r.left,0)
 const missingRow=rows.find(r=>r.short>0)||(stock?null:b?.short&&rows.find(r=>r.key===b.short&&r.left>0))
 const shortKey=missingRow?missingRow.key:''
 const summary=rows.map(r=>`${r.name} ${r.paid}/${r.need}`).join(' · ')
 const shortParts=rows.filter(r=>r.short>0).map(r=>`${r.short} ${r.word}`)
 const missingText=shortParts.length?'Short '+shortParts.join(', '):''
 const label=plans[b?.kind]?.name||'Site'
 const action=shortKey
  ?{op:'material',key:shortKey,buildId:b.id,label:'Find '+materialWord(shortKey)}
  :{op:'map',x:b.x,z:b.z,name:label,buildId:b.id,kindName:'Building site',label:'Show site on map'}
 return {rows,leftTotal,ready:!shortKey&&leftTotal>0,shortKey,summary,missingText,action}
}

// One-press action for First light onboarding steps.
export function firstLightAction({step,west,aboard,onDryGround,osric,shipSide,helm,destination,clearing}){
 if(step===0){
  const at=osric||{x:0,z:0}
  return {op:'map',x:at.x,z:at.z,key:'h.west',name:'Osric Grey · West Reach',kindName:'West Reach',label:'Show West Reach on map'}
 }
 if(step===1){
  if(onDryGround)return {op:'build',kind:'camp',label:'Place founding fire'}
  const to=clearing||destination
  if(to)return {op:'map',x:to.x,z:to.z,name:to.name||'Empty shore',kindName:'Landing',label:'Show shore on map'}
  if(aboard&&helm)return {op:'map',x:helm.x,z:helm.z,name:'Chart',label:'Open map'}
  if(west&&shipSide)return {op:'map',x:shipSide.x,z:shipSide.z,key:'h.west',name:'West Reach pier',label:'Show pier on map'}
  return {op:'map',label:'Open map'}
 }
 return null
}

// Put work we can pay for today ahead of wishes that need a different home.
export function nextWish(h,folk,stock){
 const pending=folk.filter(q=>!q.g)
 return pending.find(q=>{
  const kind=wants[q.w]?.needs
  if(!kind||!stock||(roleOf({kind})?.grade||0)>h.grade||kind==='lamp'&&!q.h)return false
  return Object.entries(plans[kind].cost).every(([k,n])=>(stock[k]||0)>=n)
 })||pending[0]
}

// Resolve a single unfinished town goal or first-steps item into a one-press action.
const YARDS=['woodyard','fishery']
export function townGoalAction(goal,h,d,t,stock=null){
 if(!goal||goal.ok||goal.done)return null
 const folk=d?.folk||[],id=goal.id||''
 const pickBuild=kinds=>{
  const site=(t?.builds||[]).find(b=>!b.done&&kinds.some(k=>isKind(b,k)))
  if(site){
   const needs=buildingNeeds(site,stock)
   return needs.shortKey?needs.action:{op:'map',x:site.x,z:site.z,name:plans[site.kind].name,buildId:site.id,kindName:'Being built',label:'Show site on map'}
  }
  const k=kinds[0]
  return {op:'build',kind:k,hold:h.id,label:'Build '+plans[k].name.toLowerCase()}
 }
 if(goal.kind)return pickBuild([goal.kind])
 if(id==='store')return pickBuild(['store'])
 if(id==='cabin'||id==='roofs')return pickBuild(['cabin'])
 if(id==='yard')return pickBuild(YARDS)
 if(id==='food')return pickBuild(['fishery','garden'])
 if(id==='folk'||/^folk/.test(id)){
  if(id==='folk'){
   if(d?.boat&&!d.boat.ok)return {op:'map',x:h.x,z:h.z,name:h.name,kindName:'Landing',label:'Show shore on map'}
   return {op:'book',hold:h.id,tab:'town',label:'Open Town Book'}
  }
  if((t?.beds||0)<=(t?.folk||0))return pickBuild(['cabin'])
  if((t?.stock?.food||0)<max(1,t?.folk||0))return {op:'book',hold:h.id,tab:'stores',label:'Open Stores'}
  return {op:'book',hold:h.id,tab:'town',label:'Open Town Book'}
 }
 if(/^(jobs|work)/.test(id)){
  const free=slotsOf(t?.done||[],folk).find(s=>s.has.length<s.most)
  if(!free)return pickBuild(h.grade>0?['woodyard','fishery','garden']:YARDS)
  const idle=folk.find(q=>!q.j&&!q.kid)
  return {op:'book',hold:h.id,tab:'folk',focus:idle?.id||0,label:'Assign in People'}
 }
 if(/^wishes/.test(id)){
  const who=nextWish(h,folk,stock)
  return {op:'book',hold:h.id,tab:'folk',focus:who?.id||0,label:'See wishes'}
 }
 if(/^food\d/.test(id)){
  const hasFoodYard=slotsOf(t?.done||[],folk).some(s=>s.job==='fisher'||s.job==='grower')
  return hasFoodYard?{op:'book',hold:h.id,tab:'stores',label:'Open Stores'}:pickBuild(['fishery','garden'])
 }
 return {op:'book',hold:h.id,tab:'town',label:'Open Town Book'}
}
