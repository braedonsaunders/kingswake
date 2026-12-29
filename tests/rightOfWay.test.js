import {test} from 'node:test'
import assert from 'node:assert/strict'
import {giveWay,groups} from '../server/rightOfWay.js'
import {craft} from '../shared/traffic.js'
import {defaults} from '../shared/navy.js'
const s={hull:'frigate',hp:500,fit:defaults,active:true,x:0,z:0,yaw:0,anchor:true,id:1}
const pair=[{...s,x:-6},{...s,id:-5,x:6}]
const sea={height:()=>-10,water:()=>true}
for(const ships of [[s],pair])for(const c of [craft.skiff,craft.yawl,craft.trader]){
 test(c.name+' rounds '+(ships.length>1?'a boarding pair':'an anchored frigate')+' then returns to the timetable',()=>{
  let q,away=0
  const blocks=groups(ships)
  assert.equal(blocks.length,1)
  for(let z=100;z>-260;z-=c.v*.1){
   const home={x:0,z,yaw:0,speed:c.v}
   q=giveWay(sea,c,home,q,blocks,.1)
   const p=q||home
   away=Math.max(away,Math.abs(p.x))
   assert(Math.hypot(p.x,p.z)>blocks[0].r+c.L/2)
  }
  assert(away>blocks[0].r)
  assert.equal(q,undefined)
 })
}
test('waits short of a boarding instead of running aground or crossing between hulls',()=>{
 const blocked={height:()=>-.1,water:()=>true},blocks=groups(pair)
 let q
 for(let i=0;i<450;i++)q=giveWay(blocked,craft.yawl,{x:0,z:68-i*.35,speed:3.5,yaw:0},q,blocks,.1)
 assert.equal(q.speed,0)
 assert(q.z>blocks[0].r)
})
