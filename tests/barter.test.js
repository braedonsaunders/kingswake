import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {barterView} from '../server/barter.js'
import {bundleSummary} from '../shared/barter.js'

test('the trade receipt counts single rations and crowns',()=>{
 assert.equal(bundleSummary({food:1,gold:1}),'1 ration, 10 silver')
 assert.equal(bundleSummary({wood:2,food:2,gold:3}),'2 timber, 2 rations, 30 silver')
})

function setup(){
 const events=[]
 const world=new World(null,m=>events.push(m))
 const a=world.add('a','Rowan'),b=world.add('b','Iris')
 a.travel={x:100,z:100,y:2,yaw:0,pitch:0,steps:0}
 b.travel={x:102,z:100,y:2,yaw:Math.PI,pitch:0,steps:0}
 a.goods.wood=10;a.goods.food=4;a.gold=25
 b.goods.fish=6;b.goods.ore=5;b.gold=10
 return {world,a,b,events}
}

test('two players hand over, ask, match, see the same state, and complete atomic swap',()=>{
 const {world,a,b,events}=setup()
 world.action(a,{type:'barter',op:'open',to:b.id})
 assert.equal(barterView(world,a.id).joined,true)
 assert.equal(barterView(world,b.id).joined,false)

 world.action(b,{type:'barter',op:'accept'})
 assert.equal(barterView(world,b.id).joined,true)

 // Rowan offers 4 timber + 5 crowns, asks for 3 fish.
 world.action(a,{type:'barter',op:'give',key:'wood',n:4})
 world.action(a,{type:'barter',op:'give',key:'gold',n:5})
 world.action(a,{type:'barter',op:'ask',key:'fish',n:3})

 const va=barterView(world,a.id),vb=barterView(world,b.id)
 assert.deepEqual(va.give,vb.theirGive)
 assert.deepEqual(va.ask,vb.theirAsk)
 assert.deepEqual(vb.give,va.theirGive)
 assert.equal(va.termsRev,vb.termsRev)

 // Iris matches Rowan's request in one step.
 world.action(b,{type:'barter',op:'match'})
 const va2=barterView(world,a.id),vb2=barterView(world,b.id)
 assert.deepEqual(vb2.give,{fish:3})
 assert.deepEqual(va2.theirGive,{fish:3})

 // Both agree on the same termsRev (even simultaneously).
 const rev=va2.termsRev
 world.action(a,{type:'barter',op:'agree',termsRev:rev,value:true})
 assert.equal(barterView(world,a.id).agree,true)
 assert.equal(barterView(world,b.id).theirAgree,true)
 world.action(b,{type:'barter',op:'agree',termsRev:rev,value:true})

 // There is only one purse between them, even though each gets a receipt.
 assert.deepEqual(events.filter(e=>e.sound==='coin').map(e=>e.at),[{x:101,y:3,z:100}])
 // Session closed and exact goods & crowns swapped with conservation.
 assert.equal(barterView(world,a.id),null)
 assert.equal(barterView(world,b.id),null)
 assert.equal(a.goods.wood,6)
 assert.equal(b.goods.wood,4)
 assert.equal(a.goods.fish,3)
 assert.equal(b.goods.fish,3)
 assert.equal(a.gold,20)
 assert.equal(b.gold,15)
})

test('editing offer clears both agreements and rejects stale termsRev',()=>{
 const {world,a,b}=setup()
 world.action(a,{type:'barter',op:'open',to:b.id})
 world.action(b,{type:'barter',op:'accept'})
 world.action(a,{type:'barter',op:'give',key:'wood',n:4})
 world.action(b,{type:'barter',op:'give',key:'fish',n:3})
 const oldRev=barterView(world,a.id).termsRev
 world.action(a,{type:'barter',op:'agree',termsRev:oldRev,value:true})
 assert.equal(barterView(world,a.id).agree,true)

 // Iris drops fish from 3 to 1 (bait-and-switch attempt).
 world.action(b,{type:'barter',op:'give',key:'fish',n:1})
 assert.equal(barterView(world,a.id).agree,false)
 assert.equal(barterView(world,b.id).agree,false)
 assert.ok(barterView(world,a.id).termsRev>oldRev)

 // Stale agree with oldRev is ignored; no goods move.
 world.action(b,{type:'barter',op:'agree',termsRev:oldRev,value:true})
 assert.equal(barterView(world,b.id).agree,false)
 assert.equal(a.goods.wood,10)
 assert.equal(b.goods.fish,6)
})

