import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {buildStart,starts} from '../server/starts.js'
import {newGrowth,setRank,choose,rank,perk} from '../shared/growth.js'
import {perks} from '../shared/growthLife.js'
import {onFoot,skipBrush,firmStep,iceStop,bendLow,jumpFromLow,spotting} from '../shared/life.js'
import {swimDepth,swimSpeed} from '../src/swimming.js'
import {deckStep} from '../server/decks.js'
import {hideouts} from '../shared/marches.js'
import {rope} from '../shared/bell.js'
import {cutRope} from '../server/outlaws.js'
import {conceal,hidingSign,travelPractice,detect} from '../server/concealment.js'
import {listen} from '../server/animalSenses.js'
import {tameAnimal} from '../server/taming.js'
import {companionAction,tickCompanions} from '../server/companions.js'
import {saddleAction} from '../server/saddle.js'
import {vehicle} from '../shared/transport.js'
import {yearStartFor} from '../shared/season.js'
import {afflict,tickConditions} from '../server/conditions.js'
import {pickHerb,treat} from '../server/medicine.js'
import {eat,roast,tickMeals} from '../server/meals.js'
import {dishes,roastTime} from '../shared/meals.js'
import {medicines} from '../shared/medicine.js'
import {fireList,fireRecipe,panReady,servings} from '../shared/fireRecipes.js'
import {leads} from '../server/wordOfMouth.js'
import {dealPrice,original} from '../shared/bargains.js'
import {district} from '../shared/streets.js'
import {shopPoint,cost} from '../shared/shops.js'
import {give} from '../server/goods.js'
import {clearing} from './huntSites.mjs'

function grow(p,tree,n,...choices){
 assert.ok(setRank(p,tree,n))
 for(const id of choices)assert.ok(choose(p,id),id)
 return p
}
const fresh=()=>({growth:newGrowth()})
test('each fork opens at its stated rank, and only one side takes effect',()=>{
 for(const [tree,list] of Object.entries(perks)){
  assert.equal(list.length,8)
  for(const [i,row] of list.entries()){
   const n=[10,20,30,45,60,75,90,100][i],p=grow(fresh(),tree,n-1)
   for(const {id} of [row].flat())assert.ok(!perk(p,id),id)
   grow(p,tree,n)
   if(Array.isArray(row)){
    assert.ok(choose(p,row[0].id))
    assert.ok(!choose(p,row[1].id)&&!perk(p,row[1].id))
   }
   assert.ok(perk(p,[row].flat()[0].id))
  }
 }
})

