import test from 'node:test'
import assert from 'node:assert/strict'
import {sites,siteById,siteBlocked,siteFloor,toWorld} from '../shared/sites.js'
import {personAt} from '../shared/settle/kit.js'
import {loadAtlas} from '../server/atlas.js'

loadAtlas()
const {hypot}=Math
const built=sites.filter(s=>s.settle?.props?.some(p=>p.custom))

test('the bandstand at Harrow Cove stops a walker, and its steps lead up to the floor',()=>{
 const s=siteById.get('harrow-cove'),pr=s.settle.props.find(p=>p.id==='bandstand'),ground=s.y+s._ground(pr.x,pr.z)
 const at=(x,z)=>toWorld(s,pr.x+x,pr.z+z)
 for(const [x,z] of [[2.5,0],[-2.5,0],[0,-2.5],[1.8,1.8]]){const q=at(x,z);assert.ok(siteBlocked(q.x,ground,q.z,{}),'solid at '+x+' '+z)}
 let y=ground
 for(let z=4;z>=-1.5;z-=.1){
  const q=at(0,z),f=siteFloor(q.x,q.z,y),h=Math.max(ground,f)
  assert.ok(h-y<.4,'a step of '+(h-y)+' at '+z);y=h
  assert.ok(!siteBlocked(q.x,y,q.z,{}),'open at '+z)
 }
 assert.ok(y-ground>1.25,'on the floor')
 for(const z of [-1.7,-2.1]){const q=at(0,z);assert.ok(siteBlocked(q.x,y,q.z,{}),'the rail holds')}
})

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
