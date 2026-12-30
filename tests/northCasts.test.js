import test from 'node:test'
import assert from 'node:assert/strict'
import {NORTH_CASTS,NORTH_CAST_BY_ID} from '../shared/settle/northCasts.js'

const {atan2,hypot,abs,PI}=Math

function angleDiff(a,b){
 let d=(a-b+PI)%(2*PI)
 if(d<0)d+=2*PI
 return abs(d-PI)
}

test('NORTH_CASTS covers all five northern/eastern landmarks with pure, smooth, walk-facing poses',()=>{
 const expected=['escarpment-signal-tower','snow-plough-depot','mile-zero-quarry','veuve-flagmans-trestle','highway-69-toll-arch']
 for(const id of expected){
  assert.ok(NORTH_CAST_BY_ID.has(id),`missing cast ${id}`)
 }
 for(const c of NORTH_CASTS){
  assert.ok(c.people.length>=1,`${c.id} has people`)
  for(const p of c.people){
   assert.ok(p.id&&p.name&&p.as&&p.role,`${c.id}.${p.id} metadata complete`)
   // Off-duty at 02:00 (t=2000 -> hour ~2.2) and on-duty at midday (t=580 -> hour 12.0)
   const nightPose=c.pose(p,2000,{})
   assert.equal(nightPose,false,`${c.id}.${p.id} should be off-duty indoors at night`)
   const noonA=c.pose(p,580,{})
   const noonB=c.pose(p,580,{})
   assert.deepEqual(noonA,noonB,`${c.id}.${p.id} pose must be pure and deterministic`)
   assert.ok(noonA&&Number.isFinite(noonA.x)&&Number.isFinite(noonA.z),`${c.id}.${p.id} active at noon`)

   // Walk full 24h day at 1-tick resolution: verify zero teleports and walkers face direction of travel!
   let prev=null
   for(let t=0;t<2400;t++){
    const cur=c.pose(p,t,{})
    if(prev&&cur){
     const dx=cur.x-prev.x,dz=cur.z-prev.z,step=hypot(dx,dz)
     assert.ok(step<=2.15,`${c.id}.${p.id} jumped ${step.toFixed(2)} m at t=${t}`)
     if(cur.clip==='walk'&&step>.2){
      const moveA=atan2(dx,dz)
      assert.ok(angleDiff(cur.a,moveA)<.25,`${c.id}.${p.id} walked facing away at t=${t}`)
     }
    }
    prev=cur
   }
  }
 }
})
