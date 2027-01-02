import {setRank} from '../shared/growth.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {nearbyGrove} from '../shared/grove.js'
import {outpostError} from '../shared/lakeside.js'
import {crafts,plans} from '../shared/rules.js'

// A stretch of wild shore a short walk from Still Water.
const X=-21000,Z=383
const tick=(game,n)=>{for(let i=0;i<n;i++)game.tick()}
const act=(game,p,type,fields={})=>game.action(p,{type,...fields})
const shore=(game,p,op,fields={})=>act(game,p,'expedition',{op,...fields})
function stand(game,p,x=X,z=Z){
 p.travel={x,z,y:game.atlas.height(x,z),yaw:0,pitch:0,steps:0};p.district=''
}
function swing(game,p,tool){
 p.tool=tool
 shore(game,p,'attack')
 tick(game,4)
}
const wild=(game,type)=>nearbyGrove(game.atlas.source,X,Z,35).filter(n=>n.type===type&&n.y>1&&!game.w.province.felled[n.id])
function gather(game,p,node){
 const {province:v}=game.w,tool=node.type==='rock'?'pick':'axe'
 stand(game,p,node.x,node.z+2)
 for(let i=0;i<12&&!v.felled[node.id];i++)swing(game,p,tool)
 assert.ok(v.felled[node.id],`could not harvest ${node.type} at ${node.x}, ${node.z}`)
 if(tool==='pick')return
 assert.ok(v.logs[node.id])
 tick(game,22)
 for(let i=0;i<2&&v.logs[node.id];i++)swing(game,p,tool)
 assert.ok(!v.logs[node.id],'split the downed timber')
 act(game,p,'goods',{op:'take',id:v.piles.find(o=>o.timber).id})
}
function plan(game,p,kind,x,z,r=0){
 const {builds}=game.w.province,n=builds.length
 shore(game,p,'plan',{kind,x,z,r})
 assert.equal(builds.length,n+1,`plan ${kind} at ${x}, ${z}`)
 return builds.at(-1)
}
const craft=(game,p,kind)=>act(game,p,'craft',{kind})
const restore=game=>new World(JSON.parse(JSON.stringify(game.save())))

test('harvests stay with the gatherer and a private plan waits for its owner',()=>{
 const game=new World(),a=game.add('a','Pine'),b=game.add('b','Ash'),{w}=game,v=w.province
 const [tree]=wild(game,'tree'),[rock]=wild(game,'rock')
 stand(game,a,tree.x,tree.z+2);a.tool='axe'
 shore(game,a,'attack');shore(game,a,'attack')
 assert.equal(v.damage[tree.id],1,'attack cooldown')
 gather(game,b,tree)
 assert.equal(a.goods.wood,0);assert.equal(b.goods.wood,6)
 assert.equal(a.jobs.logging||0,0);assert.equal(b.jobs.logging,1)
 stand(game,a);stand(game,b)
 const hall=plan(game,a,'cottage',X-15,Z)
 game.remove(a);shore(game,a,'cancel',{id:hall.id});tick(game,60)
 assert.equal(hall.count,0);assert.equal(b.goods.wood,6)
 const back=game.add('a','Elm')
 assert.equal(back.id,a.id);assert.equal(back.name,'Elm')
 act(game,b,'goods',{op:'drop',key:'wood',n:6})
 act(game,a,'goods',{op:'take',id:v.piles[0].id})
 tick(game,60);assert.equal(hall.count,6);assert.equal(hall.short,'stone')
 gather(game,a,rock);stand(game,a);tick(game,30)
 assert.ok(hall.done);assert.equal(a.growth.xp.crafting,hall.total*2)
 const wall=plan(game,a,'wall',X-8,Z);a.goods.stone=3
 game.remove(a);tick(game,7)
 assert.equal(wall.count,0,'no automatic spending from an absent player')
 game.remove(b)
 const paused=JSON.stringify(game.save());tick(game,1000)
 assert.equal(JSON.stringify(game.save()),paused)
 const next=restore(game)
 next.add('b','Ash');const owner=next.add('a','Elm')
 tick(next,28);assert.ok(next.w.province.builds.find(b=>b.kind==='wall').done)
 assert.equal(owner.growth.xp.crafting,(hall.total+wall.total)*2)
})

