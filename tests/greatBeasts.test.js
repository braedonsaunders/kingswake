import {launch,pull} from '../shared/skiffs.js'
import test from 'node:test'
import {play} from './greatHunts.mjs'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {clearing} from './huntSites.mjs'
import {surveyDens} from '../server/greatBeasts.js'
import {hitAnimal} from '../server/hunt.js'
import {dens,awake} from '../shared/greatBeasts.js'
import {stepTarget,readJob} from '../shared/jobs.js'

function hunters(kind='redthroat',count=2,time=1300){
 const log=[],world=new World(null,m=>log.push(m)),{w,marches:game}=world
 w.time=time
 const den=dens[kind],id='den:'+kind+'/0'
 function add(k,i=0){
  const p=world.add(k,k),x=den.x+i*1.8,z=den.z+6
  p.tool='sword'
  p.travel={x,z,y:world.atlas.height(x,z),yaw:0,pitch:0,steps:0}
  return p
 }
 const team=Array.from({length:count},(_,i)=>add('hunter'+i,i))
 const tick=(n=1)=>{while(n-->0)world.tick()}
 tick()
 const beast=()=>w.province.tracks[id]
 return {world,team,game,w,log,tick,add,den,beast,e:beast()}
}

test('the pack comes at dusk, waits out fire and gives up the chase outside the wood',()=>{
 const {w,den,team:[p],game,tick,beast}=hunters('redthroat',1,640)
 assert.ok(!beast())
 w.time=1300;p.tool='lantern';tick(38)
 const e=beast(),pack=Object.values(game.hunt.animals).filter(o=>o.den&&o.index)
 assert.equal(pack.length,3)
 assert.ok(pack.every(o=>!o.wind&&!o.swung))
 assert.equal(e.target,p.id)
 p.travel.z=den.z+den.r+4
 tick(3)
 assert.ok(!e.wind&&!e.target&&e.calmness===1)
})

test('a kill counts for both hunters including one down, even if they hear the story later',()=>{
 const {world,game,w,team:[p,q],e,tick,add,beast}=hunters()
 assert.ok(e.maxHp>dens.redthroat.quarry.hp)
 const job='oak.stone'
 p.jobs.open[job]={s:3,b:[],n:0}
 const at=stepTarget(readJob(job,p.jobs),w.time,w,p.id)
 assert.equal(at.x,e.x);assert.equal(at.z,e.z)
 const wolf=game.hunt.animals[e.group+'/1']
 hitAnimal(game,wolf,p.travel,wolf.hp)
 hitAnimal(game,e,q.travel,29)
 q.down={until:w.time+20}
 hitAnimal(game,e,p.travel,e.hp)
 assert.deepEqual(q.gifts,p.gifts)
 assert.ok(q.gifts.packscent)
 tick()
 assert.ok(p.jobs.done[job])
 q.jobs.open[job]={s:3,b:[],n:0}
 tick()
 assert.ok(q.jobs.done[job])
 tick(126)
 assert.ok(!beast())
 const late=add('late')
 tick(6)
 assert.ok(beast()?.hp)
 const returned=game.hunt.animals[wolf.id]
 hitAnimal(game,returned,late.travel,11)
 assert.equal(returned.hp,returned.maxHp-11)
 assert.ok(!late.gifts?.packscent)
 const lake=new World(JSON.parse(JSON.stringify(world.save())),()=>{})
 assert.deepEqual(lake.add('hunter0','Hunter').gifts,p.gifts)
})

test('a company can win with ordinary blades and one tick of input latency',()=>{
 const {crew:team,e,w,log,moves,stages,seconds}=play('redthroat')
 assert.ok(seconds>=60&&seconds<=120)
 assert.ok(log.some(m=>m.kind==='parry'||m.kind==='block'))
 assert.equal(stages.size,3)
 assert.equal(moves.size,4)
 assert.equal(e.hp,0)
 assert.ok(team.every(p=>p.gifts.packscent))
 assert.ok(w.province.bodies.some(b=>b.actor===e.id))
})

test('Red-Throat can be read in starting gear and still takes a fight with the best blades',()=>{
 for(const n of [1,2]){
  const {crew,low}=play('redthroat',n,false,true,true)
  assert.ok(crew.every(p=>!Object.keys(p.worn).length))
  assert.ok(low.some(hp=>hp<80))
  play('redthroat',n,true)
 }
})

