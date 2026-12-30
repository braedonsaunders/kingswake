import {test} from 'node:test'
import assert from 'node:assert/strict'
import {giveWay,groups,pilotCourse} from '../server/rightOfWay.js'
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

const tern={x:0,z:0,yaw:0,speed:17,active:true,hull:'swift',fit:defaults,id:7,hp:155}
const hull={L:11,B:3},packet={key:'packet',L:12.6,B:3.3,speed:5,x:0,z:-108,yaw:Math.PI}
test('a pilot meets port to port and keeps the chosen side through a small change of bearing',()=>{
 const s={...tern}
 const meet=b=>pilotCourse(sea,s,hull,0,[b],1)
 assert.ok(meet(packet).turn>0)
 assert.ok(meet({...packet,x:7}).turn>0)
 assert.equal(meet({...packet,z:4}),undefined)
 assert.equal(meet({...packet,x:60}),undefined)
})
test('the pilot crosses astern of a boat coming from starboard and gives shoals room',()=>{
 const s={...tern},cross={...packet,x:28,yaw:-Math.PI/2,z:-95}
 assert.ok(pilotCourse(sea,s,hull,0,[cross],1).turn>0)
 const bank={height:x=>x>1?0:-10}
 assert.ok(pilotCourse(bank,s,hull,0,[packet],1).turn<0)
 const strait={height:x=>Math.abs(x)>1?0:-10}
 const wait=pilotCourse(strait,s,hull,0,[{...packet,z:-38}],1)
 assert.equal(wait.turn,0)
 assert.ok(wait.limit<tern.speed)
})
test('a slow boat sees a fast crossing while there is still time to turn',()=>{
 const c=craft.skiff,p={x:0,z:0,yaw:0,speed:c.v}
 const blocks=groups([{...tern,x:85,z:-5*c.v,yaw:-Math.PI/2}])
 const next=giveWay(sea,c,p,null,blocks,.1)
 assert.ok(next&&next.x>0)
})
