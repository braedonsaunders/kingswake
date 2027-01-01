import test from 'node:test'
import assert from 'node:assert/strict'
import {starts,buildStart,placePlayer} from '../server/starts.js'
import {World} from '../server/world.js'
import {checkIce,safeThaw} from '../server/ice.js'
import {summerLine} from '../server/icebound.js'
import {whereAt,onLane,boatById} from '../shared/traffic.js'
import {toWorld} from '../shared/galleyDeck.js'
import {deck,foot,gang,offer,aboard} from '../shared/icebound.js'
import {walkable} from '../shared/lakeside.js'
import {iceHeight,bearingIce} from '../shared/ice.js'
import {lakeDay,yearDays} from '../shared/season.js'
import {warmAt} from '../shared/conditions.js'

const people=[{name:'Rowan',key:'rowan'},{name:'Teal',key:'teal'}]
function lake(){
 const game=buildStart(starts.get('lanterns'),people)
 const {w,atlas}=game,v=w.province
 return {game,w,v,atlas,p:game.people.rowan,q:game.people.teal,boats:v.icebound.ships}
}
function board(p,b,z=gang){
 p.travel={...toWorld(b,.35,z),yaw:b.yaw,y:deck,pitch:0,steps:0}
}
const visit=(game,p,b,op=b.kind)=>game.action(p,{type:'hail',id:b.id,op})
test('four real autumn ketches freeze off the lanes and take up the same run without jumping',()=>{
 const {game,w,atlas}=lake()
 for(let i=0;i<7;i++){
  const boats=w.province.icebound.ships
  assert.equal(boats.length,4)
  assert.equal(new Set(boats.map(b=>b.id)).size,4)
  for(const b of boats){
   const o=boatById(atlas,b.id)
   assert.ok(b.held&&bearingIce(atlas,b.x,b.z))
   for(const s of [-1,1]){
    const at=toWorld(b,s*14,gang)
    assert.ok(bearingIce(atlas,at.x,at.z))
   }
   const held=whereAt(o,w.time)
   assert.equal(held.winterCamp,b)
   assert.equal(held.speed,0)
   for(const t of [b.from-.01,b.depart+.01]){
    const a=whereAt(o,t),q=onLane(o,t)
    assert.ok(!a.laid&&Math.hypot(a.x-q.x,a.z-q.z)<.01)
    assert.ok(Math.hypot(a.x-b.x,a.z-b.z)<.08)
   }
  }
  const winter=w.time
  w.time=Math.max(...boats.map(b=>b.depart))+.1
  checkIce(game)
  for(const b of boats){
   const o=boatById(atlas,b.id),now=whereAt(o,w.time),run=onLane(o,w.time)
   assert.ok(!now.laid&&!b.held&&Math.hypot(now.x-run.x,now.z-run.z)<.01)
  }
  w.time=winter+yearDays*lakeDay
  checkIce(game)
 }
})
test('either plank takes both friends on foot to the stove, and one armful buys supper once',()=>{
 const {game,w,v,atlas,p,q,boats:[b]}=lake()
 assert.equal(b.kind,'wood')
 visit(game,p,b)
 assert.ok(!b.done)
 for(const [i,o] of [p,q].entries()){
  const walk=o.travel
  Object.assign(walk,toWorld(b,(i?-1:1)*(foot+1),gang),{y:iceHeight})
  for(let u=foot+1;u>.5;u-=.18){
   const at=toWorld(b,(i?-1:1)*u,gang)
   assert.ok(walkable(atlas,walk,at.x,at.z,v),'blocked at '+u+' y='+walk.y)
   Object.assign(walk,at)
  }
  assert.equal(aboard(v,walk)?.b,b)
  assert.equal(offer(v,walk,w.time).op,'wood')
  board(o,b,-1)
  assert.ok(warmAt(w,o,atlas))
 }
 p.goods.wood=3;visit(game,p,b)
 assert.ok(!b.done)
 const fish=q.goods.fish,rep=q.standing[b.home]
 p.goods.wood=4;visit(game,p,b)
 assert.equal(p.goods.wood,0)
 assert.equal(q.goods.fish,fish+2)
 assert.equal(q.standing[b.home],rep+4)
 visit(game,q,b)
 assert.equal(q.goods.wood,8)
 assert.equal(q.goods.fish,fish+2)
 const load=new World(JSON.parse(JSON.stringify(game.save())))
 const friend=load.add('teal','Teal')
 assert.ok(load.w.province.icebound.ships[0].done)
 assert.ok(summerLine(friend,b.id))
 load.w.time+=75*lakeDay;checkIce(load)
 assert.ok(!load.w.province.icebound)
 const late=load.add('late','Late')
 placePlayer(load,late,2,starts.get('lanterns'))
 assert.ok(late.travel&&!late.travel.swim&&late.district==='west')
 assert.ok(!friend.travel.swim&&!load.atlas.water(friend.travel.x,friend.travel.z))
})
test('only boarders can trade, take a single abandoned bag or cut a running fuse',()=>{
 const {game,w,v,p,q,boats:[,trade,trap,silent]}=lake()
 const swap={type:'swap',id:trade.id,at:'boat',n:1,what:'food'}
 const food=p.goods.food
 game.action(p,swap);assert.equal(p.goods.food,food)
 board(p,trade);game.action(p,swap)
 assert.equal(p.goods.food,food+20)
 assert.ok(summerLine(p,trade.id))
 board(p,silent);board(q,silent)
 visit(game,p,silent);visit(game,q,silent)
 assert.equal(v.loot.filter(o=>o.by==='Six Pairs').length,1)
 board(p,trap);board(q,trap)
 visit(game,p,trap);visit(game,p,trap,'cut')
 assert.equal(trap.fuse,w.time+12)
 board(q,trap,5)
 visit(game,q,trap,'cut')
 assert.ok(trap.done&&!trap.fuse&&!trap.burnt)
 assert.equal(v.loot.filter(o=>o.by==='Second Bell').length,1)
})
test('the wire gives time to escape and the spring watch brings a returning boarder in',()=>{
 const {game,w,v,p,q,boats:[,,b]}=lake()
 board(p,b);board(q,b)
 visit(game,p,b)
 Object.assign(q.travel,toWorld(b,10,gang),{y:iceHeight})
 const hp=q.hp
 w.time+=13;checkIce(game)
 assert.ok(b.burnt&&p.hp>0&&p.hp<hp)
 assert.equal(q.hp,hp)
 assert.ok(!v.loot?.some(o=>o.by==='Second Bell'))
 safeThaw(game,p)
 game.remove(p)
 w.time+=76*lakeDay;checkIce(game)
 const back=game.add('rowan','Rowan')
 assert.ok(!back.travel.swim&&!game.atlas.water(back.travel.x,back.travel.z))
})
