import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {clear,jurisdiction,wanted} from '../server/justice.js'
import {harm,streetPeople,neighbours,tickCitizens,survey} from '../server/citizens.js'
import {tickReputation} from '../server/reputation.js'
import {absent,child,townKey} from '../shared/citizens.js'
import {DAY} from '../shared/holds.js'
import {district} from '../shared/streets.js'
import {siteById,toWorld} from '../shared/sites.js'
import {whereabouts} from '../shared/streetLife.js'
import {survey as draw} from '../src/bustle.js'
import {model,variants} from '../src/craft.js'
import {seats} from '../shared/seats.js'

function setup(){
 const game=new World(),p=game.add('one','Marin'),{w}=game,d=district(game.atlas.source,game.atlas.ports[0])
 game.action(p,{type:'expedition',op:'land'});w.time=630
 return {game,p,d,w,v:w.province}
}
test('town profiles and all street routes agree with the renderer, children never enter a sweep',()=>{
 const {game,w}=setup()
 for(const port of game.atlas.ports){
  const d=district(game.atlas.source,port),a=survey(d,true).plan,it=draw(d)
  let step;do step=it.next();while(!step.done)
  const b=step.value
  assert.equal(a.list.length,b.list.length,port.id)
  for(const t of [10,610,1250,1620])for(const [i,q] of a.list.entries())assert.deepEqual(whereabouts(q,t),whereabouts(b.list[i],t),port.id+' '+i)
  const who=streetPeople(d,w)
  assert.ok(who.length>=d.npc.length)
  assert.ok(!who.some(child))
  assert.ok(who.every(t=>Number.isFinite(t.x+t.y+t.z)))
 }
})
test('crew contact positions correspond to every variant of the passing boats',()=>{
 for(const [k,n] of Object.entries(variants))for(let i=0;i<n;i++)
  assert.deepEqual(seats[k][i],model(k,i).crew.map(c=>[c.as,c.x,c.y,c.z,c.a]))
})
test('a shared casualty has one body and one bag. A replacement comes after one day',()=>{
 const {game,w,v,p,d}=setup(),key=townKey(d.port.id,d.npc.length+d.paths.length)
 const t=streetPeople(d,w).find(t=>t.key===key)
 const q=game.add('two','Other');q.travel={...t}
 for(const who of [p,q])harm(game,who,t,95,d,[],clear)
 assert.equal(v.loot.length,1);assert.equal(v.bodies[0].actor,key)
 assert.equal(p.justice.charge,'killing');assert.equal(p.justice.level,3)
 assert.ok(!streetPeople(d,w).some(t=>t.key===key))
 const next=new World(JSON.parse(JSON.stringify(game.save())))
 next.add('one','Marin')
 assert.ok(absent(next.w,key))
 next.w.time+=DAY;tickCitizens(next,clear,jurisdiction)
 assert.ok(!absent(next.w,key));assert.ok(next.w.province.successors[key])
})
test('a friend gets a warning first. A child cannot be hit. A named resident returns with memory',()=>{
 const {game,w,v,p,d}=setup(),t=streetPeople(d,w).find(t=>t.index===0)
 for(const as of ['lad','lass','cub'])assert.equal(harm(game,p,{...t,as},500,d,[],clear),undefined)
 t.friend=true;harm(game,p,t,999,d,[],clear)
 assert.equal(p.justice?.level||0,0);assert.ok(!absent(w,t.key))
 harm(game,p,t,999,d,[],clear);assert.ok(absent(w,t.key));assert.equal(v.loot?.length||0,0)
 w.time+=DAY;tickCitizens(game,clear,jurisdiction)
 assert.ok(!absent(w,t.key));assert.equal(v.casualties[t.key].by,p.id);assert.ok(v.casualties[t.key].returned)
})
test('an isolated fatal hit has no witness until another player finds the body',()=>{
 const {game,w,v,p}=setup()
 const site=siteById.get('camp'),at=toWorld(site,-3.2,-30.4)
 assert.ok(neighbours(game,at).some(o=>o.key==='camp.host'))
 const t={key:'isolate',as:'docker',x:0,y:0,z:0}
 harm(game,p,t,75,null,[],clear)
 assert.ok(!p.justice?.level);assert.ok(v.casualties.isolate.missing)
 const q=game.add('two','Sable');q.travel={x:1,y:0,z:0}
 w.time++;tickCitizens(game,clear,jurisdiction)
 assert.equal(p.justice.charge,'killing');const fine=p.justice.fine
 w.time++;tickCitizens(game,clear,jurisdiction);assert.equal(p.justice.fine,fine)
})
test('warrants cool one level and half the fine per eight minutes of free play, independent of standing',()=>{
 const {game,p,w}=setup(),messages=[];game.msg=text=>messages.push(text)
 wanted(game,p,3,'steamer');const j=p.justice
 j.pursuit=true;w.time+=600;tickReputation(game);assert.equal(j.level,3)
 j.pursuit=false;w.time+=479.9;tickReputation(game);assert.equal(j.level,3)
 w.time+=.1;tickReputation(game);assert.equal(j.level,2);assert.equal(j.fine,8)
 game.remove(p);w.time+=1000;game.add('one','Marin');tickReputation(game);assert.equal(j.level,2)
 w.time+=480;tickReputation(game);assert.equal(j.level,1);assert.equal(j.fine,4)
 w.time+=480;tickReputation(game);tickReputation(game)
 assert.equal(j.level,0);assert.equal(j.fine,0);assert.ok(!j.charge)
 assert.equal(messages.filter(s=>s.includes('expired')).length,1)
})

