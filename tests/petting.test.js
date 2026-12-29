import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {makeHands} from '../src/hands.js'
import {makePetHand,petView,stroke} from '../src/petHand.js'

test('kneel first, follow the crown at every height, then withdraw the hand before standing',()=>{
 const hands=makeHands(),arm=hands.swimArm(),own=makePetHand(()=>arm)
 for(const cat of [true,false])for(const height of [0,.977,1.03])for(const aspect of [1.33,1.6,2.4]){
  const group=new T.Group(),head=new T.Bone(),animal={group,bones:{head},mesh:{visible:true}}
  group.add(head);group.position.set(-19638,height,-774);group.scale.setScalar(cat?.41:.74)
  head.position.set(0,.79,-.21)
  const eye=new T.PerspectiveCamera(70,aspect,.18,100)
  function at(t){
   eye.position.set(-19638,1.68,-775.38);eye.lookAt(group.position)
   head.rotation.z=.28*Math.sin(t*4)
   petView(eye,animal,t,3.6,cat)
   return stroke(animal,t,3.6,cat)
  }
  assert.equal(at(.47),null)
  assert.ok(eye.position.y<1.68&&eye.position.z>-775.38)
  for(let i=0;i<36;i++){
   const p=at(1.08+i*.044)
   assert.equal(p.k,1)
   own.update({p:{}},aspect,eye,p)
   own.scene.updateMatrixWorld()
   const a=p.point.clone().project(eye),b=arm.hand.getWorldPosition(new T.Vector3()).project(own.camera)
   assert.ok(Math.abs(a.x-b.x)<.09&&Math.abs(a.y-b.y)<.012)
   const wrist=arm.sleeve.getWorldPosition(new T.Vector3())
   assert.ok(wrist.distanceTo(new T.Vector3(1.95,-2.35,.12))<=6.6)
   const elbow=arm.sleeve.localToWorld(new T.Vector3(0,6.6,0)).project(own.camera)
   assert.ok(elbow.x>0&&elbow.y< -1)
  }
  assert.equal(at(3.23),null)
  assert.equal(at(3.6),null)
  assert.equal(eye.position.y,1.68)
 }
})
