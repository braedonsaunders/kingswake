import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {BufferGeometry} from 'three'
import cast from '../src/wildCast.js'
import {makeBeast,unpack} from '../src/beasts.js'

for(const [kind,limit] of Object.entries({woodpecker:6216,grouse:9576,chickadee:5712})){
 test(kind+' opens both wings on takeoff and has a cheaper distant skin',()=>{
  const a=makeBeast(kind),meta=cast[kind],levels=meta.lods.map(()=>new BufferGeometry())
  const raw=readFileSync('public/wild/'+kind+'.bin')
  unpack(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),meta,levels)
  assert.equal(levels.length,3)
  for(const [i,g] of levels.entries()){
   g.computeBoundingBox()
   assert.ok(Math.abs(g.boundingBox.min.y)<.012)
   assert.ok(g.index.count/3<limit/[1,3,10][i])
   for(const key of ['wing+','wing-','head','tail']){
    const id=a.mesh.skeleton.bones.indexOf(a.bones[key])
    assert.ok(g.attributes.skinIndex.array.some((v,j)=>v===id&&g.attributes.skinWeight.array[j]>120))
   }
  }
  a.update(1,.01,0,{},1)
  const folded=a.bones['wing+'].rotation.y,near=a.mesh.geometry
  assert.ok(a.bones['wing+'].rotation.x>1.4&&a.bones['wing+'].scale.x<.05)
  a.update(2,.01,0,{air:true},75)
  assert.equal(a.bones['wing+'].rotation.x,0)
  assert.equal(a.bones['wing+'].scale.x,1)
  assert.ok(folded>1.3&&a.bones['wing+'].rotation.y<.2)
  assert.equal(a.bones['wing+'].rotation.z,-a.bones['wing-'].rotation.z)
  assert.notEqual(a.mesh.geometry,near)
  a.dispose()
 })
}
