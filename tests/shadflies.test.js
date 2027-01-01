import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,MeshStandardMaterial} from 'three'
import {wingSigns} from '../src/wingHunts.js'
import {makeHands} from '../src/hands.js'

test('the shadflies reach the path, settle at each post once and leave the cuffs at dawn',()=>{
 const root=new Scene(),q={x:0,z:0}
 const lamps=[-1,1].map(x=>({x,y:2,z:0,foot:{x:x*1.5,y:.5,z:0}}))
 const g={w:{time:3850},p:{gear:{},worn:{}},hatchLamps:lamps}
 const update=wingSigns(root,{},g,{plain:new MeshStandardMaterial()})
 const [sample]=root.children
 assert.equal(sample.geometry.drawRange.count,0)
 const count=()=>root.children.reduce((n,m)=>n+(m.visible&&m.geometry?.drawRange.count?m.geometry.instanceCount:0),0)
 const drifts=()=>root.children.filter(c=>c.visible&&c.isGroup)
 const step=(z,t=3850)=>{
  q.z=z
  g.w.time=t
  update(q,{},t,0)
 }
 step(80)
 assert.equal(count(),10000)
 assert.equal(drifts().length,0)
 assert.equal(g.shadflies,false)
 step(1)
 assert.equal(count(),10000)
 assert.deepEqual(drifts().map(o=>o.position.toArray()),lamps.map(l=>Object.values(l.foot)))
 assert.equal(g.shadflies,true)
 const hands=makeHands()
 const flyers=()=>{
  hands.update(.016,1,'sword',0,0,16/9,g)
  const list=[]
  hands.scene.traverse(o=>{if(o.name==='Shadfly'&&o.visible)list.push(o)})
  return list
 }
 assert.equal(flyers().length,4)
 step(1,1450)
 assert.equal(count(),0)
 assert.equal(drifts().length,0)
 assert.equal(flyers().length,0)
 g.p.gifts={hatchwing:true}
 step(1,1450)
 assert.equal(count(),10000)
 step(1,580)
 assert.equal(count(),0)
 assert.equal(g.shadflies,false)
})

test('shore lamps and wing drifts follow the survey when it arrives late',()=>{
 const root=new Scene(),plain=new MeshStandardMaterial()
 const q={x:42359,z:2772},g={w:{time:3850},p:{}}
 let y=.68
 const update=wingSigns(root,{height:()=>y},g,{plain,oak:plain,fire:plain})
 update(q,{},3850,0)
 const pile=root.children.find(c=>c.visible&&c.isGroup&&c.position.x===q.x)
 const flies=root.children.find(c=>c.visible&&c.geometry?.instanceCount&&c.position.z===q.z)
 assert.ok(pile&&flies)
 const before=pile.position.y
 y=1.53
 update(q,{},3851,0)
 assert.ok(Math.abs(pile.position.y-before-.85)<1e-6)
 assert.equal(flies.position.y,y+1.98)
 update(q,{holds:[q]},3852,0)
 assert.ok(!pile.visible&&!flies.visible&&!g.shadflies)
})
