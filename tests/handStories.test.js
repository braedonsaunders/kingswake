import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {starts} from '../server/starts.js'
import {signHands,loseHands,mess} from '../server/shipHands.js'
import {settle} from '../server/navy.js'
import {shores} from '../shared/harbors.js'
import {handStories,storyAt,trained,atBar,tableMood,evening} from '../shared/handStories.js'
import {sheetRate,repairRate,loadTime,supply,vessel} from '../shared/navy.js'
import {barOf} from '../server/keepers.js'
import {district} from '../shared/streets.js'
import {watchWords} from '../shared/crewCalls.js'
import {companyLife,shipLife,orders} from '../shared/shipLife.js'
import {reply} from '../shared/peopleTalk.js'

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


function hungry(){
 const t=party(),{p,s,world,deck}=t
 deck();world.w.time=1250
 p.goods.food=s.goods.food=0;p.fed=0;s.morale=36
 return {...t,watch:()=>mess(world,p,s,181)}
}
test('a bad watch brings a warning, then a request. Sharing one ration at anchor wins the hand back',()=>{
 assert.ok(evening(starts.get('sign-on').time))
 const {world,p,q,s,watch}=hungry(),h=s.handStories.bell
 const hear=()=>reply({index:0,deck:s.id,role:'crew'},{voice:'bosun',ship:s,times:0,time:world.w.time},new Set())
 const supper=(who=p)=>world.action(who,{type:'fleet',op:'supper',uid:s.uid})
 watch();assert.equal(h.trust,1);assert.equal(hear().tail,watchWords.mutter)
 world.active.delete(p.id);watch();assert.equal(h.trust,1);world.active.set(p.id,p)
 watch();assert.equal(h.trust,0);assert.equal(hear().tail,watchWords.ashore)
 watch();assert.equal(s.crew,8);assert.equal(s.handStories.kite.trust,2)
 const before=s.morale
 supper();assert.equal(s.morale,before)
 s.goods.food=2
 supper(q);world.w.time=1179;supper();world.w.time=1260;s.anchor=false;supper()
 assert.equal(s.goods.food,2);s.anchor=true
 supper();supper()
 assert.equal(s.goods.food,1);assert.equal(s.morale,before+8);assert.equal(h.trust,2)
 const restored=new World(structuredClone(world.save())),back=restored.add('a','Ann')
 restored.action(back,{type:'fleet',op:'supper',uid:s.uid})
 assert.equal(back.ship.goods.food,1);assert.equal(back.ship.handStories.bell.trust,2)
})
test('only a captain at the right inn may say farewell, once, and the next hire is a different hand',()=>{
 const {world,p,s,watch}=hungry(),h=s.handStories.bell
 const bar=barOf(district(world.atlas,shores.west))
 const act=(name=h.name)=>world.action(p,{type:'inn',op:'farewell',uid:s.uid,name})
 watch();watch()
 p.travel={x:bar.x,z:bar.z,y:bar.y}
 act();assert.equal(s.crew,8)
 s.active=false;s.port='cairn';act();assert.equal(s.crew,8)
 s.port='west';p.travel.x+=14;act();assert.equal(s.crew,8)
 p.travel.x=bar.x;act('other');assert.equal(s.crew,8)
 assert.equal(atBar(p,'west'),h);act();act();assert.equal(s.crew,7)
 assert.equal(s.signed.includes(h.name),false)
 assert.equal(s.farewell.name,h.name)
 world.action(p,{type:'inn',op:'hands'})
 assert.equal(s.crew,8)
 assert.notEqual(s.handStories.bell.name,h.name)
})
test('keeping a promise or providing warm meals can settle the watch before shore leave',()=>{
 const {world,p,s,watch,dock,hear}=hungry()
 hear('bell');watch();watch()
 p.goods.food=2;p.goods.wood=3;watch();assert.equal(s.handStories.bell.trust,1)
 world.w.time=2400 // The packet boat has cleared the pier.
 dock('cairn');assert.equal(s.handStories.bell.trust,3)
 assert.ok(!atBar(p,'cairn'));assert.equal(s.crew,8)
})
test('quiet, card-playing and cheering watches give way to a fire and never turn rowers out of stroke',()=>{
 for(const [n,job] of [[25,'grumble'],[75,'cards'],[90,'cheer']]){
  function seen(hull,fire){
   const s=vessel(1,shores.west,hull)
   Object.assign(s,{active:true,morale:n,fire})
   for(let t=1180;t<1480;t++){
    const o=orders(s,t),watch=Array.from({length:Math.min(6,s.crew)},(_,i)=>shipLife(s,t,i,o))
    companyLife(s,t,watch,o)
    if(watch.some(q=>q?.job===job))return true
   }
   return false
  }
  assert.ok(seen('brig',0),tableMood({morale:n}))
  assert.ok(!seen('brig',1));assert.ok(!seen('dugout',0))
 }
})