test('the strongest watch gives cause, direction, and range only as trained',()=>{
 const p={...fresh(),travel:{yaw:0}},s={score:.7,d:11.7,sense:'heard',bearing:Math.PI/2}
 assert.deepEqual(hidingSign(p,s),{state:'Noticed'})
 grow(p,'sneaking',90)
 assert.deepEqual(hidingSign(p,s),{state:'Noticed',sense:'Steps',direction:'right',metres:12})
 const clock={},out=[],world={emit:m=>out.push(m),w:{time:620}}
 Object.assign(p.travel,{x:0,z:-5,posture:1,growth:p.growth})
 const tick=()=>{detect({x:0,z:0},p.travel,world.w.time,()=>true);travelPractice(world,p,clock,.5);world.w.time+=.5}
 tick();tick()
 assert.equal(out.length,1)
 assert.equal(out[0].sign.state,'Seen')
 p.travel.posture=0;tick()
 assert.equal(out[1].sign,null)
})
test('crawling, rain, the blind side, stillness and an open flame affect different senses',()=>{
 const p={...fresh(),posture:2}
 const hide=(face=1,moving=true,rain=0,d=8)=>conceal(p,face,d,moving,true,rain)
 assert.ok(hide().ear)
 grow(p,'sneaking',100,'rainStep','deadLight')
 assert.equal(hide().ear,0)
 p.posture=1
 assert.ok(hide(-1).ear)
 assert.equal(hide(1,true,.6).ear,0)
 p.posture=2;p.tool='lantern'
 assert.equal(hide().lamp,true)
 assert.equal(hide(1,false).lamp,false)
 assert.equal(hide(1,false).eye,0)
 assert.ok(hide(1,false,0,2).eye)
 assert.ok(hide(1,false).nose)
 p.growth=newGrowth();grow(p,'sneaking',100,'blindSide','stillAir')
 p.posture=1
 assert.equal(hide(-1).ear,0)
 assert.ok(hide(1,true,.6).ear)
 Object.assign(p,{id:2,x:0,z:7,posture:2,tool:'hands'})
 const game={hunt:{wind:{yaw:0,speed:10},feet:new Map(),snow:0,dark:true},w:{time:1800}}
 const scent=()=>listen(game,{x:0,z:0,yaw:0,kind:'deer'},[p],{visible:()=>false})
 assert.equal(scent(),undefined)
 p.posture=1
 assert.equal(scent().sense,'scent')
 p.gunAt=1800
 assert.equal(scent().sense,'shot')
})
test('only a crouched hook knife has an extra pace of reach on a live bell',()=>{
 const c=hideouts.find(c=>c.bell&&!c.bellCaptive),a=rope(c)
 const q={...a,y:0,z:a.z+2.3,yaw:0,posture:1}
 const game={w:{time:1,encounters:{[c.id]:{spawned:true}}},t:{height:()=>0},msg(){}}
 const cut=()=>cutRope(game,q,1.4,()=>true,[c])
 assert.ok(!cut());grow(q,'sneaking',60);q.posture=0;assert.ok(!cut());q.posture=1;assert.ok(cut())
})
test('foot speed, fording, branches, ice, wind, crouch jump and spotting',()=>{
 const p=fresh(),q={wade:.5,posture:1}
 const moves=()=>[firmStep(p,q),skipBrush(p,true),iceStop(p,true,{}),bendLow(p,q),jumpFromLow(p,true)]
 assert.ok(moves().every(x=>!x))
 grow(p,'athletics',90,'brushRunner','stormBrace')
 assert.ok(moves().every(Boolean))
 assert.ok(!firmStep(p,{wade:.9})&&!skipBrush(p,false)&&!iceStop(p,true,{run:true})&&!bendLow(p,{}))
 p.growth.spent.speed=10;p.growth.spent.perception=11
 assert.equal(onFoot(p,q),1.1);assert.equal(onFoot(p,{row:1}),1)
 assert.equal(spotting(p),1.11)
})
test('backstroke, floating, holding depth, a rising kick and a last sprint',()=>{
 const p=fresh(),g={p,clock:0,w:{time:2}},q={swim:true,x:0,z:0},input={right:0,fwd:-1}
 const speed=()=>swimSpeed(g,q,input,0)
 assert.ok(speed()<swimSpeed(g,q,{...input,fwd:1},0))
 grow(p,'athletics',100,'soundings','deepKick')
 assert.equal(speed(),swimSpeed(g,q,{...input,fwd:1},0))
 const s=g.swimmer
 s.energy=.01;swimSpeed(g,q,{right:0,fwd:0},.05);assert.equal(s.energy,1)
 s.depth=3;swimDepth(g,q,{},.3,-15);assert.equal(q.depth,3)
 swimDepth(g,q,{jump:true,run:true},.25,-15);assert.ok(s.vertical< -4)
 s.energy=.01;s.recover=true;input.run=true;speed();assert.ok(s.sprint)
})
test('Open palm takes time, respects the two paths and only a safe encounter lasts',()=>{
 const game={w:{time:20},hunt:{feet:new Map()},world:{active:new Map(),w:{time:20}},msg(){}}
 const q={id:1,x:0,z:10,yaw:0,pitch:-.12,posture:1,tool:'hands',...fresh()}
 game.world.active.set(1,q)
 let steps=0
 const e={id:3,x:0,z:0,hp:20,kind:'fox'}
 const tick=(pack=[e])=>tameAnimal(game,e,[q],pack,{visible:()=>true},()=>steps++,20)
 assert.ok(!tick())
 grow(q,'survival',45)
 assert.ok(tick());assert.ok(!e.tame)
 for(let i=0;i<32;i++){game.w.time+=.1;tick()}
 assert.equal(e.tame,q.id);assert.ok(!steps)
 grow(q,'survival',100,'gentleStag');tick();assert.equal(steps,1)
 q.gunAt=game.w.time;tick();assert.ok(!e.tame)
 delete q.gunAt;e.kind='wolf';assert.ok(!tick())
 e.kind='deer';assert.ok(tick())
 q.tool='axe';assert.ok(!tick());q.tool='hands'
 q.growth=newGrowth();grow(q,'survival',75,'wolfFriend')
 e.kind='wolf';assert.ok(!tick([e,{...e}]))
 e.target=2;assert.ok(!tick());delete e.target
 assert.ok(tick())
})