test('a visitor cannot refit an unshared wall or spend its owner’s stone',()=>{
 const game=new World(),a=game.add('a','Pine'),b=game.add('b','Ash'),{w}=game
 stand(game,a);stand(game,b,X-8,Z+1.6)
 const wall=plan(game,a,'wall',X-8,Z)
 a.goods.stone=b.goods.stone=3
 for(let i=0;i<3;i++){b.tool='hammer';w.time+=1;shore(game,b,'attack')}
 assert.equal(wall.count,0)
 assert.equal(a.goods.stone,3);assert.equal(b.goods.stone,3)
 tick(game,28);assert.ok(wall.done)
 assert.equal(a.growth.xp.crafting,wall.total*2);assert.equal(b.growth.xp.crafting,undefined)
})

test('a plan holds back the trees on its site and a cancelled one gives them back as they were',()=>{
 const game=new World(),a=game.add('a','Elm'),{w}=game,v=w.province
 stand(game,a)
 const site=n=>({kind:'cottage',x:Math.round(n.x*2)/2,z:Math.round(n.z*2)/2,r:0})
 const [stump,tree]=wild(game,'tree').filter(n=>!outpostError(v,game.atlas,site(n)))
 assert.ok(tree)
 gather(game,a,stump)
 const regrow=v.felled[stump.id]
 assert.ok(regrow>w.time)
 for(const [n,after] of [[stump,regrow],[tree,undefined]]){
  const {x,z}=site(n)
  stand(game,a,x,z+8)
  const hall=plan(game,a,'cottage',x,z)
  assert.equal(v.felled[n.id],-1)
  shore(game,a,'cancel',{id:hall.id})
  shore(game,a,'cancel',{id:hall.id})
  assert.equal(v.felled[n.id],after)
 }
 assert.equal(a.goods.wood,6)
 tick(game,Math.ceil((regrow-w.time)*10)+11)
 assert.ok(!v.felled[stump.id],'it has grown again')
})

test('forge recipes, commissioning, meals and perks enforce prerequisites and pay exactly once',()=>{
 const game=new World(),a=game.add('a','Pine'),b=game.add('b','Ash'),{w}=game
 stand(game,a);stand(game,b)
 Object.assign(a.goods,{wood:50,stone:40,ore:35});a.gold=40
 const stock={...a.goods}
 for(const k of ['steel','order','coat','glass','drill'])craft(game,a,k)
 act(game,a,'growth',{op:'choose',id:'rainStep'})
 assert.deepEqual(a.goods,stock)
 assert.deepEqual(a.gear,{sword:1})
 assert.deepEqual(a.growth.choices,{})
 a.hp=45;a.food=34
 craft(game,a,'meal')
 assert.deepEqual([a.hp,a.food,a.goods.food,a.goods.trailbread],[45,34,3,1])
 act(game,a,'use',{kind:'trailbread'})
 assert.equal(a.food,80);assert.equal(a.goods.trailbread,0);assert.ok(a.hp<77&&a.heal,'trail bread heals over a few seconds')
 tick(game,60)
 assert.ok(a.hp>=77&&a.hp<=82&&a.food>=79&&a.food<=80&&a.goods.trailbread===0)
 craft(game,a,'meal')
 act(game,a,'use',{kind:'trailbread'})
 tick(game,60)
 assert.ok(a.hp===100&&a.food>=99&&a.goods.food===2)
 const forge=plan(game,a,'smithy',X-15,Z)
 tick(game,120)
 assert.ok(forge.done)
 Object.assign(b.goods,{wood:36,stone:20,ore:25});b.gold=36
 stand(game,b,X+25,Z)
 craft(game,b,'coat')
 assert.ok(!b.gear.coat,'the forge is a walk away')
 stand(game,b)
 const before={...b.goods},made=['drill','axe','bow','coat','glass','order','steel']
 for(const k of made.slice(0,5))craft(game,b,k)
 craft(game,b,'steel')
 assert.ok(!b.gear.steel)
 craft(game,b,'order')
 assert.deepEqual(b.gear,{sword:1,drill:true,axe:true,bow:true,coat:true,glass:true,steel:true})
 setRank(a,'gathering',10)
 craft(game,a,'steel')
 assert.deepEqual(a.gear,{sword:1,steel:true})
 const paid={...b.goods},own={...a.goods}
 for(const k in before)assert.equal(paid[k],before[k]-made.slice(0,6).reduce((n,m)=>n+(crafts[m].cost[k]||0),0),k)
 for(const k of made)craft(game,b,k)
 craft(game,a,'order')
 assert.deepEqual(b.goods,paid)
 const xp=a.growth.xp.gathering
 gather(game,b,wild(game,'tree')[0])
 gather(game,a,wild(game,'rock')[0])
 assert.equal(b.goods.wood,paid.wood+6)
 assert.ok(b.growth.xp.gathering>0)
 assert.equal(a.goods.stone,own.stone+5)
 assert.ok(a.growth.xp.gathering>xp)
 assert.equal(a.goods.ore,own.ore+2)
 a.shipless=false;act(game,a,'expedition',{op:'yard'})
 craft(game,a,'axe')
 assert.ok(!a.gear.axe,'not from the deck of a ship')
})

