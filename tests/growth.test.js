import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {World} from '../server/world.js'
import {treat} from '../server/medicine.js'
import {tickMeals} from '../server/meals.js'
import {readSave} from '../server/readSave.js'
import {tidings,heed} from '../shared/tidings.js'
import {will} from '../shared/will.js'
import {tickPlaces} from '../server/places.js'
import {district} from '../shared/streets.js'
import {barOf} from '../server/keepers.js'
import {keeperOf} from '../shared/keepers.js'
import {copper,fromSilver} from '../shared/purse.js'
import {newGrowth,trees,ranks,attributes,attr,level,points,rank,progress,perk,choice,choose,spendPoint,
 setRank,learn,discover,maxHealth,maxStamina,willRegen,moveFactor,changeCost,trainer,validGrowth} from '../shared/growth.js'

const player=()=>({id:1,growth:newGrowth()})
const json=x=>JSON.parse(JSON.stringify(x))
test('every rung has a distinct lesson, the two forks wait for a choice and only the chosen lesson applies',()=>{
 assert.equal(trees.length,25)
 assert.deepEqual(ranks,[10,20,30,45,60,75,90,100])
 const ids=new Set()
 for(const tree of trees){
  assert.deepEqual(tree.perks.map(r=>r.rank),ranks)
  for(const row of tree.perks){
   const n=row.rank===30||row.rank===75?['combatMagic','athletics'].includes(tree.id)?3:2:1
   assert.equal(row.options.length,n,tree.id)
   for(const o of row.options){
    assert.ok(o.text&&o.name&&!ids.has(o.id),o.id)
    ids.add(o.id)
    const p=player()
    setRank(p,tree.id,row.rank-1)
    assert.ok(!perk(p,o.id)&&!choose(p,o.id))
    setRank(p,tree.id,row.rank)
    assert.equal(perk(p,o.id),n===1)
    assert.equal(choose(p,o.id),n>1)
    for(const other of row.options){
     assert.equal(perk(p,other.id),other===o)
     assert.ok(!choose(p,other.id))
    }
    assert.ok(validGrowth(p))
   }
  }
 }
 assert.equal(ids.size,254)
})

test('practice reaches the evening, fortnight and mastery milestones and never decays',()=>{
 const p=player(),events=[],w={w:{time:0},emit:m=>events.push(m)}
 assert.equal(level(p),1)
 assert.deepEqual(progress(p,'axe'),{rank:1,xp:0,need:22})
 for(let minute=1;minute<=3600;minute++){
  w.w.time+=60
  learn(w,p,'axe',60)
  if(minute===2)assert.equal(level(p),2)
  if(minute===60)assert.equal(rank(p,'axe'),13)
  if(minute===210)assert.equal(rank(p,'axe'),24)
  if(minute===900)assert.equal(rank(p,'axe'),50)
 }
 assert.deepEqual(progress(p,'axe'),{rank:100,xp:0,need:0})
 assert.equal(learn(w,p,'axe',60),0)
 assert.ok(events.every(m=>m.type==='growth'&&m.only===1))
 const before=json(p)
 w.w.time+=1e8
 assert.equal(rank(p,'axe'),100)
 assert.deepEqual(p,before)
})
test('practice rejects bogus grants, tapers repeated work, and keeps each crew member independent',()=>{
 const p=player(),q=player(),w={w:{time:2}}
 for(const key of ['constructor','__proto__','',null,{}])assert.equal(learn(w,p,key,90),0)
 for(const n of [-1,0,NaN,Infinity,'12'])assert.equal(learn(w,p,'axe',n),0)
 assert.equal(learn(w,{},'blade',10),0)
 for(let i=0;i<100;i++)learn(w,p,'crafting',10,'one recipe')
 assert.ok(p.growth.total>=30&&p.growth.total<=40)
 assert.equal(learn(w,q,'crafting',10,'one recipe'),10)
 assert.equal(learn(w,p,'crafting',10,'another recipe'),10)
 w.w.time+=61
 assert.equal(learn(w,p,'crafting',10,'one recipe'),10)
 assert.equal(rank(q,'crafting'),1)
})

test('attribute spending changes existing bars, keeps their missing amounts and cannot overspend',()=>{
 const world=new World(),p=world.add('one','One'),q=world.add('two','Two')
 const spend=key=>world.action(p,{type:'growth',op:'attribute',key})
 spend('health')
 assert.equal(maxHealth(p),100)
 discover(world,p,1600)
 assert.equal(points(p),10)
 p.hp=70;p.stamina=42;p.will=80
 for(const key of ['constructor','__proto__','',null,{},['health']])spend(key)
 p.travel.ride=123
 for(const a of attributes)spend(a.id)
 delete p.travel.ride
 assert.equal(attributes.length,10)
 assert.equal(points(p),0)
 spend('health')
 assert.deepEqual([p.hp,maxHealth(p),p.stamina,maxStamina(p),p.will,will(p).max],[72,102,44,102,82,102])
 p.worn.cloak='cloak';p.gear.cloak=2
 assert.equal(will(p).max,114)
 assert.equal(willRegen(p),1.006)
 assert.equal(moveFactor(p),1.002)
 assert.ok(Math.abs(learn(world,p,'sailing',100)-100.3)<1e-9)
 assert.equal(attr(q,'health'),5)
 assert.equal(points(q),0)
 // A full life: three hundred points, nowhere near enough for everything.
 discover(world,p,1e7)
 assert.equal(level(p),151)
 assert.equal(points(p),290)
 for(const a of attributes){
  while(spendPoint(p,a.id));
  if(points(p))assert.equal(attr(p,a.id),100)
 }
 assert.equal(points(p),0)
 assert.ok(attributes.some(a=>attr(p,a.id)<10))
 assert.ok(maxHealth(p)<=300&&validGrowth(p))
})

