import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {district} from '../shared/streets.js'
import {flightAt} from '../shared/rounds.js'
import {streetPeople} from '../server/citizens.js'
import {prepareJustice,finishJustice,brandish} from '../server/justice.js'

test('a held pistol leaves the market open, a report empties it in waves, then work resumes',()=>{
 const game=new World(),p=game.add('one','Marin'),{w}=game,d=district(game.atlas.source,game.atlas.ports[0])
 game.action(p,{type:'expedition',op:'land'});w.time=630
 p.travel={...d.world(0,-8),y:d.level(0,-8)}
 p.tool='pistol';p.gear.pistol=true
 prepareJustice(game);finishJustice(game)
 assert.ok(!w.province.justice.flights)
 brandish(game,p,true);finishJustice(game)
 const {flights}=w.province.justice,list=Object.values(flights),runners=list.filter(f=>f.len)
 assert.ok(list.length>20&&runners.length>5)
 assert.ok(new Set(list.map(f=>f.at)).size>10)
 const out={}
 for(const f of list){
  assert.equal(flightAt(f,630,out),null)
  let last=0
  for(let i=0;i<60;i++){
   flightAt(f,f.at+i*.1,out)
   const gap=Math.hypot(out.x,out.z+8),q=d.world(out.x,out.z)
   if(f.len)assert.ok(!d.blocked(q.x,q.z)&&gap>=last-.001)
   last=gap
  }
  assert.equal(flightAt(f,810,out),null)
 }
 w.time=633
 for(const t of streetPeople(d,w)){
  const at=flightAt(flights[t.key],633,out)
  if(at){const q=d.world(at.x,at.z);assert.ok(Math.hypot(q.x-t.x,q.z-t.z)<.001)}
 }
 w.time=810;finishJustice(game)
 assert.deepEqual(flights,{})
})

test('a bell reaches farther than a blow, covers both sexes and leaves separated routes',()=>{
 const game=new World(),p=game.add('one','Marin'),{w}=game,d=district(game.atlas.source,game.atlas.ports[0])
 game.action(p,{type:'expedition',op:'land'});w.time=700
 p.travel={...d.world(1,4),y:d.level(1,4)}
 prepareJustice(game)
 const post=game.watch.posts.get('west'),law=w.province.justice
 function sound(kind){
  law.flights={};post.quietCrowd=0;post.alarm={kind,at:p.travel}
  finishJustice(game)
  return Object.values(law.flights)
 }
 const blow=sound('blow'),bell=sound('bell')
 assert.ok(bell.length>blow.length&&bell.length>=60)
 assert.equal(new Set(bell.map(f=>f.her)).size,2)
 for(const clip of ['shout','faint','surrender','crouch'])assert.ok(bell.some(f=>f.pose===clip),clip)
 assert.ok(bell.some(f=>f.door!=null))
 const out={},runners=bell.filter(f=>f.len)
 for(const f of runners){
  const from=flightAt(f,f.at,out),x=from.x,z=from.z
  const end=flightAt(f,f.at+5,out)
  assert.ok(Math.hypot(x-end.x,z-end.z)>1)
  const back=flightAt(f,f.until+f.len/1.12-.001,out)
  assert.ok(Math.hypot(x-back.x,z-back.z)<.003)
 }
 for(let i=0;i<60;i++){
  const feet=runners.map(f=>flightAt(f,700+i/10,{})).filter(Boolean)
  for(let k=0;k<feet.length;k++)for(let n=0;n<k;n++)assert.ok(Math.hypot(feet[k].x-feet[n].x,feet[k].z-feet[n].z)>.5)
 }
})

test('one neighbour goes to the hall for the priest, paired runners leave together',()=>{
 // Whoever has a clear way to the hall goes. At some hours nobody in this crowd has.
 let went=0,paired=0
 for(const time of [640,700,760,820]){
 const game=new World(),p=game.add('one','Marin'),{w}=game,d=district(game.atlas.source,game.atlas.ports[0])
 game.action(p,{type:'expedition',op:'land'});w.time=time
 p.travel={...d.world(1,4),y:d.level(1,4)}
 prepareJustice(game)
 w.province.bodies=[{...p.travel,id:1,at:time}]
 game.watch.posts.get('west').alarm={kind:'shot',at:p.travel}
 finishJustice(game)
 const flights=Object.values(w.province.justice.flights),pairs=flights.filter(o=>o.link)
 paired+=pairs.length
 for(const f of pairs)assert.ok(pairs.some(o=>o.link!==f.link&&o.at===f.at&&o.len===f.len))
 const errands=flights.filter(o=>o.errand)
 assert.ok(errands.length<=1)
 if(!errands.length)continue
 went++
 const f=errands[0],e=f.errand,out={}
 assert.equal(flightAt(f,e.at+e.len/2.4+1,out).clip,'knock')
 assert.equal(flightAt(f,e.at+e.len/2.4+6.2,out).clip,'walk')
 }
 assert.ok(paired>=4,'nobody runs in pairs');assert.ok(went>0,'nobody ever goes for the priest')
})
