import {casts} from '../shared/population.js'
import {siteBlocked} from '../shared/sites.js'
import {cities,seatCities} from '../shared/cities/blocks.js'
import {from} from '../shared/plan.js'
import {cabinOf} from '../shared/cabins.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {makePeople} from '../src/peopleRegistry.js'
import {enrol} from '../src/crowd.js'
import {workerKey} from '../shared/citizens.js'
import {gearReply,peopleScript,tryOnReply,noticed,remark,reply,introduction} from '../shared/peopleTalk.js'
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
 const gun={shown:true,drawn:true,talk:{ship:s.id,x:0,y:0,z:-2.5,seed:1,activity:'gunner'},greet(){}}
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
 const key=who.populationKey=workerKey(32,7)
 g.population={live:new Map([[key,{key,station:true,hand:who,person:{as:'docker'},x:0,y:0,z:-1}]])}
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
 const sets='quilt hide fur mail lakeguard stove storm unknown'.split(' ')
 assert.equal(new Set(sets.map(tryOnReply)).size,sets.length)
 assert.equal(tryOnReply('unconfirmed'),tryOnReply('unknown'))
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

test('a city shop wall stops X, the doorway and the low counter let it through',()=>{
 if(!cities.length)return
 const b=cities[0].lots.find(b=>b.mark),{api}=fixture()
 let actor
 api.register({near(q,r,visit){visit(actor)}})
 function across(x,z,u,v){
  const q=from(b,x,z,b.plot.y),a=from(b,u,v,b.plot.y)
  q.yaw=Math.atan2(a.x-q.x,q.z-a.z)
  actor={id:1,kind:'docker',at:a}
  return api.near(q)
 }
 assert.ok(!across(b.w/2+1,0,b.w/2-1,0))
 assert.ok(across(0,b.d/2+1,0,b.d/2-1))
 assert.ok(across(0,.12,0,-2.12))
})

test('a cabin conversation has to pass through the open door',()=>{
 const {g,api}=fixture(),s=g.p.ship=vessel(1,{id:'west',x:0,z:0,yaw:0},'frigate')
 const c=cabinOf(s.hull),a={x:c.x,y:c.floor,z:c.z+.9}
 const q={x:c.x,y:c.sill,z:c.z-1,yaw:Math.PI}
 api.crew={id:s.id,folk:[{group:{visible:true,position:a},index:0}]}
 s.cabinOpen=false
 assert.ok(!api.near(q,s.id))
 s.cabinOpen=true
 assert.ok(api.near(q,s.id))
 a.x=q.x=c.x+c.w+.45
 assert.ok(!api.near(q,s.id))
})

test('a clear aim wins over a closer hand at the edge of the view',()=>{
 const {api}=fixture(),ahead={id:1,at:{x:0,y:0,z:-2.34}},aside={id:2,at:{x:.62,y:0,z:-1.06}}
 api.register({near(q,r,visit){visit(aside);visit(ahead)}})
 assert.equal(api.near(here),ahead)
 assert.equal(api.near({...here,yaw:.5}),aside)
})

test('only visible kit, wounds, water and a dog at heel earn a passing word',()=>{
 const p={tool:'rifle',belt:['rifle','sword','pistol'],gear:{sheathed:true},goods:{mooseHead:1}}
 assert.ok(!noticed(p))
 assert.equal(noticed(p,false,true),'dog')
 assert.equal(noticed(p,true),'wet')
 p.worn={body:'coat',head:'helm'}
 assert.equal(noticed(p),'finery')
 p.gear.sheathed=false
 assert.equal(noticed(p),'arms')
 p.worn.head='mooseHead'
 assert.equal(noticed(p),'moose')
 p.ills={bleeding:.25}
 assert.equal(noticed(p),'blood')
 const takes=[...peopleScript()]
 for(const voice of ['folk-6','qc-maude',...crewCast])for(const k of ['moose','blood','wet','arms','finery','dog']){
  const said=new Set()
  for(let i=0;i<3;i++){
   const text=remark(k,voice,said)
   assert.ok(takes.some(q=>q.text===text&&q.voice===voice&&q.id.startsWith('notice-')))
   said.add(text)
  }
  assert.equal(said.size,3)
  assert.equal(remark(k,voice,said),undefined)
 }
})

