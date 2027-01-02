import {test} from 'node:test'
import assert from 'node:assert/strict'
import {hullHit} from '../shared/marine.js'
import {trafficNear} from '../server/marine.js'
import {World} from './sailors.js'
import {tickNavy,navyAction} from '../server/navy.js'
import {headOf} from '../shared/ferries.js'
import {range,bearing} from '../shared/navy.js'

test('All nineteen harbour guns fire from their own pier and can be silenced there',()=>{
 const g=new World(),p=g.add('test','Pilot'),s=p.ship,w=g.w
 p.jobs.done['elm.chain']=1;p.travel=null;p.atYard=false;p.shipless=false;w.time=600
 g.helms.get(p.id).calm=0
 assert.equal(g.atlas.ports.length,19)
 for(const port of g.atlas.ports){
  const {D,front}=headOf(g.atlas,port.id),gun=D.world(2.41,front-1.57),near=D.world(2.41,front+105)
  // The Bell–Oak trader can cross Thorn between the first and second
  // shots. Find a clear lane for all three volleys, including flight time.
  const start=w.time
  let clear=false
  for(let i=0;i<60&&!clear;i++){
   const at=start+i*70
   clear=true
   for(let t=0;t<=60;t+=2){
    w.time=at+t/10
    if(trafficNear(g,gun).some(q=>hullHit(near,gun,q,1.5)!=null||q.type==='packet'&&range(q,gun)<135)){
     clear=false;break
    }
   }
   w.time=at
  }
  assert.ok(clear,port.id+' has no clear firing lane')
  Object.assign(s,near,{hp:300,active:true,yaw:bearing(near,gun),speed:0,anchor:true,grace:1e8,ambush:1e8})
  s.hull='brig';s.powder=true;s.fit.deck='falcon';s.crew=20;s.order='gun'
  p.justice={level:3,charge:'sinking',grace:0,towns:{[port.id]:{fine:30}},port:port.id}
  const run=n=>{for(let i=0;i<n;i++){w.time+=.1;tickNavy(g)}}
  run(1)
  const shot=w.fleet.events.find(e=>e.kind==='gun'&&e.id<0)
  assert.ok(shot&&range(shot,gun)<2&&shot.y>D.level(2.41,front-1.57),port.id)
  for(let i=0;i<3;i++){
   navyAction(g,p,{op:'fire',bank:'deck',target:gun})
   run(24)
  }
  assert.ok(w.fleet.batteries[port.id].until>w.time,port.id+' gun still firing')
  const hp=s.hp;run(80);assert.equal(s.hp,hp)
  w.fleet.shots=[];w.fleet.events=[]
 }
})