test('shots from a ledge draw a hook, even beyond the edge of the den',()=>{
 for(const tool of ['bow','musket']){
  const {game,e,team:[p],tick,den}=hunters('irontusk',1)
  const q=p.travel
  Object.assign(q,{z:e.z+den.r+2,x:e.x,y:e.y+4})
  p.tool=tool
  const x=e.x,hp=e.hp
  game.hit(e,q,80,tool==='bow'?'head':'pierce',{x,y:e.y+1.3,z:e.z},0,tool==='bow'?null:tool)
  assert.ok(e.hp<hp&&e.flash>game.w.time)
  tick(12)
  assert.ok(Math.abs(e.x-x)>3)
  assert.ok(!e.wind)
 }
})

test('a clean counter draws more blood than a glancing blow and leaves a cut for a friend',()=>{
 const {game,w,e,team}=hunters('redthroat')
 const hit=p=>{
  const before=e.hp
  game.hit(e,p.travel,60,'cut',{x:e.x,y:e.y+1,z:e.z})
  return before-e.hp
 }
 const glance=hit(team[0])
 e.open=w.time+1.8
 const counter=hit(team[0])
 assert.ok(glance>0&&counter>glance*3)
 assert.ok(e.open>w.time+.2&&e.open<w.time+.6)
 assert.equal(hit(team[1]),counter)
})

test('standing and swinging through a warning loses both hunters but keeps their gear',()=>{
 const {low,hits,e}=play('irontusk',2,true,false)
 assert.ok(hits.every(n=>n>0)&&e.hp>0)
 assert.deepEqual(low,[0,0])
})

test('only earned gifts work, a held gift expires on lost input and a howl spends Will once',()=>{
 const {world,team:[p,q],game,e,tick,w,log}=hunters()
 p.kin=[q.id];q.tool='lantern'
 const use=a=>world.action(p,{type:'blood',...a})
 use({choose:'beastward'});assert.ok(!p.blood)
 hitAnimal(game,e,p.travel,e.hp)
 assert.ok(q.gifts.packscent,'the companion holding the light fought too')
 use({hold:true});tick(4)
 assert.ok(awake(p,'packscent',w.time)&&p.will<100)
 tick(6)
 assert.ok(!awake(p,'packscent',w.time))
 p.stamina=q.stamina=30;use({howl:true})
 const left=p.will
 assert.ok(left<70&&p.stamina>30&&q.stamina>30)
 use({howl:true});assert.equal(p.will,left)
 assert.equal(log.filter(m=>m.type==='shoreHit'&&m.sound==='wolf').length,1)
 p.fed=w.time+60;tick(10);assert.ok(p.will>left)
})

for(const kind of ['redthroat','irontusk'])test(kind+' leaves time to turn and parry after a delayed packet for every blow',()=>{
 const {world,game,team:[p],tick,e,w,log,den}=hunters(kind,1)
 for(const o of Object.values(game.hunt.animals))if(o.den&&o.index)o.flee=w.time+100
 for(const [i,move] of den.moves.entries()){
  const d=i?2:5
  Object.assign(e,{x:den.x,z:den.z,yaw:Math.PI,beat:i,wait:0,next:0,open:0,stun:0,warn:0,swung:0,target:p.id})
  const q=p.travel
  Object.assign(q,{x:den.x,z:den.z+d,yaw:0,y:world.atlas.height(den.x,den.z+d)})
  p.guard=false;p.stamina=100
  for(let j=0;!e.wind&&j<20;j++)tick()
  assert.equal(e.move,move)
  assert.ok(e.wind-w.time>.61)
  while(e.wind-w.time>.32)tick()
  tick()
  p.guard=true
  const n=log.length
  for(let j=0;e.wind&&j<9;j++)tick()
  assert.ok(log.slice(n).some(m=>m.kind==='parry'||m.kind==='block'),move)
  tick(10)
 }
})

