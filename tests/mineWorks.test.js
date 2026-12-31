import {mineNext,measureMine,lakeDepth,cartWork} from '../src/mineGuide.js'
import {World} from '../server/world.js'
import {strokes} from '../shared/rules.js'
import {loadAtlas} from '../server/atlas.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {realmLand} from '../shared/lakeside.js'
import {nearestLadder,rungOf,mount,climb,dismount} from '../shared/ladders.js'
import {ladderPlan,trackPlan,fitShaft,fitMine,looseRoof,packMine,packableMine} from '../shared/mineWorks.js'

test('pack up is offered only beside your prop or the start of your own line',()=>{
 const q={x:0,y:-100,z:0},rail={...q,owner:1,length:12,dx:1,dz:0},prop={...q,x:1,owner:2}
 const v={mineRails:[rail],mineProps:[prop]}
 assert.equal(packableMine({},q,'track',1),undefined)
 assert.equal(packableMine(v,q,'track',1),rail)
 assert.equal(packableMine(v,q,'track',2),undefined)
 assert.equal(packableMine(v,q,'prop',1),undefined)
 assert.equal(packableMine(v,q,'prop',2),prop)
 assert.equal(packableMine(v,q,'ladder',2),undefined)
 assert.equal(packableMine(v,{...q,x:5},'track',1),undefined)
 assert.equal(packableMine(v,{...q,y:-97},'prop',2),undefined)
})

test('two lengths of ladder meet and hold the climber both ways over a hundred metres',()=>{
 const chart=realmLand({...loadAtlas(),height:()=>3,water:()=>false,still:null})
 const land={builds:[],felled:{}},q={x:0,z:0,y:-47,yaw:0,pitch:.2}
 const cut=y=>chart.apply({x:0,z:0,y:y+1,r:Math.SQRT2,box:1,lo:y,hi:y+2.5})
 for(let y=3;y>=-47;y-=2)cut(y)
 let paid=0
 const buy=({wood})=>{paid+=wood;return true}
 const measure=measureMine(chart)
 assert.equal(measure(land,q,'ladder',1),'50 m · 10 timber')
 assert.equal(land.shafts,undefined)
 assert.match(fitShaft(chart,land,q,1,buy),/50 m/)
 for(let y=-49;y>=-97;y-=2)cut(y)
 q.y=-97
 assert.equal(measure(land,q,'ladder',1.1),'100 m · 10 timber')
 assert.equal(ladderPlan(chart,land,q).wood,10)
 assert.equal(land.shafts[0].y0,-47)
 assert.match(fitShaft(chart,land,q,1,buy),/100 m/)
 assert.equal(land.shafts.length,1)
 assert.equal(paid,20)
 for(const sign of [1,-1]){
  q.yaw=sign===1?0:Math.PI
  const l=nearestLadder(land,chart,q)
  assert.ok(l)
  mount(q,l)
  for(let i=0;i<5000;i++){
   const leg=rungOf(land,chart,q)
   assert.ok(leg)
   const end=climb(q,sign*2.8/60)
   if(end){dismount(chart,land,q,leg,end);break}
   assert.ok(!chart.solid(q.x,q.y+.1,q.z))
  }
  assert.equal(q.rung,undefined)
  assert.equal(q.y,sign>0?3:-97)
 }
})

test('a server plan uses the floor at the builder, including below a roof and a second floor',()=>{
 const log=[],w=new World(null,m=>log.push(m)),p=w.add('a','Miner')
 const x=-20992,z=384
 p.travel={x,y:-100,z,yaw:0,pitch:-.4,steps:0}
 p.ship.active=false;p.district=''
 Object.assign(p.goods,{wood:20,ore:10})
 for(const y of [-100,-85])for(let i=-5;i<=5;i+=2)for(let j=-8;j<=0;j+=2){
  const e={x:x+i,y:y+1,z:z+j,r:2,lo:y,hi:y+3}
  w.earth.push(e);w.atlas.apply(e)
 }
 const plan=kind=>w.action(p,{type:'expedition',op:'plan',x,z:z-4,kind,r:0,mine:34})
 plan('deck')
 const deck=w.w.province.builds[0]
 assert.ok(deck?.done,JSON.stringify(log.slice(-1)))
 assert.equal(deck.mine,-100);assert.ok(deck.y>-100&&deck.y<-99.8)
 p.travel.y=-85
 plan('lamp')
 const lamp=w.w.province.builds[1]
 assert.ok(lamp?.done,JSON.stringify(log.slice(-1)))
 assert.equal(lamp.mine,-85);assert.ok(Math.abs(lamp.y+85)<.2)
 const restored=new World(JSON.parse(JSON.stringify(w.save())))
 assert.deepEqual(restored.w.province.builds.map(b=>b.y),[deck.y,lamp.y])
})

