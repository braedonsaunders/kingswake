import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {allowance,walkTo} from '../server/footsteps.js'
import {footsteps} from '../src/footsteps.js'
import {pierside} from '../shared/harbours.js'
import {dockStep,gangway} from '../shared/gangway.js'
import {offset} from '../shared/navy.js'
import {stride,walkable} from '../shared/lakeside.js'

function pier(){
 const events=[],w=new World(null,e=>events.push(structuredClone(e))),p=w.add('w','Walker')
 w.action(p,{type:'expedition',op:'land',port:'west'});p.shipless=false
 const D=pierside(w.atlas,w.atlas.ports[0],p.ship).D
 events.length=0
 const send=(x,z,data={})=>walkTo(w,p,{x,z,yaw:0,pitch:0,...data},false)
 return {D,w,p,v:w.w.province,events,send}
}
test('the person watching gets a height above the floor in the snapshot',()=>{
 const {p,w,send}=pier(),{x,z}=p.travel
 send(x,z,{air:.36})
 const seen=()=>w.snap().players.find(o=>o.id===p.id).jump
 assert.ok(seen()>1.2)
 assert.equal(p.travel.lift,undefined)
 assert.equal(p.jump,undefined)
 w.w.time+=1
 assert.equal(seen(),undefined)
 send(x,z,{air:.15})
 assert.ok(seen()>.7)
 send(x,z)
 assert.equal(seen(),undefined)
})
test('every second counts once however long the clock or the line stands still',t=>{
 const {w,p}=pier()
 let now=10
 t.mock.method(performance,'now',()=>now*1000)
 w.standing=true;p.walkCredit=0;p.walkAt=w.w.time
 allowance(w,p,10).spend(8)
 now+=.3
 const r=allowance(w,p,10)
 assert.ok(Math.abs(r.limit-4.5)<.0001)
 r.spend(4.6)
 w.w.time+=.3
 assert.ok(allowance(w,p,10).limit<0,'a tick does not hand out the same seconds again')
 now+=25
 assert.ok(allowance(w,p,10).limit>8.1*25,'nobody runs further than this in a stall of twenty-five seconds')
})
test('nobody is further off than they could have run, and they are told where they are once',()=>{
 const {D,p,send,events}=pier()
 const start={...p.travel},end=D.world(0,-400)
 send(end.x,end.z)
 assert.equal(events.length,1);assert.equal(events[0].correction,'speed')
 assert.equal(p.travel.z,start.z)
 send(start.x,start.z,{path:[[end.x,end.z]]})
 assert.equal(events.at(-1).correction,'speed')
 for(const bad of [{path:[[NaN,0]]},{path:'x'},{air:NaN,y:null},{depth:'deep'}])send(start.x,start.z,bad)
 send(NaN,start.z)
 assert.equal(events.length,2,'nonsense is passed over');assert.equal(p.travel.x,start.x)
})
test('where the lake cannot follow a walker they stand all the same, on the floor they say',()=>{
 const {w,p,D,v,events,send}=pier()
 let hit
 for(let z=18;z<39&&!hit;z+=.1)for(let x=.4;x<3.7;x+=.1){
  const b=D.world(x,z),a=D.world(0,z)
  if(D.blocked(b.x,b.z)&&walkable(w.atlas,{...p.travel},a.x,a.z,v)){hit={a,b};break}
 }
 assert.ok(hit)
 const {a,b}=hit;Object.assign(p.travel,a)
 // One saw a bollard there and the other did not. Neither of them is thrown about for it.
 send(b.x,b.z,{y:p.travel.y,path:[[(a.x+b.x)/2,(a.z+b.z)/2]]})
 assert.deepEqual([p.travel.x,p.travel.z],[b.x,b.z])
 send(a.x,a.z,{y:p.travel.y})
 assert.deepEqual([p.travel.x,p.travel.z],[a.x,a.z]);assert.equal(!!p.travel.swim,false)
 assert.deepEqual(events.filter(e=>e.correction),[])
})
test('walk, run, jump, turn on the pier and climb the plank at a range of packet boundaries',()=>{
 const {w,p,D,v,send,events}=pier()
 const d=gangway(w.atlas,v,p.ship),g={clock:0},f=footsteps(g)
 for(const n of [3,4,5,6,7]){
  Object.assign(p.travel,d.foot,{gang:false,aboard:false,swim:false});p.walkCredit=3
  const q=g.walker={...p.travel}
  for(let i=1;i<56;i++){
   const b=offset(p.ship,d.side*(d.outer-i*.08),d.along)
   dockStep(d,q,b.x,b.z,false)
   f.mark(q);w.w.time+=1/60
   if(!(i%n))send(q.x,q.z,f.packet(q))
  }
  assert.ok(p.travel.aboard)
 }
 const a=D.world(-.85,33),b=D.world(0,-20),u=Math.atan2(b.x-a.x,b.z-a.z)
 Object.assign(p.travel,a,{gang:false,aboard:false,swim:false,y:D.level(-.85,33)})
 const q=g.walker={...p.travel}
 for(let i=0;i<400;i++){
  const k=i>180?-1:1,t=u+Math.sin(i*.043)*.36,speed=i%97<40?4.8:8.1
  stride(w.atlas,q,k*speed*Math.sin(t),-k*speed*Math.cos(t),1/60,v,{leap:i%86<24})
  f.mark(q);w.w.time+=1/60
  if(!(i%5))send(q.x,q.z,f.packet(q))
 }
 assert.deepEqual(events.filter(e=>e.correction),[])
})
test('small corrections blend the eye for 180 ms without cancelling a jump or turn',()=>{
 const g={walker:{x:1,y:0,z:1,yaw:2,pitch:.4,lift:.35},clock:1,p:{}},f=footsteps(g)
 assert.ok(f.correct({travel:{x:0,y:0,z:1,yaw:0},correction:'speed'}));assert.equal(g.walker.x,0)
 for(const [t,expected] of [[0,1],[.09,.5],[.18,0]]){
  g.clock=1+t
  const camera={position:{x:0,z:1}}
  f.ease(camera)
  assert.ok(Math.abs(camera.position.x-expected)<.001)
 }
 assert.equal(g.walker.yaw,2);assert.equal(g.walker.lift,.35)
})

