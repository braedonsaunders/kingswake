import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {makePerson} from '../src/people.js'
import {clips} from '../src/throng.js'
import {errand} from '../src/errands.js'
import {kinds} from '../src/kinds.js'

test('a sailor keeps a whole body when hailed mid-stride and when walking on',()=>{
 const man=makePerson('settler','sailor',true),habit=errand(man.group)
 for(const act of ['chat','knock'])for(const [t,w,since] of [[14,.3],[14.2,1,.2],[19,.7]]){
  man.update(t,.5,0,false,{},t)
  habit.do(act,w,t,{since})
  man.group.updateMatrixWorld(true)
  man.group.traverse(q=>{if(q.isBone)assert.ok(q.matrixWorld.elements.every(Number.isFinite),act+' '+q.name+' at '+t)})
  if(act==='chat')assert.ok(Number.isFinite(habit.last.n))
 }
})

// The signed projection is measured in the upper arm's own frame.
// Twist about the forearm is free. The wrist must never fold behind the hinge.
test('both elbows bend forward on every body in every crowd clip',()=>{
 const forearm=new Vector3(),failures=new Set()
 for(const kind of Object.keys(kinds)){
  const man=makePerson('settler',kind,true),habit=errand(man.group)
  let t=40
  for(const [name,c] of Object.entries(clips)){
   const walk=c.walk?c.gait||.74:0,act=name==='hear'?'chat':name
   for(let i=0;i<c.frames+5;i++){
    const since=i*c.secs/c.frames
    man.update(t+=c.secs/c.frames,walk,0,false,{},t)
    habit.do(act,1,since,{since,first:name==='chat'})
    for(const s of [-1,1]){
     const q=man.bones['elbow'+s].quaternion
     forearm.copy(man.bones['hand'+s].position).normalize().applyQuaternion(q)
     if(!(forearm.z<=1e-6))failures.add(kind+' '+name+' '+s)
     if(kind==='maid'&&name==='hear'&&since<2.9){
      // A listener keeps her hands in front of her, inside her elbows.
      const upper=man.bones['arm'+s].quaternion
      if(forearm.applyQuaternion(upper).x*s>.12)failures.add('arms turned out on the square')
     }
    }
   }
  }
 }
 assert.deepEqual([...failures],[])
})

test('palms follow the end planks and the centres of both barrow handles throughout a stride',()=>{
 const point=new Vector3(),target=new Vector3()
 for(const kind of Object.keys(kinds)){
  const man=makePerson('settler',kind,true),habit=errand(man.group)
  for(const name of ['barrow','crate','cradle']){
   const c=clips[name]
   for(let i=0;i<c.frames;i++){
    const t=i*c.secs/c.frames
    man.beat(i*2*Math.PI/c.frames)
    man.update(t,.74,0,false,{},t);habit.do(name,1,t,{})
    man.group.updateMatrixWorld(true)
    for(const s of [-1,1]){
     const cart=name==='barrow'
     const hand=man.bones['hand'+s]
     hand.localToWorld(point.set(cart?-s*.022:0,-.085,0))
     if(!cart)man.bones.chest.worldToLocal(point)
     if(cart)target.set(s*.315,.893,-.29)
     else if(name==='crate')target.set(s*.35,-.064,-.348)
     else target.set(s*.163,-.101,-.363)
     assert.ok(point.distanceTo(target)<.023,kind+' '+name+' '+s+' '+i+' at '+point.toArray())
    }
   }
  }
 }
})
