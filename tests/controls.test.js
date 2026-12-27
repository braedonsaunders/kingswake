import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {apparentWind,wrap} from '../shared/navy.js'
import {swimSpeed,swimDepth,leaveWater} from '../src/swimming.js'
import {holdTool,initKit} from '../shared/kit.js'

test('pennants and dial agree with true wind at anchor and apparent wind under sail',()=>{
 for(let i=0;i<32;i++)for(let j=0;j<16;j++)for(const speed of [-3,0,14]){
  const yaw=i*Math.PI/16,w={yaw:j*Math.PI/8,speed:10},sway=speed?.65:0
  const v=apparentWind({yaw,speed,sway,warp:32},w)
  const x=w.speed*Math.sin(w.yaw)-speed*Math.sin(yaw)-sway*Math.cos(yaw)
  const z=-w.speed*Math.cos(w.yaw)+speed*Math.cos(yaw)-sway*Math.sin(yaw)
  assert.ok(Math.abs(wrap(Math.atan2(x,-z)-yaw-v.rel))<1e-9)
  assert.ok(Math.abs(Math.hypot(x,z)-v.speed)<1e-9)
 }
 assert.equal(apparentWind({yaw:0,speed:10},{yaw:0,speed:10}).speed,0)
})
test('solo pause preserves momentum, ends for a partner and never persists across reconnects',()=>{
 const game=new World(),p=game.add('lee','Lee')
 const command=(op,fields)=>game.action(p,{type:'navy',op,rev:p.ship.rev,...fields})
 command('depart',{port:'west'})
 game.tick()
 assert.ok(p.ship.speed>0)
 command('pause',{value:true})
 const {time}=game.w,at=structuredClone(p.ship)
 command('fire',{bank:'deck'})
 for(let i=0;i<20;i++)game.tick()
 assert.equal(time,game.w.time)
 assert.deepEqual(p.ship,at)
 command('pause',{value:false})
 game.tick()
 assert.ok(p.ship.total>at.total)
 command('pause',{value:true})
 const q=game.add('claire','Claire')
 game.tick()
 assert.equal(p.ship.anchor,true)
 assert.ok(game.w.time>time+.1-1e-6)
 game.remove(q)
 const stopped=game.w.time
 game.tick()
 assert.equal(stopped,game.w.time)
 game.remove(p)
 const load=new World(structuredClone(game.save()))
 const returned=load.add('lee','Lee')
 load.tick()
 assert.equal(returned.ship.anchor,true)
 assert.ok(load.w.time>stopped)
})
test('empty hands clear guard and aim and never consume or move a belt assignment',()=>{
 const p={tool:'sword',gear:{},guard:true,aim:true}
 initKit(p)
 const belt=p.belt.slice()
 assert.ok(holdTool(p,'hands'))
 assert.equal(p.stowed,'sword')
 assert.equal(p.guard||p.aim,false)
 assert.equal(holdTool(p,'bow'),false)
 assert.ok(holdTool(p,p.stowed))
 assert.equal(p.tool,'sword')
 assert.deepEqual(p.belt,belt)
})
test('swimming obeys the bottom, reserves air to return, and restores dry motion',()=>{
 const p={perks:{},guard:true},g={clock:0,p,swim:true}
 const input={fwd:1,right:0,dive:true,run:true},dt=1/60
 function advance(n,floor){
  for(let i=0;i<n;i++){
   g.clock+=dt
   swimSpeed(g,p,input,dt);swimDepth(g,p,input,dt,floor)
   assert.ok(p.y>=floor-1e-5)
  }
 }
 advance(110,-1.6)
 assert.ok(g.swimmer.submerged)
 assert.equal(p.y,-1.6)
 advance(280,-45)
 assert.equal(g.swimmer.depth,10)
 for(let i=0;i<1000&&g.swimmer.submerged;i++)advance(1,-45)
 assert.ok(!g.swimmer.submerged&&g.swimmer.recover)
 input.dive=false;input.run=false
 advance(340,-45)
 assert.equal(g.swimmer.air,20)
 assert.equal(p.depth,0)
 leaveWater(g,p)
 assert.equal(g.swimmer.active,false)
})
test('lake depth is validated at the server before the next dive and landing',()=>{
 const game=new World(),p=game.add('test','Scout')
 const move=(op,extra)=>game.action(p,{type:'expedition',op,...extra})
 move('land',{port:'west'})
 assert.ok(p.travel)
 const q=p.travel
 Object.assign(q,{x:-21167.8,z:374.7,swim:true,y:-.59,depth:0})
 const dive=depth=>move('move',{x:q.x,z:q.z,tool:'hands',yaw:0,pitch:0,depth})
 dive(100)
 assert.equal(q.depth,0)
 dive(1.9)
 assert.equal(q.depth,1.9)
 assert.equal(p.tool,'hands')
 assert.ok(q.y< -2)
 dive(0)
 assert.equal(q.y,-.59)
})

test('a submerged player cannot swing, parry or board before surfacing',()=>{
 const game=new World(),p=game.add('lee','Lee')
 const {x,z}= {x:4.5,z:9.2}
 Object.assign(p,{x,y:-.59,z})
 const events=[]
 game.emit=m=>events.push(m)
 game.move(p,{x,y:-2,z,tool:'sword',guard:true,yaw:0,pitch:0})
 assert.ok(p.swim&&p.depth>1)
 assert.equal(p.guard,false)
 game.action(p,{type:'attack'})
 game.action(p,{type:'combat',move:'dodge',right:1,fwd:0})
 game.action(p,{type:'boat'})
 assert.ok(!events.some(e=>e.type==='combat'||e.type==='swing'))
 assert.ok(!p.boat)
 game.move(p,{x,y:-.59,z,tool:'sword',guard:false,yaw:0,pitch:0})
 game.action(p,{type:'boat'})
 assert.ok(p.boat)
})


test('disembarking by either jetty lands on the boards and a second launch keeps the canal line',()=>{
 const game=new World(),p=game.add('r','Rook')
 for(const z of [12,-23.5]){
  Object.assign(p,{boat:true,x:0,y:0,z})
  game.action(p,{type:'boat'})
  assert.equal(p.boat,false)
  assert.equal(p.y,.33)
  assert.ok(!p.swim)
  game.action(p,{type:'boat'})
  assert.ok(p.boat)
  assert.equal(p.x,0)
  assert.equal(p.z,z)
 }
})

