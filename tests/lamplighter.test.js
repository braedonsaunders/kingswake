import test from 'node:test'
import assert from 'node:assert/strict'
import {loadAtlas} from '../server/atlas.js'
import {district} from '../shared/streets.js'
import {roundOf} from '../shared/lamplighter.js'
import {whereabouts,streetPlan} from '../shared/streetLife.js'
import {lightStreet,burning,burnLamps,lamplit} from '../src/lamplit.js'
import {perches} from '../src/cats.js'
import {notices} from '../shared/notices.js'
import {waypointAction} from '../server/waypoint.js'
import {attend} from '../shared/attend.js'
const atlas=loadAtlas(),towns=atlas.ports.map(p=>district(atlas,p))

test('each wick changes under the pole, once at dusk and once at dawn',()=>{
 for(const d of towns){
  const q=roundOf(d)
  assert.ok(q.legs.length>3,d.port.id)
  for(const start of [q.dusk,q.dawn]){
   const before=+(start===q.dawn)
   for(const l of q.legs){
    const t=start+l.at,{x,z}=l.glass
    lightStreet(d,t+.5);assert.equal(burning(x,z),before)
    const a=whereabouts(q,t+1.5),w=d.world(a.x,a.z)
    assert.equal(a.clip,'kindle')
    assert.ok(Math.hypot(w.x-x,w.z-z)<.5)
    lightStreet(d,t+2);assert.equal(burning(x,z),1-before)
   }
   let prev
   for(let t=start-q.out.length;t<start+q.legs.at(-1).at+6+(q.home?.length||0);t+=.065){
    const a=whereabouts(q,t)
    if(a){
     const w=d.world(a.x,a.z)
     assert.ok(!d.blocked(w.x,w.z),d.port.id)
     if(prev)assert.ok(Math.hypot(prev.x-a.x,prev.z-a.z)<.1)
    }
    prev=a
   }
  }
 }
 burnLamps(1,false);assert.equal(lamplit.value,0)
 burnLamps(0,false);assert.equal(lamplit.value,1)
})
test('every town has cats, a trade and a sailing. Board marks follow patrols',()=>{
 const w={time:718,province:{},fleet:{enemies:[]}},p={}
 for(const d of towns){
  const spots=perches(d)
  assert.ok(spots.length>=3)
  for(const c of spots){const w=d.world(c.land.x,c.land.z);assert.equal(d.blocked(w.x,w.z),false)}
  const {jobs,trade,steamer}=notices(w,d.port.id,d.port)
  assert.ok(trade&&steamer&&jobs.length>=3)
  for(const q of jobs){
   waypointAction({w,atlas},p,{...q,op:'set'})
   assert.equal(p.waypoint.name,q.name)
   assert.equal(p.waypoint.track,q.track)
  }
 }
})
test('the caulker works at the planked part of the slip',()=>{
 const d=towns.find(d=>d.port.id==='drift'),seq=streetPlan(d)
 let n;do n=seq.next();while(!n.done)
 const q=n.value.list.find(o=>o.kind==='wright'),p=whereabouts(q,725)
 assert.equal(p.clip,'caulk')
 const w=d.world(p.x,p.z);assert.ok(!d.blocked(w.x,w.z))
 assert.equal(d.level(p.x,p.z),d.front.list.find(o=>o.kind==='slipway').foot)
 assert.equal(whereabouts(q,1840),null)
})
test('weather changes never start a return trip from a building still ahead',()=>{
 for(const d of towns){
  const last=[]
  for(let t=0;t<2400;t+=.5){
   attend(d,t)
   d.npc.forEach(({x,z},i)=>{
    if(last[i])assert.ok(Math.hypot(x-last[i].x,z-last[i].z)<1.151,d.port.id+' at '+t)
    last[i]={x,z}
   })
  }
 }
})
test('the grinder has a wheel and no upright sword above the paving',()=>{
 const d=towns.find(t=>t.port.id==='west'),plan=streetPlan(d)
 let row;do row=plan.next();while(!row.done)
 const goods=row.value.goods.map(g=>g[0])
 assert.ok(goods.includes('grindstone'))
 assert.ok(!goods.includes('sword'))
})
