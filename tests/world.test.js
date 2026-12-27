import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {built, distance, inside, moorings, navigable, objective, plans, spawn} from '../shared/rules.js'

function tick(game,n){
  for(let i=0;i<n;i++)game.tick()
}
function act(game,p,type,fields={}){
  game.action(p,{type,...fields})
}
function pose(game,p,fields={}){
  const {x,y,z,yaw,pitch,tool}=p
  act(game,p,'pose',{x,y,z,yaw,pitch,tool,...fields})
}
function travel(game,p,x,z){
  const start={x:p.x,z:p.z}
  const steps=Math.max(1,Math.ceil(distance(start,{x,z})))
  for(let i=1;i<=steps;i++){
    const px=start.x+(x-start.x)*i/steps,pz=start.z+(z-start.z)*i/steps
    const y=p.boat?0:Math.max(-.58,game.t.height(px,pz))
    pose(game,p,{x:px,y,z:pz})
    assert.ok(distance(p,{x:px,z:pz})<1e-6,`blocked at ${px}, ${pz}`)
  }
}
function swing(game,p,tool,target,pitch=0){
  const yaw=target?Math.atan2(target.x-p.x,p.z-target.z):0
  pose(game,p,{tool,yaw,pitch})
  act(game,p,'attack')
  tick(game,tool==='bow'?7:4)
}
function gather(game,p,id){
  const node=game.nodes[id]
  const tool=node.type==='rock'?'pick':'axe'
  for(let i=0;i<8&&!game.w.felled[id];i++)swing(game,p,tool,node)
  if(node.type==='pine'){
    assert.ok(game.w.logs[id])
    tick(game,22)
    for(let i=0;i<2&&game.w.logs[id];i++)swing(game,p,tool,game.w.logs[id])
    assert.ok(!game.w.logs[id],'split the downed timber')
  }
  assert.ok(game.w.felled[id],`could not harvest ${node.type} at ${node.x}, ${node.z}`)
}
function plan(game,p,kind,x,z,r=0){
  const n=game.w.builds.length
  act(game,p,'plan',{kind,x,z,r})
  assert.equal(game.w.builds.length,n+1,`plan ${kind} at ${x}, ${z}`)
  return game.w.builds.at(-1)
}
function craft(game,p,kind){ act(game,p,'craft',{kind}) }
function restore(game,emit){
  return new World(JSON.parse(JSON.stringify(game.save())),emit)
}
function launch(game,p){
  travel(game,p,0,14)
  act(game,p,'boat')
  assert.ok(p.boat)
  travel(game,p,0,8)
}

