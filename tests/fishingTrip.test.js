import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {whereIs} from '../shared/holds.js'
import {duration,castOff} from '../shared/fishingTrip.js'
import {industryTown,run} from './industryTown.mjs'
test('the first fisher rows to deep water, angles and brings back a catch across a save',()=>{
 const world=new World(),p=world.add('row','Joel')
 const {h,d,yard,order}=industryTown(world,p)
 const b=yard('fishery')
 run(world,2)
 order('assign',{id:d.folk[0].id,to:b.id})
 b.makes='fish'
 assert(run(world,350,()=>d.folk.some(q=>q.a==='skiff')),'stage '+b.stage)
 const q=d.folk.find(q=>q.cast)
 assert(q)
 const row=whereIs(q,q.at+6),deep=whereIs(q,q.at+19),end=whereIs(q,q.at+duration)
 assert(row.row&&!row.angling)
 assert(deep.angling&&!deep.row)
 assert(Math.hypot(deep.x-q.x,deep.z-q.z)>9)
 assert.equal(end.x,q.x);assert.equal(end.z,q.z)
 for(let t=1;t<duration;t+=.2){
  const pos=whereIs(q,q.at+t)
  assert(world.atlas.height(pos.bx,pos.bz)<-.38)
 }
 const lake=new World(JSON.parse(JSON.stringify(world.save())),()=>{}),D=lake.w.province.hearths[h.id]
 const n=D.stock.fish
 run(lake,17)
 assert.equal(D.folk.find(o=>o.id===q.id).a,'skiff')
 assert.equal(D.stock.fish,n)
 assert(run(lake,150,()=>D.stock.fish===n+2))
 assert.equal(castOff(b.stage,world.atlas,()=>false),null)
 assert.equal(castOff(b.stage,{height:()=>0},()=>true),null)
})
