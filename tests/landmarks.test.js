import test from 'node:test'
import assert from 'node:assert/strict'
import {sites,siteBlocked,toWorld} from '../shared/sites.js'
import {personAt} from '../shared/settle/kit.js'
import {loadAtlas} from '../server/atlas.js'

loadAtlas()
const {hypot}=Math
const built=sites.filter(s=>s.settle?.props?.some(p=>p.custom))

// Leaning on a rail or brushing past a cart is fine. The middle of the body is what must stay out.
const inside=(o,q)=>{
 const dx=q.x-o.x,dz=q.z-o.z;if(o.r)return hypot(dx,dz)<o.r
 const c=Math.cos(o.a||0),n=Math.sin(o.a||0)
 return Math.abs(dx*c-dz*n)<o.w/2&&Math.abs(dx*n+dz*c)<o.d/2
}
test('nobody stands and nothing is hidden inside a landmark',()=>{
 for(const s of built)for(const p of s.settle.people||[])for(let t=0;t<2400;t+=100){
  const q=personAt(s,p,t);if(!q||q.asleep||q.gone)continue
  const w=toWorld(s,q.x,q.z);assert.ok(!s.solids.some(o=>o._on&&siteBlocked(w.x,s.y+q.y,w.z,{})&&inside(o,q)),s.id+' '+p.id+' at '+t)
 }
 for(const s of built)for(const m of s.marks){const w=toWorld(s,m.x,m.z);assert.ok(m._b||!siteBlocked(w.x,s.y+m.y,w.z,{})||m.reach>1.6,s.id+' '+m.id)}
})
