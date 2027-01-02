import {setRank,choose} from '../shared/growth.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {treeStrikes,rockStrikes,settleTime} from '../shared/woods.js'
import {nearbyGrove} from '../shared/grove.js'
import {outpostError} from '../shared/lakeside.js'
import {approachFloor,at,doorway,footing,floorAt,hitsPost} from '../shared/foundation.js'
import {nearestLadder} from '../shared/ladders.js'
import {plans} from '../shared/rules.js'

const act=(g,p,type,props={})=>g.action(p,{type,...props})
function run(g,n){for(let i=0;i<n;i++)g.tick()}
const shore=(g,p,op,props={})=>act(g,p,'expedition',{op,...props})
// Two steps off, facing it, and as many strokes as asked for.
function doWork(g,p,n,count=1){
 const x=n.x,z=n.z+2
 p.tool=n.type==='rock'?'pick':'axe'
 p.travel={x,z,y:g.atlas.height(x,z),yaw:0,pitch:0,steps:0}
 for(let i=0;i<count;i++){shore(g,p,'attack');run(g,4)}
}
const wild=(g,type)=>nearbyGrove(g.atlas.source,-21000,383,35).find(n=>n.type===type&&n.y>1)
const reload=g=>new World(JSON.parse(JSON.stringify(g.save())))

test('tree damage survives reload, another player fells and splits it only after it lands',()=>{
 let g=new World(),a=g.add('a','Emil')
 const n=wild(g,'tree'),v=g=>g.w.province
 doWork(g,a,n,2)
 assert.equal(v(g).damage[n.id],2)
 assert.ok(!v(g).felled[n.id])
 g=reload(g)
 const b=g.add('b','Wren')
 doWork(g,b,n,treeStrikes(n)-2)
 const log=v(g).logs[n.id]
 assert.ok(log&&Math.abs(log.dx)<1e-9&&log.dz===-1,'it falls away from the last stroke')
 assert.equal(b.goods.wood,0)
 doWork(g,b,n)
 assert.equal(log.hits,0)
 run(g,Math.ceil(settleTime*10))
 doWork(g,b,n)
 assert.equal(log.hits,1)
 g=reload(g)
 const owner=g.add('a','Emil')
 doWork(g,owner,n)
 g.action(owner,{type:'goods',op:'take',id:v(g).piles.find(o=>o.timber).id})
 assert.equal(owner.goods.wood,6)
 assert.equal(v(g).logs[n.id],undefined)
 assert.equal(owner.jobs.logging,1)
})
test('supplies, custom slots and upgrades persist for each character',()=>{
 const g=new World(),a=g.add('a','Emil'),b=g.add('b','Wren')
 assert.notEqual(a.belt,b.belt)
 act(g,a,'belt',{kind:'pick',slot:0})
 assert.deepEqual(a.belt.slice(0,2),['pick','axe'])
 assert.deepEqual(b.belt.slice(0,2),['axe','pick'])
 for(const key of ['bow','drill','constructor','__proto__',[],1])act(g,a,'belt',{kind:key,slot:3})
 assert.equal(a.belt[3],'sword')
 Object.assign(a.goods,{wood:12,ore:4})
 act(g,a,'pack',{kind:'wedge'})
 assert.ok(!a.goods.wedge)
 setRank(a,'gathering',10)
 act(g,a,'pack',{kind:'wedge'})
 assert.equal(a.goods.wedge,3)
 act(g,a,'use',{kind:'wedge'})
 act(g,a,'use',{kind:'wedge'})
 assert.equal(a.goods.wedge,2)
 const n=wild(g,'rock')
 doWork(g,a,n,Math.ceil(rockStrikes(n)/2))
 assert.equal(a.goods.stone,5)
 const saved=reload(g).add('a','Emil')
 assert.deepEqual(saved.belt,a.belt)
 assert.deepEqual(saved.goods,a.goods)
})
test('trestles price their actual depth and allow air and water beneath a hall on stilts',()=>{
 const g=new World(),p=g.add('a','Emil')
 const site={kind:'cottage',x:-21054,z:390,r:0},land=g.w.province
 p.travel={x:-21054,z:372,y:1.2,yaw:Math.PI,pitch:0,steps:0}
 assert.ok(outpostError(land,g.atlas,site))
 const quote=footing({...site,trestle:true,rise:4},g.atlas,plans.cottage)
 assert.ok(quote.cost.wood>6&&quote.posts.length===4&&quote.ladder)
 Object.assign(p.goods,quote.cost)
 shore(g,p,'plan',{...site,trestle:true,rise:4,cost:{wood:0},posts:[0],y:4})
 const b=land.builds[0]
 assert.deepEqual(b.posts,quote.posts)
 run(g,175)
 assert.ok(b.done)
 assert.equal(p.goods.wood,0)
 const q=at(b,2.25,2.25)
 assert.equal(hitsPost(b,q.x,1,q.z),true)
 assert.equal(hitsPost(b,b.x,1,b.z),false)
 assert.equal(floorAt(b,b.x,b.z),b.y)
 const me=Object.assign(p.travel,doorway(b,.92),{y:-.55})
 me.yaw=nearestLadder(land,g.atlas,{...me,yaw:undefined}).yaw
 assert.equal(nearestLadder(land,g.atlas,me).b,b)
 shore(g,p,'climb')
 assert.ok(me.rung&&me.y<b.y-1,'on the ladder, not on the floor')
 for(let i=0;me.rung&&i<200;i++){g.w.time+=.1;const y=Math.min(me.rung.y1,me.y+.2);shore(g,p,'move',{x:me.x,z:me.z,yaw:0,pitch:0,rung:y,off:y===me.rung.y1?'top':undefined})}
 assert.equal(me.y,b.y)
 assert.equal(approachFloor(b,me.x,me.z),b.y)
 shore(g,p,'salvage',{id:b.id})
 assert.equal(p.goods.wood,Math.ceil(quote.cost.wood*.7))
 assert.equal(land.builds.length,0)
})

