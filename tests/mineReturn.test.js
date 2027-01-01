import assert from 'node:assert/strict'
import test from 'node:test'
import {World} from '../server/world.js'
import {tickMarches} from '../server/marches.js'
import {buildsOf} from '../shared/holds.js'
import {holdOf} from '../server/holds.js'
import {footpaths} from '../server/footpaths.js'
import {nearbyGrove} from '../shared/grove.js'
import {floatingPoint,floatingStep} from '../shared/floatingDeck.js'
import {realmLand,walkable} from '../shared/lakeside.js'

const x=-20992,z=384,y=-300
const floor={x,y:y+1,z,r:2,lo:y,hi:y+2.6}
function gallery(){
 const world=new World(),p=world.add('a','Miner')
 world.earth.push(floor);world.atlas.apply(floor)
 p.ship.active=false;p.district='';p.shipless=false
 p.travel={x,y,z,yaw:1.2,pitch:.2,steps:0}
 return {world,p}
}
const restart=world=>new World(JSON.parse(JSON.stringify(world.save())))

test('a second player joins at depth and both return to their own spots after a restart',()=>{
 const {world,p}=gallery(),q=world.add('b','Builder')
 q.shipless=false
 world.action(q,{type:'rejoin',id:p.id})
 assert.equal(q.travel.y,y)
 assert.ok(Math.hypot(q.travel.x-x,q.travel.z-z)>.8)
 const poses=[p,q].map(o=>({...o.travel}))
 world.remove(p);world.remove(q)
 const after=restart(world),a=after.add('a','Miner'),b=after.add('b','Builder')
 for(const [i,o] of [a,b].entries()){
  for(const k of ['x','y','z','yaw','pitch'])assert.equal(o.travel[k],poses[i][k])
  assert.ok(walkable(after.atlas,{...o.travel},o.travel.x,o.travel.z,after.w.province))
 }
 after.action(a,{type:'expedition',op:'free'})
 assert.ok(a.travel.y>0)
 assert.equal(b.travel.y,y)
})

for(const how of ['filled','flooded'])test('a gallery '+how+' during an absence returns the miner to dry ground',()=>{
 const {world,p}=gallery()
 const goods={...p.goods}
 world.remove(p)
 if(how==='filled')world.earth.push({...floor,fill:true})
 else world.w.province.mine={pools:[{floor:y,level:y+1.5,runs:[0,0]}],pumps:[],leaks:[]}
 const after=restart(world),back=after.add('a','Miner'),q=back.travel
 assert.ok(q.y>0&&Math.hypot(q.x-x,q.z-z)<11)
 assert.ok(walkable(after.atlas,{...q},q.x,q.z,after.w.province))
 assert.ok(!q.swim&&!after.atlas.solid(q.x,q.y+1,q.z))
 assert.deepEqual(back.goods,goods)
})

test('a miner stays present for a raid without being a surface target or attacking through rock',()=>{
 const {world,p}=gallery(),other=world.add('b','Builder')
 other.travel={...p.travel,y:world.atlas.height(x,z)}
 tickMarches(world)
 assert.ok(world.active.has(p.id))
 assert.ok(world.marches.active.has(other.id))
 assert.ok(world.marches.below.has(p.id)&&!world.marches.below.has(other.id))
 // A raider on the ground above goes for whoever is up there, never for them.
 const foe={...other.travel,x:x+2,z:z+2,id:9901,kind:'cutthroat',hp:80,wild:true,target:p.id,group:'test'}
 delete foe.skills;world.w.province.enemies.push(foe)
 const hp=p.hp;for(let i=0;i<60;i++)world.tick()
 assert.equal(p.hp,hp)
 world.action(p,{type:'expedition',op:'free'})
 tickMarches(world)
 assert.ok(world.marches.active.has(p.id)&&!world.marches.below.has(p.id))
})

