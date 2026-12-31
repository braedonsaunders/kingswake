import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {fallMove,falling} from '../server/decks.js'
import {walkTo} from '../server/footsteps.js'
import {hulls,offset,vessel} from '../shared/navy.js'
import {gangway} from '../shared/gangway.js'
import {crossings} from '../shared/roads.js'
import {bridgePoint} from '../shared/bridgePlan.js'
import {harbour,mooring,ownId,pierside} from '../shared/harbours.js'
import {onWharf,berthOf,jettyEnd} from '../shared/works.js'
import {vesselOf} from '../shared/barges.js'
import {pierLanding} from '../shared/lakeside.js'
import {makeHulls} from '../src/hulls.js'
import {footsteps} from '../src/footsteps.js'
import {jump} from '../shared/leap.js'
import {landFall} from '../shared/deckLanding.js'
import {steerFall} from '../shared/deckJump.js'

test('a swimmer fits between the barge and the wharf and can climb back up',()=>{
 const world=new World(),p=world.add('a','A'),v=world.w.province,chart=world.atlas
 const b={id:8,kind:'wharf',x:0,z:0,y:1.8,r:0,jetty:10,owner:p.id,done:true}
 v.builds.push(b)
 const barge={o:vesselOf(b.id),s:{leg:'home'},...berthOf(b)}
 const hull=makeHulls({w:world.w,p,clock:1,traffic:{near:[barge]}})
 for(const fps of [20,60,144]){
  const dt=1/fps,q={...jettyEnd(b),y:b.y,yaw:Math.PI,pitch:0,steps:0,depth:0}
  const f=footsteps({p,dock:()=>null,first:{},walker:q})
  p.travel={...q}
  for(let i=0;i<fps&&!q.swim;i++){
   jump(q,dt,i===0)
   f.advance(chart,q,0,4.5,dt,v,{leap:true})
   hull.fend(q)
   f.mark(q);world.w.time+=dt
   if(q.swim||i%Math.ceil(fps/12)===0)walkTo(world,p,{x:q.x,y:q.y,z:q.z,yaw:q.yaw,pitch:0,...f.packet(q)},false)
  }
  assert.ok(q.swim&&p.travel.swim)
  assert.ok(!onWharf(b,q.x,q.z))
  q.yaw=0
  assert.ok(pierLanding(null,q,v,chart))
  assert.equal(pierLanding(null,{...q,...jettyEnd(b,0,2.2)},v,chart),null)
  world.action(p,{type:'expedition',op:'haul',x:q.x,z:q.z,yaw:q.yaw})
  assert.ok(!p.travel.swim&&p.travel.y===b.y)
 }
})

test('Every rail clears the gap to a player pier at five heights on a slow or a fast display',()=>{
 const world=new World(),p=world.add('a','A'),v=world.w.province
 const b={id:640,kind:'harbour',x:0,z:0,y:1.15,r:0,jetty:28,way:1,done:true}
 v.builds.push(b);v.holds=[{x:0,z:0,id:1,name:'Bay'}]
 const home=harbour(v,ownId(b)),miss=[]
 for(const hull of Object.getOwnPropertyNames(hulls)){
  const s=p.ship=vessel(p.id,home,hull)
  Object.assign(s,mooring(home,s),{active:false,port:home.id})
  const d=gangway(world.atlas,v,s)
  const a=d.plan.spots.filter(o=>o.l===0&&Math.abs(o.z-d.along)>1.1&&Math.abs(o.z)<10&&o.x*d.side>0).sort((l,r)=>d.side*(r.x-l.x))[0]
  // The wheel guards of the paddle steamers put the hull further out.
  const speed=s.z+a.x>37.7?7.9:4.8
  for(const fps of [20,60,144])for(const y of [.64,.89,1.15,1.4,1.66]){
   b.y=y
   const q={...offset(s,a.x,a.z),y:a.y,aboard:true,steps:0,depth:0,yaw:0,pitch:0}
   const f=footsteps({p,dock:()=>d,first:{},walker:q}),dt=1/fps
   p.travel={...q}
   for(let i=0;i<fps&&!q.fall;i++){
    jump(q,dt,i===0)
    f.advance(world.atlas,q,0,-speed,dt,v,{leap:!!q.lift})
    f.mark(q);world.w.time+=dt
    if(q.fall||i%Math.ceil(fps/12)===0)walkTo(world,p,{x:q.x,y:q.y,z:q.z,yaw:0,pitch:0,...f.packet(q)},false)
   }
   const sent=!!p.travel.fall
   if(q.fall)for(let i=0;i<fps*2;i++)if(landFall(q,dt,world.atlas,world.w,[p]))break
   world.w.time++ // the page has gone quiet, the lake carries on alone
   for(let i=0;i<20&&p.travel.fall;i++)falling(world,p)
   if(!sent||p.travel.fall||[q,p.travel].some(t=>t.swim||t.y!==y||!onWharf(b,t.x,t.z)))miss.push([hull,fps,y,sent,q.y,p.travel.y])
  }
 }
 assert.equal(miss.length,0,JSON.stringify(miss.slice(0,8)))
})

