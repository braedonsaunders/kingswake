import test from 'node:test'
import assert from 'node:assert/strict'
import {makeBeast} from '../src/beasts.js'
import {World} from './sailors.js'
import {herdById,roam} from '../shared/wildlife.js'
import {yearStartFor} from '../shared/season.js'
import {hitAnimal} from '../server/hunt.js'

import {readFileSync} from 'node:fs'
import {unpack} from '../src/beasts.js'
import cast from '../src/wildCast.js'
import {BufferGeometry} from 'three'

const ceilings={frog:[10576,2448],squirrel:[14624,3852],chipmunk:[14238,3936]}
for(const [kind,[close,far]] of Object.entries(ceilings))test(kind+' uses the packed animal rig within its triangle budget',()=>{
 const meta=cast[kind],levels=meta.lods.map(()=>new BufferGeometry())
 const raw=readFileSync('public/wild/'+kind+'.bin')
 unpack(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),meta,levels)
 assert.equal(levels.length,3)
 for(const [i,g] of levels.entries()){
  const {position,skinWeight,skinIndex,uv}=g.attributes
  assert.ok(g.index.count/3<=(i?far:close))
  assert.ok(position.array.every(Number.isFinite))
  assert.ok(skinIndex.array.every(j=>j<Object.keys(meta.joints).length))
  assert.equal(uv.count,position.count)
  for(let j=0;j<position.count;j++){
   assert.ok(Math.abs(skinWeight.getX(j)+skinWeight.getY(j)+skinWeight.getZ(j)+skinWeight.getW(j)-1)<.01)
  }
 }
 const a=makeBeast(kind)
 assert.ok(a.mesh.isSkinnedMesh)
 a.update(1,.05,1.1,{},1)
 const near=a.mesh.geometry
 assert.ok(Math.abs(a.bones['bu+'].rotation.x)>.1)
 a.update(2,.05,0,{},40)
 assert.equal(Math.abs(a.bones['bu+'].rotation.x),0)
 assert.notEqual(a.mesh.geometry,near)
 a.dispose()
})
for(const id of ['-38.-3.bank14','-39.-2.bank7'])test('a startled bank animal takes a dry route to deep enough water and returns '+id,()=>{
 const world=new World(),g=world.marches,p=world.add('w','Wren'),w=world.w,a=world.atlas
 w.time=580;w.yearStart=yearStartFor(w.time,7,2)
 const h=herdById(a,id),q=roam(a,h,0,w.time)
 p.travel={x:q.x+1,z:q.z,y:a.height(q.x+1,q.z),yaw:0,pitch:0,steps:0}
 world.tick()
 const e=g.hunt.animals[id+'/0']
 assert.ok(e.dip)
 let under=false
 p.travel.x+=14
 for(let i=0;i<320&&e.dip;i++){
  const {x,z}=e
  world.tick()
  assert.ok(Math.hypot(e.x-x,e.z-z)<.32)
  if(e.submerged&&!under){
   under=true
   assert.ok(a.height(e.x,e.z)<-.1)
   const hp=e.hp
   hitAnimal(g,e,p,100)
   assert.equal(e.hp,hp)
  }
 }
 assert.ok(under&&!e.dip&&!e.submerged)
 assert.ok(Math.hypot(e.x-q.x,e.z-q.z)<.2)
})
