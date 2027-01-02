import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Vector3} from 'three'
import {beast,makeBeast,unpack} from '../src/beasts.js'
import {keepModel} from '../src/modelCache.js'
import {Mason} from '../src/portsMason.js'
import {millCoat,pads,incisors} from '../src/millCoat.js'
import cast from '../src/wildCast.js'

const raw=readFileSync(new URL('../public/wild/beaver.bin',import.meta.url))
const p=beast('beaver')
unpack(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length),cast.beaver,p.levels)
// The species index alone holds only a weak reference between tests.
keepModel(p)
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

test('both incisors have smooth outward normals, a back and a worn edge',()=>{
 const m=new Mason()
 incisors(m)
 const {count,vertices:v,used,indices}=m.batches.plain
 const at=(i,k=0)=>new Vector3().fromArray(v,i*11+k)
 let short=0,long=0
 for(let j=0;j<count;j++){
  const p=at(j),n=at(j,3)
  assert.ok(Math.abs(n.length()-1)<.0001)
  if(p.x<0)short=Math.min(short,p.y)
  else long=Math.min(long,p.y)
 }
 assert.ok(short-long>.012)
 for(let j=0;j<used;j+=3){
  const [a,b,c]=indices.subarray(j,j+3)
  const normal=at(b).sub(at(a)).cross(at(c).sub(at(a))).normalize()
  assert.ok(normal.dot(at(a,3))>0||normal.y<-.6)
 }
})
