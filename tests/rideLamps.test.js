import test from 'node:test'
import assert from 'node:assert/strict'
import {coach} from '../src/carriages.js'
import {floatplane} from '../src/floatplane.js'
import {fits} from '../src/rides.js'
test('lamps switch with daylight and stay out of the static map and shadow passes',()=>{
 for(const kind of ['plane','car','buggy','carriage']){
  const c=kind==='plane'?floatplane():coach(kind)
  const at=day=>c.update(null,0,.01,{v:0},6,day,false)
  at(1);assert.ok(!c.root.getObjectByName('Lantern glass'))
  at(.4)
  const m=c.root.getObjectByName('Lantern glass')
  assert.equal(m.count,fits[kind].lamps.length)
  assert.ok(!m.castShadow&&!m.parent.castShadow&&m.parent.userData.moves)
  assert.ok(m.parent.visible)
  at(.9);assert.ok(!m.parent.visible)
  at(.1);assert.equal(c.root.getObjectByName(m.name),m)
  c.dispose()
 }
})

test('borrowing a road light for an ordinary lantern clears its long beam',async()=>{
 const {setMover,lightUniforms,movers}=await import('../src/light.js')
 const data=lightUniforms().kw.value
 assert.equal(movers,4)
 setMover(0,0,2,3,24,{x:0,z:-1,slope:.04,length:22})
 const start=data.length-movers*4
 assert.equal(data[start+3],22)
 setMover(0,2,3,4,10)
 assert.deepEqual([...data.slice(start,start+4)],[0,0,0,0])
})
