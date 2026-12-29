import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {emptyGoods} from '../server/goods.js'
import {consumeLabel,consumeEffects,portions} from '../shared/consume.js'
import {medicines} from '../shared/medicine.js'
import {dishes} from '../shared/meals.js'
import {hints,footHints} from '../src/controlHints.js'

const items=['dressing','trailbread','stew',...Object.keys(portions),...Object.keys(dishes),...Object.keys(medicines)]
test('every serving can be used directly in the pack or in storage',()=>{
 const g=new World(),p=g.add('cook','Cook'),{w}=g,q=p.travel
 const chest={id:++w.serial,kind:'largeChest',done:true,x:q.x+1,y:q.y,z:q.z,r:0,owner:p.id,goods:emptyGoods()}
 w.province.builds.push(chest)
 for(const at of ['pack','chest'])for(const k of items){
  assert(consumeLabel(k),k)
  const source=at==='pack'?p:chest
  Object.assign(p,{food:15,hp:30,fed:0,dishes:[],guards:{},heal:null,ills:{bleeding:1,poison:20},chill:10})
  p.goods[k]=1;source.goods[k]=2;source.lay=[[k,1],null,[k,1]]
  const act=()=>g.action(p,{type:'use',kind:k,at,id:chest.id,cell:2})
  act();g.snap()
  assert.equal(source.goods[k],1,k);assert.equal(p.goods[k],1);assert.deepEqual(source.lay[0],[k,1])
  assert(p.food>15||p.hp>30||p.heal||Object.keys(p.guards).length,k)
  act();assert.equal(source.goods[k],1,'stale position '+k)
 }
})

test('a full pack can eat out of a chest but no one can use a locked, distant or stale serving',()=>{
 const g=new World(),p=g.add('t','T'),{w}=g,q=p.travel
 const b={id:++w.serial,x:q.x+1,y:q.y,z:q.z,r:0,kind:'largeChest',owner:123,done:true,locked:true,goods:{...emptyGoods(),food:3}}
 w.province.builds.push(b)
 const use=(kind='food')=>g.action(p,{type:'use',at:'chest',id:b.id,kind})
 p.goods.stone=133;p.food=35
 use();assert.equal(b.goods.food,3)
 b.locked=false;b.x+=30;use();assert.equal(b.goods.food,3)
 b.x-=30;use();assert.equal(b.goods.food,2);assert.equal(p.food,67)
 use('stone');use('__proto__');assert.equal(p.goods.stone,133)
 p.food=100;use();assert.equal(b.goods.food,2)
})

test('crafting trail bread puts it in the pack without eating it',()=>{
 const g=new World(),p=g.add('baker','Baker')
 p.hp=50;p.food=40;p.goods.food=3
 g.action(p,{type:'craft',kind:'meal'})
 assert.equal(p.hp,50,'crafting food must not heal immediately')
 assert.equal(p.food,40,'crafting food must not feed immediately')
 assert.equal(p.goods.food,2)
 assert.equal(p.goods.trailbread,1)
 p.hp=100;p.food=98
 g.action(p,{type:'craft',kind:'meal'})
 assert.equal(p.food,98,'crafting at full health must not eat')
 assert.equal(p.goods.trailbread,2)
})

test('brief controls expire per tool, duplicate prompts collapse, off stays off',()=>{
 const g={clock:20,options:{},p:{tool:'sword'},mode:'play',walker:{}}
 assert.equal(footHints(g).length,2)
 g.clock+=8;assert.deepEqual(footHints(g),[])
 g.p.tool='bow';assert.equal(footHints(g).length,2)
 g.p.tool='sword';assert.deepEqual(footHints(g),[])
 g.options.controlHints='always'
 assert.equal(footHints(g).length,2)
 assert.deepEqual(hints(g,'walk',[['Y','Pack'],['X','Pack'],['Y','Door'],['A','Leap'],['B','Run']]),[['Y','Pack'],['A','Leap']])
 g.options.controlHints='off';assert.deepEqual(footHints(g),[])
})

test('every consumable reports both health and hunger effects before use',()=>{
 for(const k of items){
  const line=consumeEffects(k)
  assert.match(line,/Health/i,k+' missing health effect')
  assert.match(line,/Hunger/i,k+' missing hunger effect')
 }
 assert.match(consumeEffects('dressing'),/Health \+35.*Hunger \+0/)
 assert.match(consumeEffects('trailbread'),/Health \+32.*Hunger \+46/)
 assert.match(consumeEffects('food'),/Health \+0.*Hunger \+32/)
 assert.match(consumeEffects('stew'),/Health \+0.*Hunger \+65/)
 assert.match(consumeEffects('roast'),/Health \+1\/2 s.*Hunger \+35/)
 assert.match(consumeEffects('poultice'),/Health \+60 over 20 s.*Hunger \+0/)
 assert.equal(consumeEffects('wood'),'')
})
