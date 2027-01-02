import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,MeshStandardMaterial} from 'three'
import {lines} from '../src/shipLines.js'
import {Mason} from '../src/portsMason.js'
import {witnessFly,witnessDrop} from '../src/courtYard.js'
import {prizeRig} from '../src/prizeRig.js'

test('Wick’s cages swing from the yard and the fire warning cuts through the cold light',()=>{
 const ship={hunt:'night',hull:'heron',hp:100,fit:{},pale:true,unlit:true}
 const k=lines(ship),root=new Group(),own=[],lights=[],fine=new Mason()
 const palette={glass:new MeshStandardMaterial(),oak:new MeshStandardMaterial(),brass:new MeshStandardMaterial()}
 const move=prizeRig(new Mason(),k,ship,lights,root,palette,fine,own)
 assert.equal(lights.filter(([key])=>key==='wick').length,3)
 const [first,second,last,warning]=root.children
 move(ship,1)
 const cold=own[0].emissiveIntensity
 assert.ok(cold>0&&!warning.visible&&first.rotation.z!==second.rotation.z)
 assert.ok(last.position.z>k.half)
 ship.ruse={};ship.aimAt=5
 move(ship,4)
 assert.ok(warning.visible&&own[0].emissiveIntensity>cold)
 ship.ruse.broken=true
 move(ship,6)
 assert.ok(!last.visible&&!warning.visible)
})

test('the salvage hulk lets go of one load with each tow',()=>{
 const s={hunt:'warden',hull:'twodeck',fit:{},ruse:{stage:0}},root=new Group()
 const palette={oak:new MeshStandardMaterial(),brass:new MeshStandardMaterial()}
 const move=prizeRig(new Mason(),lines(s),s,[],root,palette,new Mason(),[])
 const count=(far=40)=>{move(s,1,far);return root.children.filter(m=>m.visible).length}
 assert.equal(count(),2)
 assert.notEqual(root.children[0].rotation.z,root.children[1].rotation.z)
 assert.equal(count(600),0)
 s.ruse.stage=1;assert.equal(count(),1)
 s.ruse.stage=2;assert.equal(count(),0)
})

test('the Sedge-Barge drops the key on its spare fall and loses the net',()=>{
 const s={hunt:'tongs',hull:'gunscow',fit:{},ruse:{}},root=new Group()
 const palette={oak:new MeshStandardMaterial(),brass:new MeshStandardMaterial()}
 const move=prizeRig(new Mason(),lines(s),s,[],root,palette,new Mason(),[])
 const [net,key,rope]=root.children
 move(s,1,20)
 assert.ok(net.visible&&!key.visible&&!rope.visible)
 s.ruse={spare:true,openUntil:8}
 move(s,4,20)
 assert.ok(key.visible&&rope.visible&&key.position.y<net.position.y)
 s.ruse.stage=2
 move(s,5,20)
 assert.ok(!net.visible&&!key.visible&&!rope.visible)
})

test('the Debt heels under the remaining pan after the witnesses fall',()=>{
 const s={hunt:'assize',hull:'dreadnought',fit:{},ruse:{}},root=new Group()
 const palette={oak:new MeshStandardMaterial(),brass:new MeshStandardMaterial()}
 const move=prizeRig(new Mason(),lines(s),s,[],root,palette,new Mason(),[])
 const beam=root.children[0],pans=beam.children.filter(p=>p.isGroup)
 move(s,1,20)
 assert.equal(pans.filter(p=>p.visible).length,2)
 assert.ok(beam.rotation.z>0)
 s.ruse.stage=2;s.ruse.signal=1
 move(s,2,20)
 assert.ok(beam.rotation.z<0)
 assert.equal(pans.filter(p=>p.visible).length,1)
 for(const i of [1,2]){
  const post={hunt:'assize',post:i,hull:'gunscow',fit:{},ruse:{stage:0}}
  const k=lines(post),b=new Mason(),fine=new Mason(),lights=[]
  const rig=new Group(),update=prizeRig(b,k,post,lights,rig,palette,fine)
  if(i===2){
   update(post,1,30)
   assert.ok(rig.children[0].rotation.x)
   update(post,2,400)
   assert.ok(!rig.children[0].visible)
  }
  assert.ok(witnessFly(post).height>k.half&&lights.length)
  assert.ok(witnessDrop(post,true)<witnessDrop(post,false))
  post.ruse.stage=1
  assert.ok(witnessDrop(post,true)>3)
  for(const m of [b,fine])for(const [key,g] of Object.entries(m.batches)){
   assert.ok(key in palette)
   assert.ok(g.minZ>=k.half-.3)
   assert.ok(g.vertices.subarray(0,g.count*11).every(Number.isFinite))
  }
 }
})
