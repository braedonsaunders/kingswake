import test from 'node:test'
import assert from 'node:assert/strict'
import {encounter} from './prizeFixture.mjs'
import {defeat} from '../server/navy.js'
import {shipParts,rigged,ownsPart} from '../shared/seaPrizes.js'
import {huntById} from '../shared/patrols.js'
for(const id of ['toll','gold','gate','press','snip']){
 test(shipParts[id].name+' · earn aboard, fit and help the neighbouring ship',()=>{
  const {w,p,s,e,act}=encounter(id,{time:680,hull:'brig'})
  const guest=w.add('deck','Sally'),other=w.add('another','Roger')
  Object.assign(guest,{travel:null,mate:p.id,own:guest.ship,ship:s})
  Object.assign(other,{travel:null,atYard:false,shipless:false})
  const o=other.ship
  Object.assign(o,{x:s.x+42,z:s.z,active:true,kits:0,rig:12})
  s.kits=2
  act('fitting',{key:id})
  assert.ok(!rigged(s,id))
  defeat(w,e,s)
  assert.ok(rigged(s,id))
  assert.ok(rigged(guest.own,id))
  assert.ok(!ownsPart(other,id))
  if(huntById.get(id).stops){
   delete p.seaPrizes;delete s.relics
   assert.ok(ownsPart(p,id))
   act('fitting',{key:id})
   assert.ok(rigged(s,id))
  }
  act('fitting',{key:id})
  assert.ok(p.nextRelic[id]>w.w.time)
  if(id==='gold'){
   assert.equal(o.kits,1);assert.equal(s.kits,1)
   o.kits=0;act('fitting',{key:id});assert.equal(o.kits,0)
  }
  if(id==='toll')assert.equal(o.tollUntil,w.w.time+300)
  if(id==='gate')assert.equal(s.shroud,6)
  if(id==='press')assert.equal(o.drumUntil,w.w.time+2)
  if(id==='snip')assert.equal(o.rig,100)
 })
}
