import test from 'node:test'
import assert from 'node:assert/strict'
import {loadAtlas} from '../server/atlas.js'
import {district} from '../shared/streets.js'
import {Mason} from '../src/portsMason.js'
import {crew} from '../src/peoples/index.js'
import {lanes} from '../src/portsLanes.js'
import {streetCraft,outfalls} from '../src/portsCraft.js'

const atlas=loadAtlas()
for(const id of ['ash','west','kiln','tarn','rook']){
 test(id+' · street work leaves the walking line and doorways clear',()=>{
  const port=atlas.ports.find(o=>o.id===id),d=district(atlas,port)
  const b=new Mason(),who=crew(d)
  for(const p of d.lots.filter(p=>p.type==='house'||p.type==='garland')){
   const m=b.at(p.x,p.y,p.z,p.a)
   const [,l]=who(p)
   m.style=l.style
   if(p.type==='garland')lanes(m,p,l,1)
   else streetCraft(m,p,l)
  }
  if(id==='ash'){
   const court=d.decks.find(p=>p.type==='court')
   outfalls(b.at(court.x,court.y,court.z),court)
  }
  let tris=0
  for(const [key,batch] of Object.entries(b.batches)){
   tris+=batch.used/3
   for(let j=0;j<batch.count*11;j+=11){
    const [x,y,z]=batch.vertices.subarray(j,j+3),at=d.world(x,z)
    assert.ok(Number.isFinite(x+y+z))
    if(y>d.level(x,z)&&!d.blocked(at.x,at.z))assert.ok(y-d.level(x,z)>2.22,[key,x,y,z,d.level(x,z)].join(' '))
   }
  }
  assert.ok(tris>0&&tris<15000,String(tris))
 })
}
