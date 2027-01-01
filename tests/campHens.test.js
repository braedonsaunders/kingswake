import {tidings} from '../shared/tidings.js'
import {workCollision,logsOf,logRing,turn} from '../shared/works.js'
import assert from 'node:assert/strict'
import {test} from 'node:test'
import {buildStart,starts} from '../server/starts.js'
import {World} from '../server/world.js'
import {nestX,nestZ,basket,nearNest,nestAt,henRun,roostPrice} from '../shared/campHens.js'
import {createYardHerd,stepYardHerd} from '../shared/yardHerd.js'
import {DAY} from '../shared/holds.js'
import {yearStartFor} from '../shared/season.js'
import {checkIce} from '../server/ice.js'

function camp(month=7){
 const world=buildStart(starts.get('nest'),[{key:'a',name:'Rowan'},{key:'b',name:'Iris'}])
 const {w}=world,[p,r]=world.active.values(),b=w.province.builds.find(o=>o.kind==='camp')
 w.yearStart=yearStartFor(w.time,month,9);checkIce(world)
 const doIt=(op,who=p)=>world.action(who,{type:'livestock',op,id:b.id})
 return {world,w,p,r,b,doIt}
}
test('a pair and their shelter are paid for once by a manager at the camp',()=>{
 const {w,p,r,b,doIt}=camp()
 delete b.roost
 const h=w.province.holds[0]
 h.with=[]
 r.gold=100;r.goods.wood=10
 doIt('hens',r);assert.ok(!b.roost)
 p.gold=roostPrice;p.goods.wood=1
 doIt('hens');assert.ok(!b.roost);assert.equal(p.gold,roostPrice)
 p.goods.wood=2
 const q=p.travel
 p.travel={...q,z:q.z+8};doIt('hens');assert.ok(!b.roost)
 p.travel=q
 h.with.push(r.name)
 doIt('hens');doIt('hens',r)
 assert.equal(b.roost.n,2);assert.equal(p.gold,0);assert.equal(p.goods.wood,0)
 assert.equal(r.gold,100);assert.equal(basket(b.roost,w.time).eggs,0)
 for(const r of [0,1,2,3]){
  b.r=r;const a=nestAt(b)
  assert.ok(nearNest(b,a))
  assert.ok(workCollision(b,a.x,a.y,a.z))
  for(const angle of logsOf(b))for(let k=-.75;k<.76;k+=.05){
   const x=b.x+logRing*Math.sin(angle)+k*Math.cos(angle)
   const z=b.z+logRing*Math.cos(angle)-k*Math.sin(angle)
   assert.ok(!workCollision(b,x,b.y,z,.19))
   const [u,v]=turn(b,{x,z})
   assert.ok(Math.abs(u-nestX)>1.03||Math.abs(v-nestZ)>.69)
  }
  assert.ok(!nearNest(b,{...a,ride:5}))
  assert.ok(!nearNest(b,{...a,y:a.y+5}))
 }
})
for(const month of [1,7])test('only one person can take a clutch, feed lasts two clutches, absence costs nothing in month '+month,()=>{
 const {w,p,r,b,doIt,world}=camp(month)
 assert.ok(nearNest(b,r.travel)&&nearNest(b,p.travel))
 const left=p.goods.food,right=r.goods.food
 doIt('eggs',r);doIt('eggs')
 assert.equal(r.goods.food,right+4);assert.equal(p.goods.food,left)
 w.time+=DAY/2
 doIt('scatter',p);doIt('scatter',r)
 assert.equal(p.goods.grain,3);assert.equal(r.goods.grain,4)
 assert.equal(b.roost.eggs,2)
 for(const expected of [2,4,4,2]){
  const old=p.goods.food
  doIt('eggs');assert.equal(p.goods.food,old+expected)
  w.time+=DAY/2
 }
 const saved=new World(JSON.parse(JSON.stringify(world.save())))
 const pair=saved.w.province.builds.find(o=>o.id===b.id).roost
 assert.deepEqual(pair,b.roost)
 assert.equal(basket(pair,w.time+DAY*10000).eggs,6)
 assert.equal(pair.n,2)
})
test('the two hens come to scattered grain and go to bed away from the fire',()=>{
 const h=createYardHerd('henHouse',2,817,henRun)
 const advance=o=>{for(let i=0;i<200;i++)stepYardHerd(h,.1,i/10,o)}
 advance({feeder:{x:nestX-.3,z:3.29},peck:true,night:false})
 for(const a of h.animals){assert.ok(a.graze>.4);assert.ok(a.z>nestZ+.18)}
 advance({night:true})
 for(const a of h.animals){
  assert.ok(a.sleep>.9);assert.ok(a.z<nestZ+.52);assert.ok(Math.abs(a.x-nestX)<.94)
 }
})

test('the nest updates as one shared building, a full pack leaves eggs intact',()=>{
 const {world,p,b,doIt}=camp(),wire=tidings()
 wire.look(world.snap())
 const rev=wire.rev
 p.goods.food=9999
 doIt('eggs');assert.equal(b.roost.eggs,4)
 p.goods.food=1
 doIt('eggs');wire.look(world.snap())
 assert.equal(JSON.parse(wire.since(rev)).b[0][0].roost.eggs,0)
})
