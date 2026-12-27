import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {treeStrikes,rockStrikes,settleTime} from '../shared/woods.js'
import {sites} from '../shared/discover.js'
import {approachFloor,at,doorway,footing,floorAt,nearestLadder,hitsPost} from '../shared/foundation.js'
import {plans,placeError} from '../shared/rules.js'

const act=(g,p,type,props={})=>g.action(p,{type,...props})
function run(g,n){for(let i=0;i<n;i++)g.tick()}
function doWork(g,p,n,count=1){
 p.yaw=Math.atan2(n.x-p.x,p.z-n.z)
 for(let i=0;i<count;i++){act(g,p,'attack');run(g,4)}
}
const reload=g=>new World(JSON.parse(JSON.stringify(g.save())))

test('tree damage survives reload, another player fells and splits it only after it lands',()=>{
 let g=new World(),a=g.add('a','Emil')
 const n=g.nodes[0]
 doWork(g,a,n,2)
 assert.equal(g.w.damage[n.id],2)
 assert.ok(!g.w.felled[n.id])
 g=reload(g)
 const b=g.add('b','Wren')
 doWork(g,b,n,treeStrikes(n)-2)
 const log=g.w.logs[0]
 assert.ok(log&&log.dx<0&&log.dz<0)
 assert.equal(g.w.stock.wood,0)
 doWork(g,b,n)
 assert.equal(log.hits,0)
 run(g,Math.ceil(settleTime*10))
 doWork(g,b,log)
 assert.equal(log.hits,1)
 g=reload(g)
 const owner=g.add('a','Emil')
 doWork(g,owner,log,2)
 assert.equal(g.w.stock.wood,6)
 assert.equal(g.w.logs[0],undefined)
 assert.equal(owner.skills.logging,1)
})
test('individual picks deplete berries, then the bush fruits again',()=>{
 const g=new World(),p=g.add('a','Emil'),n=g.nodes[2]
 p.x=2;p.yaw=Math.PI/2
 const base=g.w.stock.food
 for(let i=1;i<=3;i++){
  act(g,p,'pluck')
  act(g,p,'pluck')
  assert.equal(g.w.stock.food,base+i)
  run(g,4)
 }
 assert.ok(g.w.felled[2])
 run(g,761)
 assert.ok(!g.w.felled[2])
})
test('supplies, custom slots and upgrades persist for each character',()=>{
 const g=new World(),a=g.add('a','Emil'),b=g.add('b','Wren')
 assert.notEqual(a.belt,b.belt)
 act(g,a,'belt',{kind:'pick',slot:0})
 assert.deepEqual(a.belt.slice(0,2),['pick','axe'])
 assert.deepEqual(b.belt.slice(0,2),['axe','pick'])
 for(const key of ['bow','drill','constructor','__proto__',[],1])act(g,a,'belt',{kind:key,slot:3})
 assert.equal(a.belt[3],'sword')
 Object.assign(g.w.stock,{wood:12,ore:4})
 act(g,a,'pack',{kind:'wedge'})
 assert.ok(!a.pack.wedge)
 a.skills.mining=1
 act(g,a,'pack',{kind:'wedge'})
 assert.equal(a.pack.wedge,3)
 act(g,a,'use',{kind:'wedge'})
 act(g,a,'use',{kind:'wedge'})
 assert.equal(a.pack.wedge,2)
 a.tool='pick'
 doWork(g,a,g.nodes[1],Math.ceil(rockStrikes(g.nodes[1])/2))
 assert.equal(g.w.stock.stone,5)
 const saved=reload(g).add('a','Emil')
 assert.deepEqual(saved.belt,a.belt)
 assert.deepEqual(saved.pack,a.pack)
})
test('the same discovery cannot be claimed twice or from inside a cavern',()=>{
 const g=new World(),p=g.add('a','Emil')
 for(const site of sites){
  const before={...g.w.stock}
  Object.assign(p,{x:site.x,z:site.z,y:g.t.height(site.x,site.z)-5})
  act(g,p,'discover',{id:site.id})
  assert.ok(!g.w.found[site.id])
  p.y=g.t.height(site.x,site.z)
  act(g,p,'discover',{id:site.id})
  act(g,p,'discover',{id:site.id})
  for(const [k,v]of Object.entries(site.stock))assert.equal(g.w.stock[k],before[k]+v)
 }
 assert.deepEqual(reload(g).w.found,g.w.found)
})
test('trestles price their actual depth and allow air and water beneath a cliff hall',()=>{
 const g=new World(),p=g.add('a','Emil')
 const site={kind:'cottage',x:7,z:4,r:0}
 assert.ok(placeError(g.w,site,g.t))
 const quote=footing({...site,trestle:true},g.t,plans.cottage)
 assert.ok(quote.cost.wood>6&&quote.posts.length===4&&quote.ladder)
 Object.assign(g.w.stock,quote.cost)
 act(g,p,'plan',{...site,trestle:true,cost:{wood:0},posts:[0],y:4})
 const b=g.w.builds[0]
 assert.deepEqual(b.posts,quote.posts)
 run(g,175)
 assert.ok(b.done)
 assert.equal(g.w.stock.wood,0)
 const q=at(b,2.25,2.25)
 assert.equal(hitsPost(b,q.x,1,q.z),true)
 assert.equal(hitsPost(b,b.x,1,b.z),false)
 assert.equal(floorAt(b,b.x,b.z),b.y)
 Object.assign(p,doorway(b,.92),{y:-.55})
 assert.equal(nearestLadder(g.w,p),b)
 act(g,p,'climb')
 assert.equal(p.y,b.y)
 assert.equal(approachFloor(b,p.x,p.z),b.y)
 act(g,p,'salvage',{id:b.id})
 assert.equal(g.w.stock.wood,Math.ceil(quote.cost.wood*.7))
 assert.equal(g.w.builds.length,0)
})
