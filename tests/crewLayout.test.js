import test from 'node:test'
import assert from 'node:assert/strict'
import {placeNames} from '../src/crewLayout.js'

test('five distant crewmates on one ship have room for their names and distances',()=>{
 for(const y of [20,160,360,600]){
  const people=[3,5,4,1,2].map(id=>({id,x:512,y,w:110,h:45}))
  const tags=placeNames(people,1024,640)
  for(const t of tags){
   assert.ok(t.top>=88&&t.bottom<640)
   for(const p of tags)if(p!==t)assert.ok(p.bottom<t.top||p.top>t.bottom)
  }
  const next=placeNames(people.slice().reverse(),1024,640)
  assert.deepEqual(next.map(o=>o.id),[1,2,3,4,5])
 }
})
test('names on opposite sides keep their own height and stay fully visible',()=>{
 const tags=placeNames([2,798].map(x=>({id:x,x,y:220,w:100,h:45})),800,500)
 for(const t of tags){
  assert.equal(t.bottom,220)
  assert.ok(t.left>=0&&t.right<=800)
 }
})
