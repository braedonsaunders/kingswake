import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {signHands,loseHands} from '../server/shipHands.js'
import {settle} from '../server/navy.js'
import {shores} from '../shared/harbors.js'
import {handStories,storyAt,trained} from '../shared/handStories.js'
import {sheetRate,repairRate,loadTime,supply} from '../shared/navy.js'

function party(){
 const world=new World(),p=world.add('a','Ann'),q=world.add('b','Bea'),s=p.ship
 s.crew=4
 assert.ok(signHands(world,p))
 const hear=(key,choice=0,who=p,overrides={})=>{
  const {step,name}=s.handStories[key]
  world.action(who,{type:'fleet',op:'hear',key,uid:s.uid,name,step,choice,...overrides})
 }
 function deck(){
  p.atYard=false;p.travel=null
  Object.assign(s,{active:true,anchor:true,grace:1e9,ambush:1e9,speed:0})
 }
 function dock(port){
  const {x,z,yaw}=shores[port]
  Object.assign(s,{x,z,yaw,speed:0})
  world.action(p,{type:'navy',op:'dock',port,rev:s.rev})
  settle(world,s)
  assert.equal(s.port,port);assert.ok(!s.active)
 }
 return {world,p,q,s,hear,deck,dock}
}
test('the captain makes promises on deck and each real landing brings back a different answer',()=>{
 const {world,p,q,s,hear,deck,dock}=party(),{bell,kite,seam}=s.handStories
 assert.equal(storyAt(s,0),handStories.bell.ask)
 hear('bell');assert.equal(bell.step,'ask')
 deck()
 hear('bell',0,q);hear('bell',0,p,{uid:q.ship.uid});hear('bell',0,p,{name:'other'})
 assert.equal(bell.step,'ask')
 q.own=q.ship;q.ship=s;q.mate=p.id;q.travel=null
 hear('bell',0,q);assert.equal(bell.step,'ask')
 for(const k in handStories)hear(k)
 assert.equal(bell.step,'bound')
 dock('cairn')
 assert.equal(kite.step,'bound');assert.equal(seam.step,'bound');assert.equal(bell.step,'back')
 deck()
 const time=loadTime(s,'right')
 s.anchor=false;hear('bell');assert.equal(bell.step,'back')
 s.anchor=true;hear('bell',1);hear('bell',0)
 assert.equal(storyAt(s,0),handStories.bell.choices[1][1])
 assert.equal(loadTime(s,'right'),time*.9)
 dock('bell');deck()
 const sheet=sheetRate(s)
 hear('kite');assert.equal(kite.step,'back')
 Object.assign(s,{anchor:false,speed:3,sail:3});hear('kite')
 assert.equal(sheetRate(s),sheet*1.15)
 dock('oak');deck()
 const repair=repairRate(s)
 hear('seam');assert.equal(seam.step,'back')
 world.action(p,{type:'navy',op:'order',order:'pump'});hear('seam')
 assert.equal(repairRate(s),repair*1.2)
 const again=new World(structuredClone(world.save())).add('a','Ann').ship
 assert.deepEqual(again.handStories,s.handStories)
 assert.equal(storyAt(again,0),handStories.bell.choices[1][1])
})
test('a named settler keeps the story and only an occupied berth confers its skill',()=>{
 const world=new World(),p=world.add('a','Ann'),s=p.ship
 s.crew=1
 for(const n of ['Lee','Ola','Pat'])assert.ok(signHands(world,p,{n}))
 assert.deepEqual(s.signed,['Lee','Ola','Pat'])
 Object.assign(s.handStories.seam,{step:'done',choice:0})
 assert.ok(trained(s,'seam'))
 const hull=s.hull
 s.hull='dugout';supply(s)
 assert.ok(!trained(s,'seam'));assert.deepEqual(s.ashore,['Pat'])
 s.hull=hull;supply(s);assert.ok(trained(s,'seam'))
 loseHands(world,s,2)
 assert.ok(!trained(s,'seam'));assert.equal(s.handStories.seam,undefined)
 assert.equal(s.handStories.bell.name,'Lee')
})