test('field practice unlocks both grades and delivers the selected byproducts even at maximum rank',async()=>{
 const {digSkill}=await import('../shared/kit.js'),{miningGrade}=await import('../shared/rules.js')
 const {seamOf,timberParts}=await import('../shared/materials.js')
 const g=new World(),p=g.add('worker','Pine'),v=g.w.province
 for(const [level,grade] of [[9,1],[10,2],[44,2],[45,3],[100,3]]){
  setRank(p,'gathering',level);assert.equal(miningGrade(digSkill(p)),grade)
 }
 choose(p,'peelLogs');choose(p,'heartCut')
 const nearby=nearbyGrove(g.atlas.source,-21000,383,180).filter(n=>n.y>1)
 const n=nearby.find(n=>n.type==='tree'&&timberParts(n).wood1)
 doWork(g,p,n,treeStrikes(n));run(g,Math.ceil(settleTime*10))
 doWork(g,p,n)
 const stack=v.piles.find(o=>o.timber)
 assert.equal(stack.goods.peg,2);assert.equal(stack.goods.wood1,4);assert.equal(p.jobs.logging,1)
 choose(p,'stonePins',true);choose(p,'seamBar',true)
 const rock=nearby.find(n=>n.type==='rock'&&seamOf(n))
 p.wedge=3
 doWork(g,p,rock,Math.ceil(rockStrikes(rock)/2))
 assert.equal(p.wedge,2);assert.equal(p.jobs.mining,1)
 assert.equal(p.goods.metal1,3);assert.equal(p.goods.bar,1)
 assert.ok(p.workshop.tools>g.w.time)
})
test('master plans let an outpost crew fit two pieces in one visit',async()=>{
 const {workOutposts}=await import('../server/expedition.js')
 const g=new World(),p=g.add('worker','Pine'),job={owner:p.id,id:123,kind:'cottage',done:false}
 g.w.province.builds.push(job);g.w.time=2
 let pieces=0
 g.work=b=>b===job&&++pieces
 workOutposts(g);assert.equal(pieces,1)
 setRank(p,'crafting',100)
 workOutposts(g);assert.equal(pieces,3)
})
