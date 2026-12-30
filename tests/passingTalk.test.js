import test from 'node:test'
import assert from 'node:assert/strict'
import {makePeople} from '../src/peopleRegistry.js'
import {cities} from '../shared/cities/blocks.js'
import {quayWatch,marketWatch} from '../shared/quayLife.js'

function fixture(){
 const people=new Set(),walker={x:0,y:0,z:0,yaw:0},words=[]
 const g={clock:10,walker,towns:{throng:{people}},p:{},sound:{words(text,o){words.push({text,...o});return true}}}
 return {g,people,walker,words,talk:makePeople(g,{})}
}
test('every market and quay hand can answer outside the town roster',()=>{
 const s=cities.find(s=>s.id==='deux')
 if(!s)return
 const day=[...quayWatch(s,s.lots.filter(b=>b.mark)),...marketWatch(s.squares.find(q=>q.ward===4))]
 const {talk,people,walker,words}=fixture()
 for(const q of day){
  if(q.as==='dog')continue
  const actor={shown:true,x:0,y:0,z:-2.5,kind:q.as,talk:{place:s.id,kind:q.as,activity:q.job,seed:q.seed},greet(o){this.answer=o}}
  people.add(actor)
  const prompt=talk.offer(walker)
  assert.match(prompt.text,/Greet/)
  prompt.go()
  assert.ok(actor.answer.secs>1)
  assert.ok(words.at(-1).text)
  people.clear()
 }
 assert.ok(words.length>60)
})
test('a close passer never takes a reply meant for the hand in sight',()=>{
 const {talk,people,walker,words}=fixture()
 const hand={kind:'sailor',shown:true,x:0,y:0,z:-1.6,greet(){this.hailed=true}}
 people.add(hand)
 for(const p of [{y:2},{shown:false},{z:-3},{z:1},{down:true}])people.add({...hand,...p})
 const hello=talk.offer(walker)
 people.add({...hand,z:-.6})
 hello.go()
 assert.ok(hand.hailed)
 hello.go();hello.go()
 assert.equal(new Set(words.map(q=>q.text)).size,3)
 walker.yaw=Math.PI/2
 assert.ok(!talk.offer(walker))
})
test('crew answer in deck coordinates with sound in lake coordinates',()=>{
 const {talk,g,walker,words}=fixture()
 g.p.ship={id:9,hull:'swift',x:50,z:230,yaw:Math.PI/2}
 const w={kind:'cook',index:3,group:{position:{x:0,y:0,z:-2},visible:true}}
 talk.crew={id:9,folk:[w]}
 talk.offer(walker,9).go()
 assert.equal(words[0].at.x,52)
 assert.equal(words[0].at.z,230)
 assert.ok(w.hello)
 w.group.visible=false
 assert.ok(!talk.offer(walker,9))
})