test('mid-trade disconnect is drop-safe with zero loss or duplication',()=>{
 const {world,a,b,events}=setup()
 const totalWood=a.goods.wood+b.goods.wood
 const totalFish=a.goods.fish+b.goods.fish
 const totalGold=a.gold+b.gold

 world.action(a,{type:'barter',op:'open',to:b.id})
 world.action(b,{type:'barter',op:'accept'})
 world.action(a,{type:'barter',op:'give',key:'wood',n:6})
 world.action(a,{type:'barter',op:'give',key:'gold',n:12})
 world.action(b,{type:'barter',op:'give',key:'fish',n:4})
 const rev=barterView(world,a.id).termsRev
 world.action(a,{type:'barter',op:'agree',termsRev:rev,value:true})

 // Connection drops for Iris right before she agrees!
 world.remove(b)

 assert.equal(barterView(world,a.id),null)
 assert.equal(barterView(world,b.id),null)
 assert.ok(events.some(e=>e.type==='barter'&&e.op==='closed'&&e.only===a.id))
 assert.equal(a.goods.wood,10)
 assert.equal(b.goods.wood,0)
 assert.equal(a.goods.fish,0)
 assert.equal(b.goods.fish,6)
 assert.equal(a.gold,25)
 assert.equal(b.gold,10)
 assert.equal(a.goods.wood+b.goods.wood,totalWood)
 assert.equal(a.goods.fish+b.goods.fish,totalFish)
 assert.equal(a.gold+b.gold,totalGold)
})

test('pack overflow refuses swap cleanly without partial transfer',()=>{
 const {world,a,b}=setup()
 // Fill Iris's pack right to the 400 weight cap (133 stone * 3 = 399).
 b.goods.stone=133;b.goods.fish=0;b.goods.ore=0;b.goods.food=0
 world.action(a,{type:'barter',op:'open',to:b.id})
 world.action(b,{type:'barter',op:'accept'})
 world.action(a,{type:'barter',op:'give',key:'wood',n:5}) // 10 weight, exceeds Iris's 1 remaining capacity
 const rev=barterView(world,a.id).termsRev
 world.action(a,{type:'barter',op:'agree',termsRev:rev,value:true})
 world.action(b,{type:'barter',op:'agree',termsRev:rev,value:true})

 const view=barterView(world,a.id)
 assert.ok(view,'trade stays open on pack overflow')
 assert.equal(view.agree,false)
 assert.equal(view.theirAgree,false)
 assert.match(view.note,/Not enough room/)
 assert.equal(a.goods.wood,10)
 assert.equal(b.goods.wood,0)
})

test('walking too far apart cancels the trade cleanly',()=>{
 const {world,a,b}=setup()
 world.action(a,{type:'barter',op:'open',to:b.id})
 world.action(b,{type:'barter',op:'accept'})
 world.action(a,{type:'barter',op:'give',key:'wood',n:3})
 b.travel.x=140
 world.tick()
 assert.equal(barterView(world,a.id),null)
 assert.equal(a.goods.wood,10)
})

test('a request for a single copper can be matched and settled once',()=>{
 const {world,a,b}=setup()
 const act=(p,op,o={})=>world.action(p,{type:'barter',op,...o})
 act(a,'open',{to:b.id});act(b,'accept')
 act(a,'ask',{key:'gold',copper:1});act(b,'match')
 const {give,termsRev}=barterView(world,b.id)
 assert.equal(bundleSummary(give),'1 copper')
 act(a,'agree',{termsRev});act(b,'agree',{termsRev})
 assert.equal(a.gold,25.001)
 assert.equal(b.gold,9.999)
})