test('A fast descending step meets the bridge, town pier, rock or bay before the water',()=>{
 const world=new World(),chart=world.atlas,v=world.w.province
 const b=crossings.find(o=>o.road===36),bridge=bridgePoint(b,b.mid)
 const port=chart.ports.find(o=>o.id==='west'),pier=pierside(chart,port,vessel(1,port)).gate
 const rock={x:-18321,z:2187,y:chart.height(-18321,2187)}
 const bay={x:0,z:0,y:1.93,id:93,done:true,kind:'deck',r:0,trestle:true}
 v.builds.push(bay)
 for(const [name,{x,y,z}] of Object.entries({bridge,pier,rock,bay})){
  const q={x,y:y+.04,z,fall:{vx:0,vz:0,vy:-39}}
  assert.ok(landFall(q,.05,chart,world.w,[]),name)
  assert.ok(Math.abs(q.y-y)<.001&&!q.swim,name+' '+q.y+' instead of '+y)
 }
})

// Play a leap off a moored ship the way the page does: feet, stick and eyes on
// this side, twelve letters a second to the lake.
function leap({hold=9,turn=0,claim,hull='swift'}){
 const world=new World(),p=world.add('a','A'),v=world.w.province,said=[]
 const b={id:640,kind:'harbour',x:0,z:0,y:1.15,r:0,jetty:28,way:1,done:true}
 v.builds.push(b);v.holds=[{x:0,z:0,id:1,name:'Bay'}]
 const home=harbour(v,ownId(b)),s=p.ship=vessel(p.id,home,hull)
 Object.assign(s,mooring(home,s),{active:false,port:home.id})
 const d=gangway(world.atlas,v,s)
 const a=d.plan.spots.filter(o=>o.l===0&&Math.abs(o.z-d.along)>1.1&&Math.abs(o.z)<10&&o.x*d.side>0).sort((l,r)=>d.side*(r.x-l.x))[0]
 const q={...offset(s,a.x,a.z),y:a.y,aboard:true,steps:0,depth:0,yaw:0,pitch:0},dt=1/60
 const f=footsteps({p,dock:()=>d,first:{},walker:q,clock:0})
 p.travel={...q};world.emit=m=>said.push(m)
 const send=()=>{const m={op:'move',x:q.x,y:q.y,z:q.z,yaw:q.yaw,pitch:0,...f.packet(q)};q.fall?.air&&m.offRail?walkTo(world,p,m,false):fallMove(world,p,m)}
 let from,air=0
 for(let i=0;i<60&&!q.fall;i++){
  jump(q,dt,i===0);f.advance(world.atlas,q,0,-4.8,dt,v,{leap:!!q.lift});f.mark(q);world.w.time+=dt
  if(q.fall)send();else if(i%5===0)walkTo(world,p,{x:q.x,y:q.y,z:q.z,yaw:0,pitch:0,...f.packet(q)},false)
 }
 from={x:q.x,z:q.z};said.length=0
 for(let i=0;i<180;i++){
  air+=dt;q.yaw+=turn*dt;world.w.time+=dt
  steerFall(q.fall,0,air<hold?-4.8:0,dt)
  const hit=landFall(q,dt,world.atlas,world.w,[p])
  if(claim&&i===3)fallMove(world,p,{x:q.x+60,y:q.y,z:q.z,yaw:0,pitch:0,fell:[0,0,0]})
  if(hit)q.fall.landed=true
  if(hit||i%5===0)send()
  if(i%6===0&&p.travel.fall)falling(world,p)
  if(hit)break
 }
 return {world,p,q,b,said,from,far:Math.hypot(q.x-from.x,q.z-from.z)}
}
test('A leap from the rail keeps its own eyes and feet: the lake follows and says nothing',()=>{
 const {p,q,b,said}=leap({turn:1.5})
 assert.ok(!p.travel.fall&&onWharf(b,q.x,q.z)&&q.yaw>.4)
 assert.ok(Math.hypot(p.travel.x-q.x,p.travel.z-q.z,p.travel.y-q.y)<.02&&Math.abs(p.travel.yaw-q.yaw)<1e-9)
 assert.deepEqual(said,[])
})
test('Letting go of the stick in the air ends the leap short, as on land',()=>{
 const held=leap({}),short=leap({hold:0})
 assert.ok(short.far<.6&&held.far>1.5*short.far,held.far+' '+short.far)
 assert.ok(short.p.travel.swim&&!short.p.travel.fall)
})
test('A page cannot leap sixty metres, and nobody steers back through the side of the ship',()=>{
 const {p,q}=leap({claim:true});assert.ok(Math.hypot(p.travel.x-q.x,p.travel.z-q.z)<.1)
 const f={vx:3,vz:0,vy:2};for(let i=0;i<60;i++)steerFall(f,-5,1,1/60)
 assert.ok(f.vx>=-1e-9&&f.vz>.9)
 const g={vx:9,vz:0,vy:2,carry:[6,0]};for(let i=0;i<60;i++)steerFall(g,0,0,1/60)
 assert.ok(Math.abs(g.vx-6)<.01)
})