test('a sidestep after the bull commits leaves his antlers caught in a tree or the stockade',()=>{
 for(const wall of [true,false]){
  const {team:[p],e,den,tick,game,w}=hunters('irontusk',1)
  if(wall)Object.assign(p.travel,{z:den.z-5,yaw:Math.PI,y:game.t.height(den.x,den.z-5)})
  for(let i=0;i<40&&(!e.wind||e.launch-w.time>.47);i++)tick()
  assert.equal(e.move,'gore')
  const yaw=e.yaw
  p.travel.x+=3.6
  for(let i=0;i<24&&e.wind;i++)tick()
  assert.equal(e.yaw,yaw)
  assert.equal(p.hp,100)
  assert.ok(e.caught>w.time+3)
  if(wall)assert.ok(game.w.felled.tusk1)
  else assert.ok(Object.values(game.w.logs).some(l=>l.at>w.time-1))
 }
})
test('Iron-Tusk wakes Beast-Ward in both hunters and the quick wheel can only select one',()=>{
 const {world,game,team:[p,q],e,w,tick}=hunters('irontusk')
 for(const o of [p,q]){
  o.jobs.open['thorn.oars']={s:2,b:[],n:0}
  o.gifts={packscent:{at:w.time-200}}
  hitAnimal(game,e,o.travel,e.hp*.5)
 }
 hitAnimal(game,e,p.travel,e.hp)
 tick()
 for(const o of [p,q]){
  assert.ok(o.jobs.done['thorn.oars'])
  assert.equal(o.gifts.beastward.at,e.fell)
  world.action(o,{type:'blood',hold:true})
  assert.ok(awake(o,'beastward',w.time))
  world.action(o,{type:'blood',choose:'packscent'})
  assert.equal(o.blood,'packscent')
  assert.ok(!awake(o,'beastward',w.time))
 }
})

test('two swords can finish Iron-Tusk through blocks and parries',()=>{
 const {crew:team,e,log,moves}=play('irontusk')
 assert.ok(log.some(m=>m.kind==='parry'))
 assert.ok(moves.size>=2)
 assert.equal(e.hp,0)
 assert.ok(team.every(p=>p.gifts.beastward))
})

test('a hunter can walk back after a defeat without losing the wounds already dealt',()=>{
 const {team:[p],world,game,e,tick,beast}=hunters('redthroat',1)
 const wolf=game.hunt.animals[e.group+'/1']
 hitAnimal(game,wolf,p.travel,wolf.hp)
 hitAnimal(game,e,p.travel,110)
 const q=p.travel
 p.travel=null;tick(10)
 assert.ok(!beast())
 p.travel=q;tick(8)
 assert.equal(beast().hp,e.hp)
 const saved=new World(JSON.parse(JSON.stringify(world.save())),()=>{})
 saved.w.time+=580
 const back=saved.add('hunter0','Hunter')
 back.travel=q
 saved.tick()
 assert.equal(saved.w.province.tracks[e.id].hp,e.hp)
 assert.ok(!saved.w.province.tracks[wolf.id])
 back.travel=null
 for(let i=0;i<10;i++)saved.tick()
 saved.w.time+=21
 back.travel=q
 saved.tick()
 assert.ok(saved.w.province.tracks[wolf.id]?.hp)
 assert.equal(saved.w.province.tracks[e.id].hp,e.hp)
})

test('bear handlers, ruin hounds and the fog bank all keep their own hours',()=>{
 for(const kind of ['pound','warbear']){
  const {game,e}=hunters(kind,1)
  assert.equal(e.kind,'warbear')
  assert.equal(game.w.enemies.filter(o=>o.handler===kind).length,1)
 }
 assert.ok(!hunters('barrowhound',1,640).e)
 assert.ok(hunters('barrowhound',1,1600).e)
 assert.ok(!hunters('pines',1,1600).e)
 assert.ok(hunters('pines',1,9350).e)
})

test('the ward settles a bear already facing the hunter and the howl sends it running',()=>{
 const world=new World(null,()=>{}),p=world.add('hunter','Hunter')
 const {id}=clearing(world,p,'bear',5)
 world.tick()
 const e=world.marches.hunt.animals[id]
 assert.equal(e.target,p.id)
 p.gifts={beastward:{at:1},packscent:{at:2}}
 p.will=100
 const use=a=>world.action(p,{type:'blood',...a})
 use({choose:'beastward'});use({hold:true})
 world.tick()
 assert.ok(!e.target&&!e.warn&&!e.wind)
 use({choose:'packscent'});use({howl:true})
 assert.ok(e.flee>world.w.time)
})

