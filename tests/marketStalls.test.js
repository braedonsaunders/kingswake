import test from 'node:test'
import assert from 'node:assert/strict'
import {loadAtlas} from '../server/atlas.js'
import {survey} from '../server/citizens.js'
import {whereabouts} from '../shared/streetLife.js'
import {district} from '../shared/streets.js'
import {vendorsOf} from '../shared/citizens.js'
import {atPost} from '../shared/attend.js'
import {walled} from '../shared/sightline.js'
import {rounds,way} from '../shared/rounds.js'

const atlas=loadAtlas()

test('each market table has a keeper in trading hours and a reachable place to buy',()=>{
 for(const port of atlas.ports){
  const d=district(atlas,port),vendors=vendorsOf(d),{map}=rounds(d)
  for(const l of d.lots){
   if(l.type!=='stall'&&l.type!=='fishbench')continue
   const where=port.id+' '+l.x+','+l.z
   assert.equal(vendors.filter(v=>v===l&&atPost(v,810)).length,1,where)
   assert.ok(!atPost(l,1800),where)
   const c=Math.cos(l.a),s=Math.sin(l.a)
   // Shop from the front, either side of centre. Test the
   // height too, since a bench can stand part way up a flight.
   assert.ok([0,-.65,.65,-1.05,1.05].some(u=>{
    const x=l.x+c*u+s*1.95,z=l.z-s*u+c*1.95,p=d.world(x,z)
    return !d.blocked(p.x,p.z)&&!walled(d,p,d.world(l.x,l.z))&&Math.abs(d.level(x,z)-l.y)<1.2&&way(map,{x:0,z:d.tip-5},{x,z})
   }),where)
  }
 }
})

test('adding the market sellers keeps the old witness keys for the fare guard and bank',()=>{
 const d=district(atlas,atlas.ports.find(p=>p.id==='crown')),v=vendorsOf(d)
 assert.equal(v[1].local,true)
 assert.equal(v[2].type,'stall')
 assert.equal(v[18].fare,true)
 assert.equal(v[20].bankGuard,true)
 assert.ok(v.slice(21).every(q=>q.type==='stall'))
})

test('fish row buyers face their own bench and leave the walk and the counter open',()=>{
 const d=district(atlas,atlas.ports.find(p=>p.id==='saint'))
 const buyers=survey(d,true).plan.list.filter(q=>q.scene==='fish row')
 const pairs=new Set()
 for(const b of d.lots.filter(l=>l.type==='fishbench')){
  const pair=buyers.filter(q=>q.x*b.x>0&&Math.abs(q.z-b.z)<2)
  assert.equal(pair.length,2)
  pairs.add(pair.map(q=>q.as).join('/'))
  const front=b.x+Math.sin(b.a)*1.95
  for(const q of pair){
   const {x,z,a}=whereabouts(q,810)
   assert.ok(Math.abs(x)>1.5)
   assert.ok(Math.hypot(x-front,z-b.z)>.7)
   assert.ok(-Math.sin(a)*(b.x-x)-Math.cos(a)*(b.z-z)>0)
  }
 }
 assert.equal(pairs.size,8)
})
