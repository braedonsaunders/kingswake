import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {leaveLoot,tickLoot} from '../server/loot.js'
import {nearby} from '../shared/goods.js'
import {shipOf,galleyAt} from '../shared/galleys.js'
import {toWorld} from '../shared/galleyDeck.js'
import {holdTool} from '../shared/kit.js'
import {edgeFactor} from '../shared/weapons.js'
function lake(){
 const g=new World(null,()=>{}),a=g.add('a','Ada'),b=g.add('b','Ben')
 const q={x:-21000,z:383,y:g.atlas.height(-21000,383)}
 for(const p of [a,b]){Object.assign(p.travel,q);p.district=''}
 const take=(p,id,args={})=>g.action(p,{type:'goods',op:'all',from:'loot',to:'pack',id,...args})
 return {g,w:g.w,a,b,q,take}
}
test('a lethal blow leaves one bag, two players can look but the same bag cannot pay twice',()=>{
 const {g,w,a,b,q,take}=lake(),e={...q,hp:8,kind:'archer'}
 const who={id:a.id,growth:a.growth}
 g.marches.strike(e,who,12);g.marches.strike(e,who,12)
 assert.equal(w.province.loot.length,1)
 const [bag]=w.province.loot,gold=a.gold,other=b.gold,n=bag.goods.gold
 for(const p of [a,b])assert(nearby(w,p).some(c=>c.at==='loot'&&c.id===bag.id))
 assert.equal(a.gold,gold)
 b.travel.x+=8;take(b,bag.id);assert.equal(b.gold,other)
 b.travel.x-=8;take(a,bag.id);take(b,bag.id)
 assert.equal(a.gold,gold+n);assert.equal(b.gold,other)
 assert(!w.province.loot.length)
})
test('bags follow their deck through a restart, reject grabs through the floor and wait through an empty lake',()=>{
 const {g,w,a,q,take}=lake()
 w.time=560
 const id='augusta',pose=galleyAt(g.atlas,shipOf.get(id),w.time)
 const bag=leaveLoot(g,{...toWorld(pose,0,3),deck:{id,x:0,y:4.72,z:3},y:4.72,kind:'captain'})
 const x=bag.x
 const game=new World(JSON.parse(JSON.stringify(g.save())),()=>{})
 game.w.time+=30;tickLoot(game)
 const [moved]=game.w.province.loot
 assert.notEqual(x,moved.x)
 Object.assign(a.travel,q,{x:bag.x,z:bag.z,y:bag.y})
 take(a,bag.id);assert.ok(bag.goods.gold)
 const until=moved.until
 game.alone=true;tickLoot(game);assert.ok(moved.until>until)
 game.alone=false;game.w.time=game.w.province.bodies[0].at+890;tickLoot(game)
 assert.equal(game.w.province.loot.length,1,'unsearched bodies keep their inventory')
 assert.equal(game.w.province.bodies[0].deck.id,id)
 assert.notEqual(game.w.province.bodies[0].x,q.x)
 // Nobody lies about for ever, whether they were searched or not.
 game.w.time+=11;tickLoot(game)
 assert.equal(game.w.province.bodies.length+game.w.province.loot.length,0)
})
test('a full pack still accepts money, preserving the weapon and condition until it fits',()=>{
 const {g,w,a,q,take}=lake()
 a.goods.wood=200
 let bag
 do{w.province.loot=[];bag=leaveLoot(g,{...q,kind:'archer'})}while(!bag.weapon)
 const {condition}=bag.weapon,coins=a.gold+bag.goods.gold
 take(a,bag.id)
 assert.equal(a.gold,coins);assert.equal(bag.weapon.condition,condition);assert.ok(bag.goods.bow&&!bag.goods.gold)
 a.goods.wood=0;take(a,bag.id)
 assert.equal(a.condition.bow,condition)
 assert(edgeFactor(a,'bow')<edgeFactor({...a,condition:{}},'bow'))
 assert(!bag.goods.bow&&!bag.goods.gold)
 assert.equal(w.province.loot.length,0)
})

