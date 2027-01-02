import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Matrix4,MeshStandardMaterial,Vector3} from 'three'
import {Mason} from '../src/portsMason.js'
import {armament,train} from '../src/shipArms.js'
import {lines} from '../src/shipLines.js'
import {vessel} from '../shared/navy.js'
import {gunSeat} from '../shared/hullDeck.js'

for(const [hull,bank,index] of [['gunscow','deck',1],['brig','deck',0],['tug','left',0]]){
 test(hull+' winds the catapult back, holds the stone and fires from the trained seat',()=>{
  const ship=vessel(-1,{x:0,z:0},hull)
  ship.fit.deck='pot'
  const k=lines(ship),root=new Group(),oak=new MeshStandardMaterial()
  const dressed=new MeshStandardMaterial()
 const guns=armament(root,new Mason(),ship,k,oak,{oak,dressed})
 assert.equal(root.getObjectByName('Catapult stone').material,dressed)
  const matrices=(name,i)=>{
   const m=root.getObjectByName('Catapult '+name),v=new Matrix4()
   m.getMatrixAt(i,v)
   assert.ok(v.elements.every(Number.isFinite))
   return v
  }
  const i=guns.filter(q=>q.thrower).findIndex(q=>q.i===index&&q.bank===bank)
  assert.ok(i>=0)
  const held=matrices('arm',i),loaded=matrices('stone',i)
  const wheel=matrices('wheel',i)
  train(guns,ship,null,.1)
  assert.deepEqual(matrices('arm',i),held)
  const {x,y,z,reach,rise}=gunSeat(ship,k.h,bank,index),angle=bank==='deck'?0:-Math.PI/2
  const release=guns.kick(bank,index,angle)
  assert.ok(release.distanceTo(new Vector3(x+Math.sin(angle)*reach,y+rise,z-Math.cos(angle)*reach))<.00001)
  const advance=n=>{for(let j=0;j<n;j++)train(guns,ship,null,.01)}
  advance(22)
  assert.notDeepEqual(matrices('arm',i),held)
  assert.ok(Math.abs(matrices('stone',i).determinant())<1e-6)
  advance(60)
  assert.notDeepEqual(matrices('wheel',i),wheel)
  advance(180)
  assert.deepEqual(matrices('arm',i),held)
  assert.deepEqual(matrices('stone',i),loaded)
  assert.ok(guns.every(g=>g.released==null))
 })
}
