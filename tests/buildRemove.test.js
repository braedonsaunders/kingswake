import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {buildingReturn,removePress} from '../shared/reclaimBuild.js'

test('remove on press for plans, one complete hold per finished target',()=>{
 const press=removePress(),item={id:1,first:true,done:false,rev:4}
 assert.equal(press(item,true,0),1)
 assert.equal(press({...item,id:2},true,1),0)
 item.done=true
 for(const diff of [{id:2},{first:false},{rev:5},{slot:'e01'},null]){
  press(null,false,2)
  assert.equal(press(item,true,2),0)
  assert.ok(press(item,true,2.4)<1)
  assert.equal(press(diff&&{...item,...diff},true,3),0)
  assert.equal(press(item,true,4),0)
 }
 press(null,false,4)
 assert.equal(press(item,true,4),0)
 assert.equal(press(item,true,4.8),1)
 assert.equal(press(item,true,6),0)
})

test('only the builder can reclaim the quoted materials, only once and at the same revision',()=>{
 const world=new World(null,()=>{}),{w}=world
 const p=world.add('elm','Elm'),other=world.add('oak','Oak')
 for(const person of [p,other]){
  person.district=''
  Object.assign(person.travel,{x:-21000,y:4,z:383})
 }
 for(const done of [false,true]){
  const b={kind:'deck',id:++w.serial,x:-21005,y:4,z:383,r:0,done,paid:{wood:5,stone:2},owner:p.id,joinRev:3}
  w.province.builds.push(b)
  const value=buildingReturn(b)
  assert.deepEqual(value,{wood:done?4:5,stone:2})
  const reclaim=(user,rev=3)=>world.action(user,{type:'expedition',op:done?'salvage':'cancel',id:b.id,rev})
  const before=p.goods.wood
  reclaim(other);reclaim(p,2)
  assert.ok(w.province.builds.includes(b))
  reclaim(p);reclaim(p)
  assert.ok(!w.province.builds.includes(b))
  assert.equal(p.goods.wood,before+value.wood)
  assert.equal(other.goods.wood,0)
 }
})
