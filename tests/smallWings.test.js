import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {BufferGeometry} from 'three'
import cast from '../src/wildCast.js'
import {unpack,makeBeast} from '../src/beasts.js'
import {insect} from '../src/insects.js'

test('a bat banks on a continuous membrane that folds after the arm',()=>{
 const b=makeBeast('bat'),raw=readFileSync('public/wild/bat.bin')
 const levels=cast.bat.lods.map(()=>new BufferGeometry())
 unpack(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),cast.bat,levels)
 for(const [i,g] of levels.entries()){
  assert.ok(g.index.count/3<=[4400,1100,370][i])
  assert.ok(g.attributes.skinIndex.array.every(j=>j<b.mesh.skeleton.bones.length))
  g.computeBoundingBox()
  assert.ok(g.boundingBox.max.x>.125&&g.boundingBox.min.x<-.125)
 }
 b.update(0,.01,0,{},2)
 assert.ok(b.bones['arm+'].rotation.z*b.bones['hand+'].rotation.z<0)
 assert.equal(b.bones['arm+'].rotation.z,-b.bones['arm-'].rotation.z)
 b.dispose()
})
for(const kind of ['bee','wasp','blackfly','mosquito'])test(kind+' fits one instanced body buffer',()=>{
 const geo=insect(kind)
 assert.ok(geo.index.count/3<(kind==='bee'?420:1200))
 assert.ok(geo.attributes.position.array.every(Number.isFinite))
 assert.equal(geo.attributes.position.count,geo.attributes.color.count)
 geo.computeBoundingSphere()
 assert.ok(geo.boundingSphere.radius<.05)
 geo.dispose()
})
