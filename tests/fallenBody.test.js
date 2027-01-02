// Whoever falls is the one who was standing there. The browser run of this is
// tests/fallenBody.mjs.
import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {World} from './sailors.js'
import {leaveLoot} from '../server/loot.js'
import {roadFighter} from '../src/road.js'
import {guardFigure} from '../src/officer.js'
import {fallen,remains} from '../src/remains.js'
import {makePerson} from '../src/people.js'
import {wear} from '../src/figures.js'
import {outfit} from '../src/wardrobe.js'

const dressedIn=a=>{
 const u=a.group.children[0].material.userData,{x,y}=a.group.scale
 return {kind:u.kind,look:u.look,size:[x,y]}
}
function lake(){
 const g=new World(null,()=>{}),p=g.add('a','Ada')
 const q={x:-21000,z:383,y:g.atlas.height(-21000,383)}
 Object.assign(p.travel,q);p.district=''
 return {g,w:g.w,p,q}
}
// As a page gets it, off the wire.
const sent=o=>JSON.parse(JSON.stringify(o))

test('an enemy is built again from what the lake wrote down, the same on any page',()=>{
 const foes=[
  {kind:'cutthroat',faction:'gull',index:1,group:'road-ash'},
  {kind:'cutlass',sailor:true,people:'krell',index:2,group:'e:1'},
  {kind:'captain',sailor:true,as:'lord',index:3,group:'e:2'},
  {kind:'cutlass',sailor:true,as:'sailor',index:0,group:'e:3'},
  {kind:'brute',people:'orc',index:1,group:'road-ash'},
  {kind:'outrider',faction:'pines',chief:true,index:0,group:'road-ash'},
  {kind:'raider',index:3,group:'den-depot',tier:3},
 ]
 const {g,w,p,q}=lake()
 for(const foe of foes){
  const e={...q,id:++w.serial,hp:5,wild:true,angle:0,...foe}
  w.province.enemies.push(e)
  const alive=dressedIn(roadFighter(sent(e)))
  g.marches.strike(e,{id:p.id,growth:p.growth},99,'cut')
  const b=w.province.bodies.at(-1)
  assert.equal(b.actor,e.id)
  assert.deepEqual(dressedIn(fallen(sent(b))),alive,foe.kind+' '+(foe.people||foe.faction||foe.as||foe.group))
 }
})

test('a man of the watch keeps his coat, his armour and his height',()=>{
 const {g,w,q}=lake()
 for(const as of ['guard','soldier','captain']){
  const e={...q,id:++w.serial,port:'west',as,hp:0,maxHp:80,angle:0}
  const alive=dressedIn(guardFigure(e))
  leaveLoot(g,e)
  assert.deepEqual(dressedIn(fallen(sent(w.province.bodies.at(-1)))),alive,as)
 }
})

test('anybody else stays as they were seen, though the hour of death moves on while the lake is empty',()=>{
 const {g,w,q}=lake(),scene=new Scene()
 const a=wear(makePerson('settler','cook'),7,outfit('cook',()=>.71))
 a.group.shotId='town.west.18';a.group.position.set(q.x,q.y,q.z);a.group.scale.set(1.06,.97,1.06)
 scene.add(a.group);scene.updateMatrixWorld(true)
 const alive=dressedIn(a)
 leaveLoot(g,{...q,id:'town.west.18',civilian:true,as:'cook',angle:0},null)
 const b=sent(w.province.bodies.at(-1)),page={w,clock:1,walker:q,p:{ship:q}}
 const body=scene=>{
  let found
  scene.traverse(o=>{if(!found&&o.parent?.parent?.name.startsWith('Body · ')&&o.children[0]?.material)found=o})
  return dressedIn({group:found})
 }
 const first=remains(scene,{...page,w:{time:w.time,province:{builds:[],bodies:[b]}}})
 first.notice();scene.remove(a.group);first()
 assert.deepEqual(body(scene),alive)
 // Opened again later, with nobody left standing to copy.
 const later=new Scene()
 remains(later,{...page,w:{time:b.at+40,province:{builds:[],bodies:[{...b,at:b.at+7}]}}})()
 assert.deepEqual(body(later),alive)
})
