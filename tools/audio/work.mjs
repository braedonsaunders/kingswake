import {loadAtlas} from '../../server/atlas.js'
import {district} from '../../shared/streets.js'
import {counterPeople,counterTrade} from '../../src/counterPeople.js'
import {resident} from '../../shared/regard.js'
import {cast as residents} from '../../shared/cast.js'
import {workLines} from '../../shared/workTalk.js'
import {tales} from '../../shared/officers.js'
import {officerVoice} from '../../shared/officerTalk.js'

// Resolve the roster once for the release tools. Never load terrain in a
// conversation or derive a voice from a shop's regional pack.
let roster
function* company(){
 const atlas=loadAtlas()
 for(const port of atlas.ports){
  const town=port.id,d=district(atlas,port)
  for(const [role,o] of Object.entries(residents[town])){
   yield {id:town+'-'+role,name:o.name,town,kind:role,people:resident(town,role),hello:o.lines.again[0]}
  }
  for(const {shop:s} of d.shops)for(const c of s.counters){
   yield {id:s.id+'-'+c.role,name:c.keeper.name,town,kind:counterTrade(s,c),people:counterPeople(d,c)}
  }
 }
 for(const [people,list] of Object.entries(tales))for(const [i,[name]] of list.entries()){
  yield {id:people+'-'+i,people,name:officerVoice({people,name}),kind:'crew'}
 }
 yield {id:'fen',people:'human',name:officerVoice({origin:'Chain'}),kind:'crew'}
}
export function* workScript(){
 for(const {id,name,town,kind,people,hello} of roster??=[...company()]){
  if(hello)yield [id+'.welcome',hello,name,people]
  for(const [key,exchange] of workLines(people,town,kind)){
   for(let j=1;j<exchange.length;j+=2)yield [id+'.'+key+j,exchange[j],name,people]
  }
 }
}
