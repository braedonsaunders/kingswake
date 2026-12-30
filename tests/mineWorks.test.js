import {World} from '../server/world.js'
import {strokes} from '../shared/rules.js'
import {loadAtlas} from '../server/atlas.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {realmLand} from '../shared/lakeside.js'
import {nearestLadder,rungOf,mount,climb,dismount} from '../shared/ladders.js'
import {fitShaft} from '../shared/mineWorks.js'

test('two lengths of ladder meet and hold the climber both ways over a hundred metres',()=>{
 const chart=realmLand({...loadAtlas(),height:()=>3,water:()=>false,still:null})
 const land={builds:[],felled:{}},q={x:0,z:0,y:-47,yaw:0,pitch:.2}
 const cut=y=>chart.apply({x:0,z:0,y:y+1,r:Math.SQRT2,box:1,lo:y,hi:y+2.5})
 for(let y=3;y>=-47;y-=2)cut(y)
 let paid=0
 const buy=({wood})=>{paid+=wood;return true}
 assert.match(fitShaft(chart,land,q,1,buy),/50 m/)
 for(let y=-49;y>=-97;y-=2)cut(y)
 q.y=-97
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
})