test('the server accepts a hundred metres up and back down without skipping the last step',()=>{
 const game=new World(),p=game.add('a','Miner'),x=-20992,z=384
 const floor=game.atlas.height(x,z)-100
 for(let i=0;i<=50;i++){
  const lo=floor+i*2,e={x,y:lo+1,z,r:Math.SQRT2,box:1,lo,hi:lo+2.45}
  game.earth.push(e);game.atlas.apply(e)
 }
 p.ship.active=false;p.tool='shovel';p.gear.shovel=true;p.goods.wood=28
 const q=p.travel={x,y:floor,z,yaw:0,pitch:0,steps:0}
 const send=a=>{game.w.time+=.1;game.action(p,{type:'expedition',...a})}
 send({op:'attack',stroke:strokes.findIndex(s=>s.fit==='ladder')})
 const l=game.w.province.shafts?.[0]
 assert.ok(l)
 for(const sign of [1,-1]){
  q.yaw=sign>0?0:Math.PI
  send({op:'climb'})
  assert.ok(q.rung)
  for(let i=0;i<520&&q.rung;i++){
   const y=Math.max(l.y0,Math.min(l.y1,q.y+.2*sign))
   send({op:'move',x:q.x,z:q.z,yaw:q.yaw,pitch:0,rung:y,off:y===l.y1?'top':y===l.y0?'foot':undefined})
  }
  assert.ok(!q.rung)
  assert.equal(q.y,sign>0?l.y1:l.y0)
 }
 q.yaw=0;p.goods.tools=1;p.goods.ore=6
 send({op:'attack',stroke:strokes.findIndex(s=>s.fit==='hoist')})
 assert.ok(l.hoist)
 send({op:'climb'})
 for(let i=0;i<205&&q.rung;i++){
  const y=Math.min(l.y1,q.y+.5)
  send({op:'move',x:q.x,z:q.z,yaw:0,pitch:0,rung:y,off:y===l.y1?'top':undefined})
 }
 assert.equal(l.at,l.y1)
 assert.equal(q.y,l.y1)
 assert.equal(p.goods.ore,3)
 assert.ok(!q.rung)
})

test('a cart follows the server track, carries its rider and goods both ways and stops at rock',()=>{
 const game=new World(),p=game.add('a','Miner'),x=-20992,z=384,y=-100
 for(let i=-2;i<=12;i+=2){
  const e={x,y:y+1,z:z-i,r:1.76,lo:y,hi:y+2.55}
  game.earth.push(e);game.atlas.apply(e)
 }
 p.ship.active=false;p.tool='shovel';p.gear.shovel=true
 Object.assign(p.goods,{wood:18,ore:9})
 const q=p.travel={x,y,z,yaw:0,pitch:0,steps:0}
 const send=a=>{game.w.time+=.1;game.action(p,{type:'expedition',...a})}
 const quote=trackPlan(game.atlas,game.w.province,q)
 assert.deepEqual([quote.length,quote.wood,quote.ore],[13,6,3])
 assert.equal(measureMine(game.atlas)(game.w.province,q,'track',0),'13 m · 6 timber · 3 iron')
 assert.equal(game.w.province.mineRails?.length||0,0)
 send({op:'attack',stroke:strokes.findIndex(s=>s.fit==='track')})
 assert.equal(p.goods.wood,18-quote.wood)
 assert.equal(p.goods.ore,9-quote.ore)
 const v=game.w.province,t=v.mineRails?.[0]
 assert.equal(t?.length,13)
 const ore=p.goods.ore
 for(const sign of [1,-1]){
  send({op:'climb'})
  assert.equal(q.rung?.e,'track')
  send({op:'move',rung:500,x,z,yaw:0,pitch:0})
  assert.equal(q.rung.at,sign>0?0:t.length)
  for(let i=0;i<40&&q.rung;i++){
   const at=Math.max(0,Math.min(t.length,q.rung.at+sign*.5))
   send({op:'move',x:23,z:99,yaw:0,pitch:0,rung:at,off:at===0?'foot':at===t.length?'top':undefined})
  }
  assert.ok(!q.rung)
  assert.equal(q.y,y);assert.equal(q.x,x);assert.equal(q.z,sign>0?z-t.length:z)
  assert.equal(p.goods.ore,ore)
 }
 const restored=new World(JSON.parse(JSON.stringify(game.save())))
 assert.deepEqual(restored.w.province.mineRails,v.mineRails)
 assert.match(packMine(v,q,'track',p.id,[{travel:{rung:{id:t.id}}}],()=>true),/rider/)
 assert.equal(v.mineRails.length,1)
 game.w.time++
 send({op:'attack',stroke:strokes.findIndex(s=>s.fit==='track'),fill:true})
 assert.equal(v.mineRails.length,0)
 assert.equal(p.goods.ore,9)
})

test('a wide roof warns until timber reaches the ceiling, with no damage',()=>{
 const chart=realmLand({...loadAtlas(),height:()=>3,water:()=>false,still:null})
 const v={builds:[]},q={x:0,y:-22,z:0,yaw:0}
 for(let i=-4;i<=4;i+=2)for(let j=-4;j<=4;j+=2)chart.apply({x:i,y:-21,z:j,r:2,lo:-22,hi:-19})
 assert.ok(looseRoof(chart,v,q))
 assert.match(fitMine(chart,v,q,'prop',1,()=>false),/needs/)
 assert.equal(v.mineProps,undefined)
 assert.match(fitMine(chart,v,q,'prop',1,()=>true),/propped/)
 assert.ok(Math.abs(v.mineProps[0].h-3)<.01)
 assert.equal(looseRoof(chart,v,q),undefined)
})

test('the mine shortcut follows the work without renumbering saved strokes',()=>{
 let brush=strokes[2]
 for(const name of ['Shaft','Shaft ladder','Shaft lift','Grade','Track and cart','Shaft']){
  brush=strokes[mineNext(brush)]
  assert.equal(brush.name,name)
 }
 assert.equal(lakeDepth(-200.8),'200.8 m below lake')
 assert.equal(lakeDepth(1.2),'1.2 m above lake')
 assert.equal(cartWork({crew:{stage:'pick'}}),'Miner at work')
 assert.equal(cartWork({crew:{stage:'cart'},freight:{loaded:true}}),'Ore returning')
})
