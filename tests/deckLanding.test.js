import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {falling} from '../server/decks.js'
import {walkTo} from '../server/footsteps.js'
import {hulls,offset,vessel} from '../shared/navy.js'
import {gangway} from '../shared/gangway.js'
import {crossings} from '../shared/roads.js'
import {bridgePoint} from '../shared/bridgePlan.js'
import {harbour,mooring,ownId,pierside} from '../shared/harbours.js'
import {onWharf} from '../shared/works.js'
import {footsteps} from '../src/footsteps.js'
import {jump} from '../shared/leap.js'
import {landFall} from '../shared/deckLanding.js'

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
