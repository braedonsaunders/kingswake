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
