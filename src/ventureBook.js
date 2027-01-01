import {dueDate,ventures,statement,terms} from '../shared/ventures.js'
import {lakeDay} from '../shared/season.js'
import {barKeys} from '../shared/banking.js'
import {valuables} from '../shared/goods.js'

const drawings={
 mill:'<circle cx="50" cy="39" r="28"/><circle cx="50" cy="39" r="6"/>'+Array.from({length:8},(_,i)=>'<path transform="rotate('+45*i+' 50 39)" d="M50 33V6h10m-5 4v6"/>').join('')+'<path d="M14 69l14 3 14-3 14 3 14-3 14 3"/>',
 yard:'<path d="M11 66h78M23 66V13l47 10H26m5 1 26-3-34 27m40-25v11l-6 5 6 4 6-4m-36 5h55L77 57H44L33 44m15 14v8m23-8v8"/>',
 voyage:'<path d="M14 52h74l-14 12H29L14 52m34-2V9l16 4-16 5m-6 2L21 45h21zm13 3v22h22zM12 71l14-3 14 3 14-3 14 3 14-3"/>'
}
function seal(id,k){
 const color=k==='goldBar'?'#f3c36e':'#c6e0f4'
 return '<svg viewBox="0 0 100 82" stroke="'+color+'" fill="none" stroke-linejoin="round" stroke-linecap="round" stroke-width="3"><circle cx="50" cy="41" r="39" stroke-width="1" opacity=".5"/>'+drawings[id]+'</svg>'
}
const row=(name,value)=>({name,value})
const silver=n=>n+' silver'
function offer(v,id,k,p,s,w){
 const t=terms(v,k),o=p.bank?.offer,bar=valuables[k].name
 const confirm=o?.id===id&&o.k===k&&o.branch===s.id&&o.until>w.time
 const stats=[row('Stake','1 '+bar+' · '+silver(t.stake)),
  row(v.chance+'% chance',silver(t.rich)),row((100-v.chance)+'% chance',silver(t.wet)),
  row('Most you can lose',silver(t.stake-t.wet))]
 if(t.weekly)stats.push(row('Included weekly',silver(t.weekly)+' × 3'))
 stats.push(row('Due while playing',dueDate(w,lakeDay*v.days)))
 return {id:id+'-'+k,venture:id,key:k,art:seal(id,k),name:v.name,limit:1,
  grade:v.risk+' risk · '+v.days+(v.days===1?' lake day':' lake days'),badge:v.risk+' · '+bar,
  operation:confirm?'invest':'consider',quoteId:confirm?o.ticket:null,
  disabled:p.goods[k]?'':'Bring a '+bar,stats,text:v.offer+' Time stops when you leave.',
  actions:{buy:confirm?'Confirm · 1 '+bar:'Review stake',sell:false}}
}
function position(v,id,r,w){
 const {left,next,due}=statement(v,r),bar=valuables[r.k].name
 const ready=!left||due>0
 const stats=[row('Staked','1 '+bar)]
 if(left){
  stats.push(row('Final account',dueDate(w,left)))
  if(v.weekly)stats.push(row('Next payment',dueDate(w,next)))
  stats.push(row('Time to next payment',next<60?next+' s':next<3600?Math.ceil(next/60)+' min':Math.ceil(next/360)/10+' h'))
 }
 if(ready)stats.push(row('Pay into account',silver(due)))
 return {id:id+'-'+r.k,venture:id,key:r.k,art:seal(id,r.k),name:v.name,limit:1,
  grade:left?'At work':'Final account',badge:ready?silver(due):dueDate(w,next),
  operation:'collect',quoteId:r.ticket,disabled:ready?'':'Due '+dueDate(w,next),stats,
  text:left?v.offer+' Time stops when you leave.':r.success?v.rich:v.wet,
  actions:{buy:due?'Collect '+silver(due):'Close account',sell:false}}
}
export function ventureEntries(groups,s,p,w){
 const items=[]
 for(const [id,v] of Object.entries(ventures)){
  const r=p.bank?.positions?.[id]
  if(r)items.push(position(v,id,r,w))
  else for(const k of barKeys)items.push(offer(v,id,k,p,s,w))
 }
 groups.set('Ventures',items)
}
