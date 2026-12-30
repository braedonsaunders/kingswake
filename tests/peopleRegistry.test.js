import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {makePeople} from '../src/peopleRegistry.js'
import {workerKey} from '../shared/citizens.js'
import {gearReply,peopleScript,tryOnReply} from '../shared/peopleTalk.js'
import {vessel} from '../shared/navy.js'
import {crewCast} from '../shared/crewCalls.js'
import {script} from '../tools/audio/script.mjs'
import {lineKey} from '../src/soundbank.js'

const here={x:0,y:0,z:0,yaw:0}
function fixture(){
 const events=[],words=[],g={p:{id:1,hp:100},walker:here,w:{time:615,province:{}},clock:10,mode:'play',
  sound:{words(text,o){words.push({text,...o});return true}}}
 const api=g.people=makePeople(g,{send:(k,o)=>events.push([k,o]),note:text=>words.push({text})})
 return {g,api,events,words}
}

test('each deckhand keeps one voice and identity through orders and a change of watch',()=>{
 const {g,api,events}=fixture()
 const s=g.p.ship=vessel(1,{x:0,z:0,yaw:0,id:'west'})
 const w={group:{position:{x:0,y:0,z:-2.48},visible:true},index:0,last:{job:'cook'}}
 api.crew={id:s.id,folk:[w],division:true}
 const gun={shown:true,talk:{ship:s.id,x:0,y:0,z:-2.5,seed:1,activity:'gunner'},greet(){}}
 g.towns={throng:{closePeople:[gun]}}
 g.mode='nav';g.walker=null;g.aside=show=>show()
 let mark
 g.converse=(_,m)=>mark=m
 g.resume=()=>{g.navPaused=false}
 let picked
 const remove=api.action({label:'Equip',when:p=>p.ship===s.id,open:p=>picked=p})
 assert.equal(api.offer(here,2),undefined)
 const heard=new Set()
 for(let i=0;i<9;i++){
  w.index=i
  const offer=api.offer(here,s.id)
  assert.equal(offer.person.id,'ship/1/'+i)
  offer.go()
  assert.equal(mark.talk.voice,crewCast[i%crewCast.length])
  const {first,orders}=mark.talk.nodes
  assert.ok(first.text&&!heard.has(first.text))
  heard.add(first.text)
  assert.ok(mark.pick(first.choices.find(c=>c.say==='Equip')))
  assert.equal(picked.index,i)
  assert.equal(picked.ship,s.id)
  assert.ok(mark.pick(orders.choices[0]))
  assert.deepEqual(events.at(-1),['navy',{op:'order',rev:s.rev,order:orders.choices[0].order}])
  w.last.job='pump'
 }
 remove()
 w.group.visible=false
 const offer=api.offer(here,s.id)
 assert.equal(offer.person.index,7)
 offer.go()
 assert.equal(mark.talk.nodes.first.choices.length,1)
 assert.ok(!api.offer({...here,y:2},s.id))
})
test('a resident appears once, with the worker key and the militia record used for equipment',()=>{
 const {g,api}=fixture()
 const q={k:'docker',militia:true,n:'A hand',id:7},who={resident:true,shown:true,x:0,y:0,z:-1,greet(){}}
 const f={...who,seen:true,q,who}
 g.holds={live:new Map([[32,{folk:new Map([[7,f]])}]]),titleOf:()=> 'Guard'}
 g.towns={throng:{closePeople:[who]}}
 let picked
 g.town={resident:p=>picked=p}
 const seen=[]
 api.each(here,2.6,p=>seen.push(p))
 assert.equal(seen.length,1)
 api.offer(here).go()
 assert.equal(picked.id,workerKey(32,7))
 assert.equal(picked.index,7)
 assert.equal(picked.role,'militia')
 assert.equal(picked.resident,q)
})
test('a town story outranks a passer and a departed source no longer answers',()=>{
 const {g,api}=fixture(),actor={key:'town.west.0',index:0,ready:()=>true}
 const t={port:{id:'west'},npc:[{role:'local'}]}
 g.townAt=()=>t
 g.towns={near:()=>[{who:actor,x:0,y:0,z:-2}]}
 g.first={seeingOff:()=>false,meets:()=>true,talk:()=>opened=true}
 const off=api.register({near(q,r,visit){visit({at:{x:0,y:0,z:-1},id:47,kind:'docker'})}})
 let opened=false
 api.offer(here).go()
 assert.ok(opened)
 actor.down=true
 assert.equal(api.offer(here).person.id,47)
 off()
 assert.ok(!api.offer(here))
})
test('the recorder sees every new line and its assigned voice',()=>{
 const keys=new Set(script().map(q=>q.key))
 for(const {text,voice} of peopleScript())assert.ok(keys.has(lineKey(text,voice)))
 const sets='quilt hide fur mail lakeguard stove moose voyageur iceroad diver keeper trophy parade sturgeon goaler dairyman unknown'.split(' ')
 assert.equal(new Set(sets.map(tryOnReply)).size,sets.length)
 for(const make of sets)for(const voice of ['folk-3',...crewCast])assert.ok(keys.has(lineKey(tryOnReply(make),voice)))
 for(const key of ['musket','hat','rusty'])assert.ok(gearReply(key))
})
test('town and ship prompts only ask the registry for people',()=>{
 const file=name=>readFileSync(new URL('../src/'+name+'.js',import.meta.url),'utf8')
 for(const name of ['crossing','crewDeck']){
  assert.match(file(name),/people\??\.offer/)
  assert.doesNotMatch(file(name),/g\.(strangers|audience)|holds\.at\(|keeper\.(prompt|near)|town\.talk\(|function (talk|asker|barkeep)\(/)
 }
 for(const name of ['shipCompany','portsCitizens','holdFolk','bustle'])assert.doesNotMatch(file(name),/Greet  ·|crowdVoice|function hello\(/)
})
test('day and evening shifts keep the same local voice across three answers',()=>{
 const takes=[...peopleScript()],books=new Map()
 for(const {role,text} of takes)if(role!=='crew'){
  if(!books.has(role))books.set(role,new Set())
  books.get(role).add(text)
 }
 for(const town of ['deux','government','glasshouse','bellows']){
  assert.ok(books.get(town).size>=25)
  for(const job of ['docker','shopper','drunk','couple','theatre','police','news','porter','child']){
   const fr=town==='deux'?'fr-':''
   assert.ok(books.get(fr+job).size>=12)
   for(const [seed,kind] of [[1,'sailor'],[2,'maid']]){
    const {g,api,words}=fixture()
    const person={kind,shown:true,x:0,y:0,z:-2.5,talk:{place:town,activity:job,kind,seed}}
    g.towns={throng:{closePeople:[person]}}
    for(const when of [510,1200,1690]){
     g.w.time=when
     api.offer(here).go()
    }
    assert.equal(new Set(words.map(q=>q.voice)).size,1)
    assert.equal(new Set(words.map(q=>q.text)).size,3)
    for(const [i,w] of words.entries()){
     assert.ok(books.get(fr+[job,'again','tired'][i]).has(w.text))
     assert.equal(w.voice.startsWith('qc-'),!!fr)
     assert.ok(takes.some(t=>w.text===t.text&&w.voice===t.voice))
    }
   }
  }
 }
})

test('friendly population members use their live key for actions, including on story pages',()=>{
 const {g,api,words}=fixture(),held=[],opened=[],key='fair.stall'
 const hand={shown:true,x:0,y:0,z:-2.3,kind:'docker',populationKey:key,greet(o){this.reply=o}}
 const person={as:'docker',id:'stall',name:'The stall keeper',friend:true,seed:7}
 const e={hand,person,key,cast:{id:'fair'},x:0,y:0,z:-2.3,clip:'chat'}
 g.population={live:new Map([[key,e]]),hold:(k,p)=>held.push([k,p])}
 g.towns={throng:{closePeople:[hand],actor:w=>w}}
 let list,closed=false
 g.resume=()=>{closed=true}
 g.converse=(site,mark,node)=>{
  const id=site.id+'.'+mark.id
  assert.equal(id,key)
  assert.ok(mark.talk.nodes[node].text)
  list=mark.talk.nodes[node].choices
  assert.equal(api.extend(id,list),hand)
 }
 api.action({label:'Equip',stay:true,when:p=>p.friend,open:p=>opened.push(p)})
 const offer=api.offer(here)
 assert.equal(offer.person.id,key)
 assert.equal(offer.person.index,'stall')
 assert.equal(offer.person.who,hand)
 assert.equal(offer.person.friend,true)
 offer.go()
 assert.deepEqual(held,[[key,here]])
 assert.ok(hand.reply)
 assert.equal(list.length,1)
 assert.equal(list[0].say,'Equip')
 list[0].runAction()
 assert.equal(closed,false)
 assert.deepEqual(opened,[offer.person])
 const story=[{i:4,say:'Return the parcel'}]
 api.extend(key,story)
 assert.deepEqual(story[0],{i:4,say:'Return the parcel'})
 assert.equal(story[1].say,'Equip')
 person.friend=false
 story[1].runAction()
 assert.equal(opened.length,1)
 api.offer(here).go()
 assert.equal(words.length,1)
 g.population.live.clear()
 assert.ok(!api.offer(here))
})