test('passers need a view, a passing step, and a pause in other talk',()=>{
 const {g,api,words}=fixture()
 g.walker={...here}
 g.p.worn={head:'mooseHead'}
 let p
 function witness(){p={who:{a:Math.PI},id:23,kind:'docker',role:'docker',place:'deux',at:{x:0,y:0,z:-2.7}}}
 witness()
 api.register({near(q,r,visit){visit(p)}})
 function step(t,x=.52){g.clock=t;g.walker.x=x;api.update()}
 step(11,0);step(12,0)
 g.talking='story';step(13)
 g.talking=null;g.fight=true;step(14,0)
 g.fight=false;p.who.a=0;step(15)
 assert.equal(words.length,0)
 witness();step(16,0)
 assert.equal(words.length,1)
 assert.match(words[0].voice,/^qc-/)
 witness();step(19);step(182,0)
 assert.equal(words.length,1)
 step(205)
 assert.equal(words.length,2)
 assert.notEqual(words[0].text,words[1].text)
 step(390,0)
 assert.equal(words.length,2)
})

test('deck answers match the job being done',()=>{
 for(const [doing,heap] of Object.entries({canvas:'sewing',deal:'cards',eat:'supper',bite:'supper',wound:'hurt',smother:'fire',stoke:'stove',aim:'guns',run:'guns'})){
  assert.equal(reply({deck:1,doing},{ship:{},times:0},new Set()).heap,heap)
 }
})

test('a clerk holding a basket or a mug answers from behind the counter',()=>{
 for(const prop of ['basket','tankard']){
  const c=introduction({place:'deux',role:'clerk',kind:'goodwife',prop,seed:1})
  assert.equal(c.work,'vendor')
  assert.equal(reply({seed:1},{...c,times:0},new Set()).heap,'fr-vendor')
 }
})

test('a moored watch sees the passing captain on deck and speaks from the ship',()=>{
 const {api,g,words}=fixture(),s=g.p.ship=vessel(1,{x:101,z:-400,yaw:Math.PI/2,id:'west'},'swift')
 Object.assign(s,{active:false,x:101,z:-400,yaw:Math.PI/2})
 g.walker={aboard:true,x:101,y:0,z:-400,yaw:s.yaw}
 g.p.ills={bleeding:1}
 const hand={index:0,group:{visible:true,position:{x:0,y:0,z:-2.8},rotation:{y:Math.PI}},last:{walk:true}}
 api.crew={id:s.id,folk:[hand]}
 api.update()
 g.clock++;g.walker.z+=.5;api.update()
 assert.equal(words[0].voice,crewCast[0])
 assert.equal(words[0].at.x,103.8)
 assert.equal(words[0].at.z,-400)
 assert.ok(hand.hello)
})

test('the market counter stops feet but a seller can answer across it',()=>{
 if(!cities.length)return
 const square=cities[0].squares.find(q=>q.ward===4)
 const {api}=fixture(),stall=square.stalls[0],y=square.plot.y
 const at=from(square,stall.x-1.72,stall.z,y),q=from(square,stall.x+1.86,stall.z,y)
 const p={at,kind:'maid',role:'vendor',place:'deux'}
 api.register({near(q,r,visit){visit(p)}})
 q.yaw=-Math.PI/2
 assert.ok(siteBlocked(square.x+stall.x,y,square.z+stall.z))
 assert.equal(api.near(q),p)
 p.role='shop'
 assert.ok(!api.near(q))
 q.x-=1.18
 assert.equal(api.near(q),p)
})

test('the afternoon couple leave their after-supper story until evening',()=>{
 const p={role:'court',place:'deux',kind:'sailor',seed:9},c=introduction(p)
 const line=(hour,part)=>reply(p,{...c,hour,part,times:0},new Set()).text
 assert.doesNotMatch(line(720,'day'),/depuis le souper/)
 assert.match(line(1320,'dusk'),/depuis le souper/)
})

