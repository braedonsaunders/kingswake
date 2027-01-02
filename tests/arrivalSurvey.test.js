import test from 'node:test'
import assert from 'node:assert/strict'
import {setImmediate as turn} from 'node:timers/promises'
import {buildStart,starts} from '../server/starts.js'
import {scouting} from '../server/prepare.js'
import {herds} from '../shared/wildlife.js'
import {district} from '../shared/streets.js'
import {survey as town} from '../server/citizens.js'
import {survey as hunt} from '../server/hunt.js'

test('a new game has the local wildlife survey ready before its first two players start ticking',async()=>{
 const world=buildStart(starts.get('july'),[{key:'a',name:'Rowan'},{key:'b',name:'Iris'}])
 const scout=scouting(world),now=world.w.time
 const {a,b}=world.people
 const cold=p=>{
  const keys=[]
  herds(world.atlas,p.travel.x,p.travel.z,588,key=>keys.push(key))
  return keys
 }
 assert.ok(cold(a).length)
 await Promise.all([scout([a]),scout([b])])
 for(const p of [a,b])assert.deepEqual(cold(p),[])
 assert.equal(world.w.time,now)
})

test('the packet walk and lamp rounds are ready for two arrivals at Powder Quay',async()=>{
 const world=buildStart(starts.get('powder'),[{key:'a',name:'Rowan'},{key:'b',name:'Iris'}])
 const scout=scouting(world),{a,b}=world.people
 await Promise.all([scout([a]),scout([b])])
 const d=district(world.atlas,world.atlas.ports.find(p=>p.id==='powder'))
 assert.ok(town(d).plan?.list.some(o=>o.kind==='lamps'))
})

test('an unexpected crossing surveys cold wildlife cells outside the combat tick',{timeout:15000},async t=>{
 const world=buildStart(starts.get('chapter6'),[{key:'a',name:'Rowan'},{key:'b',name:'Iris'}])
 world.scout=scouting(world)
 const party=Object.values(world.people).map(p=>({...p.travel,hp:100,id:p.id,x:26600,z:13260}))
 const cold=()=>{
  const keys=[]
  herds(world.atlas,26600,13260,492,k=>keys.push(k))
  return keys
 }
 const cells=cold()
 assert.ok(cells.length)
 hunt(world.marches,party)
 assert.deepEqual(cold(),cells)
 // No further movement or second request is needed to finish the work.
 while(world.marches.hunt.next)await turn(undefined,{signal:t.signal})
 assert.deepEqual(cold(),[])
})
