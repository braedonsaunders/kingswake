import test from 'node:test'
import assert from 'node:assert/strict'
import {anchorCivic,anchorSeats,hillMill} from '../shared/anchorWards.js'
import {otherCivic} from '../shared/otherWards.js'
import {lotById} from '../shared/lots.js'
import {Mason,pigments} from '../src/portsMason.js'
import {drawCivic,landmark} from '../src/lots/civic.js'

test('Ward fittings and silhouettes use the port materials at both distances',()=>{
 const {palette}=pigments()
 function check(b,label){
  for(const [key,batch] of Object.entries(b.batches)){
   assert.ok(palette[key],label+' '+key)
   const g=batch.geometry()
   for(const a of Object.values(g.attributes))assert.ok(a.array.every(Number.isFinite),label+' '+key)
   g.dispose()
  }
 }
 const seen=new Set()
 for(const o of [...anchorCivic,...otherCivic]){
  const name=o.city+' '+o.kind
  if(seen.has(name))continue
  seen.add(name)
  const b=new Mason()
  for(const stage of [0,1])drawCivic(b,o,stage)
  drawCivic(b,{...o,kind:'lamp',flag:true},1)
  check(b,name)
 }
 for(const id of [...anchorSeats.map(s=>s.hall),hillMill])for(const near of [false,true]){
  const q=lotById(id),b=new Mason()
  assert.ok(q?.seat||q?.kind==='mill',id)
  landmark(b,q,near)
  check(b,id)
 }
})