test('solo campaign from empty stock through a new canal, raid and lit harbor',()=>{
  const events=[]
  const game=new World(null,e=>events.push(e)),p=game.add('one','Rowan')
  const {w}=game
  const stage=()=>objective(w,p)[0]
  assert.equal(stage(),'A shore of our own')
  gather(game,p,0)
  gather(game,p,1)
  travel(game,p,-2,35)
  gather(game,p,3)
  travel(game,p,0,36)
  gather(game,p,6)
  travel(game,p,-4,28)
  gather(game,p,5)
  assert.deepEqual(w.stock,{wood:12,stone:15,ore:6,food:4,gold:0})
  const hall=plan(game,p,'cottage',13,28)
  assert.equal(stage(),'Raise the hall')
  travel(game,p,9,28)
  swing(game,p,'hammer',hall)
  assert.ok(hall.count)
  tick(game,70)
  assert.equal(stage(),'A place by the fire')
  act(game,p,'guild',{guild:'boatwright'})
  assert.equal(stage(),'The closed road')
  assert.equal(w.guild,'boatwright')
  craft(game,p,'drill')
  assert.ok(p.gear.drill)
  launch(game,p)
  for(const z of [2,0,-2,-8]){
    swing(game,p,'drill')
    travel(game,p,0,z)
  }
  assert.equal(w.route,true)
  assert.deepEqual(events.filter(e=>e.type==='cut').map(e=>e.index),[1,2,3,4])
  assert.ok(game.t.solid(0,4,0),'rock roof remains intact')
  travel(game,p,0,-23)
  assert.equal(stage(),'Across the divide')
  act(game,p,'boat')
  assert.ok(!p.boat)
  act(game,p,'trade')
  assert.equal(w.stock.gold,16)
  assert.equal(stage(),'Return to the hall')
  craft(game,p,'glass')
  assert.ok(p.gear.glass)
  act(game,p,'boat')
  assert.ok(p.boat)
  travel(game,p,0,12)
  act(game,p,'boat')
  assert.equal(p.boat,false)
  assert.ok(p.skills.sailing>=2)
  act(game,p,'talent',{key:'sailor'})
  assert.ok(p.perks.sailor)
  travel(game,p,0,21)
  travel(game,p,7,22)
  tick(game,79)
  assert.equal(w.raid,false)
  game.tick()
  assert.equal(stage(),'Hold the shore')
  assert.equal(w.enemies.length,2)
  for(const enemy of [...w.enemies]){
    travel(game,p,enemy.x,enemy.z-1.8)
    for(let i=0;i<3;i++)swing(game,p,'sword',enemy)
    assert.ok(enemy.hp<=0)
  }
  assert.ok(w.secured)
  assert.equal(p.skills.fighting,2)
  assert.equal(w.stock.gold,22)
  assert.equal(stage(),'The free harbour')
  const beacon=plan(game,p,'beacon',-13,28)
  tick(game,220)
  assert.ok(beacon.done)
  act(game,p,'light')
  assert.equal(w.lit,false,'must visit the light')
  travel(game,p,0,21)
  travel(game,p,-9,28)
  act(game,p,'light')
  assert.equal(stage(),'Free waters')
  act(game,p,'light')
  assert.equal(events.filter(e=>e.sound==='victory').length,1)
  game.remove(p)
  const saved=restore(game),back=saved.add('one','Rowan')
  assert.deepEqual(back,p)
  assert.equal(objective(saved.w,back)[0],'Free waters')
  assert.deepEqual(saved.w.stock,w.stock)
  assert.equal(saved.snap().cuts,4)
  for(let z=-6;z<=6;z+=.125)assert.ok(saved.t.canBoat(0,z))
})

test('skiffs launch without a guild, bypass the spur and return without a cut',()=>{
  const game=new World(),p=game.add('a','Pine')
  act(game,p,'boat')
  assert.equal(p.boat,false)
  launch(game,p)
  const start=p.z
  pose(game,p,{z:3})
  assert.equal(p.z,start,'cannot sail onto granite')
  for(const [x,z] of [[0,10],[43,10],[43,-10],[0,-10],[0,-23]])travel(game,p,x,z)
  act(game,p,'trade')
  assert.equal(game.w.trades,0,'requires a guild')
  game.w.guild='glass'
  act(game,p,'trade')
  assert.equal(game.w.stock.gold,12)
  assert.equal(game.w.route,false)
  assert.equal(game.edits.length,0)
  act(game,p,'boat')
  act(game,p,'boat')
  assert.ok(p.boat,'can relaunch from the lake')
  for(const [x,z] of [[0,-10],[43,-10],[43,10],[0,10]])travel(game,p,x,z)
})

test('partial shovel cuts cannot be skipped by posing and can be cleared after a reload',()=>{
  const game=new World(),p=game.add('a','Pine')
  launch(game,p)
  swing(game,p,'shovel')
  travel(game,p,0,4.7)
  assert.ok(game.t.canBoat(0,3))
  pose(game,p,{z:3})
  assert.equal(p.z,4.7,'a shallow lip blocks the entire movement')
  for(let i=0;i<2;i++)swing(game,p,'shovel')
  assert.equal(game.w.route,false)
  game.remove(p)
  const resumed=restore(game),back=resumed.add('a','Pine')
  assert.equal(back.boat,true)
  for(let i=0;i<6&&back.z>-6;i++){
    const n=resumed.edits.length
    swing(resumed,back,'shovel')
    assert.equal(resumed.edits.length,n+1)
    while(back.z>-6&&resumed.t.canBoat(0,back.z-.1))travel(resumed,back,0,back.z-.1)
  }
  assert.ok(back.z<=-6)
  assert.ok(resumed.w.route)
})

