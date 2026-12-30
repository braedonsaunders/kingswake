import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {walkTo} from '../server/footsteps.js'
import {hulls,vessel} from '../shared/navy.js'
import {gangway} from '../shared/gangway.js'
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
 p.first={s:9};p.atYard=false
 const home=harbour(v,ownId(b)),stick=forward(t),miss=[]
 for(const hull of Object.getOwnPropertyNames(hulls)){
  const towns=world.atlas.ports.filter(o=>pierside(world.atlas,o,{hull,fit:{}}))
  // Both enemy flagships are too long for every town pier. They stay in the roads.
  if(!towns.length)assert.ok(['twodeck','dreadnought'].includes(hull),hull)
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
      if([q,p.travel].every(a=>!a.gang&&!!a.aboard===(dir<0)&&a.y>.6)){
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
