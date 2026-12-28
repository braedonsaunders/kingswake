// The first quarter of an hour: a boat for a button, and a fire on an empty shore.
import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {tickHolds} from '../server/holds.js'
import {outpostError} from '../shared/lakeside.js'
import {distance} from '../shared/rules.js'
import {shore,gift,lotTalk,thanks,emptyShore} from '../shared/firstLight.js'
import {slipOf} from '../shared/skiffs.js'
import {makeFirst} from '../src/firstLight.js'
import {finishSale} from './helm.js'
const {round}=Math
function newcomer(saved){
 const heard=[],world=new World(saved,m=>heard.push(m)),p=world.add('k','Newcomer')
 world.action(p,{type:'expedition',op:'land',port:'west'})
 return {world,w:world.w,v:world.w.province,p,heard,lot:()=>finishSale(world,p),said:op=>heard.filter(m=>m.type==='first'&&m.op===op),
  run(s){for(let i=0;i<s*10;i++){world.w.time=round((world.w.time+.1)*10)/10;tickHolds(world)}},
  stand(x,z){p.ship.active=false;p.district='';p.travel={x,z,y:world.atlas.height(x,z),yaw:0,pitch:0,steps:0}}}
}
test('every way through the conversation ends with the boat sold',()=>{
 const {nodes}=lotTalk,walk=(k,had,seen)=>{for(const c of nodes[k].choices){const got=had||!!c.lot;if(!c.to){assert.ok(got,k+' lets a newcomer leave without the boat');continue}assert.ok(nodes[c.to],c.to);if(!seen.includes(c.to))walk(c.to,got,[...seen,c.to])}}
 walk('first',false,['first'])
})
test('Osric sells lot forty-one once',()=>{
 const s=newcomer();assert.equal(s.p.first.s,0);const had={...s.p.goods};s.lot();assert.equal(s.p.first.s,1)
 for(const k in gift)assert.equal(s.p.goods[k]-had[k],gift[k])
 s.lot();s.lot();assert.equal(s.p.goods.wood-had.wood,gift.wood);assert.equal(s.said('lot').length,1)
})
test('nobody buys it from the far side of the lake',()=>{const s=newcomer(),wood=s.p.goods.wood;s.stand(shore.x,shore.z);s.lot();assert.equal(s.p.first.s,0);assert.equal(s.p.goods.wood,wood)})
test('the shore he talks about is empty, dry and good enough for a town',()=>{
 const s=newcomer(),h=s.world.atlas.height(shore.x,shore.z);assert.ok(h>.6&&h<12,'height '+h)
 assert.equal(outpostError(s.v,s.world.atlas,{kind:'camp',x:shore.x,z:shore.z,r:0})||'','')
 const near=s.world.atlas.nearest(shore.x,shore.z);assert.ok(distance({x:near.landX,z:near.landZ},shore)>900)
})
test('a fire there brings people, and his crowns with them',()=>{
 const s=newcomer();s.lot();s.stand(shore.x+4,shore.z)
 s.world.action(s.p,{type:'expedition',op:'plan',kind:'camp',x:shore.x,z:shore.z,r:0})
 assert.equal(s.v.holds?.length,1,'the fire founded nothing');assert.deepEqual(s.p.first,{s:2,h:s.v.holds[0].id,welcomed:false})
 const gold=s.p.gold;s.run(420);const done=s.said('done')
 assert.equal(done.length,1);assert.ok(done[0].who.length>0);assert.equal(done[0].gold,thanks);assert.equal(s.p.first.s,3);assert.ok(s.p.gold>=gold+thanks)
})
test('a fire lit without ever speaking to him counts just the same',()=>{const s=newcomer();s.p.goods.wood=6;s.stand(shore.x+4,shore.z);s.world.action(s.p,{type:'expedition',op:'plan',kind:'camp',x:shore.x,z:shore.z,r:0});assert.equal(s.p.first.s,2)})
test('a second newcomer gets the boat and camp even with a town here, a veteran is left alone',()=>{
 const s=newcomer();s.p.goods.wood=6;s.stand(shore.x+4,shore.z);s.world.action(s.p,{type:'expedition',op:'plan',kind:'camp',x:shore.x,z:shore.z,r:0})
 const q=s.world.add('j','Second');s.world.action(q,{type:'expedition',op:'land',port:'west'});assert.equal(q.first.s,0)
 const wood=q.goods.wood;finishSale(s.world,q)
 assert.equal(q.goods.wood,wood+gift.wood);assert.equal(q.first.s,1)
 const g={p:q,w:s.w,clock:0,lakePin:{...shore}},guide=makeFirst(g,{chart:()=>s.world.atlas})
 const pin=guide.sea(q.ship)
 assert.ok(distance(pin,shore)>100);assert.ok(!outpostError(s.v,s.world.atlas,{kind:'camp',x:pin.x,z:pin.z,r:0}))
 assert.equal(s.p.first.s,2)
 const o=new World(undefined,()=>{}),r=o.add('k','Old hand');delete r.first;r.travel=null;r.ship.total=900;o.action(r,{type:'expedition',op:'land',port:'west'});assert.equal(r.first,undefined)
})
test('whoever takes the skiff instead finds an empty shore within a short row, and a fire there counts',()=>{
 const s=newcomer();s.lot();const slip=slipOf(s.world.atlas,'west'),to=emptyShore(s.world.atlas,s.v,slip)
 assert.ok(to,'no empty shore near West Reach');const far=distance(slip,to);assert.ok(far>100&&far<900,'it is '+round(far)+' m off')
 // Nothing but water on the way.
 for(let d=15;d<far-25;d+=5)assert.ok(s.world.atlas.height(slip.x+(to.x-slip.x)*d/far,slip.z+(to.z-slip.z)*d/far)<-.4,'land in the way after '+d+' m')
 s.stand(to.x+(to.x-slip.x)/far*7,to.z+(to.z-slip.z)/far*7);s.world.action(s.p,{type:'expedition',op:'plan',kind:'camp',x:to.x,z:to.z,r:0});assert.equal(s.p.first.s,2)
 // And with a town on it, it is not empty any more.
 const next=emptyShore(s.world.atlas,s.v,slip);assert.ok(!next||distance(next,to)>100)
})
test('rowing keeps one landing on the compass, chart and journal, even close to the beach',()=>{
 const s=newcomer();s.lot()
 const slip=slipOf(s.world.atlas,'west'),g={p:s.p,w:s.w,clock:0,walker:{...slip,row:'west'},lakePin:{...shore}}
 const guide=makeFirst(g,{chart:()=>s.world.atlas}),beach=guide.guide().target
 assert.ok(distance(beach,slip)<900)
 assert.ok(distance(beach,shore)>200)
 for(const t of [.25,.75,.96,1]){
  g.walker.x=slip.x+t*(beach.x-slip.x);g.walker.z=slip.z+t*(beach.z-slip.z)
  g.clock+=10;g.p.district=''
  const o=guide.guide()
  assert.equal(distance(beach,o.target),0)
  assert.equal(distance(beach,g.lakePin),0)
  assert.equal(distance(beach,guide.destination()),0)
  if(t>.95)assert.match(o.text,/Step ashore/)
 }
 delete g.walker.row
 assert.match(guide.guide().text,/Press B/)
 assert.equal(distance(beach,guide.destination()),0)
 assert.equal(distance(guide.sea(g.p.ship),shore),0)
 assert.deepEqual(g.lakePin,shore)
})
test('a new camp redirects the rower and a personal pin is never overwritten',()=>{
 const s=newcomer();s.lot()
 const g={p:s.p,w:s.w,clock:0,walker:{...slipOf(s.world.atlas,'west'),row:'west'}}
 const guide=makeFirst(g,{chart:()=>s.world.atlas}),beach=guide.guide().target
 const pin=g.lakePin={x:0,z:0,name:'Fishing spot'}
 s.v.builds.push({kind:'camp',x:beach.x,z:beach.z,r:0})
 g.clock+=6
 assert.ok(distance(guide.guide().target,beach)>1)
 assert.equal(g.lakePin,pin)
})
test('a skiff on open water has no misleading pin across Keith’s Bay',()=>{
 const s=newcomer();s.lot()
 const g={p:s.p,w:s.w,clock:0,walker:{x:0,z:0,row:'west'},lakePin:{...shore}}
 const guide=makeFirst(g,{chart:()=>({height:()=>-4})})
 assert.match(guide.guide().text,/Any shore/)
 assert.equal(g.lakePin,null)
 assert.equal(guide.destination(),null)
})

