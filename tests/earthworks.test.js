import test from 'node:test'
import assert from 'node:assert/strict'
import {DoubleSide,MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {fillTarget} from '../shared/rules.js'
import {realmLand,square} from '../shared/lakeside.js'
import {bankTile} from '../src/bank.js'
import {World} from '../server/world.js'

test('stacked banks raise a meadow by the same step each time, and the ground is drawn where it is',()=>{
 const plain={height:()=>2,water:()=>false},t=realmLand(plain),x=8,z=8,edits=[]
 for(let i=0;i<14;i++){
  const y=t.height(x,z),e={x,y:y-.72,z,r:1.16,fill:true}
  t.apply(e);edits.push(e)
  assert.ok(Math.abs(t.height(x,z)-y-.44)<.02)
 }
 assert.ok(t.height(x,z)>7)
 assert.equal(realmLand(plain,edits).height(x,z),t.height(x,z))
 const mat=new MeshBasicMaterial({side:DoubleSide}),tile=bankTile(t,mat,0,0,t.map.get(square(x,z)))
 tile.updateMatrixWorld()
 const hit=new Raycaster(new Vector3(x,19,z),new Vector3(0,-1,0)).intersectObject(tile)[0]
 assert.ok(Math.abs(hit.point.y-t.height(x,z))<.11)
 tile.geometry.dispose();mat.dispose()
})

test('only successful banks charge the crew, and other players cannot be entombed',()=>{
 const g=new World(),p=g.add('a','Elm'),q=g.add('b','Rowan'),t=g.atlas
 p.travel={x:-21000,z:383,y:t.height(-21000,383),yaw:0,pitch:-.48,steps:0};p.tool='shovel'
 const {x,z}=fillTarget(t,p.travel),ground=t.height(x,z)
 const raise=()=>{g.w.time++;g.action(p,{type:'expedition',op:'attack',fill:true})}
 raise()
 assert.equal(g.earth.length,0)
 p.goods.stone=2
 q.travel={...p.travel,x,y:ground,z}
 raise()
 assert.equal(p.goods.stone,2)
 assert.equal(g.earth.length,0)
 g.remove(q)
 raise()
 assert.equal(p.goods.stone,1)
 assert.equal(g.earth.length,1)
 assert.equal(g.earth[0].fill,true)
 assert.ok(t.height(x,z)>ground+.32)
 const other=new World(structuredClone(g.save()))
 assert.equal(other.atlas.height(x,z),t.height(x,z))
 assert.equal(Object.values(other.people)[0].goods.stone,1)
 assert.equal(p.skills.mining,0)
})
