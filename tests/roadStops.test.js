import test from 'node:test'
import assert from 'node:assert/strict'
import {sites,roadStops,siteCleared,toLocal} from '../shared/sites.js'
import {posts,track,roadLines,isRoad} from '../shared/roads.js'
import {ends} from '../shared/haulage.js'
import {reserved} from '../shared/grove.js'
import {loadAtlas} from '../server/atlas.js'

const atlas=loadAtlas()

test('Every roadside stop gets a data-driven perpendicular entrance sign and verge sightlines',()=>{
 assert.ok(roadStops.length>=6,`expected >= 6 road stops, got ${roadStops.length}`)
 for(const rs of roadStops){
  const {name}=rs
  // Sign normal (sin(a), cos(a)) aligns with the road tangent so both approaches see it face-on.
  const align=Math.abs(Math.sin(rs.a)*rs.tx+Math.cos(rs.a)*rs.tz)
  assert.ok(align>.98,`${name} sign not perpendicular to road: align=${align.toFixed(3)}`)
  // Post stands off the road surface itself.
  assert.equal(track(rs.x,rs.z,.4),false,`${name} post stands inside roadbed`)
  // Both 25 m approach sightlines and the post spot are cleared of trees.
  const s=sites.find(o=>o.id===rs.id)
  for(const dir of [-1,1]){
   const ax=rs.rx+rs.tx*dir*22+rs.nx*4.5,az=rs.rz+rs.tz*dir*22+rs.nz*4.5
   assert.equal(siteCleared(ax,az),s,`${name} approach (${dir}) not cleared`)
  }
  assert.equal(reserved(atlas,rs.x,rs.z),true,`${name} sign post not reserved from trees`)
 }
})

test('No entrance sign stands in the lane it points to',()=>{
 for(const rs of roadStops){
  const s=sites.find(o=>o.id===rs.id),p=toLocal(s,rs.x,rs.z)
  for(const [ax,az,bx,bz,w] of s.dirt||[]){
   const u=bx-ax,v=bz-az,t=Math.max(0,Math.min(1,((p.x-ax)*u+(p.z-az)*v)/(u*u+v*v||1)))
   assert.ok(Math.hypot(p.x-ax-u*t,p.z-az-v*t)>w,`${rs.name}: the sign stands on the lane`)
  }
 }
})

test('surveyed roads carry no names and the posts point only to game destinations',()=>{
 for(const r of roadLines)if(isRoad(r)){
  assert.equal(r[0],null)
  assert.equal(r[1],null)
  assert.equal(r.name,undefined)
  assert.equal(r.label,undefined)
 }
 const destinations=new Set(ends.map(e=>e.name))
 assert.ok(posts.length>=3)
 for(const p of posts){
  assert.ok(p[2].length>=2)
  for(const [, ...names] of p[2])for(const [label,km] of names){
   assert.ok(destinations.has(label))
   assert.ok(typeof km==='number')
  }
  assert.equal(reserved(atlas,p[0],p[1]),true,'fork post not reserved from trees')
 }
})
