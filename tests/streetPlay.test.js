import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {passing,makeRoom} from '../src/bustle.js'
import {errand} from '../src/errands.js'
import {makePerson} from '../src/people.js'
import {whereabouts} from '../shared/streetLife.js'

test('a visitor resting a palm on the counter keeps it there while drinking',()=>{
 const point=new Vector3()
 for(const [as,scale] of [['clerk',1.01],['goodwife',.94]]){
  const man=makePerson('settler',as),habit=errand(man.group)
  for(const turn of [-.23,.23])for(let i=0;i<140;i++){
   const t=i*.1
   man.update(t,0,0,false,{id:3},t)
   habit.do('taproom',1,t,{scale,reach:.89,turn,first:true,since:t})
   const hand=man.bones['hand-1']
   const q=man.group.worldToLocal(hand.localToWorld(point.set(0,-.085,0))).multiplyScalar(scale)
   assert.ok(Math.abs(q.y-1.154)<.004)
   assert.ok(Math.abs(.89+Math.cos(turn)*q.z-Math.sin(turn)*q.x-.36)<.004)
  }
  man.group.children[0].skeleton.dispose()
 }
})

test('one step for an approaching runner, none through a wall or after a camera cut',()=>{
 const site={d:{world:(x,z)=>({x,z}),paved:()=>true,blocked:()=>false,level:()=>2}}
 const at=(clock,z)=>passing(site,{clock,walker:{}},{x:0,z})
 const h={},p={x:0,z:0}
 at(1,4)
 makeRoom(site.d,at(1.1,3.4),h,p,1)
 makeRoom(site.d,at(1.42,1.48),h,p,1)
 assert.ok(Math.abs(p.x)>.5&&p.z===0)
 site.d.blocked=()=>true
 assert.equal(makeRoom(site.d,site.watch,h,{x:0,z:0},1),0)
 assert.equal(at(1.45,12).running,false)
 assert.equal(makeRoom(site.d,at(3,9),h,{x:0,z:0},1),0)
})

test('children race, stop on their marks and leave the square at dusk',()=>{
 const q={kind:'tag',as:'lad',i:0,n:4,r:2.6,x:0,z:0,size:.7,on:0,off:1230,shift:0}
 assert.ok(whereabouts(q,6).hoop)
 assert.equal(whereabouts(q,32).hoop,false)
 const a=whereabouts(q,18),b=whereabouts(q,25)
 assert.ok(Math.hypot(a.x-b.x,a.z-b.z)<.001)
 assert.equal(whereabouts(q,1350),null)
})