import {poseOf,tickSteamers,steamAction} from '../server/steamers.js'
import {passengers} from '../server/passengers.js'
import {relief} from '../shared/steamCrew.js'
import {toWorld as onDeck,Y1} from '../shared/steamDeck.js'
test('passengers and two distinct hands are on the active deck. Fallen passengers cannot be robbed and a hand relieves the captain',()=>{
 const {game,p,w,v}=setup(),id='augusta';w.time=560
 const s=poseOf(game,id)
 p.travel={...onDeck(s,0,3),y:Y1,steps:0,yaw:s.yaw,pitch:0,deck:{id,x:0,y:Y1,z:3,yaw:0}}
 p.district='';p.line={paid:id};p.tool='sword'
 const list=passengers(game,p.travel),t=list.find(o=>o.token.includes('/')),captain=list.find(o=>o.token==='captain')
 assert.ok(t&&Number.isFinite(t.x+t.y+t.z)&&captain)
 for(const target of [t,captain,list.find(o=>o.token==='hand')])harm(game,p,target,99,null,list,clear)
 const b=v.steam[id]
 assert.ok(b.lost.includes(t.token));assert.ok(!passengers(game,p.travel).some(o=>b.lost.includes(o.token)))
 assert.ok(passengers(game,p.travel).some(o=>o.token==='hand2'))
 assert.equal(v.bodies[0].deck.id,id);assert.equal(v.bodies[0].seed,t.seed)
 const gold=p.gold;Object.assign(p.travel.deck,t.deck)
 steamAction(game,p,{type:'steam',op:'purse',i:parseInt(t.token)});assert.equal(p.gold,gold)
 assert.ok(!relief(b,'hand2',w.time+59));assert.ok(relief(b,'hand2',w.time+60))
 w.time+=DAY+1;tickSteamers(game);assert.ok(!b.lost)
})

import {homeAt} from '../shared/farms.js'
import {keeperAt} from '../shared/processionPeople.js'
import {bystanders,justiceEvent} from '../server/justice.js'
test('Pearl stays down until the last witness leaves, without losing her place or changing the journal',()=>{
 const {game,w,p,v}=setup()
 let pen
 for(let i=-245;i<=245&&!pen;i++)for(let j=-50;j<=50&&!pen;j++)pen=homeAt(game.atlas,i,j)?.pens.find(b=>b.kind==='sheepfold')
 const t=keeperAt(pen,w.time),{key}=t
 assert.equal(t.name,'Pearl Rowe')
 const other=game.add('visitor','Quill')
 p.travel={x:t.x,y:pen.y,z:t.z+3,yaw:0,pitch:0};other.travel={...p.travel}
 const journal=structuredClone(p.quests)
 const shoot=n=>bystanders(game,p,()=>{
  const [enemy,{t}]=[...game.watch.contacts].find(([,c])=>c.t.key===key)
  const at={x:t.x,y:t.y+1.3,z:t.z,part:'chest'}
  const m=justiceEvent(game,{type:'combat',id:p.id,enemy,at,kind:'pierce',gun:'rifle',n})
  assert.equal(m.enemy,key);assert.ok(m.wound.ball>0);assert.equal(m.wound.part,'chest')
  assert.equal(m.fatal,n===1)
 })
 shoot(56)
 assert.equal(v.casualties[key].hp,1)
 shoot(1)
 assert.equal(v.bodies.filter(b=>b.actor===key).length,1)
 p.travel.x+=500;w.time+=12;tickCitizens(game,clear,jurisdiction)
 assert.ok(absent(w,key))
 other.travel.x+=500;w.time++;tickCitizens(game,clear,jurisdiction)
 assert.ok(!absent(w,key));assert.ok(!v.bodies.some(b=>b.actor===key))
 assert.ok(neighbours(game,t).some(o=>o.key===key))
 assert.deepEqual(p.quests,journal)
})
