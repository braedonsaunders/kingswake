import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {leaveLoot,tickLoot} from '../server/loot.js'
import {nearby} from '../shared/goods.js'
import {shipOf,steamAt} from '../shared/steamers.js'
import {toWorld} from '../shared/steamDeck.js'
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
 const who={id:a.id,skills:a.skills}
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
 const id='augusta',pose=steamAt(g.atlas,shipOf.get(id),w.time)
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
 game.alone=false;game.w.time=moved.until;tickLoot(game)
 assert.equal(game.w.province.loot.length,0)
})
test('a full pack still accepts money and a recovered weapon at its existing condition',()=>{
 const {g,w,a,q,take}=lake()
 a.goods.wood=200
 let bag
 do{w.province.loot=[];bag=leaveLoot(g,{...q,kind:'archer'})}while(!bag.weapon)
 const {condition}=bag.weapon,coins=a.gold+bag.goods.gold
 take(a,bag.id)
 assert.equal(a.gold,coins);assert.equal(a.condition.bow,condition)
 assert(edgeFactor(a,'bow')<1)
 assert(!bag.goods.bow&&!bag.goods.gold)
 assert.ok(Object.keys(bag.goods).length)
 a.goods.wood=0;take(a,bag.id)
 assert.equal(w.province.loot.length,0)
})
