import test from 'node:test'
import assert from 'node:assert/strict'
import {realmLand} from '../shared/lakeside.js'
import {advanceWater,breach,floodCut,mineTool,poolAt} from '../shared/mineWater.js'
import {World} from '../server/world.js'
import {workOutposts} from '../server/expedition.js'
import {strokes} from '../shared/rules.js'

const base={height:()=>-3,water:()=>true},crew=new Set([1])
function gallery(){
 const chart=realmLand(base),earth=[],v={}
 function cut(x,lo,hi,fill=false){
  const e={x,y:lo+1,z:0,r:1.2,lo,hi,fill}
  chart.apply(e);earth.push(e);floodCut(chart,earth,v,e,1)
 }
 cut(0,-8,-5.6);cut(2,-8,-5.6);cut(4,-8,-5.6)
 cut(2,-11,-9);cut(8,-8,-5.6)
 assert.equal(v.mine,undefined)
 cut(0,-6,-2.5)
 return {earth,chart,v,cut}
}

test('opening the bed warns before water reaches only the connected gallery',()=>{
 const {chart,v,earth}=gallery(),{mine}=v
 const pool=poolAt(chart,mine,4,-7,0)
 assert.equal(pool.level,-8)
 assert.equal(poolAt(chart,mine,2,-10,0),undefined)
 assert.equal(poolAt(chart,mine,8,-7,0),undefined)
 advanceWater(mine,new Set([2]),600)
 assert.equal(mine.leaks[0].wait,18)
 advanceWater(mine,crew,18)
 assert.equal(pool.level,-8)
 advanceWater(mine,crew,2)
 assert.ok(pool.level>-8)
 advanceWater(mine,crew,120)
 assert.equal(pool.level,0)
 const after=realmLand(base,structuredClone(earth))
 assert.equal(poolAt(after,structuredClone(mine),4,-7,0).level,0)
 assert.equal(breach(chart,{x:0,z:0,r:2,y:-6}),null)
})

test('a plank dam shuts off the lake and the pumps empty the sump',()=>{
 const {chart,v}=gallery(),{mine}=v,who={x:0,y:-7,z:0}
 const use=(mode,pay=()=>true)=>mineTool(chart,v,who,mode,pay,1)
 advanceWater(mine,crew,18)
 advanceWater(mine,crew,6)
 const pool=mine.pools[0],level=pool.level
 assert.match(use('seal',()=>false),/timber/)
 assert.ok(!mine.leaks[0].sealed)
 use('seal');advanceWater(mine,crew,6)
 assert.equal(pool.level,level)
 use('pump');assert.ok(pool.level<level)
 use('steam');assert.ok(mine.pumps[0].steam)
 advanceWater(mine,crew,40)
 assert.equal(pool.level,pool.floor)
})

test('a filled throat splits the water and only the open side rises',()=>{
 const {chart,v,cut}=gallery()
 advanceWater(v.mine,crew,18);advanceWater(v.mine,crew,2)
 cut(2,-8,-5.6,true)
 const dry=poolAt(chart,v.mine,4,-7,0),wet=poolAt(chart,v.mine,0,-7,0),was=dry.level
 advanceWater(v.mine,crew,2)
 assert.notEqual(wet,dry)
 assert.equal(dry.level,was)
 assert.ok(wet.level>was)
})

test('the server hauls the crew out with their gear and leaves buildings untouched',()=>{
 const game=new World(),p=game.add('a','Miner'),q=game.add('b','Miner')
 const {chart,v,earth}=gallery(),land=game.w.province
 game.atlas={...game.atlas,map:chart.map,cutId:chart.cutId,source:{...game.atlas.source,height:()=>-3}}
 game.earth=earth;land.mine=v.mine
 land.mine.pools[0].level=-5
 const saved=structuredClone(land.builds)
 for(const u of [p,q])u.travel={x:2,y:-8,z:0,steps:0,yaw:0,pitch:0}
 const gear=structuredClone(q.gear)
 workOutposts(game)
 assert.ok(p.travel.y>0&&q.travel.y>0)
 assert.deepEqual(q.gear,gear);assert.deepEqual(land.builds,saved)
 assert.deepEqual(strokes.filter(s=>s.water).map(s=>s.water),['seal','pump','steam'])
})

test('a server stroke up through a wet bed gives time to fit a dam and survives rejoining',()=>{
 const game=new World(),p=game.add('a','Miner'),{atlas,w}=game
 const x=-20992,z=464,y=atlas.source.height(x,z)-3.5
 assert.ok(atlas.source.water(x,z))
 const e={x,z,y:y+1,r:1.6,lo:y,hi:y+2.65}
 game.earth.push(e);atlas.apply(e)
 p.travel={x,y,z,steps:0,pitch:1.42,yaw:0};p.tool='drill';p.gear.drill=true
 p.ship.active=false
 const attack=mode=>{w.time+=3;game.action(p,{type:'expedition',op:'attack',stroke:strokes.findIndex(s=>s.water===mode)})}
 attack()
 const {mine}=w.province
 assert.ok(mine?.leaks.length)
 assert.equal(mine.leaks[0].wait,18)
 assert.equal(mine.pools[0].level,mine.pools[0].floor)
 p.tool='shovel';p.goods.wood=3;attack('seal')
 assert.equal(p.goods.wood,0);assert.equal(mine.leaks[0].sealed,true)
 const again=new World(JSON.parse(JSON.stringify(game.save())))
 assert.deepEqual(again.w.province.mine,mine)
 assert.equal(poolAt(again.atlas,again.w.province.mine,x,y+.3,z).level,mine.pools[0].floor)
})

test('a dry lip accepts the pump without making its operator dive',()=>{
 const {chart,v,cut}=gallery()
 cut(4,-6,-3);cut(4,-3.2,.2)
 const pool=poolAt(chart,v.mine,4,-6,0)
 pool.level=-.4
 const who={x:5.6,y:2,z:0,yaw:Math.PI*1.5}
 const use=mode=>mineTool(chart,v,who,mode,()=>true,1)
 assert.match(use('steam'),/hand pump first/)
 assert.match(use('pump'),/below/)
 assert.equal(v.mine.pumps.length,1)
 assert.match(use('steam'),/running/)
 advanceWater(v.mine,crew,4)
 assert.ok(pool.level<-1)
})

test('the warning has running water at the breach and stops at the dam',async()=>{
 const {Director}=await import('../src/audioDirector.js')
 const {chart,v}=gallery(),director=new Director({emit(){}})
 const g={walker:{x:0,y:-8,z:0},p:{},w:{province:v},day:1,weather:{}}
 const sound=()=>director.look(g,{chart})
 const leak=sound()
 assert.equal(leak.plan['cave-falls'],.24)
 assert.equal(leak.spots['cave-falls'].x,v.mine.leaks[0].x)
 advanceWater(v.mine,crew,18)
 assert.ok(sound().plan['cave-falls']>.5)
 v.mine.leaks[0].sealed=true
 assert.equal(sound().plan['cave-falls'],undefined)
})