test('a converted resident is offered once under the population key',()=>{
 const {api,g}=fixture(),key='shore.apprentice'
 const hand={populationKey:key,shown:true,x:0,y:0,z:-2,resident:true,street:true,talk:{place:'deux',activity:'shop'}}
 const entry={hand,key,person:{id:'apprentice',kid:true,as:'sailor',person:{name:'The apprentice'}},cast:{id:'shore'},clip:'hear',x:0,y:0,z:-2}
 g.population={live:new Map([[key,entry]])}
 g.towns={throng:{closePeople:[hand]},near:()=>[{who:{who:hand},x:0,y:0,z:-2}]}
 const seen=[]
 api.each(here,2.6,p=>seen.push(p))
 assert.equal(seen.length,1)
 assert.equal(seen[0].id,key)
 assert.equal(seen[0].name,'The apprentice')
 assert.equal(introduction(seen[0]).work,'child')
 g.population.live.delete(key)
 assert.ok(!api.near(here))
})

test('every cast member at arm’s length owns one prompt, key and answer',()=>{
 const {g,api,words}=fixture(),live=new Map(),closePeople=[]
 g.population={live,hold:key=>assert.ok(live.has(key))}
 g.towns={throng:{closePeople}}
 for(const cast of casts)for(const person of cast.people){
  const {key}=person,at={x:0,y:0,z:-2.45}
  const hand={...at,shown:true,populationKey:key,kind:person.as,greet(){}}
  closePeople.push(hand)
  live.set(key,{...at,key,cast,person,hand,clip:'idle'})
  const seen=[]
  api.each(here,2.6,p=>seen.push(p.id))
  assert.deepEqual(seen,[key])
  const offer=api.offer(here)
  assert.equal(offer?.person.id,key)
  assert.ok(offer.text&&!offer.text.includes('undefined'),key)
  offer.go()
  assert.equal(words.length,1,key)
  const line=words.pop()
  assert.ok(line.text&&line.voice,key)
  live.clear();closePeople.pop()
  g.clock+=601
 }
})

test('both city shifts keep the live population key and the local voice on X',()=>{
 const {g,api,words}=fixture(),height=()=>2.5,live=new Map(),closePeople=[]
 seatCities(height)
 g.population={live,hold:key=>assert.ok(live.has(key))}
 g.towns={throng:{closePeople}}
 for(const s of cities){
  const cast=casts.find(c=>c.id===s.id)
  for(const time of [660,1740]){
   g.w.time=time
   const shift=cast.roster(g.w,{height},s,cast.r)
   assert.ok(shift.length,s.id)
   for(const person of shift){
    const {key,talk}=person,at={x:0,y:0,z:-2.4}
    const hand={...at,shown:true,populationKey:key,talk,greet(){}}
    closePeople.push(hand)
    live.set(key,{...at,person,key,cast,hand,clip:person.at.clip})
    const offer=api.offer(here)
    assert.equal(offer.person.id,key)
    assert.equal(offer.person.seed,talk.seed)
    offer.go()
    const line=words.pop()
    assert.ok(line.text,key)
    assert.equal(line.voice.startsWith('qc-'),s.id==='deux')
    live.clear();closePeople.pop()
    g.clock+=601
   }
  }
 }
})

test('a station handing over to a new passenger stops the new key only',()=>{
 const {api,g}=fixture(),held=[]
 const hand={x:0,y:0,z:-2.1,shown:true,greet(){}}
 const entry={...hand,hand,cast:{id:'packet'},person:{as:'sailor'},clip:'sit'}
 const live=new Map()
 g.population={live,hold:key=>held.push(key)}
 g.towns={throng:{closePeople:[hand]}}
 for(const key of ['packet.1','packet.2']){
  live.clear()
  hand.populationKey=entry.key=key
  live.set(key,entry)
  const offer=api.offer(here)
  assert.equal(offer.person.id,key)
  offer.go()
 }
 assert.deepEqual(held,['packet.1','packet.2'])
})

test('individual landmark figures use the live position and keep their own gestures',()=>{
 const {api,g,words}=fixture(),key='pier.player',group={visible:true,parent:{}}
 const o={as:'sailor',name:'The fiddler',tool:'fiddle'}
 const rig={key,group,o,hail(){this.playing=true},at:()=>({x:10,y:0,z:50})}
 const leave=enrol(rig)
 try{
  const entry={key,person:o,group,cast:{id:'pier'},x:0,y:0,z:-2,clip:'fiddle'}
  g.population={live:new Map([[key,entry]])}
  const offer=api.offer(here)
  assert.equal(offer.person.id,key)
  assert.equal(offer.person.at,entry)
  offer.go()
  assert.ok(rig.playing)
  assert.equal(words.length,1)
  g.population.live.clear()
  assert.ok(!api.offer(here))
 }finally{leave()}
})

