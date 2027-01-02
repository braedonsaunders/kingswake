import assert from 'node:assert/strict'
import test from 'node:test'
import {World} from './sailors.js'
import {clearing} from './huntSites.mjs'
import {quarry,bodyHeight} from '../shared/hunt.js'
import {fighters} from '../shared/combat.js'
import {roadThreat,marches} from '../shared/marches.js'
import {DAY} from '../shared/holds.js'
import {tidings,heed} from '../shared/tidings.js'

function hunt(kind='bear',range=5){
 const log=[],world=new World(null,m=>log.push(structuredClone(m))),p=world.add('hunter','Rowan')
 const {id}=clearing(world,p,kind,range),q=p.travel,v=world.w.province
 const tick=(n=1)=>{for(let i=0;i<n;i++)world.tick()}
 const move=(move,data={})=>world.action(p,{type:'combat',move,...data})
 const until=(what,n=80)=>{for(let i=0;i<n&&!what();i++)tick();assert.ok(what(),String(what))}
 tick()
 const e=world.marches.hunt.animals[id]
 assert.equal(e?.kind,kind)
 const aim=()=>{const d=Math.hypot(q.x-e.x,q.z-e.z);q.yaw=Math.atan2(e.x-q.x,q.z-e.z);q.pitch=Math.atan2(e.y+bodyHeight(e)*.68-q.y-1.61,d)}
 return {world,w:world.w,v,p,q,e,log,tick,until,move,aim}
}
test('nine road companies still field archers, including the party by Sylhaven',()=>{
 const companies=marches.filter(c=>c.members.includes('archer'))
 assert.equal(companies.length,9)
 assert.ok(companies.some(c=>c.port.id==='oak'))
 assert.equal(fighters.archer.name,'Archer')
})
test('a warning is not a fight, and backing out is safe',()=>{
 const {e,w,q,p,tick}=hunt('bear',8)
 assert.ok(e.warn&&!roadThreat(w,q))
 tick(38);assert.equal(p.hp,100)
 q.z+=8;tick(15)
 assert.equal(e.target,0);assert.equal(e.wind,0)
})
test('a bear commits to a rush, a slam and a swiping paw',()=>{
 const {e,w,p,q,log,until}=hunt()
 until(()=>e.wind)
 assert.ok(roadThreat(w,q));assert.equal(e.move,'rush')
 until(()=>!e.wind)
 assert.equal(p.hp,71)
 until(()=>e.wind);assert.equal(e.move,'maul')
 until(()=>!e.wind)
 assert.ok(p.ills.bleeding>0&&p.hp<32&&p.hp>26)
 until(()=>e.wind);assert.equal(e.move,'swipe')
 until(()=>!e.wind)
 assert.deepEqual(log.filter(m=>m.kind==='hurt').map(m=>m.n),[29,39,21])
})
test('parry opens a counter, guarding early chips, a dodge beats contact',()=>{
 for(const defense of ['timed','early','away','step']){
  const {e,p,q,log,w,until,tick,move}=hunt()
  until(()=>e.wind)
  if(defense==='early')p.guard=true
  until(()=>e.wind-w.time<.22)
  if(defense==='away')q.yaw=Math.PI
  if(defense==='step')move('dodge',{right:1,fwd:0})
  else p.guard=true
  until(()=>!e.wind)
  if(defense==='early'){assert.equal(p.hp,88);assert.ok(p.stamina<100)}
  else if(defense==='away')assert.equal(p.hp,71)
  else{
   assert.ok(log.some(m=>m.kind===(defense==='step'?'evade':'parry')))
   assert.equal(p.hp,100);assert.ok(e.open>w.time)
   p.guard=false;tick(3);move('attack');tick(2)
   assert.ok(log.some(m=>m.kind==='counter'))
  }
 }
})
test('a moose charges past a sidestep and exposes its flank',()=>{
 const {q,e,p,log,tick,until,w}=hunt('moose',4)
 until(()=>e.move==='charge'&&e.launch-w.time<.4)
 const yaw=e.yaw
 q.x+=2.4;tick(3)
 assert.equal(e.yaw,yaw)
 until(()=>!e.wind)
 assert.equal(p.hp,100);assert.ok(e.open>w.time);assert.ok(log.some(m=>m.kind==='miss'))
})
test('wolves take turns, circle, and fight on after one falls',()=>{
 const {v,e,q,p,tick,until,log,world,w}=hunt('wolf',8)
 const pack=Object.values(v.tracks).filter(o=>o.group===e.group)
 assert.ok(pack.length>1)
 const old=pack.map(o=>o.x)
 for(let i=0;i<55;i++){
  tick();assert.ok(pack.filter(o=>o.wind).length<=1)
 }
 assert.ok(pack.some((o,i)=>Math.abs(o.x-old[i])>.8))
 const bites=log.filter(m=>m.kind==='hurt')
 assert.ok(bites.length>0)
 p.gear.steel=true
 // Cut down one that is caught off its feet and cannot spring away.
 const cut=o=>{
  Object.assign(o,{hp:1,open:w.time+3});Object.assign(q,{x:o.x,z:o.z+1.5,y:o.y})
  q.yaw=0;q.pitch=Math.atan2(bodyHeight(o)*.68-1.61,1.5);p.stamina=100;p.hp=100
  world.action(p,{type:'combat',move:'heavy'})
  until(()=>v.taken[o.id],10)
 }
 // The pup runs. One grown wolf does not break for losing the other.
 const [first,last]=pack.filter(a=>!a.young)
 cut(first)
 assert.ok(!(last.flee>w.time))
 // A heavy blow takes a while to recover from.
 tick(35)
 cut(last)
 assert.ok(pack.filter(a=>a.hp>0).every(a=>!a.target&&!a.wind&&a.flee>w.time))
})
test('still, absent, sheltered and swimming players cannot be struck',()=>{
 for(const why of ['still','leave','shelter','swim']){
  const {p,q,v,e,world,until,tick}=hunt()
  const friend=world.add('watch','Watch')
  friend.travel={...q,z:q.z+60}
  until(()=>e.wind)
  if(why==='still')world.still.add(p.id)
  if(why==='leave')world.remove(p)
  if(why==='shelter')v.builds.push({id:5,kind:'cottage',x:q.x,z:q.z+7,y:q.y,done:true,angle:0})
  if(why==='swim')q.swim=true
  tick(28);assert.equal(p.hp,100,why);assert.ok(!e.wind,why)
 }
})
test('one quiet arrow leaves meat and hide at the carcass, even across a restart',()=>{
 const {p,w,v,e,world,aim,tick,move,log}=hunt('deer',19)
 const {meat,hide}=p.goods,gold=p.gold
 p.gear.bow=true;p.tool='bow';p.aim=true;aim()
 tick(9);move('attack');tick(8)
 assert.ok(log.some(m=>m.fatal&&m.beast))
 assert.equal(p.goods.meat,meat);assert.equal(p.goods.hide,hide)
 const [bag]=v.loot
 assert.equal(bag.goods.meat,7);assert.equal(bag.goods.hide,1)
 const take={type:'goods',op:'all',from:'loot',to:'pack',id:bag.id}
 world.action(p,take);assert.equal(p.goods.meat,meat,'no dressing from across a field')
 assert.equal(p.gold,gold);assert.equal((p.growth.xp.blade||0),0)
 assert.ok(v.taken[e.id]>w.time)
 world.action(p,{type:'spot',herd:e.group})
 const saved=JSON.parse(JSON.stringify(world.save()))
 const again=new World(saved),hunter=again.add('hunter','Rowan')
 hunter.travel={...p.travel}
 again.tick()
 assert.ok(!again.marches.hunt.animals[e.id])
 const here=again.w.province.bodies[0]
 Object.assign(hunter.travel,{x:here.x,y:here.y,z:here.z})
 again.action(hunter,take);again.action(hunter,take)
 assert.equal(hunter.goods.meat,meat+7);assert.equal(hunter.goods.hide,hide+1)
 assert.equal(again.w.province.bodies.length,1)
 Object.assign(hunter.travel,p.travel)
 again.w.time+=DAY
 for(let i=0;i<8;i++)again.tick()
 assert.ok(again.marches.hunt.animals[e.id])
})
test('shots must intersect the low body, loud misses scatter prey and farm animals are excluded',()=>{
 for(const kind of ['fox','hare','raccoon']){
  const {p,e,w,tick,move,aim,q}=hunt(kind,9)
  p.gear.musket=true;p.loaded={musket:1};p.tool='musket';p.aim=true;tick(5)
  aim();q.pitch=.1;move('attack');tick()
  assert.equal(e.hp,quarry[kind].hp);assert.ok(e.flee>w.time)
  const fresh=hunt(kind,9)
  fresh.p.gear.musket=true;fresh.p.loaded={musket:1};fresh.p.tool='musket';fresh.p.aim=true;fresh.tick(5)
  fresh.aim();fresh.move('attack');fresh.tick()
  assert.equal(fresh.e.hp,0,kind)
 }
 for(const kind of ['sheep','goat','hen','cow','horse','pig'])assert.equal(quarry[kind],undefined)
})
test('two hunters can see the same kill but the goods are awarded once',()=>{
 const {world,p,e,w,v,tick,aim,move}=hunt('hare',9)
 const friend=world.add('other','Fern')
 aim()
 friend.travel={...p.travel};friend.district=''
 const stream=tidings()
 stream.look(world.snap())
 const before=heed(null,JSON.parse(JSON.stringify({...world.snap(),rev:stream.rev})))
 const start=p.goods.furs+friend.goods.furs
 for(const a of [p,friend]){
  a.gear.musket=true;a.tool='musket';a.loaded={musket:1};a.aim=true
 }
 tick(4)
 move('attack')
 world.action(friend,{type:'combat',move:'attack'})
 tick(2)
 assert.equal(p.goods.furs+friend.goods.furs,start)
 const [bag]=v.loot
 for(const h of [friend,p]){
  Object.assign(h.travel,{x:bag.x,y:bag.y,z:bag.z})
  world.action(h,{type:'goods',op:'all',from:'loot',to:'pack',id:bag.id})
 }
 assert.equal(p.goods.furs+friend.goods.furs,start+1)
 assert.ok(v.taken[e.id]>w.time)
 stream.look(world.snap())
 const after=heed(before,JSON.parse(stream.since(before.rev)))
 assert.equal(after.w.province.tracks[e.id].hp,0)
 assert.equal(after.w.province.taken[e.id],v.taken[e.id])
 assert.ok(!before.w.province.tracks[e.id])
 tick(23)
 stream.look(world.snap())
 assert.ok(!heed(after,JSON.parse(stream.since(after.rev))).w.province.tracks[e.id])
 world.action(p,{type:'spot',herd:e.group})
 if(!Object.values(world.marches.hunt.animals).some(o=>o.group===e.group))assert.ok(!p.beasts.includes('hare'))
})
test('a wall stops a shot, and a player who stays still can draw without scattering a deer',()=>{
 const {e,p,q,v,aim,tick,move}=hunt('deer',19)
 aim()
 p.tool='musket';p.gear.musket=true;p.loaded={musket:1};p.aim=true
 v.builds.push({kind:'wall',x:q.x,z:q.z-4,y:q.y,r:0,id:999,done:true})
 tick(5)
 assert.ok(!e.flee)
 move('attack');tick()
 assert.equal(e.hp,quarry.deer.hp)
 assert.ok(e.flee)
})