function woods(){
 const world=new World(),p=world.add('one','Pine'),{w}=world
 clearing(world,p,'deer',22)
 return {world,p,w,q:p.travel,v:w.province}
}
function light({v,w,q,p}){
 v.builds.push({...q,kind:'camp',id:++w.serial,owner:p.id,done:true})
}
test('cold water, dry tinder, winter grooming and a plant already identified',()=>{
 const ctx=woods(),{world,p,w,q,v}=ctx
 const herb=leads(world,p,'askRemedy')[0]
 assert.ok(herb)
 grow(p,'survival',60,'stableHand')
 const messages=[]
 world.msg=text=>messages.push(text)
 p.seen={[herb.k]:1}
 p.travel=herb;pickHerb(world,p,herb);p.travel=q
 assert.ok(messages.some(m=>m.includes('Used for')))
 w.yearStart=yearStartFor(w.time,1,9)
 q.wade=.6;tickConditions(world,p,.5,{});assert.ok(!p.wet)
 q.swim=true;tickConditions(world,p,.5,{});assert.ok(p.wet>30)
 delete q.swim;delete q.wade
 const vtg=vehicle(++w.serial,'horse',p.id,{...q,z:q.z+1})
 v.vehicles[vtg.id]=vtg
 saddleAction(world,p,{id:vtg.id,op:'brushHorse'})
 assert.ok(vtg.warm>w.time)
 light(ctx);tickConditions(world,p,.5,{});assert.equal(p.wet,0)
})
test('a trail hound brings up yarrow, and checking a paw gets it walking again',()=>{
 const world=buildStart(starts.get('litter'),[{key:'rowan',name:'Rowan'},{key:'iris',name:'Iris'}])
 const [p]=world.active.values(),{w}=world
 grow(p,'survival',90,'trailHound')
 const act=op=>companionAction(world,p,{op,coat:0})
 act('choose');act('whistle');act('dig')
 const before=p.goods.yarrow||0
 w.time+=3;tickCompanions(world)
 assert.equal(p.goods.yarrow,before+1)
 p.companion.hurt=w.time+60;p.companion.hp=0
 act('pet');assert.ok(!p.companion.hurt&&p.companion.hp>0)
})
test('timed cue, alternate ingredients, kettle recipes and banked coals',()=>{
 const p=fresh()
 assert.ok(!panReady(p,2.4))
 assert.equal(servings(p,roastTime),1)
 assert.ok(!fireList(p,medicines.willowtea.cost).includes('willowtea'))
 grow(p,'provisioning',90,'potStock','coldBrew')
 assert.ok(panReady(p,2.4)&&!panReady(p,1))
 assert.equal(servings(p,roastTime),2)
 const stock={grain:2,fish:1,berries:2}
 assert.deepEqual(fireRecipe(p,stock,'peasoup').cost,{grain:1,fish:1})
 assert.ok(!fireRecipe(p,stock,'oatcakes'))
 for(const k of ['cordial','willowtea'])assert.ok(fireList(p,medicines[k].cost).includes(k))
 assert.ok(!fireRecipe(p,medicines.nightdrops.cost,'nightdrops'))
 const other=grow(fresh(),'provisioning',75,'berryCake','nightBrew')
 assert.deepEqual(fireRecipe(other,stock,'oatcakes').cost,{grain:2,berries:2})
 assert.ok(fireRecipe(other,medicines.nightdrops.cost,'nightdrops'))
 assert.ok(!fireRecipe(other,stock,'peasoup'))
})
test('kettle spends once, a hot meal dries, three courses last and a poultice seals',()=>{
 const ctx=woods(),{world,w,p}=ctx
 grow(p,'provisioning',90)
 light(ctx)
 const k='willowtea'
 Object.assign(p.goods,medicines[k].cost)
 const before=p.goods[k]||0
 roast(world,p,{op:'start',key:k});w.time+=roastTime+.1;tickMeals(world);tickMeals(world)
 assert.equal(p.goods[k],before+2)
 grow(p,'provisioning',100)
 p.wet=33
 for(const id of ['peasoup','oatcakes','bearstew'])eat(world,p,id,()=>true)
 assert.equal(p.dishes.length,3)
 assert.ok(p.dishes[0].left>dishes.peasoup.seconds)
 assert.equal(p.wet,0)
 p.hp=20;afflict(world,p,'bleeding');treat(world,p,'poultice',()=>true)
 assert.equal(afflict(world,p,'bleeding'),false)
})
function visit(){
 const world=new World(),p=world.add('one','Pine'),{w}=world
 w.time=700
 const d=district(world.atlas,world.atlas.ports[0]),l=d.shops.find(b=>b.shop.kind==='gun')
 const s=l.shop,c=s.counters[0],q=shopPoint(l,c.x,c.z+1.3)
 p.travel={...d.world(q.x,q.z),y:l.y,yaw:0,pitch:0,steps:0}
 const act=(op,k)=>world.action(p,{type:'shop',op,k,id:s.id,role:c.role})
 return {world,p,w,s,act}
}
test('the counter honours its quote and takes cloth only with the perk',()=>{
 const {p,w,s,act}=visit(),o=s.list.find(o=>o.k==='musket')
 w.workshop.blackPowder=true;give(p,{gold:500,cloth:2})
 const base=cost(s,o)
 assert.equal(dealPrice(p,s,o),base)
 p.growth.spent.charisma=10
 assert.equal(dealPrice(p,s,o),Math.round(.95*base))
 assert.equal(original(p,s,o),0)
 grow(p,'speech',10)
 assert.equal(original(p,s,o),base)
 const price=dealPrice(p,s,o),gold=p.gold
 act('buy',o.k)
 assert.equal(p.gold,gold-price)
 const cloth=p.goods.cloth
 p.condition??={};p.condition[o.k]=12
 act('repairCloth',o.k);assert.equal(p.condition[o.k],12)
 grow(p,'speech',45);act('repairCloth',o.k)
 assert.equal(p.condition[o.k],100);assert.equal(p.goods.cloth,cloth-1)
 assert.equal(p.gold,gold-price)
})
test('keepers honour speech choices, two reports and real, unclaimed map leads',()=>{
 const {world,p,w,act}=visit(),answers=[]
 world.emit=m=>{if(m.directions)answers.push(m.directions)}
 const ask=k=>{w.time+=2;act('ask',k)}
 ask('askRoad');assert.equal(answers.length,0)
 grow(p,'speech',20)
 ask('askRoad');assert.equal(p.heard.length,1)
 grow(p,'speech',100,'askVillage','askFire')
 ask('askRoad');assert.equal(p.heard.length,3)
 const nearest=k=>leads(world,p,k)[0]
 const village=nearest('askVillage')
 assert.equal(village.settle.size,'village')
 ask('askVillage');assert.ok(p.heard.includes(village.id))
 ask('askRuin');ask('askRemedy');assert.equal(answers.length,3)
 for(const k of ['askCamp','askFire','oldRoutes']){
  const o=nearest(k)
  if(k==='oldRoutes')assert.ok(o.marks.some(m=>m.maps))
  ask(k);assert.ok(answers.at(-1).includes(o.name))
 }
 p.growth=newGrowth();grow(p,'speech',75,'askRuin','askRemedy')
 const ruin=nearest('askRuin')
 ask('askRuin');assert.ok(p.heard.includes(ruin.id))
 ask('askRemedy');assert.match(answers.at(-1),/Yarrow|Willow|Juniper/)
})
test('one scripted hour on foot earns practice only for distance gained',()=>{
 const {world,w,p,q}=woods(),clock={}
 const step=dx=>{w.time+=.5;q.x+=dx;travelPractice(world,p,clock,.5)}
 step(0);step(0);step(100)
 assert.ok(!p.growth.xp.athletics)
 for(let second=0;second<3600;second++){
  const dx=second%20<10?2.4:-2.4
  step(dx);step(second%2?dx:0)
 }
 assert.ok(Math.abs(p.growth.xp.athletics-3645)<.01)
 assert.equal(rank(p,'athletics'),13)
 q.posture=1;q.growth=p.growth
 step(1);assert.ok(!p.growth.xp.sneaking)
 for(let i=0;i<10;i++){
  detect({x:q.x,z:q.z+25},q,w.time,()=>true,{rain:0,range:28})
  step(.5)
 }
 assert.ok(p.growth.xp.sneaking>=9)
})
test('deck movement carries crouch and counts feet relative to the moving ship',()=>{
 const world={w:{time:5}},deck={id:3,x:0,y:1,z:0,yaw:0}
 const p={...fresh(),travel:{deck,steps:0}},ship={x:30,z:70,yaw:0}
 function move(x){
  world.w.time+=.1
  deckStep(world,p,{deck:{...deck,x},pitch:0,posture:1},ship,(d,dx)=>{d.x+=dx})
 }
 move(.1)
 assert.equal(p.travel.posture,1)
 assert.equal(deck.moved,world.w.time)
 const last=deck.moved
 ship.x+=3;move(.1)
 assert.equal(deck.moved,last)
})
test('a real fox in the clearing joins one walker and releases on injury',()=>{
 const world=new World(),p=world.add('one','Pine'),{id}=clearing(world,p,'fox',12)
 p.tool='hands';p.travel.posture=1
 grow(p,'survival',100)
 for(let tick=0;tick<40;tick++)world.tick()
 const e=world.marches.hunt.animals[id]
 assert.equal(e.tame,p.id)
 assert.ok(e.speed>0)
 e.hp--;world.tick()
 assert.ok(!e.tame)
})
