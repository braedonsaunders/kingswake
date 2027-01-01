import test from 'node:test'
import assert from 'node:assert/strict'
import {restoreStanding} from '../server/oldLake.js'
import {readJob} from '../shared/jobs.js'

// Saved reply sequences from 3defa22c. Every proper prefix except the
// empty one was a possible open page. The original first reply is included.
const endings={
 bowls:{"0000":"A quiet table","0001":"A breakfast crew","010":"Nine living names","0110":"A quiet table","0111":"A breakfast crew"},
 coals:{"00":"A tent of socks","01":"One match to spare"},
 toll:{"000":"Lookout","001":"An honest ache","10":"A private language","1100":"Lookout","1101":"An honest ache"},
 map:{"0000":"The last crossing","0001":"Home by water","01":"A handrail in fog"},
 oak:{"00":"A divided shade","01":"A third claim","10":"A fair day’s shadow","11":"A living deed"},
 veil:{"000":"A feather bed","001":"Midnight bakery"},
 thorn:{"00":"An open gate","010":"His lordship’s witness","011":"Loose feathers","02":"The bucket line"},
 cairn:{"000":"A bar of silence","0010":"Six ounces of treason","0011":"A human voice","010":"Six ounces of treason","011":"A human voice","020":"A bar of silence","0210":"Six ounces of treason","0211":"A human voice"},
 elm:{"000":"A road in plain sight","001":"The judge walks home","10":"A road in plain sight","11":"The judge walks home"},
 lamp:{"00":"A fleet of moths","010":"Night watch","011":"A new constellation"},
 saint:{"000":"Here lies a hungry soul","001":"Bread for the living"},
 salt:{"00":"The fourteenth day","01":"A saltwater chicken","02":"First hatch"},
 kiln:{"000":"An expensive quiet","001":"A hundred roofs"},
 rook:{"000":"First in line","001":"Ladies of the hunt","10":"Paid in full","110":"First in line","111":"Ladies of the hunt"},
 white:{"000":"The pilgrims’ reel","001":"A shorter pilgrimage"},
 crown:{"000":"The Tuesday line","001":"A fashionable cut","002":"A ferry to the hatch","100":"The Tuesday line","101":"A fashionable cut","102":"A ferry to the hatch"},
 bell:{"000":"A single clear note","001":"The silent toast","01":"A very wet recount"},
 pine:{"000":"A roof in bad weather","001":"A better joint"},
 tarn:{"000":"A pair for life","001":"While the paint dries"},
 drift:{"000":"Ninety turns","001":"An able seaman","01":"A second shadow"},
 ash:{"000":"A herd returns","001":"The hundred and first"},
 hook:{"00":"The seventh shoal","1":"A small profit"},
 ache:{"0":"The single-handed knot","10":"Left handed"},
 snow:{"0":"A fair share","10":"Property of Grey"},
 charcoal:{"00":"A pair of mittens","1":"Spoils"},
 soundings:{"00000":"Soup by the fathom","00001":"Three shares","0001":"The dinner knock","010":"Soup by the fathom","011":"Three shares"},
 star:{"000":"A hundred names","010":"A floating school","011":"A family of pilots"},
 beacon:{"000":"A wing against the glass","001":"A letter in blue"},
}
test('old journals resume on every open page and keep each ending',()=>{
 const rename={'One match to spare':'One flint to spare','A very wet recount':'A very wet encore'}
 let open=0,done=0
 for(const [key,paths] of Object.entries(endings)){
  const id=['cairn','crown'].includes(key)?key:'town-'+key
  const prefixes=new Set()
  for(const [digits,ending] of Object.entries(paths)){
   const path=Array.from(digits,Number)
   const p={quests:{done:{[key]:path}}}
   restoreStanding({people:{p},w:{}})
   assert.equal(readJob(id,p.jobs).end,rename[ending]||ending,id+' '+digits)
   ++done
   for(let i=1;i<digits.length;i++)prefixes.add(digits.slice(0,i))
  }
  for(const prefix of prefixes){
   const path=Array.from(prefix,Number)
   const p={quests:{open:{[key]:{path}},track:key}}
   restoreStanding({people:{p},w:{}})
   assert.equal(p.jobs.track,id)
   const options=readJob(id,p.jobs).step.options
   const replies=Object.keys(paths).filter(d=>d.startsWith(prefix)).map(d=>d[prefix.length])
   assert.equal(options.length,new Set(replies).size,id+' '+prefix)
   ++open
  }
 }
 assert.deepEqual([open,done],[70,90])
})