test('a settler delivers only on the surface and a miner works only on the same level',()=>{
 const {world,p}=gallery(),land=world.w.province,h={x,z,id:1}
 const b={id:2,x,y,z,mine:y,owner:p.id,kind:'deck',paid:{},count:0,total:3,cost:{wood:3}}
 const above={...b,id:3,y:4,mine:undefined,paid:{}}
 land.builds=[b,above];land.holds=[h]
 assert.deepEqual(buildsOf(land,h,world.atlas),[above])
 assert.equal(holdOf(world,b),undefined)
 assert.equal(holdOf(world,above),h)
 land.holds=[]
 p.goods.wood=4
 assert.equal(world.work(above),false)
 assert.equal(world.work(b),true)
 p.travel.y+=8
 assert.equal(world.work(b),false)
 p.travel.y=4
 assert.equal(world.work(b),false)
 assert.equal(p.goods.wood,3)
})

test('a delivery keeps its route beside a 300 m shaft with a lower gallery across the path',()=>{
 const {world}=gallery(),land=world.w.province
 const chart=realmLand({...world.atlas.source,height:()=>4,water:()=>false,still:null})
 for(const n of nearbyGrove(chart.source,x,z,16))land.felled[n.id]=true
 const route=()=>footpaths(chart,land,{x,z}).way({x:x-7,z},{x:x+7,z})
 const before=route()
 assert.ok(before)
 for(let lo=y;lo<5;lo+=2)chart.apply({x,y:lo+1,z:z+4,lo,hi:lo+2.5,box:1,r:Math.SQRT2})
 for(let i=0;i<4;i++)chart.apply({...floor,z:z+i})
 land.builds.push({x,y,z,mine:y,id:2,kind:'deck',done:true,r:0})
 assert.equal(chart.floor(x,y,z),y)
 assert.equal(chart.height(x,z+4),y)
 assert.equal(footpaths(chart,land,{x,z}).stand(x,z,0).y,4)
 assert.deepEqual(route(),before)
})

test('a tunnel under water leaves a deck crossing, covered bridge and floating walkway passable',()=>{
 const {world}=gallery(),land=world.w.province
 const chart=realmLand({...world.atlas.source,height:()=>-6,water:()=>true,still:null},[floor])
 const deck={x,z,y:1.25,done:true,kind:'deck',id:1,r:0}
 land.builds=[-3,0,3].map((dx,i)=>({...deck,x:x+dx,id:i+1}))
 land.builds.push({...deck,mine:y,y,id:4})
 const path=footpaths(chart,land,{x,z})
 assert.equal(path.stand(x,z,0).y,deck.y)
 assert.ok(path.way({x:x-4,z},{x:x+4,z}))
 land.builds=[{...deck,kind:'coveredBridge'},land.builds.at(-1)]
 const q={x,z:z-4,y:deck.y,yaw:0,pitch:0,steps:0}
 for(let i=-4;i<=4;i+=.25){
  assert.ok(walkable(chart,q,x,z+i,land,false))
  assert.equal(q.y,deck.y)
 }
 const raft={x,z,floor:deck.y,L:12,B:4,inside:(u,v)=>Math.abs(u)<2&&Math.abs(v)<6}
 const t=750,walker=floatingPoint(raft,0,-4,t)
 assert.ok(floatingStep(raft,walker,x,z+4,t+2))
 assert.equal(walker.y,floatingPoint(raft,0,4,t+2).y)
})

test('a blade works down a mine as it does above, and a shovel never hurts a friend there',()=>{
 const {world,p}=gallery(),run=n=>{for(let i=0;i<n;i++)world.tick()}
 p.fan={state:'follow',foot:{x:p.travel.x,z:p.travel.z-1.1,y:p.travel.y,yaw:0,walk:0}}
 Object.assign(p.travel,{yaw:0,pitch:-.1})
 const foot={...p.fan.foot},swing=tool=>{p.tool=tool;p.fan&&(p.fan.foot={...foot});world.action(p,{type:'expedition',op:'attack',stroke:0,width:100});run(12)}
 for(const tool of ['shovel','hammer','pick','axe'])for(let i=0;i<3;i++)swing(tool)
 assert.equal(world.w.province.casualties?.['fan.'+p.id]?.hp,undefined)
 for(let i=0;i<8&&p.fan;i++)swing('sword')
 assert.equal(p.fan,undefined,'the sword struck');assert.ok(!p.justice?.fine,'and it is nobody’s business down there')
 assert.ok(p.fanAt>world.w.time+5*2400)
})
