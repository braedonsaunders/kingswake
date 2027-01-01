import test from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {loadAtlas} from '../server/atlas.js'
import {boatById,whereAt} from '../shared/traffic.js'
import {packetThieves} from '../src/packetThieves.js'

test('two crews see the same theft on the Lungehold packet and a late arrival only sees crumbs',()=>{
 const o=boatById(loadAtlas(),-100000603)
 assert.equal(o.k,'packet')
 assert.equal(o.a,'drift')
 assert.equal(o.b,'west')
 function watch(){
  const s=whereAt(o,1688),root=new Group(),sounds=[],animals=[],gone=[]
  const l={o,s,x:s.x,z:s.z,d:15,rig:{root}}
  const g={traffic:{live:new Map([[o.id,l]])},sound:{emit:k=>sounds.push(k)}}
  const draw=packetThieves(g,(h,k)=>{
   assert.equal(h.kind,'raccoon')
   assert.ok(h.passenger)
   const group=new Group()
   animals.push(group)
   return {body:{group,update(){},dispose(){gone.push(k)}}}
  })
  return {l,root,sounds,animals,gone,tick:t=>draw(t,.05),pie:()=>root.getObjectByName('Goods').parent.visible}
 }
 const a=watch(),b=watch()
 a.tick(900)
 assert.equal(a.animals.length,0)
 a.tick(1682)
 assert.ok(a.pie())
 assert.equal(a.animals.length,2)
 const start=a.animals[0].position.x
 a.tick(1686.64)
 assert.ok(!a.root.getObjectByName('Fire').visible)
 a.tick(1686.7);a.tick(1686.75)
 a.tick(1688);b.tick(1688)
 assert.equal(a.pie(),false)
 assert.equal(b.pie(),false)
 assert.ok(b.root.getObjectByName('Fire').visible)
 assert.deepEqual(a.sounds,['pan'])
 assert.deepEqual(b.sounds,[])
 for(const [j,animal] of a.animals.entries()){
  assert.ok(animal.position.x<start-1)
  assert.deepEqual(animal.position,b.animals[j].position)
 }
 a.l.damage={sunk:1688};b.l.rig=null
 for(const q of [a,b]){
  q.tick(1688.1)
  assert.equal(q.root.children.length,0)
  assert.deepEqual(q.gone,[0,1])
 }
})
