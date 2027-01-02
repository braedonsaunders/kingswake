import test from 'node:test'
import assert from 'node:assert/strict'
import {Sound} from '../src/audio.js'
import {World} from './sailors.js'
import {give} from '../server/goods.js'
import {district} from '../shared/streets.js'
import {shopPoint} from '../shared/shops.js'

test('one recorded handful per pouch, muffled through the cloth and under a voice',()=>{
 const at={x:4,y:3,z:7},heard=[]
 const s={ear:at,emit:(k,o)=>heard.push({k,...o})}
 for(const k of ['coinPouch','pursePouch','captainPouch']){
  const listen=gift=>{
   heard.length=0
   Sound.prototype.pouch.call(s,k,gift,at)
   assert.equal(heard.filter(o=>o.k==='coin').length,1)
   assert.ok(heard.every(o=>o.at===at))
   return heard.find(o=>o.k==='coin').v
  }
  s.talking=false
  const full=listen(false)
  assert.ok(listen(true)<full)
  s.talking=true
  assert.ok(listen(false)<full*.5)
 }
 heard.length=0
 Sound.prototype.pouch.call(s,'coinPouch',false,{...at,x:45})
 assert.equal(heard.length,0)
})

test('only settled money rings at the grille, with no duplicate in the receipt',()=>{
 const events=[],world=new World(null,e=>events.push(e)),p=world.add('a','Rowan')
 world.w.time=630
 const d=district(world.atlas,world.atlas.ports.find(o=>o.id==='crown'))
 const l=d.shops.find(o=>o.shop.bank),s=l.shop,c=s.counters[0]
 const visit=dz=>{const q=shopPoint(l,c.x,c.z+dz);return d.world(q.x,q.z)}
 p.district='crown';p.travel={...visit(1.48),y:l.y,yaw:d.yaw-l.a,pitch:0,steps:0}
 p.gold=1;give(p,{silverBar:1})
 events.length=0
 const deposit=k=>world.action(p,{type:'shop',op:'deposit',id:s.id,role:c.role,k,lots:1})
 deposit('gold');deposit('silverBar');deposit('silverBar')
 const hits=events.filter(o=>o.sound)
 assert.deepEqual(hits.map(o=>o.sound),['coin','metal'])
 for(const hit of hits)assert.deepEqual(hit.at,{...visit(0),y:l.y+1})
})