test('a passage away from the centerline earns the route bonus and survives a crew change',()=>{
  const game=new World(),a=game.add('a','Pine'),b=game.add('b','Ash')
  a.gear.drill=true
  launch(game,a)
  travel(game,a,2,8)
  for(const z of [2,0,-2,-8]){
    swing(game,a,'drill')
    travel(game,a,2,z)
  }
  assert.ok(!game.t.canBoat(0,0))
  assert.ok(game.w.route)
  const legacy=structuredClone(game.save())
  legacy.w.route=false
  assert.ok(new World(legacy).w.route,'recognize a passage bored before the route fix')
  game.remove(a)
  launch(game,b)
  travel(game,b,2,8)
  travel(game,b,2,-10)
  assert.equal(b.skills.mining,0)
  assert.equal(a.skills.mining,4)
  assert.ok(!b.gear.drill)
})

test('shared work, personal training, offline ownership and advancement while a partner is away',()=>{
  const game=new World(),a=game.add('a','Pine'),b=game.add('b','Ash')
  const {w}=game
  pose(game,a,{yaw:-Math.PI/4})
  act(game,a,'attack')
  act(game,a,'attack')
  assert.equal(w.damage[0],1,'attack cooldown')
  gather(game,b,0)
  assert.equal(w.stock.wood,6)
  assert.equal(a.skills.logging,0)
  assert.equal(b.skills.logging,1)
  const hall=plan(game,a,'cottage',13,28)
  game.remove(a)
  act(game,a,'cancel',{id:hall.id})
  tick(game,60)
  assert.equal(hall.count,6)
  assert.equal(hall.short,'stone')
  gather(game,b,1)
  travel(game,b,9,28)
  tick(game,16)
  assert.equal(hall.count,9)
  swing(game,b,'hammer')
  assert.ok(hall.done)
  assert.equal(a.skills.building,2)
  assert.equal(b.skills.building,1)
  act(game,b,'guild',{guild:'glass'})
  const stock={...w.stock}
  act(game,b,'guild',{guild:'boatwright'})
  assert.deepEqual(w.stock,stock)
  assert.equal(w.guild,'glass')
  craft(game,b,'glass')
  assert.ok(b.gear.glass)
  const back=game.add('a','Elm')
  assert.equal(back.id,a.id)
  assert.ok(!back.gear.glass)
  act(game,back,'talent',{key:'artisan'})
  assert.ok(a.perks.artisan)
  const wall=plan(game,a,'wall',-13,28)
  game.remove(a)
  tick(game,6)
  assert.equal(wall.count,2,'offline artisan still benefits the crew')
  game.remove(b)
  const paused=JSON.stringify(game.save())
  tick(game,1000)
  assert.equal(JSON.stringify(game.save()),paused)
  const next=restore(game)
  const partner=next.add('b','Ash')
  assert.equal(next.w.stock.stone,0)
  gather(next,partner,8)
  tick(next,7)
  assert.ok(built(next.w,'wall'))
  assert.equal(next.add('a','Elm').skills.building,4)
})