test('a street station keeps the original porter and his load',()=>{
 const {api,g}=fixture(),key='street.west.1'
 const hand={populationKey:key,street:true,shown:true,x:0,y:0,z:-2,clip:'crate'}
 const actor={key,who:hand,q:{as:'docker',kind:'walk',job:'porter'}}
 const entry={key,station:true,hand,person:{as:'docker'},x:0,y:0,z:-2}
 g.population={live:new Map([[key,entry]])}
 g.towns={near:()=>[{who:actor,x:0,y:0,z:-1}],throng:{closePeople:[hand]}}
 const seen=[]
 api.each(here,2.6,p=>seen.push(p))
 assert.equal(seen.length,1)
 assert.equal(seen[0].role,'porter')
 assert.ok(seen[0].busy)
 assert.equal(seen[0].at,entry)
})

test('a city walker answers where the player stopped them while the shift moves on',()=>{
 const {api,g}=fixture(),key='deux.carrier'
 const hand={populationKey:key,shown:true,x:0,y:0,z:-1.3,talk:{place:'deux',activity:'unload',seed:0},
  pause(eye){this.pauseAt={eye}},greet(){}}
 const entry={key,person:{as:'docker'},cast:{id:'deux'},hand,x:0,y:0,z:-1.3,clip:'crate'}
 g.population={live:new Map([[key,entry]]),hold(){}}
 api.offer(here).go()
 assert.equal(hand.pauseAt.eye,here)
 entry.z=4
 assert.equal(api.near(here).id,key)
 hand.pauseAt=null
 assert.ok(!api.near(here))
})

test('a gun station has no X while its first figure is still loading',()=>{
 const {g,api}=fixture(),s=g.p.ship=vessel(1,{id:'west',x:0,z:0,yaw:0},'dreadnought')
 api.crew={id:s.id,folk:[],division:true}
 const w={shown:true,talk:{ship:s.id,x:0,y:0,z:-2,seed:4,activity:'gunner'}}
 g.towns={throng:{closePeople:[w]}}
 assert.ok(!api.offer(here,s.id))
 w.prepared=()=>false
 w.drawn='hand'
 assert.ok(!api.offer(here,s.id))
 w.prepared=()=>true
 assert.equal(api.offer(here,s.id).person.index,10)
 w.prepared=()=>false
 w.drawn=true
 assert.equal(api.offer(here,s.id).person.index,10)
 w.shown=false
 assert.ok(!api.offer(here,s.id))
})

test('greeting many elders or ship deck hands never repeats a line within ten people',()=>{
 const {g,api,words:said}=fixture()
 g.townAt=()=>({port:{id:'crown'}})
 for(let i=0;i<24;i++){
  g.clock+=3
  g.towns={near:()=>[{x:0,y:0,z:-2,who:{key:'elder.'+i,q:{kind:'walk',as:i%2?'crone':'elder'},voice:i%6,hail(){}}}]}
  api.offer(here).go()
 }
 for(let i=0;i<said.length;i++){
  const prev=said.slice(Math.max(0,i-10),i).map(s=>s.text)
  assert.ok(!prev.includes(said[i].text),'elder repeated within 10 at '+i+': '+said[i].text)
 }
 said.length=0
 const s=g.p.ship=vessel(2,{id:'west',x:0,z:0,yaw:0},'dreadnought')
 g.townAt=()=>null;g.towns={near:()=>[]}
 for(let i=0;i<20;i++){
  g.clock+=3
  api.crew={id:s.id,folk:[{group:{position:{x:0,y:0,z:-2},visible:true},index:i,kind:'deckhand',last:{job:'deck'}}]}
  api.offer(here,s.id).go()
 }
 for(let i=0;i<said.length;i++){
  const prev=said.slice(Math.max(0,i-10),i).map(s=>s.text)
  assert.ok(!prev.includes(said[i].text),'crew repeated within 10 at '+i+': '+said[i].text)
 }
})
