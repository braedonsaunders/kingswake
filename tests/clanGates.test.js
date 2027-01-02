import {crew} from '../src/peoples/index.js'
import {district} from '../shared/streets.js'
import {World} from './sailors.js'
import {nearbyGrove} from '../shared/grove.js'
import {campPoint} from '../shared/combat.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Triangle,Vector3} from 'three'
import {Mason} from '../src/portsMason.js'
import {furnish} from '../src/outlawCamp.js'
import {seatGate,seatKinds} from '../src/clanGates.js'
import {companies} from '../shared/factions.js'
import {hideouts} from '../shared/marches.js'
import {blockedBy} from '../shared/outlaws.js'

// Dressings must never close the arch or cross the adit. Check the triangles,
// including beams that have both ends well outside the opening.
function clearOpening(b,opening,name){
 const tri=new Triangle()
 for(const g of Object.values(b.batches)){
  const mesh=g.geometry(),xyz=mesh.attributes.position
  assert.ok(xyz.count>0)
  for(const a of Object.values(mesh.attributes))assert.ok(a.array.every(Number.isFinite),name)
  for(let i=0;i<mesh.index.count;i+=3){
   tri.setFromAttributeAndIndices(xyz,mesh.index.getX(i),mesh.index.getX(i+1),mesh.index.getX(i+2))
   assert.ok(!opening.intersectsTriangle(tri),name)
  }
  mesh.dispose()
 }
}
test('The clan gates leave the centre of the walk clear after a change of colours',()=>{
 const opening=new Box3(new Vector3(-1.22,-1,-10),new Vector3(1.22,2.38,10))
 for(const owner of companies){
  const camp=hideouts.find(c=>c.id===owner.seat)
  assert.ok(seatKinds.has(camp.kind))
  const [,x,z]=camp.objects.find(o=>o[0]===(camp.kind==='mine'?'adit':'gate'))
  for(const f of companies){
   const b=new Mason()
   seatGate(b,camp.kind,f)
   clearOpening(b,opening,camp.name+' · '+f.name)
  }
  // The field gun blocks the Cinder Lodge centre line on purpose.
  if(camp.kind!=='depot')assert.equal(blockedBy(camp,x,z,1.5,false),undefined)
 }
})

test('The path to the gun is clear and trees still cover a flank',()=>{
 const {atlas}=new World(),camp=hideouts.find(c=>c.kind==='depot')
 const [,x]=camp.objects.find(o=>o[0]==='fieldgun')
 const p=campPoint(camp,x,30),c=Math.cos(camp.facing),s=Math.sin(camp.facing)
 let cover=0
 for(const o of nearbyGrove(atlas.source,p.x,p.z,16)){
  if(o.type!=='tree')continue
  const dx=o.x-p.x,dz=o.z-p.z
  if(Math.abs(s*dx+c*dz)>=10)continue
  assert.ok(Math.abs(c*dx-s*dz)>=2.2)
  cover++
 }
 assert.ok(cover>0)
})

test('Neither the hanging cups nor the bell floats crowd the great doors',()=>{
 const {atlas}=new World()
 for(const id of ['veil','white']){
  const town=district(atlas,atlas.ports.find(p=>p.id===id))
  const hall=town.lots.find(o=>o.type==='monument'),[builder,livery]=crew(town)(hall)
  const b=new Mason(),{x,Z}=town.great
  b.style=livery.style
  for(const stage of [0,1,2])builder.monument(b,hall,livery,stage)
  clearOpening(b,new Box3(new Vector3(x-1.33,.15,Z-.2),new Vector3(x+1.33,2.6,Z+3)),id)
 }
})

test('Red Sluice flies the toll colours outside the jetty walk',()=>{
 const {kind,faction}=hideouts.find(c=>c.kind==='mouth')
 const b=new Mason()
 Array.from(furnish(b,{kind,faction,objects:[['jetty',0,0]]},()=>0,null,undefined,null,0))
 assert.ok(b.batches.canvas)
 clearOpening(b,new Box3(new Vector3(6.85,.52,-1.2),new Vector3(7.55,2.89,1.2)),'jetty')
})