test('a snapper takes a canoe under the shell, pulls it and releases it',()=>{
 const {world,w,den,team:[p],tick,beast}=hunters('vesksnapper',1,545)
 const b={...launch(den.x,den.z+6,0),id:'test'}
 w.province.skiffs={test:b}
 Object.assign(p.travel,{row:'test',seat:0,y:-.5})
 let pulled=false
 for(let i=0;i<90;i++){
  tick()
  pull(b,{},.1,{chart:world.atlas,land:w.province,sea:b})
  if(beast()?.tow){pulled=true;assert.ok(b.sea<=.35)}
 }
 assert.ok(pulled&&b.z<den.z+4)
 assert.ok(!beast().tow)
})

test('the quarry keeps split plates, shares its iron and skin, then receives the next company',()=>{
 const {world,w,game,e,team:[p,q],tick,beast,add}=hunters('quarrywarden',2,500)
 const hit=(kind,n=43)=>game.hit(e,p.travel,n,kind,{x:e.x,y:e.y+1.3,z:e.z})
 hit('pierce')
 assert.equal(e.hp,e.maxHp-1)
 p.tool='maul';hit('cut')
 assert.equal(e.plates,1)
 w.province.fields=[{id:11,by:p.id,x:e.x,y:e.y,z:e.z,k:'firepot',land:w.time,until:w.time+6}]
 tick(2)
 assert.ok(e.dry>w.time)
 hit('heavy')
 const hp=e.hp,at=p.travel,other=q.travel
 p.travel=q.travel=null;tick(10)
 assert.ok(!beast())
 p.travel=at;q.travel=other;tick(8)
 const back=beast()
 assert.equal(back.hp,hp);assert.equal(back.plates,2)
 hitAnimal(game,back,q.travel,10)
 hitAnimal(game,back,p.travel,back.hp)
 for(const o of [p,q]){
  assert.ok(o.goods.stone>=12&&o.goods.ore>=8&&o.gifts.stoneskin)
  world.action(o,{type:'blood',hold:true})
  assert.ok(awake(o,'stoneskin',w.time))
 }
 const body=game.w.bodies.find(b=>b.actor===back.id)
 tick(130)
 assert.ok(!beast()&&!game.w.bodies.includes(body))
 const left=game.w.loot.find(b=>b.id===body.id)
 assert.ok(!left.body&&!left.beast&&left.goods.metal13)
 add('later');tick(8)
 assert.ok(beast()?.hp&&!beast().plates)
})

test('a committed throw misses a sidestep, leaves solid cover and cannot follow the hunter',async()=>{
 const {granite}=await import('../shared/greatBeasts.js')
 const {visible}=await import('../server/combat.js')
 const {e,team:[p],game,w,tick}=hunters('quarrywarden',1,500)
 const q=p.travel
 for(let i=0;i<70&&!e.aim;i++)tick()
 assert.equal(e.move,'heave')
 assert.ok(e.wind-w.time>1.1)
 tick();q.x+=3.5
 tick(16)
 assert.equal(p.hp,100)
 const [b]=game.w.quarry.blocks
 assert.ok(granite(game.w,b.x,b.z,.28))
 Object.assign(q,{x:b.x,y:b.y,z:b.z+1.7})
 assert.equal(visible(game,e,q),false)
})

test('claims put the cut out of play and barkbacks go to sleep at sunrise',()=>{
 const {game,e,tick,beast}=hunters('quarrywarden',1,550)
 game.w.holds=[{x:e.x+399,z:e.z}]
 surveyDens(game,[...game.active.values()])
 assert.ok(!beast())
 game.w.holds=[]
 game.w.builds.push({x:e.x+4,z:e.z,kind:'cottage',done:true,y:e.y})
 tick(7);assert.ok(!beast())
 const b=hunters('barkback',1,550)
 assert.ok(b.e.sit&&!b.e.target)
 b.w.time=1650;b.tick(3);assert.ok(b.e.target)
 b.w.time=2450;b.tick(3);assert.ok(!b.e.target&&b.e.sit)
})

