import {portFinds} from '../shared/dives.js'
import {walkable} from '../shared/lakeside.js'
import {helm} from './helm.js'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {mooring} from '../shared/harbours.js'
import {settle} from '../server/navy.js'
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
 // A sheltered departure like Still Water ends with the sails furled.
 const port=game.atlas.ports.find(q=>q.id==='elm'),{x,z,yaw}=mooring(port,p.ship,game.atlas)
 Object.assign(p.ship,{x,z,yaw,port:port.id})
 p.district=port.id;p.ship.known.push(port.id);helm(p)
 command('depart',{port:port.id});settle(game,p.ship)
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
 const p={tool:'sword',gear:{sword:1},guard:true,aim:true}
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
test('off a pier it is a plunge and up again, and from a wade it is a push off the bottom',()=>{
 const input={right:0,fwd:0},go=(viewEye,floor,pool=0)=>{
  const q={pool},g={clock:0,p:{perks:{}},viewEye:viewEye+pool,leaping:0},eyes=[]
  for(let i=0;i<240;i++){g.clock+=1/60;swimSpeed(g,q,input,1/60);swimDepth(g,q,input,1/60,floor+pool);eyes.push(g.swimmer.eye-pool)}
  return eyes
 }
 for(const [eye,floor] of [[2.9,-6],[2.9,-1.5],[6,-8],[1.9,-3]]){
  const e=go(eye,floor),low=Math.min(...e);assert.ok(e[0]>eye-.2&&low<-.1&&low>floor+.3,[eye,floor,e[0],low].join())
  assert.ok(e.every((y,i)=>!i||Math.abs(y-e[i-1])<.24));assert.ok(Math.abs(e.at(-1)-.42)<.12)
 }
 for(const pool of [0,9]){const e=go(.55,-1.3,pool);assert.ok(e.every((y,i)=>y>.3&&(!i||Math.abs(y-e[i-1])<.02)))}
})
test('wading comes before swimming, and standing up again before the far bank',()=>{
 const t=new World().atlas,a=[Math.sin(.8)*.12,-Math.cos(.8)*.12],x=-22391.6-a[0]*108,z=4042.6-a[1]*108,q={x,z,y:t.height(x,z)},seen=[]
 for(let i=0;i<220;i++){assert.ok(walkable(t,q,q.x+a[0],q.z+a[1]));seen.push([q.swim,q.wade||0,q.y,t.height(q.x,q.z)])}
 const first=seen.findIndex(s=>s[0]),last=seen.findLastIndex(s=>s[0]);assert.ok(first>0&&last>first)
 assert.ok(seen[first-1][1]>1.05&&seen[last+1][1]<1.02&&seen[last+1][1]>.8)
 assert.ok(seen.slice(first,last+1).every(s=>s[0])&&!seen.at(-1)[1])
 assert.ok(seen.every(s=>s[2]>=s[3]-1e-6),'nobody is under the bed')
})
test('nobody dives through the bed of the lake',()=>{
 const game=new World(),p=game.add('test','Scout')
 const move=(op,extra)=>game.action(p,{type:'expedition',op,...extra})
 move('land',{port:'west'})
 assert.ok(p.travel)
 const q=p.travel
 Object.assign(q,{x:portFinds[0].x,z:portFinds[0].z,swim:true,y:-.59,depth:0})
 const dive=depth=>move('move',{x:q.x,z:q.z,tool:'hands',yaw:0,pitch:0,depth})
 dive(100)
 assert.ok(q.depth<=10&&q.y>=game.atlas.height(q.x,q.z)-.02)
 dive(1.9)
 assert.equal(q.depth,1.9)
 assert.equal(p.tool,'hands')
 assert.ok(q.y< -2)
 dive(0)
 assert.equal(q.y,-.59)
})

test('a submerged player cannot swing, parry or dodge',()=>{
 const events=[],game=new World(null,m=>events.push(m)),p=game.add('lee','Lee'),q=p.travel
 Object.assign(q,{x:portFinds[0].x,z:portFinds[0].z,swim:true,y:-.59,depth:0});p.district=''
 game.action(p,{type:'expedition',op:'move',x:q.x,z:q.z,tool:'sword',guard:true,yaw:0,pitch:0,depth:1.9})
 assert.ok(q.swim&&q.depth>1)
 assert.equal(p.tool,'sword')
 assert.equal(p.guard,false)
 game.action(p,{type:'expedition',op:'attack'})
 game.action(p,{type:'combat',move:'dodge',right:1,fwd:0})
 assert.ok(!events.some(e=>e.type==='combat'||e.type==='swing'))
})
