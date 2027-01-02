import test from 'node:test'
import assert from 'node:assert/strict'
import {legendSlots} from '../shared/legendParts.js'
import {huntById} from '../shared/patrols.js'
import {hullPlan,loadHit,deckLoads,shipHullHit} from '../shared/hullDeck.js'
import {chartDeck} from '../shared/deckChart.js'
import {watches,gunDivisions,gunDetail} from '../shared/shipLife.js'
import {visible} from '../server/combat.js'

const workingDecks=[...Object.values(legendSlots),'gold','toll']
for(const hunt of workingDecks)test(hunt+' leaves both rails and the colours reachable but stops blows through its cargo',()=>{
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
 for(const {kind,x,z,w,y,h} of loads){
  assert.equal(!!plain.free(x,z,y),kind!=='treasury'&&kind!=='vault')
  assert.ok(!p.free(x,z,y))
  const a={x:x-w-.33,z,y:y+1},b={...a,x:x+w+.33}
  assert.ok(loadHit(loads,a,b)<1)
  assert.ok(shipHullHit(a,b,ship))
  assert.ok(loadHit(loads,{...a,y:y+h-.02},{...b,y:y+h-.02})<1)
  assert.equal(loadHit(loads,{...a,y:y+h+.02},{...b,y:y+h+.02}),Infinity)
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
 for(const hunt of workingDecks){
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

test('the gun crews on the Debt leave room for the seizures throughout drill and reload',()=>{
 const s={hunt:'assize',hull:'dreadnought',id:-1}
 const loads=deckLoads(s).map(p=>({...p,w:p.w+.3,d:p.d+.3}))
 for(const p of gunDivisions())for(const fight of [true,false]){
  for(let t=0;t<26;t+=.5){
   s.ready={left:26,right:26}
   const q=gunDetail(p,t,s,{fight,load:26},[])
   assert.equal(loadHit(loads,q,q),Infinity,p.role+' '+p.i)
  }
 }
})

test('the pay hoist rides the roll and Martha lowers the bar during her warning',async()=>{
 const {Mason}=await import('../src/portsMason.js')
 const {lines}=await import('../src/shipLines.js')
 const {customsGear}=await import('../src/customsGear.js')
 const {Group,MeshStandardMaterial}=await import('three')
 const palette=Object.fromEntries(['oak','brass','canvas','hemp'].map(key=>[key,new MeshStandardMaterial()]))
 for(const hunt of ['gold','toll']){
  const s={hunt,hull:huntById.get(hunt).hull,id:-2,fit:{},hp:45,sail:1}
  const root=new Group(),b=new Mason()
  const move=customsGear(b,null,lines(s),s,root,palette,[])
  assert.equal(customsGear(b,null,lines(s),{...s,post:1},root,palette,[]),undefined)
  const gear=root.children[0]
  move(s,1,15)
  const before=gear.rotation.z
  s.warned=5
  root.rotation.z=.05
  move(s,2,15)
  assert.notEqual(before,gear.rotation.z)
  if(hunt==='gold'){
   assert.ok(gear.visible&&gear.children.some(m=>m.material===palette.canvas))
   move(s,3,500)
   assert.ok(!gear.visible)
  }else{
   assert.ok(Math.abs(gear.rotation.z)<.08)
   move(s,7,15)
   assert.ok(gear.rotation.z>.8)
  }
  for(const m of b.finish(palette).children){
   m.geometry.computeBoundingBox()
   assert.ok(Number.isFinite(m.geometry.boundingBox.max.y))
   m.geometry.dispose()
  }
 }
})