test('the cut and old trees stand on the survey, clear of harbours and reserve land',async()=>{
 const {reserveAt}=await import('../shared/reserves.js')
 const {nearbyGrove}=await import('../shared/grove.js')
 const {roadLines}=await import('../shared/roads.js')
 const {atlas:t}=new World()
 for(const [id,h] of Object.entries(dens))if(h.wood){
  assert.ok(t.height(h.x,h.z)>.15,id)
  for(let x=-h.r;x<=h.r;x+=4)for(let z=-h.r;z<=h.r;z+=4)assert.ok(!reserveAt(h.x+x,h.z+z),id)
  assert.ok(t.ports.every(o=>Math.hypot(h.x-o.landX,h.z-o.landZ)>400+h.r),id)
  if(h.mark){
   const tree=nearbyGrove(t.source,h.x,h.z,26).find(n=>n.id===h.mark)
   assert.ok(tree?.height>=15,id)
   assert.equal(h.lines.filter(l=>l.endsWith('?')).length,1)
  }
  if(h.kind==='barkback')for(const [,,,path] of roadLines){
   for(let i=2;i<path.length;i+=2){
    const dx=path[i]-path[i-2],dz=path[i+1]-path[i-1],x=h.x-path[i-2],z=h.z-path[i-1]
    const u=Math.max(0,Math.min(1,(dx*x+dz*z)/(dx*dx+dz*dz||1)))
    assert.ok(Math.hypot(x-u*dx,z-u*dz)>400,id)
   }
  }
 }
 const {x,z}=dens.quarrywarden,X=x+10,Z=z+1,y=t.height(X,Z)
 for(let a=0;a<Math.PI*2;a+=Math.PI/4)assert.ok(Math.abs(y-t.height(X+8*Math.cos(a),Z+8*Math.sin(a)))<.65)
 assert.ok(t.height(X-18,Z)>y+6)
})

test('only the marked tree rouses the shepherd, and the axe hand can flee',async()=>{
 const {nearbyGrove}=await import('../shared/grove.js')
 const {world,e,team:[p,q],tick,den,w}=hunters('pineent',2,550)
 const trees=nearbyGrove(world.atlas.source,den.x,den.z,26).filter(n=>n.type==='tree')
 const fell=n=>{
  p.tool='axe'
  Object.assign(p.travel,{x:n.x,z:n.z+2,y:world.atlas.height(n.x,n.z+2),yaw:0})
  for(let i=0;i<16&&!w.province.felled[n.id];i++){
   world.action(p,{type:'expedition',op:'attack'});tick(6)
  }
  assert.ok(w.province.felled[n.id])
 }
 tick(15)
 assert.ok(!e.target&&!e.wind)
 fell(trees.find(n=>n.id!==den.mark))
 assert.ok(!e.target)
 fell(trees.find(n=>n.id===den.mark))
 assert.equal(e.target,p.id)
 p.travel.z=den.z+den.r+2
 tick(3)
 assert.ok(!e.target&&!e.wind&&q.hp===100)
})

test('a fire in the grove has a long warning and leaves an innocent visitor alone',()=>{
 const {w,tick,team:[p,q],e,game,den}=hunters('pineent',2,550)
 w.province.fields=[{id:7,by:p.id,x:den.x+9,y:e.y,z:den.z,k:'firepot',land:w.time,until:w.time+6}]
 tick()
 assert.ok(e.warn>w.time+1)
 assert.equal(e.target,p.id)
 tick(16)
 assert.ok(e.wind>w.time+1.4)
 tick();p.travel.z+=4
 tick(22)
 assert.equal(p.hp,100);assert.equal(q.hp,100)
 hitAnimal(game,e,p.travel,e.hp)
 assert.ok(game.w.loot.some(b=>b.goods.heartwood))
 assert.ok(Object.values(game.hunt.animals).some(o=>o.mourn))
})

test('three entlings share a single visit to a pocket and leave the last berry',()=>{
 const {team:[p],world,tick,e,game}=hunters('shoot40',1,650)
 const group=Object.values(game.hunt.animals).filter(o=>o.kind==='entling')
 assert.equal(group.length,3)
 p.goods.berries=2
 Object.assign(p.travel,{x:e.x,z:e.z+1,y:e.y})
 world.still.add(p.id);tick(6)
 assert.equal(p.goods.berries,2)
 world.still.delete(p.id);tick(20)
 assert.equal(p.goods.berries,1)
 assert.equal(p.goods.heartwood+p.goods.resin+p.goods.bark,1)
 hitAnimal(game,e,p.travel,e.hp)
 assert.ok(game.w.loot.some(b=>b.goods.bark&&b.goods.resin&&b.goods.heartwood))
})

test('a thorn ward buys two minutes to pass a waking barkback',()=>{
 const {team:[p],tick,e,world}=hunters('barkback',1,1650)
 p.goods.thornward=1
 world.action(p,{type:'use',kind:'thornward'})
 tick(10)
 assert.ok(p.guards.beasts>118&&!e.wind&&!e.target)
 p.guards.beasts=0;tick()
 assert.equal(e.target,p.id)
})

