import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {emptyGoods} from '../server/goods.js'
import {consumeLabel,consumeEffects,portions} from '../shared/consume.js'
import {medicines} from '../shared/medicine.js'
import {dishes} from '../shared/meals.js'
import {hints,footHints} from '../src/controlHints.js'
import {byRoad} from '../shared/marches.js'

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

test('every food and medicine says what it does before it is used, and nothing it does not do',()=>{
 for(const k of items){
  const line=consumeEffects(k);assert.doesNotMatch(line,/\+0/,k)
  if(k==='food'||k==='stew')assert.match(line,/Hunger \+\d/,k)
 }
 assert.equal(consumeEffects('dressing'),'Health +35.')
 assert.equal(consumeEffects('trailbread'),'Health +32 over 5 s · Hunger +46.')
 assert.equal(consumeEffects('food'),'Hunger +32.')
 assert.equal(consumeEffects('stew'),'Hunger +65.')
 assert.match(consumeEffects('roast'),/Health \+1 every 2 s.*Hunger \+35/)
 assert.equal(consumeEffects('poultice'),'Health +60 over 20 s.')
 assert.equal(consumeEffects('wood'),'')
})

test('eating in a fight takes time, is interrupted by hits, heals gradually, and cannot be spammed; dressings stay quick',()=>{
 const g=new World(),p=g.add('fighter','Fighter'),{w}=g
 const camp=byRoad.get('road-ash'),fx=camp.x-6,fz=camp.z+9
 p.travel={x:fx,z:fz,y:g.atlas.height(fx,fz),yaw:0,pitch:0,steps:0};p.district='';p.safe=0
 Object.assign(w.province.encounters[camp.id],{spawned:true,cleared:false,looted:false})
 const foe={id:++w.serial,kind:'bandit',wild:true,group:camp.id,x:fx,z:fz-1.7,y:g.atlas.height(fx,fz-1.7),hp:120,maxHp:120,angle:0,next:0,wind:0}
 w.province.enemies.push(foe)
 p.hp=40;p.food=30;p.ills={bleeding:1};p.goods.trailbread=10;p.goods.dressing=3
 // Dressing stays quick in a fight
 g.action(p,{type:'use',kind:'dressing'})
 assert.equal(p.hp,75,'dressing heals immediately in a fight')
 assert.ok(!p.ills?.bleeding,'dressing stops bleeding immediately')
 assert.equal(p.goods.dressing,2)

 // Eating in a fight starts a short eating action instead of instant effect
 p.hp=40;p.food=30
 g.action(p,{type:'use',kind:'trailbread'})
 assert.ok(p.eating,'eating in a fight starts an eating action')
 assert.equal(p.hp,40,'eating in a fight does not heal immediately')
 assert.equal(p.food,30,'eating in a fight does not feed immediately')
 assert.equal(p.goods.trailbread,10,'food is not consumed before finishing')

 // Taking a hit interrupts eating
 for(let i=0;i<16&&p.eating;i++)g.tick()
 assert.ok(p.hp<40,'enemy landed a hit while player was eating')
 assert.ok(!p.eating,'a hit interrupts eating')
 assert.ok(p.food<=30,'interrupted eating does not feed')
 assert.equal(p.goods.trailbread,10)

 // Uninterrupted eating completes after ~1.8s and heals over several seconds
 p.hp=40;p.food=30;foe.stun=w.time+120
 g.action(p,{type:'use',kind:'trailbread'})
 assert.ok(p.eating)
 for(let i=0;i<20;i++)g.tick()
 assert.ok(!p.eating,'eating action finishes')
 assert.equal(p.goods.trailbread,9)
 assert.ok(p.food>=75,'eating feeds on completion')
 assert.ok(p.hp<72&&p.heal,'healing happens over a few seconds, not all at once')
 for(let i=0;i<60;i++)g.tick()
 assert.ok(p.hp>=70,'gradual healing finishes over a few seconds')

 // Bread always fills an empty stomach. It mends a wound twice in one fight.
 let eaten=1,mended=1
 for(let n=0;n<8;n++){
  for(let i=0;i<200;i++)g.tick()
  p.hp=40;p.food=30
  foe.stun=w.time+120
  const before=p.goods.trailbread
  g.action(p,{type:'use',kind:'trailbread'})
  for(let i=0;i<25;i++)g.tick()
  if(p.goods.trailbread<before){eaten++;assert.ok(p.food>=75,'a meal fills, whichever it is')}
  if(p.heal||p.hp>42)mended++
 }
 assert.equal(eaten,9,'hunger can be stilled in a fight')
 assert.ok(mended<=2,'food mends no more than twice in one fight, mended '+mended)

 // Once clear of the fight, eating works normally again
 foe.hp=0;w.province.enemies.length=0
 for(let i=0;i<200;i++)g.tick()
 p.hp=50;p.food=40
 const beforeClear=p.goods.trailbread
 g.action(p,{type:'use',kind:'trailbread'})
 assert.ok(!p.eating,'out of combat eating finishes without fight delay')
 assert.equal(p.goods.trailbread,beforeClear-1)
 assert.ok(p.food>=85&&p.heal)
})

test('a nearly full bar keeps its ration both on the road and in a fight',()=>{
 const g=new World(),p=g.add('trail','Walker')
 p.goods.food=8
 const eat=()=>g.action(p,{type:'use',kind:'food'})
 for(const value of [98.365,95]){
  p.food=value
  eat()
  assert.equal(p.goods.food,8)
  assert.equal(p.food,value)
 }
 p.fightAt=g.w.time
 eat()
 assert.ok(!p.eating)
 delete p.fightAt
 p.food=60
 eat()
 assert.equal(p.goods.food,7)
 assert.equal(p.food,92)
})

test('a ration reports the change on the food bar when hunger is fractional',()=>{
 const log=[],world=new World(null,m=>log.push(m)),p=world.add('cook','Cook')
 p.food=39.001;p.goods.food=1
 world.action(p,{type:'use',at:'pack',kind:'food'})
 assert.equal(Math.ceil(p.food),72)
 assert.ok(log.some(m=>m.text==='Food +32'))
})
