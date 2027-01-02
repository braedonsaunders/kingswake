import {Group,MeshStandardMaterial} from 'three'
import test from 'node:test'
import assert from 'node:assert/strict'
import {Mason} from '../src/portsMason.js'
import {lines} from '../src/shipLines.js'
import {prizeRig} from '../src/prizeRig.js'

test('Kiln’s three furnaces lose their draft one at a time and the chains fall still in the distance',()=>{
 const ship={hull:'scow',hunt:'match',fit:{},yaw:.7,ruse:{stage:0}}
 const b=new Mason(),fine=new Mason(),root=new Group(),k=lines(ship)
 const palette={brass:new MeshStandardMaterial(),fire:new MeshStandardMaterial()}
 const move=prizeRig(b,k,ship,[],root,palette,fine)
 for(const batch of [...Object.values(b.batches),...Object.values(fine.batches)]){
  assert.ok(batch.vertices.subarray(0,batch.count*11).every(Number.isFinite))
 }
 const [fire,smoke,chain,coals]=root.children
 const all=fire.geometry.instanceCount
 assert.ok(all>0)
 move(ship,1,10)
 assert.ok(chain.visible&&smoke.visible)
 const angle=chain.rotation.z
 for(const stage of [1,2]){
  ship.ruse.stage=stage
  move(ship,2+stage,12)
  assert.equal(coals.geometry.drawRange.count,coals.geometry.index.count*(3-stage)/3)
  assert.equal(fire.geometry.instanceCount,all*(3-stage)/3)
 }
 assert.notEqual(chain.rotation.z,angle)
 move(ship,5,400)
 assert.ok(!chain.visible&&fire.visible)
 ship.lost=true
 move(ship,6,10)
 assert.ok(!fire.visible&&!smoke.visible)
})

test('The longest yard and the belly of the sail stay to port of the three hot flues on either tack',async()=>{
 const {sailcloth}=await import('../src/shipwright.js')
 const {sailPlan}=await import('../src/navyLoft.js')
 const ship={hull:'scow',hunt:'match',fit:{rig:'lateen'}}
 const k=lines(ship),q=sailPlan(ship,k,1)
 const cloth=sailcloth(new Group(),new MeshStandardMaterial(),q.cut,q.width,q.fall,true,-1,q.offset)
 const pos=cloth.mesh.geometry.attributes.position
 const limit=k.width(.71)+1.2-1.32
 assert.ok(q.offset+q.width/2+.16<limit)
 for(let i=0;i<=30;i++){
  const a=(i-15)*5*Math.PI/180*.81
  for(const open of [.15,.46,1]){
   cloth.draw(7*i+open,open,1,1)
   for(let j=0;j<pos.count;j++){
    const x=pos.getX(j)*Math.cos(a)+(pos.getZ(j)-q.r*.57)*Math.sin(a)
    assert.ok(x<limit,'cloth at '+x)
   }
  }
 }
})