test('placement, priority, cancellation and regrowth conserve shared resources',()=>{
  const game=new World(),a=game.add('a','Elm'),b=game.add('b','Ash')
  const {w}=game
  for(const [x,z] of [[0,34],[0,12],[0,-40],[70,0],[0,9]])
    act(game,a,'plan',{x,z,kind:'cottage',r:0})
  travel(game,b,13,28)
  act(game,a,'plan',{kind:'cottage',x:13,z:28,r:0})
  assert.equal(w.builds.length,0)
  travel(game,a,-2,35)
  gather(game,a,3)
  const regrow=w.felled[3]
  const hall=plan(game,a,'cottage',-5,36)
  act(game,b,'plan',{x:-5,z:36,kind:'wall',r:0})
  assert.equal(w.builds.length,1)
  assert.equal(w.felled[3],regrow)
  const wall=plan(game,b,'wall',-13.1,28.2,-5)
  assert.deepEqual([wall.x,wall.z,wall.r],[-13,28,1])
  act(game,a,'priority',{id:wall.id})
  w.stock.stone=2
  tick(game,14)
  assert.equal(wall.count,2)
  assert.equal(hall.count,0)
  tick(game,7)
  assert.equal(hall.count,1,'unfunded priority work does not block other crews')
  for(const bld of [hall,wall]){
    act(game,b,'cancel',{id:bld.id})
    act(game,a,'cancel',{id:bld.id})
  }
  assert.equal(w.stock.wood,6)
  assert.equal(w.stock.stone,2)
  assert.equal(w.felled[3],regrow)
  tick(game,2410)
  assert.ok(!w.felled[3])
  const site=plan(game,a,'cottage',5,34)
  assert.equal(w.felled[2],-1)
  act(game,b,'cancel',{id:site.id})
  assert.ok(!w.felled[2])
  travel(game,a,2,34)
  gather(game,a,2)
  assert.equal(w.stock.food,7)
  tick(game,760)
  assert.ok(!w.felled[2])
})

test('forge recipes, commissioning, meals and perks enforce prerequisites and pay exactly once',()=>{
  const game=new World(),a=game.add('a','Pine'),b=game.add('b','Ash')
  const {w}=game
  Object.assign(w.stock,{wood:60,stone:60,gold:40,ore:40})
  const stock={...w.stock}
  for(const k of ['meal','steel','order','coat','glass','drill'])craft(game,a,k)
  act(game,a,'talent',{key:'logger'})
  assert.deepEqual(w.stock,stock)
  assert.deepEqual(a.gear,{})
  assert.deepEqual(a.perks,{})
  a.hp=45;a.food=34
  craft(game,a,'meal')
  assert.deepEqual([a.hp,a.food,w.stock.food],[77,80,3])
  craft(game,a,'meal')
  assert.deepEqual([a.hp,a.food,w.stock.food],[100,100,2])
  const forge=plan(game,a,'smithy',13,28)
  tick(game,110)
  assert.ok(forge.done)
  for(const k of ['drill','axe','bow','coat'])craft(game,b,k)
  craft(game,b,'steel')
  assert.ok(!b.gear.steel)
  craft(game,b,'order')
  assert.deepEqual(b.gear,{drill:true,axe:true,bow:true,coat:true,steel:true})
  a.skills.mining=3
  craft(game,a,'steel')
  assert.deepEqual(a.gear,{steel:true})
  const paid={...w.stock}
  for(const k of ['steel','order','drill','axe','bow','coat'])craft(game,b,k)
  craft(game,a,'order')
  assert.deepEqual(w.stock,paid)
  assert.equal(paid.gold,31)
  assert.equal(paid.ore,28)
  b.skills.logging=3
  act(game,b,'talent',{key:'logger'})
  act(game,a,'talent',{key:'mason'})
  gather(game,b,0)
  gather(game,a,1)
  assert.equal(w.stock.wood,paid.wood+12)
  assert.equal(w.stock.stone,paid.stone+10)
  assert.equal(w.stock.ore,paid.ore+4)
})