test('the auction waits for a swimmer and for somebody who has already founded a town',()=>{
 const s=newcomer(),p=s.p,spawn={...p.travel}
 p.travel.swim=true;s.lot();assert.equal(p.first.s,0)
 p.travel={...spawn,x:spawn.x+18};s.lot();assert.equal(p.first.s,0)
 p.travel=spawn;s.world.action(p,{type:'first',op:'talk',page:'button'})
 p.goods.wood=6;s.stand(shore.x+4,shore.z)
 s.world.action(p,{type:'expedition',op:'plan',kind:'camp',x:shore.x,z:shore.z,r:0})
 const first=makeFirst({p,w:s.w},{chart:()=>s.world.atlas})
 assert.ok(first.locked)
 const h=p.first.h
 s.world.action(p,{type:'expedition',op:'yard'});assert.ok(p.travel)
 p.travel=spawn;p.district='west';s.lot()
 assert.ok(!first.locked);assert.deepEqual(p.first,{s:2,h,welcomed:false})
 s.world.action(p,{type:'expedition',op:'board',rev:p.ship.rev})
 assert.ok(s.said('aboard')[0]?.lit)
})
test('the guide follows the sale, the swim and the first sail even without a camp',()=>{
 const s=newcomer(),g={p:s.p,w:s.w,walker:s.p.travel,clock:0,townAt:()=>({npc:[{role:'market',x:0,z:0}]}),canBoard:()=>true}
 const first=makeFirst(g,{chart:()=>s.world.atlas})
 s.world.action(s.p,{type:'first',op:'talk',page:'button'})
 assert.match(first.guide().text,/waiting/)
 s.lot();g.walker.swim=true
 assert.match(first.guide().text,/Climb aboard/)
 const to=first.sea({...s.p.ship,sail:2,speed:1})
 assert.match(to.tip,/shore/);assert.equal(g.lakePin.name,shore.name)
})
