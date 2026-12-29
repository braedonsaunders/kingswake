import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {rails,roadLines,track,stands} from '../shared/roads.js'
import {nearbyGrove,bulk} from '../shared/grove.js'
import {vehicle,groundStep,priceOf,stockAt} from '../shared/transport.js'
import {distance} from '../shared/rules.js'
const take=(w,p,id)=>w.action(p,{type:'transport',op:'take',id})
function start(){
 const w=new World(),p=w.add('rowan','Rowan')
 p.first={s:3}
 return {w,p}
}
const stand=(w,p,q)=>p.travel={x:q.x,z:q.z,y:w.atlas.height(q.x,q.z),yaw:q.yaw,pitch:0,steps:0}
test('all the hitching rails can be used, with prices set on the lake and abandoned vehicles free',()=>{
 const {w,p}=start()
 for(const at of rails){
  p.gold=200
  stand(w,p,at)
  take(w,p,at.id)
  assert(p.travel.ride,at.id)
  assert.equal(p.gold,200-priceOf(at))
  assert(!stockAt(w.w,at,1).length)
 }
 assert.equal(new Set(rails.filter(o=>!priceOf(o)).map(o=>o.kind)).size,4)
})
test('range, payment, owner and double purchase are checked on the server',()=>{
 const {w,p}=start(),q=w.add('two','Two'),at=rails[0]
 p.gold=200;take(w,p,at.id);assert(!p.travel.ride)
 p.gold=0;stand(w,p,at);take(w,p,at.id);assert(!p.travel.ride)
 p.gold=q.gold=200;take(w,p,at.id)
 const id=p.travel.ride
 stand(w,q,at);take(w,q,at.id);take(w,q,id)
 assert(!q.travel.ride);assert.equal(q.gold,200)
 assert.equal(Object.keys(w.w.province.vehicles).length,1)
})
test('a rider uses the road, cannot steer with forged walk packets, parks on leave and returns after a save',()=>{
 const {w,p}=start(),at=rails[0]
 p.gold=20;stand(w,p,at);take(w,p,at.id)
 const id=p.travel.ride,v=w.w.province.vehicles[id]
 for(let i=0;i<40;i++){
  w.action(p,{type:'transport',op:'drive',turn:i<7?-1:0,go:4,fast:true})
  w.tick()
 }
 assert(distance(at,v)>15)
 assert(v.v<=11)
 w.action(p,{type:'expedition',op:'move',x:0,y:30,z:0,yaw:1,pitch:0})
 assert.equal(p.travel.x,v.x)
 const parked=[v.x,v.z]
 w.remove(p)
 assert.equal(v.v,0)
 const after=new World(JSON.parse(JSON.stringify(w.save()))),r=after.add('rowan','Rowan')
 assert.deepEqual([v.x,v.z],parked)
 const o=after.snap().w.province.vehicles[id]
 assert.deepEqual([o.x,o.z],parked)
 take(after,r,id);assert.equal(r.travel.ride,id)
 assert.equal(r.gold,8)
})
test('wheels and hoofs stop at the same trees and walls as a person',()=>{
 const {w}=start(),land=w.w.province,chart=w.atlas
 const q=stands[0],v=vehicle(1,'horse',1,{...q,y:chart.height(q.x,q.z)})
 const input={go:1,turn:0,fast:true}
 land.builds.push({kind:'wall',done:true,r:1,x:q.x-9,z:q.z,y:chart.height(q.x-9,q.z)})
 for(let i=0;i<40;i++)groundStep(chart,land,v,input,.1)
 assert(distance(v,q)>3&&distance(v,q)<9&&v.v===0)
 land.builds=[]
 const tree=nearbyGrove(chart.source,v.x,v.z,48).filter(n=>n.type==='tree').sort((a,b)=>distance(a,v)-distance(b,v))[0]
 assert(tree)
 v.yaw=Math.atan2(tree.x-v.x,v.z-tree.z)
 for(let i=0;i<40;i++)groundStep(chart,land,v,input,.1)
 assert(distance(v,tree)>bulk(tree)&&v.v===0)
})
test('tracks follow dry terrain and leave the lake and town heights unchanged',()=>{
 const {w}=start()
 for(const [from,to,,line] of roadLines){
  for(let i=2;i<line.length;i+=2){
   const X=line[i-2],Z=line[i-1],n=Math.ceil(Math.hypot(line[i]-X,line[i+1]-Z)/2)
   for(let j=0;j<=n;j++){
    const x=X+(line[i]-X)*j/n,z=Z+(line[i+1]-Z)*j/n
    assert(w.atlas.height(x,z)>0&&track(x,z),[from,to,x,z].join(' '))
   }
  }
 }
})
