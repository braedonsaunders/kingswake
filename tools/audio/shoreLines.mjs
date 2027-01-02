// Pass the existing script collector. Offers and family stories use the
// speaker's own key. Discoveries and outcomes use the ordinary narrator.
import {shoreStories} from '../../shared/shoreMemories.js'
import {shoreTalk} from '../../shared/shoreTalk.js'
import {keeperOf} from '../../shared/keepers.js'
import {resolvePerson} from '../../shared/jobs.js'

export function shoreLines(add){
 for(const {id,giver,offer,steps} of shoreStories){
  const name=resolvePerson(giver).name
  add(id+'.offer',offer,name,name)
  for(const [i,s] of steps.entries()){
   add(id+'.read'+(i+1),s.text,'narrator')
   for(const [j,o] of (s.options||[]).entries())add(id+'.end'+(j+1),o.after,'narrator')
  }
 }
 for(const [town,voice,,text] of shoreTalk){
  const inn=voice==='inn-'+town
  const key=inn?'inn':voice.toLowerCase().replaceAll(' ','-')
  add('shore.family.'+town+'.'+key,text,inn?keeperOf(town).name:voice,voice)
 }
}
