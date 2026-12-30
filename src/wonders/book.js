import {calendar} from '../../shared/season.js'
import {oddThings} from '../../shared/wonders.js'
import {siteById,visited} from '../../shared/sites.js'

export const found=(p,s)=>visited(p,s)||p?.oddDays?.some(([id])=>id===s.id)
export function oddPage(p,w){
 const days=new Map(p.oddDays)
 let ink='',blank=''
 // Old saves know that we went, but not when. Never put a false date
 // beside a memory. The next visit will give it a day.
 for(const id of oddThings.keys()){
  const s=siteById.get(id)
  if(s?.gone||!s&&!id.startsWith('road.'))continue
  if(!days.has(id)&&s&&visited(p,s))days.set(id,null)
  if(!days.has(id))blank+='<div class="lb-row" aria-hidden="true">&nbsp;</div>'
 }
 for(const [id,time] of days){
  const entry=oddThings.get(id),s=siteById.get(id)
  if(!entry||s?.gone)continue
  const date=time==null?null:calendar({time,yearStart:w.yearStart})
  const mark=s&&!s.drift,tag=mark?'button':'div'
  ink+='<'+tag+' class="lb-row been"'+(mark?' data-lb="see/s.'+id+'"':'')+'><i>'+entry.line+'</i><span>'+(date?date.day+' '+date.name:'Earlier')+'</span></'+tag+'>'
 }
 return ink+blank
}