test('bad inputs cannot grant items, move a character, affect others or dig under a town',()=>{
 const events=[],game=new World(null,e=>events.push(e)),p=game.add('a','Elm')
 events.length=0
 const original=JSON.stringify(game.save()),{x,z}=p.travel
 for(const key of [null,{},['cottage'],['drill'],['guard'],'__proto__','constructor',{toString:null}]){
  shore(game,p,'plan',{kind:key,x:x+5,z,r:0})
  act(game,p,'craft',{kind:key})
  act(game,p,'growth',{op:'attribute',key})
  act(game,p,'growth',{op:'choose',id:key})
 }
 for(const data of [null,[],true,{type:[]},{type:'pose'},{type:'admin',stock:500}])game.action(p,data)
 for(const data of [{x:Infinity},{x:x+60},{z:NaN},{pitch:Infinity},{yaw:'0'}])shore(game,p,'move',{x,z,yaw:0,pitch:0,tool:'hands',...data})
 assert.equal(JSON.stringify(game.save()),original)
 assert.ok(events.every(e=>e.type==='expedition'&&e.only===p.id))
 p.travel.pitch=-1.4
 for(const tool of ['shovel','drill'])swing(game,p,tool)
 assert.equal(game.earth.length,0)
 assert.equal(p.jobs.mining||0,0)
})

test('nobody is built into a hall, whether they are there or away',()=>{
 const game=new World(),a=game.add('a','Elm'),b=game.add('b','Ash'),{w}=game
 stand(game,a,X-15,Z)
 game.remove(a)
 Object.assign(b.goods,plans.cottage.cost)
 stand(game,b)
 const hall=plan(game,b,'cottage',X-15,Z)
 stand(game,b,X-15,Z-1.8)
 tick(game,80)
 assert.ok(hall.done)
 for(const p of [game.add('a','Elm'),b]){
  const from={x:p.travel.x,z:p.travel.z}
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
   w.time+=1
   shore(game,p,'move',{x:p.travel.x+dx*.6,z:p.travel.z+dz*.6,yaw:0,pitch:0})
  }
  assert.ok(Math.hypot(p.travel.x-from.x,p.travel.z-from.z)>.3||p.travel.steps>.5,'can walk away')
 }
})

test('the lake waits while everybody aboard is reading',()=>{
 const g=new World(),a=g.add('a','A'),b=g.add('b','B');tick(g,5);const t=g.w.time
 g.action(a,{type:'still',value:true});tick(g,5);assert.ok(g.w.time>t)
 const u=g.w.time;g.action(b,{type:'still',value:true});tick(g,20);assert.equal(g.w.time,u)
 g.remove(b);tick(g,3);assert.equal(g.w.time,u);g.action(a,{type:'still',value:false});tick(g,3);assert.ok(g.w.time>u)
})
