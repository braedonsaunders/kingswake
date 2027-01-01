// The gardens on either side of the great stair in all eighteen towns.
import test from 'node:test'
import assert from 'node:assert/strict'
import {loadAtlas} from '../server/atlas.js'
import {district} from '../shared/streets.js'
import {realmLand,walkable} from '../shared/lakeside.js'

const atlas=await loadAtlas(),towns=atlas.ports.map(port=>district(atlas,port))

test('Approaching before the survey loads leaves the same steps as arriving afterwards.',()=>{
 for(const id of ['oak','drift']){
  const ready=towns.find(t=>t.port.id===id)
  let loaded=false
  const early={...atlas,raw:(x,z)=>(loaded?atlas.raw:atlas.rawBeforeLaser)(x,z)}
  const d=district(early,ready.port),chart=realmLand(early)
  loaded=true
  const lanes=id==='oak'?[17.41,18.315,18.75,20]:[-17.055,-16.6]
  for(const lane of lanes){
   const point=i=>id==='oak'?[lane,-54+i*.05]:[41-i*.05,lane]
   const start=point(0),p={...d.world(...start),y:d.level(...start)}
   for(let i=1;i<=140;i++){
    const at=point(i),q=d.world(...at)
    assert.ok(walkable(chart,p,q.x,q.z,{builds:[]}),id+' blocked at '+at)
    assert.equal(d.level(...at),ready.level(...at),id+' changed height at '+at)
   }
  }
 }
})

test('The ice house path joins the stairs at Lungehold in both directions.',()=>{
 const chart=realmLand(atlas),d=towns.find(t=>t.port.id==='drift'),w={builds:[],felled:{}}
 for(const z of [-18,-17.055,-16.6,-15.2]){
  const p={...d.world(41,z),y:d.level(41,z)}
  for(const dir of [-1,1]){
   const start=dir===1?27:41
   for(let i=1;i<=280;i++){
    const x=start+dir*i*.05,q=d.world(x,z),last=p.y
    assert.ok(walkable(chart,p,q.x,q.z,w),`blocked at ${x}, ${z}`)
    assert.ok(Math.abs(p.y-last)<.4)
   }
  }
 }
 // A walker saved at the foot of the old wall can step onto the new stair.
 const p={...d.world(33.407,-17.055),y:1.47},q=d.world(33.34,-17.055)
 assert.ok(walkable(chart,p,q.x,q.z,w))
 assert.ok(p.y>3.7)
})

test('Two walkers returning from the grove can climb straight into Sylhaven market and walk back down.',()=>{
 const chart=realmLand(atlas),d=towns.find(t=>t.port.id==='oak'),w={builds:[]}
 for(const x of [17.4067,19.4379,19.8,21,22.6]){
  const p={...d.world(x,-54),y:d.level(x,-54)}
  for(const dir of [1,-1]){
   const start=dir===1?-54:-47
   for(let i=1;i<=140;i++){
    const z=start+dir*i*.05,q=d.world(x,z)
    assert.ok(walkable(chart,p,q.x,q.z,w),`blocked at ${x}, ${z}`)
   }
   assert.equal(p.y,dir===1?d.court:d.level(x,-54))
  }
 }
 // A journal saved at the old inside corner starts under the new steps.
 const p={...d.world(17.4067,-48.4067),y:4.27},q=d.world(17.4067,-48.36)
 assert.ok(walkable(chart,p,q.x,q.z,w))
 assert.ok(p.y>d.court-.2)
})

test('every great stair has a garden on both sides, and the stair itself stays clear',()=>{
 for(const d of towns){
  const gardens=d.lots.filter(l=>l.type==='terrace'),name=d.port?.id||d.id
  assert.ok(gardens.some(l=>l.f<0)&&gardens.some(l=>l.f>0),name)
  for(let z=d.back+4;z>d.high-3;z-=.4)for(const x of [-1,0,1]){const p=d.world(x,z);assert.ok(!d.blocked(p.x,p.z),`${name}: ${x},${z.toFixed(1)}`)}
 }
})

test('whoever sits on a garden wall can be walked up to',()=>{
 for(const d of towns)for(const l of d.lots.filter(l=>l.type==='terrace'))for(const q of l.perches){
  const p=d.world(q.x-l.f*.95,q.z);assert.ok(!d.blocked(p.x,p.z),`${d.port?.id}: ${q.x.toFixed(1)},${q.z.toFixed(1)}`)
  const rise=q.y-d.level(q.x-l.f*.95,q.z);assert.ok(rise>.2&&rise<.95,`${d.port?.id}: a seat ${rise.toFixed(2)} m up`)
 }
})