test('the server checks the inn, old choice and exact silver before a paid change, including retries',()=>{
 const world=new World(),p=world.add('one','One'),w=world.w
 const send=(op,id)=>world.action(p,{type:'growth',op,id})
 w.time=900
 setRank(p,'sneaking',30)
 send('choose','rainStep');send('choose','blindSide')
 p.gold=20
 send('change','blindSide')
 assert.equal(choice(p,'sneaking',30),'rainStep')
 for(const port of world.atlas.ports){
  const bar=barOf(district(world.atlas,port))
  p.travel={x:bar.x,z:bar.z+1,y:bar.y,yaw:0,pitch:0,steps:0}
  assert.equal(trainer(world.snap().players[0]),keeperOf(port.id).name,port.id)
 }
 p.gold=2.499
 send('change','blindSide')
 assert.equal(p.gold,2.499)
 assert.ok(perk(p,'rainStep'))
 p.gold=2.501
 for(const id of ['blindSide','blindSide','rainStepWrong','mendWard','shortRest'])send('change',id)
 assert.ok(perk(p,'blindSide')&&!perk(p,'rainStep'))
 assert.equal(copper(p.gold),2501-fromSilver(changeCost))
})

test('first discoveries count once, an owner sees new ranks over a delta and a rejoin keeps them',()=>{
 const world=new World(),p=world.add('one','One'),wire=tidings(),view=wire.view(p.id)
 world.w.time=1
 tickPlaces(world)
 const first=p.growth.total
 assert.ok(first>0)
 world.w.time=2
 tickPlaces(world)
 assert.equal(p.growth.total,first)
 wire.look(world.snap())
 const before=heed(null,json({...wire.welcome(view),rev:wire.rev}))
 learn(world,p,'sailing',100)
 wire.look(world.snap())
 const after=heed(before,JSON.parse(wire.since(before.rev,view)))
 assert.equal(rank(before.players[0],'sailing'),1)
 assert.equal(rank(after.players[0],'sailing'),3)
 world.remove(p)
 assert.deepEqual(world.add('one','One').growth,p.growth)
})

test('a stamped lake preserves gear, gifts, ships, recipes and quests while starting at one, then round trips new choices',t=>{
 const root=mkdtempSync(join(tmpdir(),'kw-growth-')),file=join(root,'lake.json')
 t.after(()=>rmSync(root,{recursive:true,force:true}))
 const world=new World(),a=world.add('one','One')
 a.gear.bow=6;a.gifts={windcall:true};a.ship.name='Dawn';a.jobs.done.example=1
 world.w.workshop.made.example=3
 const saved=json(world.save()),old=saved.people.one
 delete old.growth
 old.skills={logging:20,mining:43,magic:90};old.perks={logger:true};old.angling.xp=84
 const load=s=>{writeFileSync(file,JSON.stringify(s));return new World(readSave(file))}
 const again=load(saved),p=again.add('one','One')
 assert.deepEqual(p.growth,newGrowth())
 assert.ok(!('skills' in p)&&!('perks' in p)&&!('xp' in p.angling))
 assert.equal(p.gear.bow,6);assert.ok(p.gifts.windcall);assert.equal(p.ship.name,'Dawn')
 assert.equal(p.jobs.done.example,1);assert.equal(again.w.workshop.made.example,3)
 setRank(p,'blade',75);choose(p,'bladeHand');spendPoint(p,'intelligence')
 learn(again,p,'blade',.5)
 const next=json(again.save())
 assert.deepEqual(load(next).people.one.growth,p.growth)
 next.people.one.growth.spent.health=500
 assert.throws(()=>load(next),/could not load/)
})

test('healing food and medicines still work beyond the initial bars',()=>{
 const world=new World(),p=world.add('one','One')
 discover(world,p,1600)
 for(let i=0;i<5;i++){
  spendPoint(p,'health')
  spendPoint(p,'stamina')
 }
 p.hp=105;p.stamina=104
 p.dishes=[{k:'roast',left:3}]
 world.w.time=2
 tickMeals(world)
 assert.equal(p.hp,106)
 p.goods.poultice=1;p.goods.tonic=1
 treat(world,p,'poultice')
 assert.equal(p.heal.left,60)
 treat(world,p,'tonic')
 assert.equal(p.stamina,110)
})

test('fractional practice crosses the same boundaries as whole seconds, and lower test ranks clear locked forks',()=>{
 const p=player(),world={w:{time:0}}
 for(let i=0;i<500;i++){
  learn(world,p,'navigation',.2)
  if(i===109)assert.equal(rank(p,'navigation'),2)
 }
 assert.equal(p.growth.total,100)
 assert.equal(level(p),2)
 setRank(p,'navigation',75)
 choose(p,'pinShoal');choose(p,'pinKeel')
 setRank(p,'navigation',60)
 assert.ok(validGrowth(p))
 assert.equal(choice(p,'navigation',75),undefined)
 assert.equal(choice(p,'navigation',30),'pinKeel')
})
