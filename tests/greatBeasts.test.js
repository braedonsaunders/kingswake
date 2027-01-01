import {launch,pull} from '../shared/skiffs.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {clearing} from './huntSites.mjs'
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
 const {world,game,team,e,tick,w,log}=hunters()
 let stage=0
 const moves=new Set()
 for(let i=0;e.hp&&i<380;i++){
  const actions=[]
  for(const p of team){
   const q=p.travel
   if(p.down||!q)continue
   q.yaw=Math.atan2(e.x-q.x,q.z-e.z)
   const d=Math.hypot(e.x-q.x,q.z-e.z)
   const guard=e.wind>w.time&&e.wind-w.time<.32&&e.target===p.id
   actions.push(()=>{
    p.guard=guard
    if(!guard&&i%7===0&&d<2.85)world.action(p,{type:'combat',move:'attack'})
   })
  }
  tick()
  for(const act of actions)act()
  if(e.wind)moves.add(e.move)
  stage=Math.max(e.stage,stage)
 }
 assert.ok(log.some(m=>m.kind==='parry'||m.kind==='block'))
 assert.ok(stage>0&&moves.size>=2)
 assert.equal(e.hp,0)
 assert.ok(team.every(p=>p.gifts.packscent))
 assert.ok(game.w.bodies.some(b=>b.actor===e.id))
})

test('only earned gifts work, a held gift expires on lost input and a howl spends breath once',()=>{
 const {world,team:[p,q],game,e,tick,w,log}=hunters()
 p.kin=[q.id];q.tool='lantern'
 const use=a=>world.action(p,{type:'blood',...a})
 use({choose:'beastward'});assert.ok(!p.blood)
 hitAnimal(game,e,p.travel,e.hp)
 assert.ok(q.gifts.packscent,'the companion holding the light fought too')
 use({hold:true});tick(4)
 assert.ok(awake(p,'packscent',w.time)&&p.breath<100)
 tick(6)
 assert.ok(!awake(p,'packscent',w.time))
 p.stamina=q.stamina=30;use({howl:true})
 const left=p.breath
 assert.ok(left<70&&p.stamina>30&&q.stamina>30)
 use({howl:true});assert.equal(p.breath,left)
 assert.equal(log.filter(m=>m.type==='shoreHit'&&m.sound==='wolf').length,1)
 p.fed=w.time+60;tick(10);assert.ok(p.breath>left)
})

for(const kind of ['redthroat','irontusk'])test(kind+' leaves time to turn and parry after a delayed packet for every blow',()=>{
 const {world,game,team:[p],tick,e,w,log,den}=hunters(kind,1)
 for(const o of Object.values(game.hunt.animals))if(o.den&&o.index)o.flee=w.time+100
 for(const [i,move] of den.moves.entries()){
  const d=i?2:5
  Object.assign(e,{x:den.x,z:den.z,yaw:Math.PI,beat:i-1,wait:0,next:0,open:0,stun:0,warn:0,swung:0,target:p.id})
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
 const {team,e,world,tick,log}=hunters('irontusk')
 const {w}=world
 const moves=new Set()
 for(let i=0;i<550&&e.hp;i++){
  const guard=e.wind-w.time<.32&&e.wind>w.time?e.target:null
  if(e.wind)moves.add(e.move)
  tick()
  for(const p of team){
   if(p.down||!p.travel)continue
   const q=p.travel
   q.yaw=Math.atan2(e.x-q.x,q.z-e.z)
   p.guard=guard===p.id
   if(!p.guard&&i%6===0&&Math.hypot(e.x-q.x,e.z-q.z)<2.6)world.action(p,{type:'combat',move:'attack'})
  }
 }
 assert.ok(log.some(m=>m.kind==='parry'))
 assert.ok(moves.size>=2)
 assert.equal(e.hp,0)
 assert.ok(team.every(p=>p.gifts.beastward))
})

test('a hunter can walk back after a defeat without losing the wounds already dealt',()=>{
 const {team:[p],world,game,e,tick,beast}=hunters('redthroat',1)
 hitAnimal(game,e,p.travel,110)
 const q=p.travel
 p.travel=null;tick(10)
 assert.ok(!beast())
 p.travel=q;tick(8)
 assert.equal(beast().hp,e.hp)
 const saved=new World(JSON.parse(JSON.stringify(world.save())),()=>{})
 const back=saved.add('hunter0','Hunter')
 back.travel=q
 saved.tick()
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
 p.breath=100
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
