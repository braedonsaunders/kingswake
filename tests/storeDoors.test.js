import {few} from './few.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {sites,toWorld,siteBlocked} from '../shared/sites.js'
import {from} from '../shared/plan.js'
import {buildingSpec} from '../shared/settle/kit.js'

const stores=sites.flatMap(s=>s.solids.filter(o=>o.lock).map(o=>({s,o,b:o._b,sp:buildingSpec(o._b)})))
const spot=({s,b,sp},z)=>{s.seat?.();const q=from(b,0,z===undefined?0:sp.d/2+z);return {...toWorld(s,q.x,q.z),y:s.y+(b._y||0)+.08}}
const run=(w,secs)=>{for(let i=0;i<secs*10;i++)w.tick(.1)}
const stand=(p,q)=>{p.travel={...q,yaw:0,pitch:0,steps:0};p.district=''}
function lake(time){const w=new World(),p=w.add('ada','Ada');w.w.time=time;return {w,p,book:w.w.province.sites}}
test('every village store has one door that locks for the night and opens in the morning',{skip:few(2)},()=>{
 assert.ok(stores.length>8)
 const {w,book}=lake(1600),day=lake(600);run(w,1.2);run(day.w,1.2)
 for(const one of stores){const q=spot(one,-.1);assert.ok(siteBlocked(q.x,q.y,q.z,book),one.s.id);assert.ok(!siteBlocked(q.x,q.y,q.z,day.book),one.s.id)}
 w.w.time=2400+81;run(w,1.2)
 for(const one of stores){const q=spot(one,-.1);assert.ok(!siteBlocked(q.x,q.y,q.z,book),one.s.id)}
})
test('a locked store takes four blows, is a crime, and stays open until morning',{skip:few(2)},()=>{
 const {w,p,book}=lake(1600),one=stores[0],q=spot(one,.8),key=one.s.id+'.'+one.b.id
 stand(p,q);run(w,1.2);assert.ok(book.shut)
 stand(p,spot(one,.35));run(w,3);assert.ok(!book.forced[key]);stand(p,q)
 for(let i=1;i<=4;i++){assert.ok(!book.forced?.[key]);w.action(p,{type:'site',site:one.s.id,mark:'door.'+one.b.id});run(w,.8)}
 assert.ok(book.forced[key]>w.w.time+600);assert.equal(p.justice.charge,'burglary')
 const d=spot(one,-.1);assert.ok(!siteBlocked(d.x,d.y,d.z,book))
 const other=stores[1],e=spot(other,-.1);assert.ok(siteBlocked(e.x,e.y,e.z,book))
})
test('nobody is ever locked in',{skip:few(2)},()=>{
 const {w,p,book}=lake(1476),one=stores[0],d=spot(one,-.1);stand(p,spot(one))
 run(w,40);assert.ok(book.shut);assert.ok(!siteBlocked(d.x,d.y,d.z,book))
 stand(p,spot(one,14));run(w,27);assert.ok(siteBlocked(d.x,d.y,d.z,book))
})
