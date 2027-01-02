import test from 'node:test'
import assert from 'node:assert/strict'
import {buildStart,starts} from '../server/starts.js'
import {scouting} from '../server/prepare.js'
import {herds} from '../shared/wildlife.js'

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
