import {calendar} from '../../shared/season.js'
import {oddThings} from '../../shared/wonders.js'
import {siteById,visited} from '../../shared/sites.js'

export const found=(p,s)=>visited(p,s)||p?.oddDays?.some(([id])=>id===s.id)
export function oddPage(p,w){
 const days=new Map(p.oddDays)
 let ink=''
 for(const [id,time] of days){
  const entry=oddThings.get(id),s=siteById.get(id)
  if(!entry)continue
  const date=calendar({time,yearStart:w.yearStart})
  const mark=s&&!s.drift,tag=mark?'button':'div'
  ink+='<'+tag+' class="lb-row been"'+(mark?' data-lb="see/s.'+id+'"':'')+'><i>'+entry.line+'</i><span>'+date.day+' '+date.name+'</span></'+tag+'>'
 }
 return ink?'<h3>Odd things seen</h3>'+ink:''
}
