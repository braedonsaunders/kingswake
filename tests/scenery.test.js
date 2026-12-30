import assert from 'node:assert/strict'
import {test} from 'node:test'
import {BufferGeometry,Vector3} from 'three'
import {World} from '../server/world.js'
import {district} from '../shared/streets.js'
import {hulls,offset} from '../shared/navy.js'
import {yardBerth} from '../src/boatwright.js'
import {canopyLimits,canopyBuffer,trimTree} from '../src/canopy.js'
import {portFinds} from '../shared/dives.js'
import {fishClearance,shyOfEye} from '../src/atmosphereFish.js'

test('foliage retracts only on sides facing a structure and resets on batch reuse',()=>{
 const tree={x:-21000,z:383}
 const plots=[
  {kind:'cottage',r:0,x:tree.x-3.1,z:tree.z},
  {kind:'deck',r:1,x:tree.x,z:tree.z+3.9},
  {kind:'cottage',r:2,x:tree.x-6,z:tree.z}
 ]
 const limits=canopyLimits(tree,plots)
 assert.equal(limits[0],16)
 assert.equal(limits[3],16)
 assert.ok(Math.abs(limits[1]-2.16)<1e-6)
 assert.ok(Math.abs(limits[2]-.36)<1e-6)
 const a=canopyBuffer(new BufferGeometry(),3)
 trimTree(a,1,limits)
 assert.equal(a.getX(1),16)
 trimTree(a,1,canopyLimits({x:tree.x+21,z:tree.z},plots))
 assert.ok(a.array.every(v=>!v))
})

test('fish pass above the tallest point of each dive site and return to cruising depth',()=>{
 for(const s of portFinds){
  const h=s.bed+.38
  const y=fishClearance([s],s.x,s.z,h)
  assert.ok(y<-.35)
  assert.ok(y>=s.bed+(s.kind==='chapel'?3.1:s.kind==='coffer'?1.3:.6))
  assert.equal(fishClearance([s],s.x+5,s.z,h),h)
  assert.equal(fishClearance([s],s.x,s.z,-.38),-.38)
 }
})

test('even the outer tip of a passing perch clears the diver by eighty centimetres',()=>{
 const eye=new Vector3(-7939.435,-2.94,-12352.124)
 for(const size of [.95,1.67])for(const d of [0,.001,.3,.79,.9,1.1,1.5,2,4]){
  const fish=eye.clone().add(new Vector3(.6*d,0,.8*d))
  const range=shyOfEye(fish,eye,size)
  assert.ok(Math.abs(range-fish.distanceTo(eye))<1e-9)
  assert.ok(range-.18*size>=.8-1e-9)
  if(d>=2)assert.ok(Math.abs(d-range)<1e-9)
 }
})

test('every displayed hull floats offshore and its gangway meets the surveyed town deck',()=>{
 const {atlas}=new World()
 for(const port of atlas.ports){
  const town=district(atlas,port)
  for(const ship of Object.values(hulls)){
   const origin=yardBerth(town,ship)
   // Leave 31 cm shoulder clearance on either side of the handrails.
   for(const x of [-.49,0,.49]){
    const p=offset(origin,ship.B/2+3.7+x,33.01)
    const q=town.local(p.x,p.z)
    assert.ok(Math.abs(q.z-town.tip+.01)<.001)
    assert.ok(Math.abs(q.x+2.5+x)<.001)
    assert.ok(!town.blocked(p.x,p.z),port.name)
    assert.equal(town.ground(p.x,p.z),1.29)
   }
   for(const z of [-.5,0,.5])for(const x of [-.5,0,.5]){
    const p=offset(origin,ship.B*x,ship.L*z)
    assert.ok(atlas.height(p.x,p.z)<-1.5,port.name+' · '+ship.name)
   }
  }
 }
})
