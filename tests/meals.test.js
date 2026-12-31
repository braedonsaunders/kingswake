import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Vector3} from 'three'
import {World} from '../server/world.js'
import {burden,weights} from '../shared/goods.js'
import {butcher} from '../shared/hunt.js'
import {benefit,ingredients,dishes,recipes,mealNames} from '../shared/meals.js'
import {mealModel} from '../src/meals.js'
import {wares,role,trades} from '../shared/market.js'
import {needs} from '../shared/kit.js'
import {tickMeals} from '../server/meals.js'
import {clearing} from './huntSites.mjs'

function fire(){
 const events=[],world=new World(null,e=>events.push(structuredClone(e))),p=world.add('one','Pine'),a=world.add('two','Lark')
 clearing(world,p,'deer',22)
 a.travel={...p.travel}
 const {x,y,z}=p.travel,w=world.w,b={x,y,z:z-1.8,kind:'camp',id:++w.serial,done:true,owner:p.id,r:0}
 w.province.builds.push(b)
 const cook=(op,extra={},who=p)=>world.action(who,{type:'roast',op,...extra})
 const use=k=>world.action(p,{type:'use',kind:k})
 return {world,p,a,w,b,cook,use,events}
}
test('twelve range recipes each debit once at a real pot and cannot be made from the pack',()=>{
 const {world,p,w,b}=fire()
 b.kind='deck'
 b.furniture=[{id:1,kind:'pot',x:b.x,y:b.y,z:b.z}]
 const cook=kind=>world.action(p,{type:'workshop',op:'craft',base:b.id,id:1,kind})
 let count=0
 for(const [id,[station,,tech,cost,k]] of Object.entries(recipes)){
  if(station!=='pot')continue
  count++
  Object.assign(p.goods,cost)
  assert.ok(needs(w,p,k))
  world.action(p,{type:'pack',kind:k})
  assert.equal(p.goods[k],0)
  w.workshop.known[tech]=false
  cook(id);assert.equal(p.goods[k],0)
  w.workshop.known[tech]=true
  cook(id);assert.equal(p.goods[k],1,k)
  for(const g in cost)assert.equal(p.goods[g],0)
  cook(id);assert.equal(p.goods[k],1)
 }
 assert.equal(count,12)
})
test('a shared fire rewards timing, gives a normal serving on a miss and never consumes after walking away',()=>{
 const {world,p,a,w,b,cook}=fire()
 p.goods.meat=2;a.goods.fish=1
 const at=w.time
 cook('start',{key:'meat'});cook('start',{key:'fish'},a)
 w.time+=2.6
 cook('finish',{at:0});assert.equal(p.goods.meat,2)
 cook('finish',{at});cook('finish',{at})
 assert.equal(p.goods.roast,2);assert.equal(p.goods.meat,1)
 w.time+=2;tickMeals(world)
 assert.equal(a.goods.spitfish,1);assert.equal(a.goods.fish,0)
 cook('start',{key:'meat'});p.travel.x+=6;w.time+=4;tickMeals(world)
 assert.equal(p.goods.meat,1)
 p.travel.x=b.x;cook('start',{key:'meat'});cook('finish',{at:w.time})
 assert.equal(p.goods.roast,3)
})
test('two effects, renewals, expiry, real healing and warmth, and no time lost while away',()=>{
 const {world,w,p,use}=fire()
 p.food=4;p.hp=60;p.chill=33
 Object.assign(p.goods,{roast:1,grunt:1,venison:1,pemmican:1})
 use('roast');assert.equal(p.food,39);assert.ok(benefit(p,'mend'))
 use('grunt');use('venison');assert.equal(p.dishes.length,2)
 tickMeals(world)
 assert.equal(p.hp,61);assert.equal(p.chill,31)
 use('pemmican');assert.ok(!benefit(p,'mend'));assert.equal(burden(p).free,250)
 const left=p.dishes[1].left
 world.remove(p);w.time+=600;tickMeals(world)
 const fresh=new World(JSON.parse(JSON.stringify(world.save()))),back=fresh.add('one','Pine')
 assert.equal(back.dishes[1].left,left)
 back.dishes[1].left=1;tickMeals(fresh)
 assert.equal(burden(back).free,200)
})
test('butchery by animal, markets, weights and one model for each serving or ingredient',()=>{
 assert.deepEqual(butcher('deer',true),{meat:7,hide:2})
 for(const [k,skin] of [['bear','bearskin'],['wolf','pelt'],['moose','moosehide']])assert.equal(butcher(k)[skin],2,k)
 assert.ok(butcher('hare').meat<butcher('deer').meat)
 for(const k in ingredients){
  assert.ok(wares[k].base)
  const markets=Object.keys(trades).map(id=>role(id,k))
  assert.equal(markets.filter(x=>x==='makes').length,2)
  assert.ok(markets.some(x=>x&&x!=='makes'))
 }
 for(const k in mealNames){
  assert.ok(weights[k])
  const size=new Box3().setFromObject(mealModel(k)).getSize(new Vector3()).length()
  assert.ok(size>.1&&size<.5,k)
 }
 for(const d of Object.values(dishes))assert.ok(d.fill>0&&d.seconds>=180)
})

test('hunger is stilled one bite after another, in a fight as well, but healing keeps its limit',()=>{
 const {world,p,w}=fire(),tick=n=>{for(let i=0;i<n;i++){w.time=Math.round((w.time+.1)*10)/10;tickMeals(world)}}
 w.province.builds.length=0;p.food=0;p.hp=60;p.goods.trailbread=2;p.goods.bannock=6;p.goods.food=9;p.fightAt=w.time
 const bite=k=>{p.fightAt=w.time;const was=p.food;world.action(p,{type:'use',kind:k});tick(20);return p.food-was}
 assert.ok(bite('trailbread')>40);const healing=p.heal?.left;assert.ok(healing>0)
 p.heal=null;assert.ok(bite('trailbread')>40,'straight afterwards');assert.equal(p.heal,null,'without healing again')
 assert.ok(bite('food')>0);assert.ok(p.food>=95,'full after three bites')
})
