import {test,after} from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {contactJob,orders,rankOf,reinstatement} from '../shared/orders.js'
import {addPlaces,offersOf,parcelOf,readJob,stepTarget} from '../shared/jobs.js'
import {recordOffence} from '../server/reputation.js'

const watch='cutwardens',knife='redwake',site='test-post'
const jobs=[
 {id:'bell',steps:[{do:'choose',who:'hand',options:[{say:'Stay',end:'stay'},{say:'Go',end:'go'}]},{do:'ask',who:'hand'}]},
 {id:'load',steps:[{do:'carry',to:'hand',parcel:'Rope'}]},
 {id:'contract',order:knife,steps:[{do:'ask',who:'hand'}]},
 {id:'stay',endings:{bell:'stay'},steps:[{do:'ask',who:'hand'}]},
 {id:'second',rank:2,steps:[{do:'ask',who:'hand'}]}
].map(j=>({giver:'hand',rank:1,order:watch,title:j.id,kind:'mystery',reward:{gold:3},...j}))
addPlaces([{id:site,name:'A Post',x:400,z:300,yaw:0,r:60,kind:'village',buildings:[{id:'hut',x:0,z:0,a:0,kind:'cottage'}],
 people:[{id:'hand',name:'Hand',home:'hut',day:[[6,'hut','waits']]}],jobs}])
// Make the two test commissions available without opening any other Order.
orders[knife].quests.push('contract')
orders[watch].quests.push('bell')
after(()=>{orders[knife].quests.pop();orders[watch].quests.pop()})
function fixture(){
 const world=new World(),a=world.add('ash','Ash'),b=world.add('birch','Birch'),c=world.add('cedar','Cedar')
 world.w.clans=[{id:++world.w.serial,name:'Three',lead:a.id,with:[a.id,b.id,c.id],asked:[]}]
 for(const p of [a,b,c]){
  const q=stepTarget(readJob('bell',p.jobs),world.w.time,world.w,p.id)
  p.travel={x:q.x,y:2,z:q.z,yaw:0,steps:0}
 }
 return {world,a,b,c}
}
const act=(world,p,op,id=watch,more={})=>world.action(p,{type:'job',op,id,rev:p.jobs.rev,...more})
test('Five independent memberships, old books, rank gates and no client award of standing',()=>{
 const {world,a}=fixture()
 assert.equal(Object.keys(orders).length,5)
 assert.equal(rankOf(a,watch),0)
 for(const id of ['toString','__proto__','missing'])act(world,a,'joinOrder',id)
 act(world,a,'accept','bell')
 assert.ok(!a.jobs.open.bell&&!a.jobs.orders)
 for(const o of Object.values(orders)){
  act(world,a,'joinOrder',o.id,{standing:100})
  if(!o.quests.length){assert.equal(rankOf(a,o),0);continue}
  assert.equal(rankOf(a,o),1)
  assert.equal(a.jobs.orders[o.id].standing,0)
 }
 assert.deepEqual(offersOf(site,'hand',a.jobs).map(j=>j.id),['bell','load','contract'])
 act(world,a,'accept','second')
 assert.ok(!a.jobs.open.second)
 act(world,a,'leaveOrder',watch,{rev:a.jobs.rev-1})
 assert.equal(rankOf(a,watch),1)
 act(world,a,'leaveOrder')
 assert.equal(rankOf(a,watch),0)
 assert.equal(rankOf(a,knife),1)
})
for(const different of [false,true])test('Two sign on and choose '+(different?'differently':'together')+' while a third stands by',()=>{
 const {world,a,b,c}=fixture()
 for(const p of [a,b,c]){
  act(world,p,'joinOrder')
  p.jobs.orders[watch].standing=orders[watch].ranks[1].need-1
 }
 act(world,a,'accept','bell')
 act(world,b,'join','bell')
 act(world,a,'step','bell',{choice:0})
 assert.equal(b.jobs.open.bell.s,0)
 act(world,b,'step','bell',{choice:+different})
 act(world,a,'step','bell')
 assert.equal(!!b.jobs.done.bell,!different)
 if(different)act(world,b,'step','bell')
 assert.equal(a.jobs.done.bell.e,'stay')
 assert.equal(b.jobs.done.bell.e,different?'go':'stay')
 assert.equal(offersOf(site,'hand',b.jobs).some(j=>j.id==='stay'),!different)
 for(const p of [a,b]){
  assert.equal(rankOf(p,watch),2)
  assert.ok(offersOf(site,'hand',p.jobs).some(j=>j.id==='second'))
  act(world,p,'step','bell')
  assert.equal(p.jobs.orders[watch].standing,4)
 }
 assert.equal(rankOf(c,watch),1)
 assert.ok(!c.jobs.done.bell)
})
test('A charge during an open contract suspends the watch, even across a save. Only explicit amends spend money',()=>{
 const {world,a}=fixture()
 act(world,a,'joinOrder')
 act(world,a,'joinOrder',knife)
 act(world,a,'accept','bell')
 act(world,a,'step','bell',{choice:1})
 act(world,a,'accept','load')
 recordOffence(world,a,'west','assault',2)
 assert.equal(rankOf(a,watch),1)
 act(world,a,'accept','contract')
 act(world,a,'track','load')
 assert.ok(parcelOf(world.w,a.id,'load'))
 recordOffence(world,a,'west','killing',10)
 assert.equal(a.jobs.orders[watch].state,'expelled')
 assert.ok(!a.jobs.open.bell&&!a.jobs.open.load&&!parcelOf(world.w,a.id,'load'))
 assert.notEqual(a.jobs.track,'load')
 assert.equal(rankOf(a,knife),1)
 assert.ok(a.jobs.open.contract)
 const restored=new World(world.save()),p=restored.add('ash','Ash')
 p.gold=reinstatement-1
 for(const op of ['leaveOrder','joinOrder','atone'])act(restored,p,op)
 assert.equal(rankOf(p,watch),0)
 assert.equal(p.gold,reinstatement-1)
 p.gold=2*reinstatement
 act(restored,p,'atone')
 act(restored,p,'atone')
 assert.equal(p.gold,reinstatement)
 assert.equal(rankOf(p,watch),1)
 assert.deepEqual(p.jobs.open.bell.b,[1])
 assert.ok(parcelOf(restored.w,p.id,'load'))
})
test('Two older journals survive 1200 ticks with or without an order',()=>{
 for(const joins of [false,true]){
  const {world,a}=fixture()
  a.jobs.open.old={s:4,n:2,b:[1]}
  const old=world.save()
  delete old.people.ash.jobs.orders
  const w=new World(old),p=w.add('ash','Ash')
  if(joins)act(w,p,'joinOrder')
  for(let i=0;i<1200;i++)w.tick()
  assert.deepEqual(p.jobs.open.old,{s:4,n:2,b:[1]})
  assert.equal(rankOf(p,watch),+joins)
 }
})

test('A visiting speaker borrows a post without changing the host or the rank roll',()=>{
 const giver='pine.market',host={do:'ask',who:giver,text:'Here.'}
 const j=contactJob(orders.cutwardens,{id:'guest',giver,guest:'Brass',steps:[host],turnIn:'We made it.'})
 assert.equal(j.giver,giver)
 assert.equal(j.guest,'Brass')
 assert.equal(j.steps[0].guest,undefined)
 assert.deepEqual(j.steps.at(-1),{do:'ask',who:giver,guest:'Brass',text:'We made it.'})
 assert.ok(j.contact&&!j.board)
 assert.ok(!orders.cutwardens.quests.includes(j.id))
})
