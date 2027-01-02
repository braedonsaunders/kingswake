import test from 'node:test'
import assert from 'node:assert/strict'
import {spotsOf,workCollision,watchFishing,onStaging,stagingSpot} from '../shared/works.js'
import {townPlaces} from '../shared/townRoom.js'
import {structureCollision} from '../shared/rules.js'

test('a walker passing another at the corner of a cabin steps away from the wall',()=>{
 // Local coordinates of the two neighbours going home on the raid card.
 const cabin={kind:'cabin',x:0,z:0,y:.53,r:3,done:true}
 const chart={height:()=>.23},h={x:11,z:0,id:1}
 const w={time:0,province:{builds:[cabin]}}
 const neighbour={id:1,a:'idle',x:2.52,z:2.55}
 const walker={id:2,a:'home',at:0,v:1,p:[2.18,2.604,0,3,-3,3,-3,0]}
 const d={folk:[neighbour,walker]}
 const start={x:walker.p[0],y:.23,z:walker.p[1]}
 assert.ok(structureCollision(cabin,start,.2))
 assert.ok(!structureCollision(cabin,start,.12))
 const step=townPlaces(h,d,w,chart).get(walker)
 assert.ok(Math.hypot(step.x-neighbour.x,step.z-neighbour.z)>=.8)
 assert.ok(!structureCollision(cabin,{...step,y:.23},.2))
})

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

test('two visitors with the same errand leave the end of the fishing stage to the fishers',()=>{
 const stage=[-19710.71,-732.17,.39,6.4,.61],folk=[0,1].map(k=>({...stagingSpot(stage,k),a:'angle',id:k+1}))
 for(const id of [121,125]){
  const p=watchFishing(stage,folk)
  assert.ok(onStaging(stage,p.x,p.z,-.2))
  for(const q of folk)assert.ok(Math.hypot(p.x-q.x,p.z-q.z)>1)
  folk.push({...p,a:'gaze',id})
 }
 const w={province:{builds:[{kind:'fishery',stage,x:-19712,z:-737,r:0,y:2.65,done:true}]},time:24480}
 const all=[...townPlaces({id:2,x:-19704,z:-751},{folk},w,{height:()=>-.8}).values()]
 for(const a of all){
  assert.ok(onStaging(stage,a.x,a.z))
  for(const b of all)if(a!==b)assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>=.8)
 }
})

test('a carrier has room to put a load down at all three sides of the storeyard',()=>{
 for(let r=0;r<4;r++){
  const store={kind:'store',x:11,y:1,z:6,r}
  for(const q of spotsOf(store))for(const dx of [-.45,.45])for(const dz of [-.45,.45]){
   assert.ok(!workCollision(store,q.x+dx,1,q.z+dz,.3))
  }
 }
})
