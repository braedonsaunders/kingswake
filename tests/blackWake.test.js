import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,MeshStandardMaterial} from 'three'
import {Mason} from '../src/portsMason.js'
import {cabinOf} from '../shared/cabins.js'
import {lines} from '../src/shipLines.js'
import {prizeRig} from '../src/prizeRig.js'
import {sailPlan} from '../src/navyLoft.js'
import {crowSpar} from '../src/blackWake.js'

test('Crow keeps the boarding gap and the working gear stays below the courses',()=>{
 const ship={hull:'frigate',hunt:'queen',fit:{},hp:10000}
 const b=new Mason(),fine=new Mason(),root=new Group(),k=lines(ship)
 const palette={glass:new MeshStandardMaterial(),brass:new MeshStandardMaterial()},own=[]
 const move=prizeRig(b,k,ship,[],root,palette,fine,own)
 const guns=b.goods.filter(o=>o.name==='falconet')
 assert.equal(guns.length,8)
 assert.equal(b.goods.filter(o=>o.name==='windlass').length,2)
 for(const {matrix} of guns){
  const [,y,z]=matrix.elements.slice(12)
  assert.ok(Math.abs(z)>5.5&&y>k.sheer(z/k.half)+k.wall(z/k.half))
 }
 for(const i of [0,1,2]){
  const spar=sailPlan(ship,k,i)
  crowSpar(spar,i)
  assert.ok(spar.head-spar.fall>(i===2?k.floorY+2:k.H+2.7))
 }
 const [chains]=root.children
 for(const {a,b} of cabinOf(ship.hull).lights)assert.ok(chains.position.z+.52<a||chains.position.z-.52>b)
 move(ship,0,400)
 assert.equal(chains.visible,false)
 move(ship,1,10)
 assert.ok(chains.visible&&chains.rotation.x&&palette.ruby.emissiveIntensity>0)
 move({...ship,hp:0},2,10)
 assert.equal(chains.visible,false)
 assert.equal(palette.ruby.emissiveIntensity,0)
})