for(const [kind,moves] of Object.entries({
 quarrywarden:['heave','scythe','quake','rockfall'],
 barkback:['swipe','maul','stamp'],
 pineent:['bough','uproot']
}))test(kind+' gives time for one late packet and a parry on each attack',()=>{
 for(const move of moves){
  const {e,team:[p],tick,w,log,world}=hunters(kind,1,1650)
  const q=p.travel
  Object.assign(q,{x:e.x+(move==='heave'?9:2.35),z:e.z,yaw:-Math.PI/2})
  q.y=world.atlas.height(q.x,q.z)
  Object.assign(e,{beat:['quake','stamp','uproot'].includes(move)?1:move==='swipe'?2:0,enemy:p.id,angry:w.time+30})
  if(move==='rockfall'){e.hp=e.maxHp*.5;e.stage=1}
  for(let i=0;!e.wind&&i<35;i++)tick()
  assert.equal(e.move,move)
  assert.ok(e.wind-w.time>.7)
  while(e.wind-w.time>.32)tick()
  tick()
  p.guard=true
  tick(4)
  assert.ok(log.some(m=>m.kind==='parry'||m.kind==='block'),move)
  assert.equal(p.hp,100)
  if(move==='rockfall')assert.equal(w.province.quarry.blocks.length,5)
 }
})

test('two mauls can finish the Warden on foot with a tick of input delay',()=>{
 const {world,crew:team,e,w,log}=play('quarrywarden')
 const game=world.marches
 assert.equal(e.plates,4)
 assert.ok(log.some(m=>m.kind==='parry'||m.kind==='block'))
 assert.equal(e.hp,0)
 assert.ok(team.every(p=>p.gifts.stoneskin))
 const bodies=game.w.bodies.filter(b=>b.actor===e.id)
 assert.equal(bodies.length,1)
 const [body]=bodies
 assert.equal(body.plates,4)
 assert.equal(body.carryAt,w.province.taken[e.id])
 const bag=game.w.loot.find(b=>b.id===body.id)
 assert.equal(bag.goods.metal13,3)
 const before=team[0].goods.metal13
 world.action(team[0],{type:'goods',op:'all',from:'loot',to:'pack',id:body.id})
 assert.equal(team[0].goods.metal13,before+3)
})

test('the axe can bite the trunk of a tree-height shepherd at eye level',()=>{
 const {world,e,team:[p],tick}=hunters('pineent',1,600)
 const q=p.travel
 p.tool='boardingaxe';p.gear.boardingaxe=1
 Object.assign(q,{x:e.x+2.3,z:e.z,y:world.atlas.height(e.x+2.3,e.z),yaw:-Math.PI/2,pitch:0})
 world.action(p,{type:'combat',move:'attack'})
 tick(6)
 assert.ok(e.hp<e.maxHp&&e.target===p.id)
})

test('a fallen quarry face leaves the Warden a way through the rubble',()=>{
 const {e,team:[p],w,tick,world}=hunters('quarrywarden',1,600)
 const at=(x,z)=>({x,z,y:world.atlas.height(x,z)})
 Object.assign(p.travel,at(e.x+14,e.z))
 const site=w.province.quarry
 site.blocks.push(at(e.x+7,e.z-4),at(e.x+7,e.z+4))
 tick(70)
 assert.ok(site.fell&&site.blocks.length>=5)
 assert.equal(p.hp,100)
 tick(98)
 assert.ok(p.hp<100)
})

test('walking away before the first hit leaves the thrown stone in place',()=>{
 const {e,team:[p],w,tick,beast,world}=hunters('quarrywarden',1,600)
 const spot=p.travel
 Object.assign(spot,{x:e.x+11,z:e.z,y:e.y})
 tick(34);spot.z+=4;tick(14)
 const b=w.province.quarry.blocks[0]
 assert.ok(b&&!w.province.denWounds?.[e.id])
 p.travel=null;tick(10)
 assert.ok(!beast())
 p.travel=spot;tick(10)
 assert.deepEqual(w.province.quarry.blocks,[b])
 const saved=new World(JSON.parse(JSON.stringify(world.save())))
 assert.deepEqual(saved.w.province.quarry.blocks,[b])
})