import {jump} from '../shared/leap.js'
test('jump clears a 1.06 m rail on both peers, at walking pace and running, but never a tall wall',()=>{
 for(const speed of [4.8,8.1])for(const high of [false,true]){
  const {w,p,D,v,send,events}=pier(),a=D.world(0,D.tip-14)
  Object.assign(p.travel,a,{y:D.level(0,D.tip-14),swim:false})
  const q={...p.travel},f=footsteps({walker:q})
  v.builds.push({x:a.x,z:a.z-speed*.38,y:q.y+(high?.9:0),kind:'rail',r:0,done:true})
  for(let i=0;i<53;i++){
   jump(q,1/60,i===0)
   stride(w.atlas,q,0,-speed,1/60,v,{leap:q.lift>0})
   f.mark(q);w.w.time+=1/60
   if(i%5===2)send(q.x,q.z,f.packet(q))
  }
  assert.deepEqual(events.filter(e=>e.correction),[])
  assert.equal(p.travel.z<v.builds.at(-1).z,!high)
  assert.equal(q.lift,0)
 }
})
test('a jump leaves a moored deck over the side, walking does not',()=>{
 const {w,p,v}=pier(),d=gangway(w.atlas,v,p.ship)
 for(const leap of [false,true]){
  const a=d.plan.way(-d.side),q={...offset(p.ship,a.x,a.z),y:a.y,aboard:true}
  for(let i=1;i<24;i++){
   const to=offset(p.ship,a.x-d.side*i*.1,a.z)
   q.lift=leap?1.29:0
   if(!dockStep(d,q,to.x,to.z,false))break
  }
  assert.equal(!!q.aboard,!leap)
 }
})
test('whoever walks at the edge of a dock goes over it, whoever walks along it stays dry',()=>{
 for(const [turn,wet] of [[0,false],[.2,false],[.7,true],[Math.PI/2,true]]){
  const {w,D,v}=pier(),a=D.world(D.piers[0].x+D.piers[0].w/2-.4,20),q={...a,y:D.level(0,20),swim:false}
  const [fx,fz]=[Math.sin(D.yaw+Math.PI/2),-Math.cos(D.yaw+Math.PI/2)],[lx,lz]=[Math.sin(D.yaw),-Math.cos(D.yaw)]
  for(let i=0;i<50;i++)stride(w.atlas,q,4.8*(fx*Math.sin(turn)+lx*Math.cos(turn)),4.8*(fz*Math.sin(turn)+lz*Math.cos(turn)),1/60,v)
  assert.equal(!!q.swim,wet,'at '+turn)
 }
})
test('running jumps over open country are never put back, on any screen or connection',()=>{
 for(const [fps,late] of [[60,0],[144,.4],[30,1.1]]){
  const events=[],w=new World(null,e=>events.push(structuredClone(e))),p=w.add('w','Walker'),v=w.w.province,chart=w.atlas
  w.action(p,{type:'expedition',op:'land',port:'west'});p.shipless=false
  let seed=7;const roll=()=>(seed=(seed*1664525+1013904223)>>>0)/4294967296
  let hops=0
  for(let n=0;n<8;n++){
   let q=null
   for(let tries=0;!q&&tries<1000;tries++){const c=chart.ports[n%chart.ports.length],x=c.landX+(roll()-.5)*500,z=c.landZ+(roll()-.5)*500,at={x,z,y:chart.height(x,z),yaw:0,pitch:0,steps:0};if(at.y>.8&&Math.hypot(x-c.landX,z-c.landZ)>140&&walkable(chart,at,x+.1,z,v)&&!at.swim)q=at}
   assert.ok(q)
   for(const k of ['gang','aboard','posture'])delete p.travel[k]
   Object.assign(p.travel,{x:q.x,z:q.z,y:q.y,swim:false,depth:0,wade:0});events.length=0
   const g={walker:q,clock:0,p,first:{},dock:()=>null},f=footsteps(g),post=[],dt=1/fps;let yaw=roll()*6.28,last=0
   for(let i=0;i<fps*5&&!q.swim;i++){
    g.clock+=dt;w.w.time+=dt
    if(roll()<dt)yaw+=roll()*2-1
    if(!q.airTime)hops++
    jump(q,dt,!q.airTime)
    const x=q.x,z=q.z;stride(chart,q,8.1*Math.sin(yaw),-8.1*Math.cos(yaw),dt,v,{leap:q.lift>0})
    if(Math.hypot(q.x-x,q.z-z)<dt)yaw+=1.3
    f.mark(q)
    if(g.clock-last>.074){last=g.clock;post.push([g.clock+(roll()<.15?late*roll():0),{x:q.x,z:q.z,y:q.y,yaw:0,pitch:0,...f.packet(q)}])}
    while(post.length&&post[0][0]<=g.clock)walkTo(w,p,JSON.parse(JSON.stringify(post.shift()[1])),false)
   }
   assert.deepEqual(events.filter(e=>e.correction),[],fps+' frames, late '+late)
  }
  assert.ok(hops>30)
 }
})
test('a claimed floor counts only where there is one, and a wall the two saw differently throws nobody back',()=>{
 const {p,send,events,w}=pier(),q=p.travel,y=q.y
 send(q.x,q.z,{y:y+1.2});assert.equal(p.travel.y,y)
 const at={...p.travel};w.w.province.builds.push({x:at.x,z:at.z-1.2,y:at.y,kind:'wall',r:0,done:true})
 send(at.x,at.z-2.4,{y:at.y})
 assert.equal(p.travel.z,at.z-2.4);assert.equal(p.travel.y,y);assert.deepEqual(events.filter(e=>e.correction),[])
})
test('a runner is where they are after the line has stood still, for four seconds or for forty',()=>{
 for(const still of [1,4,40])for(const fps of [30,144]){
  const events=[],w=new World(null,e=>events.push(structuredClone(e))),p=w.add('w','Walker'),v=w.w.province,chart=w.atlas
  w.action(p,{type:'expedition',op:'land',port:'west'});p.shipless=false
  let seed=still*97+fps;const roll=()=>(seed=(seed*1664525+1013904223)>>>0)/4294967296
  let q=null
  while(!q){const c=chart.ports[0],x=c.x+(roll()-.5)*1800,z=c.z+(roll()-.5)*1800,at={x,z,y:chart.height(x,z),yaw:0,pitch:0,steps:0};if(at.y>1.5&&walkable(chart,at,x+.1,z,v)&&!at.swim)q=at}
  for(const k of ['gang','aboard','posture'])delete p.travel[k]
  Object.assign(p.travel,{x:q.x,z:q.z,y:q.y,swim:false,depth:0,wade:0});events.length=0
  const g={walker:q,clock:0,p,first:{},dock:()=>null},f=footsteps(g),post=[],dt=1/fps;let yaw=roll()*6.28,last=0
  for(let i=0;i<fps*(still+6);i++){
   g.clock+=dt;w.w.time+=dt;if(roll()<dt)yaw+=roll()*2-1
   jump(q,dt,!q.airTime&&roll()<dt)
   const x=q.x,z=q.z;f.advance(chart,q,8.1*Math.sin(yaw),-8.1*Math.cos(yaw),dt,v,{leap:q.lift>0});f.mark(q)
   if(Math.hypot(q.x-x,q.z-z)<dt)yaw+=1.3
   if(g.clock-last>.074){last=g.clock;post.push({x:q.x,z:q.z,y:q.y,yaw:0,pitch:0,depth:q.depth,...f.packet(q)})}
   if(g.clock<2||g.clock>2+still)while(post.length)walkTo(w,p,JSON.parse(JSON.stringify(post.shift())),false)
  }
  assert.deepEqual(events.filter(e=>e.correction),[],still+' s at '+fps)
  assert.ok(Math.hypot(p.travel.x-q.x,p.travel.z-q.z)<1);assert.ok(Math.abs(p.travel.y-q.y)<.6)
 }
})
