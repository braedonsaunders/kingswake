import test from 'node:test'
import assert from 'node:assert/strict'
import {townPlaces} from '../shared/townRoom.js'

test('hands share the street for four days without shifting a chair or a conversation',()=>{
 const h={x:0,z:0,id:1},chart={height:()=>.7}
 const w={province:{builds:[{kind:'cottage',done:true,x:8,z:-3,r:0,y:3.93,ladder:3.25}]}}
 const d={folk:[{id:1,a:'sit',x:4,z:0},{id:2,a:'chat',x:8,z:0},{id:3,a:'hear',x:8,z:0},
  {id:4,a:'chat',held:{e:30000,at:0,x:6,z:0,f:0}},{id:5,a:'sit',x:4,z:0}],
  kids:[{id:6,a:'run',p:[6,-4,6,4],v:1},{id:7,a:'run',p:[6,4,6,-4],v:1}]}
 for(w.time=18000;w.time<27600;w.time+=30){
  for(const q of d.kids)q.at=w.time-w.time%11
  const all=[...townPlaces(h,d,w,chart).values()]
  assert.equal(all.length,7)
  assert.equal(all[0].x,4);assert.equal(all[3].x,6)
  assert.ok(all[4].stand)
  for(const a of all)for(const b of all)if(a!==b)assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>=.8)
 }
})

test('the second fisher can come up the bank from ankle deep water',()=>{
 const d={folk:[1,2].map(id=>({id,a:'tend',x:2,z:1.45,at:0}))}
 const w={time:300,province:{builds:[{kind:'fishery',done:true,x:0,z:0,r:0,y:.18}]}}
 const [a,b]=townPlaces({id:1,x:20,z:10},d,w,{height:(x,z)=>-.2-(x-2)*.07-(z-1.45)*.18}).values()
 assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>=.8)
})
