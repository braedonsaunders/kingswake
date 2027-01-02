import test from 'node:test'
import assert from 'node:assert/strict'
import {legendSlots} from '../shared/legendParts.js'
import {huntById} from '../shared/patrols.js'
import {hullPlan,loadHit,deckLoads,shipHullHit} from '../shared/hullDeck.js'
import {chartDeck} from '../shared/deckChart.js'
import {watches} from '../shared/shipLife.js'
import {visible} from '../server/combat.js'

for(const hunt of Object.values(legendSlots))test(hunt+' leaves both rails and the colours reachable but stops blows through its cargo',()=>{
 const {hull}=huntById.get(hunt),ship={hull,hunt,x:0,z:0,yaw:0},loads=deckLoads(ship)
 assert.ok(loads.length>=2)
 assert.ok(!deckLoads({...ship,post:1})&&!deckLoads({...ship,warrant:9}))
 const plain=hullPlan(hull),p=hullPlan(hull,ship),nav=chartDeck(p)
 const distances=nav.field({id:1,travel:{deck:p.colours}})
 assert.ok(nav.list().some(q=>Math.hypot(q.x-p.colours.x,q.z-p.colours.z,q.y-p.colours.y)<1))
 for(const side of [-1,1]){
  const q=p.way(side)
  assert.ok(q&&distances[nav.footing(q)]<65535)
  assert.ok(Math.abs(q.z-plain.way(side).z)<.1)
 }
 const crew=watches(hull,ship)
 for(const {x,z,w,y} of loads){
  assert.ok(plain.free(x,z,y))
  assert.ok(!p.free(x,z,y))
  const a={x:x-w-.33,z,y:y+1},b={...a,x:x+w+.33}
  assert.ok(loadHit(loads,a,b)<1)
  assert.ok(shipHullHit(a,b,ship))
  assert.equal(loadHit(loads,{...a,y:y+2},{...b,y:y+2}),Infinity)
  const at=q=>({deck:{...q,y:y+.05,id:'e:1',hull,hunt}})
  assert.equal(visible({},at(a),at(b)),false)
  for(const {path} of crew)for(const q of path)assert.ok(loadHit(loads,q,q)===Infinity)
 }
})

test('each prize builds its cover in the existing oak and iron batches',async()=>{
 const {Mason}=await import('../src/portsMason.js')
 const {prizeCargo}=await import('../src/prizeCargo.js')
 const {MeshStandardMaterial}=await import('three')
 const palette={oak:new MeshStandardMaterial(),brass:new MeshStandardMaterial()}
 for(const hunt of Object.values(legendSlots)){
  const hull=huntById.get(hunt).hull,m=new Mason()
  prizeCargo(m,{hunt,hull,pale:hunt==='night'})
  const root=m.finish(palette)
  assert.ok(root.children.length&&root.children.length<=2,hunt)
  for(const o of root.children){
   assert.ok(Object.values(palette).includes(o.material))
   o.geometry.computeBoundingBox()
   assert.ok(Number.isFinite(o.geometry.boundingBox.max.y))
   o.geometry.dispose()
  }
 }
})
