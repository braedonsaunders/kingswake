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
