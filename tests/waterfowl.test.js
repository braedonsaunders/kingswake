import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Group} from 'three'
import {unpack,beast,makeBeast} from '../src/beasts.js'
import cast from '../src/wildCast.js'
import {penBirds} from '../src/penBirds.js'

function load(name){
 const p=beast(name),b=readFileSync('public/wild/'+name+'.bin')
 unpack(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),cast[name],p.levels)
 p.ready=true
 return p
}
const shapes=[['mallard','drake'],['mallard','henDuck',1],['loon','diver'],['merganser','sawbill'],['merganser','redheadDuck',1],['swan','trumpeter'],['canadaGoose','honker']]
for(const [kind,name,index=0] of shapes)test(name+' rides on its breast and leaves the distant mesh unchanged',()=>{
 const p=load(name),b=makeBeast(kind,{index}),far=b.mesh.geometry
 const count=()=>b.group.children.filter(o=>o.isMesh&&o.visible).length
 b.update(3,.016,1,{},3)
 const geo=b.mesh.geometry
 assert.equal(geo,p.levels[0])
 assert.equal(count(),1)
 geo.computeBoundingBox()
 assert.ok(geo.boundingBox.min.y<-.038)
 assert.ok(geo.boundingBox.max.y>.17)
 assert.ok(geo.index.count<=3*6200)
 assert.ok(geo.attributes.uv&&b.mesh.material.map&&b.mesh.material.normalMap)
 b.update(3,.016,11,{air:true,beat:.92},8)
 assert.equal(count(),kind==='loon'?1:3)
 if(kind==='swan'||kind==='canadaGoose'){
  const flight=geo.morphAttributes.position[0]
  assert.ok(flight.array.every(Number.isFinite))
  let lo=0,hi=0
  for(let i=0;i<flight.count;i++){
   lo=Math.min(lo,flight.getZ(i));hi=Math.max(hi,flight.getZ(i))
  }
  const length=(hi-lo)*b.group.scale.x
  assert.ok(kind==='swan'?length>=1.38&&length<=1.58:length>=.76&&length<=1.10,String(length))
 }
 b.update(4,.016,1,{},25)
 assert.equal(b.mesh.geometry,far)
 b.dispose()
})
test('yard ducks walk on their own webbed feet and share one pen draw',()=>{
 const p=load('yardDuck'),root=new Group(),pen=penBirds(root,'duck',4)
 for(let i=0;i<4;i++)pen.add(.4,1).update(1,.1,1,{},3,i)
 pen.show(4)
 assert.equal(root.children.length,1)
 const m=root.children[0]
 assert.equal(m.count,4)
 assert.equal(m.material.map,p.material.map)
 m.geometry.computeBoundingBox()
 assert.ok(Math.abs(m.geometry.boundingBox.min.y)<.002)
 assert.ok(m.geometry.attributes.pose.version>0)
 const bird=pen.add(.5,1)
 for(const [d,level] of [[25,1],[40,2],[3,0]]){
  bird.update(1,.1,1,{},d,0)
  pen.show(1)
  assert.equal(m.geometry.index.count,p.levels[level].index.count)
 }
 pen.dispose()
 assert.equal(root.children.length,0)
})