test('silk slows feet, a companion cuts it, and fire drives the Weaver down',async()=>{
 const {game,e,team:[p,q],tick,w}=hunters('pineweaver',2,580)
 const {cords,threaded}=await import('../shared/greatBeasts.js')
 const {cutSilk}=await import('../server/hollows.js')
 const [a,b]=cords[0]
 Object.assign(p.travel,{x:(a.x+b.x)/2,z:(a.z+b.z)/2})
 p.travel.y=game.t.height(p.travel.x,p.travel.z)
 tick()
 assert.ok(p.travel.cord>w.time&&threaded(game.w,e,0))
 q.tool='axe'
 Object.assign(q.travel,{x:p.travel.x,z:p.travel.z+1.5,yaw:0})
 assert.ok(cutSilk(game,q.travel))
 assert.ok(!threaded(game.w,e,0))
 Object.assign(p.travel,{bound:w.time+5,hung:w.time,struggle:w.time+2})
 assert.ok(!cutSilk(game,p.travel)&&cutSilk(game,q.travel))
 assert.equal(p.travel.bound,0)
 game.w.fields=[{k:'firepot',x:a.x,y:p.travel.y,z:a.z,land:w.time,until:w.time+4,by:p.id}]
 tick(3)
 assert.ok(e.burn&&e.stage===2&&cords.every((_,i)=>!threaded(game.w,e,i)))
 hitAnimal(game,e,p.travel,20)
 hitAnimal(game,e,q.travel,2000)
 for(const o of [p,q]){
  assert.equal(o.goods.stave,2);assert.equal(o.goods.ribs,2)
  assert.ok(o.gifts.rootsnare)
 }
})

test('the first quiet cut reaches the heart, a loud step brings the Weaver overhead',()=>{
 const {game,e,team:[p],tick}=hunters('pineweaver',1,580)
 const q=p.travel
 q.posture=1;q.z=e.z+2.89;q.y=game.t.height(q.x,q.z)
 e.target=0;e.warn=0;game.hunt.feet.delete(q.id)
 tick(5);assert.equal(e.stage,0)
 const hp=e.hp
 game.hit(e,q,27,'cut',{x:e.x,y:e.y+2,z:e.z})
 assert.ok(hp-e.hp>=250)
 tick(12)
 assert.equal(e.stage,1)
 assert.ok(e.y>q.y+3)
 assert.equal(game.w.denWounds[e.id].heart,e.heart)
 Object.assign(e,{target:0,y:q.y,x:q.x,z:q.z-2.4})
 const left=e.hp
 game.hit(e,q,27,'cut',{x:e.x,y:e.y+2,z:e.z})
 assert.ok(left-e.hp<100)
})

test('the night bell needs fog, and all three stones must be passed with weapons put away',async()=>{
 const {procession}=await import('../shared/greatBeasts.js')
 const {world,team:[p],beast,tick,w,game}=hunters('hollowking',1,575)
 assert.ok(!beast())
 p.tool='hands';w.time=6950
 const walk=({x,z})=>{Object.assign(p.travel,{x,z,y:game.t.height(x,z)});tick(7)}
 walk(procession[1]);walk(procession[2])
 const e=beast()
 assert.ok(e&&!e.target)
 Object.assign(p.travel,{posture:1,pitch:-.71,yaw:0})
 walk({x:e.x,z:e.z+4});tick(13)
 assert.ok(!p.gifts?.veilsight)
 for(const s of procession.slice(0,3))walk(s)
 walk({x:e.x,z:e.z+4});tick(13)
 assert.ok(p.gifts.veilsight.bowed&&!e.target&&!p.gifts.veilsight.antler)
 p.tool='sword';tick(3)
 assert.equal(e.target,p.id)
 hitAnimal(game,e,p.travel,2000)
 assert.ok(p.gear.spear===15&&p.gifts.veilsight.antler)
 world.action(p,{type:'blood',tap:true})
 assert.equal(p.will,88)
 assert.ok(awake(p,'veilsight',w.time))
})

test('the line of needles holds its aim while a late sidestep avoids the roots',()=>{
 const {e,team:[p],tick,w}=hunters('pineweaver',1,580)
 for(let i=0;i<26&&!e.wind;i++)tick()
 assert.equal(e.move,'pin')
 assert.ok(e.wind>w.time+1.15)
 tick(2)
 const x=e.aim.x
 for(let i=0;i<5;i++){p.travel.x+=.45;tick()}
 assert.equal(e.aim.x,x)
 tick(7)
 assert.ok(!p.travel.bound&&p.hp===100)
})