test('a searched body remains for four minutes and until everybody has left',()=>{
 const {g,a,b,w,q,take}=lake(),v=w.province
 const bag=leaveLoot(g,{...q,kind:'archer'})
 take(a,bag.id);assert.equal(v.loot.length,0)
 const away={...q,x:q.x+150}
 a.travel={...away};b.travel={...away}
 w.time+=235;tickLoot(g);assert.equal(v.bodies.length,1)
 b.travel={...q};w.time+=10;tickLoot(g);assert.equal(v.bodies.length,1)
 b.travel=away;tickLoot(g);assert.equal(v.bodies.length,0)
})
test('a crowded lake keeps the loot of retired distant bodies, with a soft cap of 96',()=>{
 const {g,w,q}=lake(),v=w.province
 for(let i=0;i<102;i++)leaveLoot(g,{...q,x:q.x+120+i,kind:'bear',beast:true,scale:1,yaw:0},{meat:10,pelt:3})
 w.time+=250;tickLoot(g)
 assert.equal(v.bodies.length,96)
 assert.equal(v.loot.reduce((n,b)=>n+b.goods.meat,0),1020)
})

test('a recovered captain’s maul can be equipped from the body',()=>{
 const {g,a,q,take}=lake()
 const bag=leaveLoot(g,{...q,id:1001,kind:'mauler',group:'den-still',leader:true,name:'Nell Pike'})
 const expected=bag.weapon.tier
 take(a,bag.id)
 assert.equal(a.gear.maul,expected)
 assert.ok(holdTool(a,'maul'))
 assert.equal(a.tool,'maul')
})
test('looting a new or better gun emits a separate gunFind callout with comparison and belt slot',()=>{
 const heard=[],g=new World(null,m=>heard.push(m)),a=g.add('a','Ada')
 const q={x:-21000,z:383,y:g.atlas.height(-21000,383)}
 Object.assign(a.travel,q);a.district=''
 // Fill every belt slot so auto-slot is full
 a.belt=['axe','pick','shovel','sword','hammer','bow','dressing','lantern']
 a.gear.bow=1;a.goods.dressing=1
 const bag={id:999,x:q.x,z:q.z,y:q.y,goods:{gold:5,pistol:1,ammo:2},weapon:{key:'pistol',tier:1,condition:71},until:g.w.time+600}
 g.w.province.loot=[bag]
 g.action(a,{type:'goods',op:'all',from:'loot',to:'pack',id:999})
 const find1=heard.find(m=>m.type==='gunFind'&&m.only===a.id)
 assert.ok(find1,'expected separate gunFind event on body loot')
 assert.equal(find1.key,'pistol');assert.equal(find1.condition,71);assert.equal(find1.onBelt,false)
 assert.match(find1.beats,/bow/i)
 assert.ok(Number.isInteger(find1.slot)&&find1.slot>=0&&find1.slot<8)
 // One press binds it to the suggested belt slot even when the belt was full
 g.action(a,{type:'belt',kind:find1.key,slot:find1.slot})
 assert.equal(a.belt[find1.slot],'pistol')
 // Looting a higher-condition copy beats the old one and reports the condition jump
 heard.length=0
 g.w.province.loot=[{id:1000,x:q.x,z:q.z,y:q.y,goods:{pistol:1},weapon:{key:'pistol',tier:1,condition:86},until:g.w.time+600}]
 g.action(a,{type:'goods',op:'all',from:'loot',to:'pack',id:1000})
 const find2=heard.find(m=>m.type==='gunFind'&&m.only===a.id)
 assert.ok(find2,'expected gunFind on upgrade')
 assert.match(find2.beats,/86%.*71%/)
 assert.equal(find2.onBelt,true)
 // Camp chest spoils with a gun also emit a separate gunFind callout
 heard.length=0
 g.marches.spoils({id:'test',rank:2,x:q.x,z:q.z,reward:{}},a,{goods:{ammo:2},weapon:'musket',marks:10})
 const find3=heard.find(m=>m.type==='gunFind'&&m.only===a.id)
 assert.ok(find3,'expected gunFind on camp chest gun')
 assert.equal(find3.key,'musket')
 assert.match(find3.beats,/Pistol/i)
})

test('old stamped coins travel in bags, gold from captains and silver from ordinary hands',()=>{
 const {g,q}=lake()
 const bag=kind=>leaveLoot(g,{...q,kind}).goods
 assert.equal(bag('captain').goldPiece,1)
 let silver=0
 for(let i=0;i<40;i++){
  const goods=bag('bandit')
  assert.ok(!goods.goldPiece&&!goods.goldBar&&!goods.silverBar)
  silver+=goods.silverPiece||0
 }
 assert.ok(silver>0)
 const citizen=leaveLoot(g,{...q,civilian:true}).goods
 assert.ok(!citizen.goldPiece&&!citizen.silverPiece)
})
