// Nobody in a town walks through what somebody has built there.
import test from 'node:test'
import assert from 'node:assert/strict'
import {footpaths} from '../server/footpaths.js'
import {structureCollision,inside} from '../shared/rules.js'
import {at} from '../shared/foundation.js'
import {homes} from '../shared/homes.js'
import {whereIs,DAY,lengthOf} from '../shared/holds.js'
const {floor}=Math,random=Math.random
// The town takes a copy of Math.random on import. Seed that copy too,
// or the people take different walks every time this test runs.
let seed=1229
Math.random=()=>{seed=Math.imul(seed^seed>>>15,2246822519)+0x9e3779b9|0;return ((seed^seed>>>13)>>>0)/4294967296}
const {crowded,watch}=await import('./clipping.mjs')
test.beforeEach(()=>{seed=1229})
test.after(()=>{Math.random=random})
test('forty people in a crowded town keep out of walls, posts and furniture',()=>{
 const t=crowded(2),day=floor(t.world.w.time/DAY)*DAY
 t.world.w.time=day+2300;const a=watch(t,260);assert.equal(a.in,0,JSON.stringify(a.by))
 t.world.w.time=day+DAY+1360;const b=watch(t,320);assert.equal(b.in,0,JSON.stringify(b.by));assert.ok(a.n+b.n>40000)
 assert.ok(t.d.folk.some(q=>q.a==='sleep'),'nobody found the way to bed')
})
test('into a house is through its door, to the far corner and out again',()=>{
 const t=crowded(1),f=footpaths(t.chart,t.v,{x:t.h.x,z:t.h.z,wear:{}});let n=0
 for(const b of t.v.builds.filter(b=>['cabin','cottage','smithy','tavern'].includes(b.kind)&&!b.ladder)){
  const p=homes[b.kind],to=at(b,0,p.d/2-p.wall-.5),way=f.way({x:t.h.x+3.4,z:t.h.z+3.4},to);if(!way)continue
  n++;let crossed=0;for(let k=2;k<way.length;k+=2)for(let i=0;i<=40;i++){
   const x=way[k-2]+(way[k]-way[k-2])*i/40,z=way[k-1]+(way[k+1]-way[k-1])*i/40
   assert.ok(!t.v.builds.some(o=>structureCollision(o,{x,y:Math.max(o.y,t.chart.height(x,z)),z},0)),b.kind+' '+[x,z]);if(inside(b,{x,z},-.05))crossed++
  }
  assert.ok(crossed>3,'never went in')
 }
 assert.ok(n>5,'only '+n+' houses can be entered')
})
for(const [place,x,z] of [['shore',-18350,2231],['raised forge',-18357,2327]])test('something new on the way is gone round, and whoever stood there steps aside · '+place,()=>{
 // The same town every time: who is about decides how many have to step out of the way.
 const t=crowded(3,42,x,z),{world,d}=t;world.w.time=floor(world.w.time/DAY)*DAY+2340;watch(t,30)
 let q,o={};for(let i=0;i<900&&!q;i++){watch(t,.2);q=d.folk.find(q=>q.p&&lengthOf(q.p)>14&&whereIs(q,world.w.time,o).walking&&(world.w.time-q.at)*q.v<3)}
 assert.ok(q);const p=q.p,k=p.length>4?2:0,b={id:++world.w.serial,kind:'wall',x:Math.round((p[k]+p[k+2])/2),z:Math.round((p[k+1]+p[k+3])/2),r:0,done:true,count:6,total:6,paid:{},cost:{stone:3}};b.y=world.atlas.height(b.x,b.z)
 // How long that takes depends on who stood there. That it is over soon does not.
 t.v.builds.push(b);watch(t,10);const r=watch(t,30)
 assert.equal(r.list.filter(l=>l.b===b.id).length,0,JSON.stringify(r.by));assert.ok(r.in<12,JSON.stringify(r.by))
})
