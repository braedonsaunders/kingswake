import test from 'node:test'
import assert from 'node:assert/strict'
import {loadAtlas} from '../server/atlas.js'
import {cast} from '../shared/cast.js'
import {resident} from '../shared/regard.js'
import {peoples,settled} from '../shared/peoples.js'
import {calendar,yearStartFor} from '../shared/season.js'
import {weatherAt} from '../shared/skies.js'
import {district} from '../shared/streets.js'
import {workTalk,workLines} from '../shared/workTalk.js'
import {officerVoice} from '../shared/officerTalk.js'
import {tales} from '../shared/officers.js'
import {createJobs} from '../src/jobs.js'
import {counterPeople,counterTrade} from '../src/counterPeople.js'
import {lineKey} from '../src/soundbank.js'
import {script,unspoken} from '../tools/audio/script.mjs'

const lines=new Map(script().map(o=>[o.key,o]))
const atlas=loadAtlas()
const game=(people='human',time=620)=>({w:{time},p:{look:{people},jobs:{done:{}}},walker:{x:0,z:0}})
function check(name,text){
 const page=lines.get(lineKey(text,name))
 assert.ok(page,name+' missing '+text)
 assert.equal(page.clips[0].who,name)
 if(page.id.startsWith('ask.'))assert.ok(unspoken.test(page.id),page.id)
}
test('the dialogue pages belong to the resident, keeper or officer who speaks them',()=>{
 let residents=0,keepers=0,crew=0
 const questions=new Set()
 function all(name,people,town,kind){
  const q=workLines(people,town,kind)
  for(const [,pair] of q)for(let i=1;i<pair.length;i+=2)check(name,pair[i])
 }
 for(const port of atlas.ports){
  const d=district(atlas,port)
  for(const [role,o] of Object.entries(cast[port.id])){
   residents++
   const g=game()
   let offered,back=false
   const ui=createJobs(g,{converse:(_,mark)=>offered=mark})
   ui.ask(port.id,role,{},()=>back=true)
   const {nodes,voice}=offered.talk
   questions.add(nodes.first.choices.find(c=>c.to==='ask-work').say)
   assert.equal(voice,o.name)
   check(voice,nodes.first.text)
   assert.ok(nodes.first.choices.every(c=>c.more||nodes[c.to]))
   offered.pick(nodes.first.choices.find(c=>c.more))
   assert.ok(back)
   all(o.name,resident(port.id,role),port.id,role)
  }
  for(const {shop} of d.shops)for(const c of shop.counters){
   keepers++
   const {name,lines}=c.keeper
   const kind=counterTrade(shop,c),people=counterPeople(d,c)
   if(shop.kind==='general')assert.equal(kind,c.role===2?'herbs':'general')
   if(shop.kind==='market')assert.equal(kind,'fish')
   const [question]=workLines(people,port.id,kind).get('work')
   assert.ok(question)
   all(name,people,port.id,kind)
   for(const text of lines)check(name,text)
  }
 }
 for(const [people,list] of Object.entries(tales))for(const [name] of list){
  crew++
  all(officerVoice({name,people}),people,null,'crew')
 }
 all(officerVoice({origin:'Chain'}),'human',null,'crew')
 assert.equal(questions.size,54)
 assert.deepEqual([residents,keepers,crew],[54,110,42])
})
test('all 28 meetings have an answer and a follow-up, including after a past deed',()=>{
 const distinct=new Set()
 for(const host of Object.keys(peoples))for(const visitor of settled){
  const g=game(visitor),speak=()=>workTalk(g,host,'keeper','west','charts')
  const key='ask-'+visitor,q=speak()
  const reply=q.nodes[key]
  assert.ok(q.choices.some(c=>c.to===key))
  assert.ok(q.nodes[reply.choices[0].to].text)
  distinct.add(reply.text)
  assert.ok(!q.nodes['ask-news'])
  g.p.jobs.done['town-bowls']=1
  assert.ok(speak().nodes['ask-news'])
  assert.ok(workTalk(g,host,'mate',null,'crew').nodes['ask-news'])
 }
 assert.equal(distinct.size,28)
})
test('weather, working hours and the saved date all reach the conversation',()=>{
 const g=game(),ask=key=>assert.ok(workTalk(g,'vesk','reed','veil').nodes['ask-'+key],key)
 for(const [x,h] of [[120,'morning'],[1250,'late'],[600,null]]){
  g.w.time=x
  for(let i=0;i<100&&(weatherAt(g.w.time,0,0).storm>.35||weatherAt(g.w.time,0,0).rain>.3);i++)g.w.time+=2400
  if(h)ask(h)
  else for(const m of [1,4,7,10]){
   g.w.yearStart=yearStartFor(g.w.time,m)
   ask(calendar(g.w).season)
  }
 }
 for(let i=0;i<10000;i++){
  g.w.time=i*10
  if(weatherAt(g.w.time,0,0).rain>.3){ask('wet');return}
 }
 assert.fail('could not find a wet day')
})
