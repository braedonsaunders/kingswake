import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Vector3} from 'three'
import {beast,makeBeast,unpack} from '../src/beasts.js'
import {millCoat,pads} from '../src/millCoat.js'
import cast from '../src/wildCast.js'

const raw=readFileSync(new URL('../public/wild/beaver.bin',import.meta.url))
const p=beast('beaver')
unpack(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length),cast.beaver,p.levels)
p.ready=true
const skin=p.levels[0]

test('only the mother grows the guard hairs, leaving the shared skin intact',async()=>{
 const before=skin.attributes.position.count
 const coat=await millCoat(skin,setImmediate)
 const extra=(coat.index.count-skin.index.count)/3
 assert.ok(extra>10000&&extra<=12000)
 assert.equal(skin.attributes.position.count,before)
 for(const [key,attr] of Object.entries(coat.attributes)){
  assert.ok(attr.array.every(Number.isFinite),key)
  assert.equal(attr.count,before+3*extra)
  assert.deepEqual(attr.array.subarray(0,before*attr.itemSize),skin.attributes[key].array)
 }
 assert.ok(coat.index.array.every(i=>i<coat.attributes.position.count))
})

test('each of the four paws bears weight at rest on the bank',()=>{
 const b=makeBeast('beaver',{scale:10.5,seed:18,soles:pads})
 const pt=new Vector3(),pos=skin.attributes.position
 for(const slope of [0,.025,-.025]){
  const floor=(x,z)=>slope*z
  for(let k=0;k<10;k++){
   b.update(k*.31,.31,0,{floor,alert:.6})
   b.group.updateMatrixWorld(true)
   const feet={}
   for(let i=0;i<pos.count;i++){
    if(pos.getY(i)>.107)continue
    const leg=(pos.getZ(i)>0?'b':'f')+(pos.getX(i)<.02?1:-1)
    b.mesh.getVertexPosition(i,pt).applyMatrix4(b.mesh.matrixWorld)
    feet[leg]=Math.min(feet[leg]??Infinity,pt.y-floor(pt.x,pt.z))
   }
   assert.equal(Object.keys(feet).length,4)
   for(const y of Object.values(feet))assert.ok(Math.abs(y)<.04,JSON.stringify(feet))
  }
 }
 b.dispose()
})
