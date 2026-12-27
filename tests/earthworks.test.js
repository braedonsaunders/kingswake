import test from 'node:test'
import assert from 'node:assert/strict'
import {Raycaster,Vector3} from 'three'
import {Terrain} from '../shared/terrain.js'
import {makeLand} from '../src/land.js'
import {fillTarget} from '../shared/rules.js'
import {World} from '../server/world.js'

test('stacking banks raises a meadow, survives reload and updates the live walkable mesh',()=>{
 const t=new Terrain(),{group,update}=makeLand(t)
 const x=12,z=27,ground=t.height(x,z)
 const edits=[]
 for(let i=0;i<14;i++){
  const y=t.height(x,z)
  const e={x,y:y-.72,z,r:1.16,fill:true}
  assert.ok(t.edit(e))
  assert.ok(!t.edit(e))
  assert.ok(Math.abs(t.height(x,z)-y-.44)<.02)
  edits.push(e)
  update(e)
 }
 const hit=new Raycaster(new Vector3(x,19,z),new Vector3(0,-1,0),0,20).intersectObjects(group.children)[0]
 assert.ok(Math.abs(hit.point.y-t.height(x,z))<.11)
 const reload=new Terrain(edits)
 assert.equal(reload.height(x,z),t.height(x,z))
 assert.ok(t.height(x,z)>ground+5)
 assert.ok(!t.edit({x,y:34,z,r:1.16,fill:true}))
 for(const m of group.children)m.geometry.dispose()
 group.children[0].material.dispose()
})

test('sealing a flooded inlet disconnects trapped cells, reopening floods it again',()=>{
 const edits=[0,1.5,3,4.5].map(z=>({x:0,y:-.6,z,r:1.18}))
 const t=new Terrain(edits)
 assert.ok(t.wet(0,-.4,0))
 const seal={x:0,y:-.6,z:2.25,r:1.65,fill:true}
 assert.ok(t.edit(seal))
 assert.equal(t.wet(0,-.4,0),false)
 assert.equal(t.solid(0,-.4,0),false)
 assert.equal(t.water(0,0),false)
 assert.equal(t.wet(0,-.4,6),true)
 assert.equal(new Terrain([...edits,seal]).water(0,0),false)
 assert.ok(t.edit({...seal,fill:false}))
 assert.ok(t.wet(0,-.4,0))
})

test('only successful banks charge the crew, and other players cannot be entombed',()=>{
 const g=new World(),p=g.add('a','Elm'),q=g.add('b','Rowan')
 Object.assign(p,{x:13,y:g.t.height(13,31),z:31,tool:'shovel',pitch:-.48})
 const {x,z}=fillTarget(g.t,p)
 const ground=g.t.height(x,z)
 const raise=()=>{g.w.time++;g.action(p,{type:'attack',fill:true})}
 raise()
 assert.equal(g.edits.length,0)
 g.w.stock.stone=2
 Object.assign(q,{x,y:ground,z})
 raise()
 assert.equal(g.w.stock.stone,2)
 assert.equal(g.edits.length,0)
 g.remove(q)
 raise()
 assert.equal(g.w.stock.stone,1)
 assert.equal(g.edits.length,1)
 assert.equal(g.edits[0].fill,true)
 assert.ok(g.t.height(x,z)>ground+.32)
 const other=new World(structuredClone(g.save()))
 assert.equal(other.t.height(x,z),g.t.height(x,z))
 assert.equal(other.w.stock.stone,1)
 assert.equal(other.w.stock.ore,0)
 assert.equal(p.skills.mining,0)
})

test('reclosing the last channel removes the trade shortcut when loading a save',()=>{
 const g=new World()
 const saved=g.save()
 saved.edits=[-4,-2,0,2,4].map(z=>({x:0,y:.35,z,r:2.15}))
 assert.equal(new World(saved).w.route,true)
 saved.edits.push({x:0,y:.35,z:0,r:2.15,fill:true})
 assert.equal(new World(saved).w.route,false)
})
