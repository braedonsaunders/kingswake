import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,MeshStandardMaterial} from 'three'
import {lines} from '../src/shipLines.js'
import {Mason} from '../src/portsMason.js'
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
