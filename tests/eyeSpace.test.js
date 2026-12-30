import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Matrix4,Vector3,Mesh,BoxGeometry,MeshBasicMaterial} from 'three/webgpu'
import {centreView,eyeOrigin,writeLocal} from '../src/webgpu/eyeSpace.js'
import {stageStore} from '../src/webgpu/stageStore.js'

test('submillimetre steps survive the trip through a bone and a moving stage pose',()=>{
 const stage=stageStore({live:true,instances:4,visible:8,models:4,draws:4})
 const h=stage.add(new Mesh(new BoxGeometry(),new MeshBasicMaterial()),{kind:'moves'})
 const eye={matrixWorld:new Matrix4()},sun={sunEye:eye,matrixWorld:new Matrix4()}
 const pose=new Matrix4(),buffer=new Float32Array(16),origin=new Vector3()
 for(const x of [0,-40180,40160]){
  for(let i=-12;i<=12;i++){
   const a=x+i*.0011,z=8339+i*.0007
   eye.matrixWorld.makeTranslation(a,1.7,z)
   assert.deepEqual(eyeOrigin(origin,sun),eyeOrigin(new Vector3(),eye))
   pose.makeRotationY(.71).setPosition(a+.72122,1.2,z-.60221)
   h.move(pose)
   writeLocal(buffer,0,pose,origin)
   for(const j of [0,2]){
    const m=stage.poses.array,k=12+j
    const value=m[k]+m[3+4*j]
    assert.ok(Math.abs(value-pose.elements[k])<1e-8)
    assert.ok(Math.abs(buffer[k]+origin.getComponent(j)-value)<.000002)
   }
  }
 }
})

test('a sloping decal retains its projected position on both sides of the origin change',()=>{
 const p=new Vector3(-40160,1,8339),view=new Matrix4()
 for(let i=-10;i<=10;i++){
  view.makeRotationY(.93).multiply(new Matrix4().makeTranslation(40160+i*.0011,-1.8,-8337))
  const projected=p.clone().applyMatrix4(view)
  const data=Float32Array.from(centreView(view).elements)
  const local=p.clone().sub(new Vector3(data[3],0,data[11]))
  data[3]=data[11]=0
  assert.ok(projected.distanceTo(local.applyMatrix4(new Matrix4().fromArray(data)))<.000005)
 }
})
