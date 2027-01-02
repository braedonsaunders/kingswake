import test from 'node:test'
import assert from 'node:assert/strict'
import {anchorCivic,anchorSeats,hillMill} from '../shared/anchorWards.js'
import {otherCivic,otherHalls} from '../shared/otherWards.js'
import {lotById} from '../shared/lots.js'
import {profile} from '../src/lots/kits/profile.js'
import {Mason,pigments} from '../src/portsMason.js'
import {drawCivic,landmark,highMarket,chapel} from '../src/lots/civic.js'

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
  if(o.kind==='stall'){
   check(b.fx.wares,name+' stock')
   check(b.fx.covers,name+' oilcloth')
  }
 }
 for(const id of [...anchorSeats.map(s=>s.hall),hillMill,highMarket,chapel,...otherHalls])for(const near of [false,true]){
  const q=lotById(id),b=new Mason()
  assert.ok(q?.seat||q?.kind===(id===chapel?'chapel':id===highMarket?'market':'mill'),id)
  landmark(b,q,near)
  check(b,id)
  if(id!==hillMill){
   let bottom=Infinity,peak=-Infinity
   for(const batch of Object.values(b.batches)){
    const g=batch.geometry()
    g.computeBoundingBox()
    bottom=Math.min(bottom,g.boundingBox.min.y)
    peak=Math.max(peak,g.boundingBox.max.y)
    g.dispose()
   }
   assert.ok(bottom>=profile(q).eave-.02,id+' enters the room')
   if(q.city==='crown')assert.ok(peak>34,id+' below the skyline')
  }
 }
})
