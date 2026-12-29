import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {pierLanding,walkable} from '../shared/lakeside.js'

const w=new World(null,()=>{}),p=w.add('w','Walker'),land=w.w.province,chart=w.atlas
function lake(kinds){
 land.builds=[]
 let x=-19627,z=-700;while(chart.height(x,z)>-1.6||!chart.water(x,z))x+=7
 let id=9000;for(const [kind,dx,dz,y,r=0,more] of kinds)land.builds.push({id:++id,kind,x:x+dx,z:z+dz,y,r,done:true,owner:p.id,...more})
 const swim=(dx,dz,yaw)=>Object.assign(p.travel??={},{x:x+dx,z:z+dz,y:-.59,yaw,pitch:0,steps:0,swim:true,depth:0,pool:0,wade:0,posture:0})
 return {w,p,land,chart,swim,x,z}
}
test('a swimmer climbs onto a deck they built, from every side, and stands on it',()=>{
 for(const y of [.4,.73,1.13,1.7])for(const yaw of [0,Math.PI/2,Math.PI,-Math.PI/2]){
  const {w,p,swim,land,chart}=lake([['deck',0,0,y]])
  swim(-Math.sin(yaw)*2.3,Math.cos(yaw)*2.3,yaw)
  w.action(p,{type:'expedition',op:'haul',x:p.travel.x,z:p.travel.z,yaw})
  assert.equal(p.travel.swim,false,'height '+y+' yaw '+yaw.toFixed(1));assert.ok(Math.abs(p.travel.y-y)<.05)
  const on={...p.travel};assert.ok(walkable(chart,on,on.x+Math.sin(yaw)*.4,on.z-Math.cos(yaw)*.4,land)&&!on.swim)
 }
})
test('not from too far away, not facing away, not from underneath and not onto a high platform',()=>{
 const reach=(dz,yaw,y=.73)=>{const {p,swim,land,chart}=lake([['deck',0,0,y]]);swim(0,dz,yaw);return pierLanding(null,p.travel,land,chart)}
 assert.ok(reach(2.3,0));assert.equal(reach(6,0),null);assert.equal(reach(2.3,Math.PI),null);assert.equal(reach(0,0),null);assert.equal(reach(2.3,0,3.2),null)
})
