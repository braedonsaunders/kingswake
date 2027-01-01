import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {sew} from '../src/tailorWorker.js'
import {together,tall,wide,garments} from '../src/kinds.js'
import {wicker} from '../src/wicker.js'
import {propDistance} from '../src/props.js'
import {doorOf,returning,stepInside} from '../src/streetDoors.js'

test('far cuts keep the joint and dye data and only use vertices of the original garment',async t=>{
 t.mock.method(globalThis,'fetch',async path=>new Response(readFileSync(new URL('../public'+path,import.meta.url))))
 for(const trade of ['guard','docker','maid','elder']){
  const job=together(trade,0)
  job.wear=job.wear.map(n=>[n,Object.keys(garments).indexOf(n)+2,{kind:garments[n].kind,tall:tall.has(n),wide:wide.has(n)}])
  const r=await sew(job),[,,street,far]=r.levels,points=new Set(street)
  assert.ok(far.length<street.length*.6&&far.length>0)
  assert.ok(far.every(i=>points.has(i)&&i<r.count))
  assert.equal(r.skinWeight.length,r.part.length)
 }
})

test('a basket at the far end of the lane keeps its height, handle and outline',()=>{
 const near=wicker(),far=wicker({distant:true})
 assert.ok(far.index.count<near.index.count*.25)
 for(const g of [near,far])g.computeBoundingBox()
 for(const side of ['min','max'])assert.ok(far.boundingBox[side].distanceTo(near.boundingBox[side])<.025)
})

test('small stock keeps the old close distances, with strictly increasing levels',()=>{
 for(const fine of [.72,1,1.7])for(let r=.01;r<10;r*=1.08){
  const [a,b,c]=[0,1,2].map(i=>propDistance(r,fine,i))
  assert.ok(a>0&&b>a&&c>b)
  assert.ok(a>=Math.min(9,r/fine/.06)-1e-6)
  assert.ok(b>=Math.min(17,r/fine/Math.sqrt(.00022))-1e-6)
 }
})

test('an open house keeps the visitor through the swing after they step inside',()=>{
 const lot={type:'house',inside:true,dwelling:true,seed:13,x:7,z:9,d:4,a:0}
 const door=doorOf({port:{id:'crown'},lots:[lot]},{home:{points:[[7,11.75]]}})
 const visits=new Map([[door.seed,0]])
 stepInside(visits,.6)
 assert.ok(visits.get(13)>2.1&&visits.get(13)<3.1)
 stepInside(visits,.2)
 assert.equal(visits.size,0)
})

test('a returning resident opens the right door, leaves it to someone answering, and lets it shut',()=>{
 const d={port:{id:'crown'},lots:[1,2].map(seed=>({type:'house',seed,x:7,z:seed*9,d:4,a:0}))}
 const q={home:{points:[[7,20.75]]}},door=doorOf(d,q)
 assert.equal(door.seed,2)
 let angle=0
 const visits=new Map([[2,.25]]),turn=v=>angle=v,fx={homes:new Map([[2,turn]])}
 returning(fx,visits,null,.2)
 assert.equal(angle,.71)
 returning(fx,visits,turn,.1)
 assert.equal(fx.moving.size,0)
 returning(fx,visits,null,.2)
 visits.clear()
 returning(fx,visits,null,.1)
 assert.ok(angle>0&&angle<.71)
 for(let i=0;i<50;i++)returning(fx,visits,null,.1)
 assert.equal(angle,0)
 assert.equal(fx.moving.size,0)
})