test('the stag charges with two false bodies, then catches a distant guard',()=>{
 const {e,team:[p],tick,w}=hunters('hollowking',1,6950)
 for(let i=0;i<27&&!e.wind;i++)tick()
 assert.equal(e.move,'whitehart');assert.equal(e.mirrors.length,2)
 assert.ok(e.wind>w.time+1.6)
 Object.assign(e,{move:'tines',wind:w.time+1,launch:w.time+1,yaw:Math.PI})
 p.travel.z=e.z+3.2;p.guard=true
 tick(11)
 assert.ok(p.hp<100&&!p.guard)
 const hp=p.hp
 Object.assign(e,{wind:w.time+1,launch:w.time+1,yaw:Math.PI})
 p.travel.z=e.z+2.1
 tick(11)
 assert.equal(p.hp,hp)
})

test('Root-Snare holds foes on soil, slows great beasts and leaves the caster free',()=>{
 const {game,e,team:[p],w,world}=hunters('pineweaver',1,580)
 const q=p.travel
 Object.assign(p,{gifts:{rootsnare:{at:w.time}},blood:'rootsnare',will:100})
 const foe={id:'bandit',wild:true,hp:90,x:e.x,y:e.y,z:e.z+1}
 game.w.enemies.push(foe)
 q.pitch=-.19
 world.action(p,{type:'blood',tap:true})
 assert.ok(p.roots&&p.roots.until===w.time+3)
 assert.ok(foe.rooted===p.roots.until&&e.snared===foe.rooted&&!e.rooted&&!q.bound)
 assert.equal(p.will,76)
 assert.ok(world.snap().players.find(o=>o.id===p.id).roots)
 world.action(p,{type:'blood',tap:true});assert.equal(p.will,76)
 w.time+=4;q.deck={}
 world.action(p,{type:'blood',tap:true});assert.equal(p.will,76)
})

test('neither hollow can wake within four hundred metres of a claim at its edge',async()=>{
 const {reserveAt}=await import('../shared/reserves.js')
 const {stems,procession}=await import('../shared/greatBeasts.js')
 for(const [kind,time,places] of [['pineweaver',580,stems],['hollowking',6950,procession]]){
  const {game,e,beast,den,world,team:[p]}=hunters(kind,1,time)
  assert.ok(e)
  for(const s of places){
   assert.ok(world.atlas.height(s.x,s.z)>0&&!reserveAt(s.x,s.z))
   for(const harbour of world.atlas.ports)assert.ok(Math.hypot(harbour.x-s.x,harbour.z-s.z)>400)
  }
  game.w.holds=[{x:den.x+den.r+399,z:den.z}]
  surveyDens(game,[p.travel])
  assert.ok(!beast())
 }
})

test('a lone hunter cuts out of the cocoon with a free hand after one late packet',()=>{
 const {e,team:[p],tick,w,world}=hunters('pineweaver',1,580)
 e.beat=2
 for(let i=0;!e.wind&&i<30;i++)tick()
 assert.equal(e.move,'shroud')
 const q=p.travel
 assert.ok(e.wind>w.time+1.5)
 while(e.wind)tick()
 assert.ok(q.hung&&q.bound>w.time)
 p.tool='hands'
 world.action(p,{type:'combat',move:'escape'})
 assert.ok(q.bound>w.time)
 tick(8)
 world.action(p,{type:'combat',move:'escape'})
 assert.ok(!q.hung&&!q.bound)
})

test('the antler charm discounts held gifts and a tap, and a fresh hunter sees the King again',()=>{
 const {e,game,team:[p,q],tick,world,add,beast}=hunters('hollowking',2,6950)
 hitAnimal(game,e,p.travel,10)
 hitAnimal(game,e,q.travel,3000)
 for(const o of [p,q])assert.ok(o.kingSpear&&o.gifts.veilsight.antler)
 const use=a=>world.action(p,{type:'blood',...a})
 p.gifts.packscent={}
 use({choose:'packscent'})
 use({howl:true})
 assert.equal(p.will,77.5)
 use({hold:true});tick()
 assert.ok(p.will<77.5)
 tick(130)
 assert.ok(!beast())
 const late=add('late')
 tick(6)
 assert.ok(beast()?.hp&&!late.gifts?.veilsight)
})
