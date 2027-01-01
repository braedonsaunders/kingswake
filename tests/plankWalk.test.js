import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {walkTo} from '../server/footsteps.js'
import {hulls,offset,vessel} from '../shared/navy.js'
import {dockStep,gangway} from '../shared/gangway.js'
import {harbour,mooring,ownId,pierside} from '../shared/harbours.js'
import {footPace} from '../shared/posture.js'
import {footsteps} from '../src/footsteps.js'
import {fakePad} from './gamepad.mjs'
import {pad} from '../src/pad.js'

// Read the same partial stick throw that the walking controls receive.
function forward(t){
 globalThis.window={}
 globalThis.document={body:{classList:{toggle(){}}},querySelectorAll:()=>[]}
 t.after(()=>{delete globalThis.window;delete globalThis.document;delete navigator.getGamepads})
 fakePad()
 window.__pad.connected=true
 window.__pad.axes[1]=-.72
 pad.wake()
 const fwd=-pad.L.y
 window.__pad.connected=false
 pad.wake()
 assert.ok(fwd>.3&&fwd<.9)
 return fwd
}

test('Walk every hull’s plank both ways with W and a part-held stick at every town with a berth and at a home pier',t=>{
 const world=new World(),p=world.add('a','A'),v=world.w.province
 const b={id:640,kind:'harbour',x:0,z:0,y:1.15,r:0,jetty:28,way:1,done:true}
 v.builds.push(b);v.holds=[{x:0,z:0,id:1,name:'Bay'}]
 p.shipless=false;p.atYard=false
 const home=harbour(v,ownId(b)),stick=forward(t),miss=[]
 for(const hull of Object.getOwnPropertyNames(hulls)){
  const towns=world.atlas.ports.filter(o=>pierside(world.atlas,o,{hull,fit:{}}))
  // The three flagships are too long for every town pier. They stay in the roads.
  if(!towns.length)assert.ok(['twodeck','dreadnought','crown'].includes(hull),hull)
  for(const port of [...towns,home]){
   const s=p.ship=vessel(p.id,port,hull)
   const {x,z,yaw}=mooring(port,s,world.atlas)
   Object.assign(s,{x,z,yaw,active:false,port:port.id})
   const d=gangway(world.atlas,v,s)
   for(const fwd of [1,stick]){
    const q={...d.foot,steps:0,depth:0,yaw:0,pitch:0}
    const f=footsteps({p,dock:()=>d,first:{},walker:q})
    p.travel={...q}
    for(const dir of [-1,1]){
     q.yaw=s.yaw+dir*d.side*Math.PI/2
     const dt=1/60,speed=footPace(q)*fwd
     let passed=false
     for(let i=1;i<=240;i++){
      f.advance(world.atlas,q,speed*Math.sin(q.yaw),-speed*Math.cos(q.yaw),dt,v,{})
      f.mark(q);world.w.time+=dt
      if(i%5)continue
      walkTo(world,p,{x:q.x,y:q.y,z:q.z,yaw:q.yaw,pitch:0,...f.packet(q)},false)
      if(q.swim||p.travel.swim)break
      if([q,p.travel].every(a=>!a.gang&&!!a.aboard===(dir<0)&&a.y>(dir<0&&hulls[hull].oared?hulls[hull].H-.01:.6))){
       passed=true;break
      }
     }
     if(!passed){miss.push([hull,port.id,fwd,dir,q.y,p.travel.y]);break}
    }
   }
  }
 }
 assert.deepEqual(miss,[])
})

// Someone who follows the rail to the white posts can be farther out
// than the foot of the stair. They should never have to back up to leave.
test('Turn straight onto the plank from either edge of the opening and back again',()=>{
 const w=new World(),v=w.w.province
 v.holds=[{x:0,z:0,id:1,name:'Bay'}]
 const homes=[1,-1,1,-1].map((way,i)=>{
  const b={id:640+i,kind:'harbour',x:0,z:0,y:1.15,r:0,finger:i>=2,jetty:i>=2?1.5:28,way,done:true}
  v.builds.push(b)
  return harbour(v,ownId(b))
 })
 for(const hull of Object.getOwnPropertyNames(hulls)){
  const towns=w.atlas.ports.filter(o=>pierside(w.atlas,o,{hull,fit:{}}))
  for(const port of [...towns,...homes]){
   const s=vessel(1,port,hull),{x,z,yaw}=mooring(port,s,w.atlas)
   Object.assign(s,{x,z,yaw,active:false,port:port.id})
   const d=gangway(w.atlas,v,s),{plan,inside,along,side}=d
   if(port.own&&!port.own.finger)assert.ok(d.high-d.low<(d.outer-d.rail)*1.4,hull+' steep stair')
   const shoulder=port.own&&hull==='frigate'?.41:.26
   for(const v of [-shoulder,0,shoulder]){
    const at=hull+' at '+port.id+' offset '+v
    const run=along+v,edge=plan.width(run/plan.half)-.621
    const point=u=>offset(s,side*u,run)
    const floor=plan.free(side*edge,run,inside.y)
    assert.equal(floor?.[1],0,at)
    const q={...point(edge),y:floor[0],aboard:true}
    for(let u=edge+.04;u<d.outer;u+=.04){
     const b=point(u)
     assert.ok(dockStep(d,q,b.x,b.z,false),at)
     assert.ok(q.gang,at)
    }
    const end=point(d.outer+.02)
    assert.ok(!dockStep(d,q,end.x,end.z,false)&&!q.gang&&!q.aboard,at)
    Object.assign(q,end,{y:d.foot.y})
    for(let u=d.outer-.02;u>side*inside.x-.1;u-=.04){
     const b=point(u)
     assert.ok(dockStep(d,q,b.x,b.z,false),at)
    }
    assert.ok(q.aboard&&!q.gang,at)
   }
  }
 }
})