test('market cooldown, timber price and citadel bonus survive disconnects without a second raid',()=>{
  const game=new World(),a=game.add('a','Ash'),b=game.add('b','Elm')
  const {w}=game
  Object.assign(w.stock,{wood:26,stone:40,gold:18})
  plan(game,a,'cottage',13,28)
  plan(game,b,'keep',0,46)
  tick(game,560)
  assert.ok(built(w,'keep'))
  travel(game,a,9,28)
  act(game,a,'guild',{guild:'glass'})
  act(game,a,'trade')
  assert.equal(w.trades,0)
  for(const p of [a,b])Object.assign(p,{x:0,z:-23,boat:true,y:0})
  act(game,a,'trade')
  act(game,b,'trade')
  assert.equal(w.trades,1)
  assert.equal(w.stock.gold,24)
  game.remove(a)
  game.remove(b)
  const next=restore(game),p=next.add('b','Elm')
  tick(next,81)
  assert.equal(next.w.enemies.length,2)
  assert.ok(next.w.raid)
  const before=next.w.stock.wood
  tick(next,368)
  assert.ok(next.w.stock.wood<before,'unattended raiders steal from the shared stock')
  act(next,p,'trade')
  assert.equal(next.w.trades,1)
  next.tick()
  next.w.stock.wood=3
  act(next,p,'trade')
  assert.equal(next.w.trades,1)
  next.w.stock.wood=4
  act(next,p,'trade')
  assert.equal(next.w.stock.wood,0)
  assert.equal(next.w.stock.gold,48)
  assert.equal(next.w.trades,2)
  assert.equal(next.w.attackAt,0)
  tick(next,80)
  assert.equal(next.w.enemies.length,2)
})

test('raiders spawn on land clear of structures and towers can finish a raid independently',()=>{
  const game=new World(),p=game.add('a','Ash')
  const {w}=game
  Object.assign(w.stock,{wood:30,stone:30})
  const hall=plan(game,p,'cottage',13,28)
  plan(game,p,'watchtower',8,24)
  plan(game,p,'wall',18,24)
  tick(game,180)
  assert.ok(w.builds.every(b=>b.done))
  w.attackAt=w.time+.1
  game.tick()
  assert.equal(w.enemies.length,2)
  for(const e of w.enemies){
    assert.ok(!w.builds.some(b=>inside(b,e)))
    assert.ok(e.y>0&&distance(e,hall)<18)
  }
  tick(game,130)
  assert.equal(w.stock.gold,6)
  assert.ok(w.secured&&!w.raid)
})

test('guards, target changes, armor, defeat and the last simultaneous tower hit',()=>{
  const game=new World(),a=game.add('a','Pine'),b=game.add('b','Ash')
  const {w}=game
  const e={x:0,y:game.t.height(0,32),z:32,id:3,hp:80,raid:true,next:0,wind:0}
  w.enemies.push(e)
  w.raid=true
  tick(game,7)
  assert.ok(e.wind)
  game.remove(a)
  b.gear.coat=true
  tick(game,3)
  assert.equal(b.hp,100,'new target gets their own warning')
  tick(game,7)
  assert.equal(b.hp,94)
  b.hp=1
  tick(game,22)
  assert.equal(b.hp,75)
  assert.equal(b.food,70)
  assert.ok(b.gear.coat)
  assert.ok(distance(b,e)>14,'comes ashore well away from whoever did it')
  Object.assign(b,{x:0,z:34,y:game.t.height(0,34)});b.safe=0
  pose(game,b,{tool:'sword',guard:true})
  tick(game,24)
  assert.equal(b.hp,75)
  b.perks.guard=true
  e.hp=24
  e.wind=6
  e.next=5
  w.time=5.9
  w.builds.push({kind:'watchtower',x:8,z:30,r:0,done:true})
  game.tick()
  assert.equal(w.stock.gold,3)
  assert.equal(b.skills.fighting,1)
  assert.ok(w.secured)
})

test('ranged and melee attacks respect equipment, facing, range and rock occlusion',()=>{
  const game=new World(),p=game.add('a','Pine')
  const e={x:0,z:-8,y:0,id:2,hp:80,next:100,wind:0}
  game.w.enemies.push(e)
  launch(game,p)
  p.gear.bow=true
  swing(game,p,'bow',e)
  assert.equal(e.hp,80)
  e.z=12
  swing(game,p,'bow')
  assert.equal(e.hp,80)
  swing(game,p,'bow',e)
  assert.equal(e.hp,59)
  swing(game,p,'sword',e)
  assert.equal(e.hp,59)
  p.gear.steel=true
  e.z=10
  swing(game,p,'sword',e)
  assert.equal(e.hp,13)
})

