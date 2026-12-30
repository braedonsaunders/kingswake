import test from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera,Vector2,Vector3} from 'three'
import {carve,kerf} from '../src/axeCut.js'
import {treeModels} from '../src/woodlandTrees.js'
import {strikePoint,inHand} from '../src/strikePoint.js'


const area=(g,from=0)=>{const p=g.attributes.position,ix=g.index?.array,a=new Vector3(),b=new Vector3(),c=new Vector3();let s=0
 for(let i=from;i<(ix?.length??p.count);i+=3){const [i0,i1,i2]=ix?[ix[i],ix[i+1],ix[i+2]]:[i,i+1,i+2];a.fromBufferAttribute(p,i0);b.fromBufferAttribute(p,i1).sub(a);c.fromBufferAttribute(p,i2).sub(a);s+=b.cross(c).length()/2}return s}

test('an axe takes the bark away on its own side, deeper with every blow, and lays wood bare there',()=>{
 const clock={time:{value:0},heading:{value:new Vector2(1,0)},survey:{value:new Vector3()},contact:{value:new Vector3()}}
 const {sections}=treeModels(null,clock,()=>{const f=()=>{};f.shade=f;return f},60)
 assert.equal(sections.length,16)
 for(const [form,{wood}] of sections.entries()){
  const whole=area(wood)
  let had=whole,bare=0
  for(const gone of [.2,.5,.8]){
   const g=carve(wood,1.1,gone),left=area(g.trunk),open=area(g.bare)
   assert.ok(left<had-1e-4,'form '+form+' loses bark at '+gone)
   assert.ok(open>bare+1e-4,'form '+form+' shows wood at '+gone)
   had=left;bare=open
   for(const a of Object.values(g.trunk.attributes))assert.ok(a.array.every(Number.isFinite))
   assert.ok(Math.max(...g.trunk.index.array)<g.trunk.attributes.position.count)
   // All of it on the side the axe comes from, about the kerf.
   const p=g.bare.attributes.position
   for(let i=0;i<p.count;i++)assert.ok(Math.abs(p.getY(i)-kerf)<.7)
  }
 }
})

test('a blow lands on the tree, the rock or the trunk before one, wherever the crosshair is',()=>{
 const eye=new PerspectiveCamera(62,16/9,.1,100),own=new PerspectiveCamera(51,16/9,.1,100),out=new Vector3()
 const q={x:0,y:0,z:0,yaw:.12},g={p:{tool:'axe',gear:{}},viewEye:1.48,work:{node:{type:'tree',x:0,y:0,z:-1.6,s:1,radius:.2}}}
 eye.position.set(0,1.48,0);eye.rotation.set(.3,-.12,0,'YXZ');eye.updateMatrixWorld()
 assert.ok(strikePoint(out,q,1.48,g.work).distanceTo(new Vector3(0,.77,-1.42))<.12)
 const seen=out.clone().project(eye),held=inHand(new Vector3(),g,q,eye,own).multiplyScalar(.1).applyMatrix4(own.projectionMatrix)
 assert.ok(Math.hypot(seen.x-held.x,seen.y-held.y)<1e-6,'the same place in the picture through either lens')
 g.work={node:{type:'rock',x:.3,y:0,z:-1.3,height:.4,radius:.5}}
 assert.ok(strikePoint(out,q,1.48,g.work).y<.4&&Math.hypot(out.x-.3,out.z+1.3)<.5)
 g.p.tool='sword';assert.equal(inHand(out,g,q,eye,own),null)
})