test('bad inputs cannot grant items, move a character, affect others or dig protected terrain',()=>{
  const events=[]
  const game=new World(null,e=>events.push(e)),p=game.add('a','Elm')
  const original=JSON.stringify(game.save())
  for(const key of [null,{},['cottage'],['drill'],['guard'],'__proto__','constructor',{toString:null}]){
    act(game,p,'plan',{kind:key,x:13,z:28,r:0})
    act(game,p,'craft',{kind:key})
    act(game,p,'talent',{key})
  }
  for(const data of [null,[],true,{type:[]},{type:'pose'}, {type:'admin',stock:500}])game.action(p,data)
  for(const data of [{x:Infinity},{x:69},{x:6},{z:NaN},{pitch:Infinity},{y:0},{y:30}])pose(game,p,data)
  assert.equal(JSON.stringify(game.save()),original)
  assert.ok(events.every(e=>e.type==='move'&&e.only===p.id))
  swing(game,p,'shovel',null,-Math.PI/2)
  swing(game,p,'drill',null,-Math.PI/2)
  assert.equal(game.edits.length,0)
  assert.equal(p.skills.mining,0)
  p.hp=42
  act(game,p,'rescue')
  assert.equal(p.hp,42,'manual rescue is not free healing')
  Object.assign(p,{boat:true,x:13,y:0,z:28})
  game.remove(p)
  const rejoined=restore(game).add('a','Elm')
  assert.ok(!rejoined.boat)
  assert.equal(distance(rejoined,spawn),0)
})

test('an absent player can return safely after construction over their old position',()=>{
  const game=new World(),a=game.add('a','Elm'),b=game.add('b','Ash')
  travel(game,a,13,28)
  game.remove(a)
  Object.assign(game.w.stock,plans.cottage.cost)
  const hall=plan(game,b,'cottage',13,28)
  travel(game,b,12,28)
  tick(game,70)
  const back=game.add('a','Elm')
  for(const p of [back,b]){
    assert.ok(hall.done&&!inside(hall,p))
    assert.ok(distance(p,hall)<5)
    assert.ok(!game.t.solid(p.x,p.y+.8,p.z))
  }
})

test('hunger never heals a badly wounded player and meals can restore them',()=>{
  const game=new World(),p=game.add('a','Elm')
  p.food=0
  p.hp=11
  tick(game,30)
  assert.equal(p.hp,10)
  p.hp=4
  tick(game,10)
  assert.equal(p.hp,4)
  craft(game,p,'meal')
  assert.equal(p.hp,36)
  assert.equal(p.food,46)
})

test('somebody buried in the ridge is dug out within a few seconds',()=>{
 const g=new World(),p=g.add('low','Low')
 Object.assign(p,{x:6,z:0,y:g.t.height(6,0)-4});tick(g,60)
 assert.ok(!g.t.solid(p.x,p.y+1.48,p.z))
})
test('the lake waits while everybody aboard is reading',()=>{
 const g=new World(),a=g.add('a','A'),b=g.add('b','B');tick(g,5);const t=g.w.time
 g.action(a,{type:'still',value:true});tick(g,5);assert.ok(g.w.time>t)
 const u=g.w.time;g.action(b,{type:'still',value:true});tick(g,20);assert.equal(g.w.time,u)
 g.remove(b);tick(g,3);assert.equal(g.w.time,u);g.action(a,{type:'still',value:false});tick(g,3);assert.ok(g.w.time>u)
})

test('a skiff goes round the ships at anchor and still has room to pass',()=>{
 const g=new World(),{w,t}=g;let shut=0,clear=0
 for(const [x,z] of moorings){assert.ok(!navigable(w,t,x,z));for(let k=0;k<12;k++){const a=k*Math.PI/6,X=x+Math.sin(a)*11.5,Z=z+Math.cos(a)*11.5;if(!t.canBoat(X,Z))continue;navigable(w,t,X,Z)?clear++:shut++}}
 assert.ok(clear>20&&!shut,`${clear} clear, ${shut} shut`)
})
