import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {pierLanding,walkable,townAt} from '../shared/lakeside.js'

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
test('every town pier can be climbed from any open side, corner, or sloped approach',()=>{
 for(const port of chart.ports){
  const t=townAt(chart,port.landX,port.landZ)
  for(const span of t.piers){
   for(const side of [-1,1]){
    for(const f of [.15,.5,.85,.97]){
     const z=span.back+span.d*f,py=span.y+(span.end-span.y)*(1-f)
     if(py>2.12)continue
     const x=span.x+side*(span.w/2+.55),at=t.world(x,z),bed=t.height(x,z)
     if(t.blocked(at.x,at.z)||t.level(x,z)>.35)continue
     const swim=bed<-.65,q={x:at.x,z:at.z,y:swim?-.59:bed,swim,depth:0,wade:swim?0:Math.max(0,-bed),yaw:t.yaw-side*Math.PI/2}
     const to=pierLanding(t,q)
     assert.ok(to&&!t.blocked(to.x,to.z),`${port.name} pier x=${span.x} side=${side} z=${z.toFixed(1)} y=${py.toFixed(2)}`)
    }
   }
   if(span.front===t.tip||span.y===span.end){
    for(const dx of [-span.w/2+.2,0,span.w/2-.2]){
     const x=span.x+dx,z=span.front+.55,at=t.world(x,z)
     if(t.blocked(at.x,at.z)||t.level(x,z)>-.3)continue
     const to=pierLanding(t,{x:at.x,z:at.z,y:-.59,swim:true,depth:0,yaw:t.yaw})
     assert.ok(to&&!t.blocked(to.x,to.z),`${port.name} pier head x=${x.toFixed(1)} z=${z.toFixed(1)}`)
    }
   }
  }
 }
})
test('wading against Elm side pier boards climbs straight onto the pier',()=>{
 const port=chart.ports.find(o=>o.id==='elm'),t=townAt(chart,port.landX,port.landZ)
 let q
 for(const pier of t.piers)if(pier.x)for(let v=8;v<pier.front;v+=.25)for(const f of [-1,1]){
  const {x,z}=t.world(pier.x+f*(pier.w/2+.6),v),y=chart.height(x,z)
  if(y<-.1&&y> -1.15&&!t.blocked(x,z))q={x,z,y,swim:false,depth:0,wade:-y,yaw:t.yaw-f*Math.PI/2,pitch:0,steps:0,posture:0}
 }
 assert.ok(q)
 const to=pierLanding(t,q)
 assert.ok(to&&!t.blocked(to.x,to.z)&&to.y>1.2,'expected climb landing from Still Water boards')
 p.travel={...q}
 w.action(p,{type:'expedition',op:'haul',x:q.x,z:q.z,yaw:q.yaw})
 assert.equal(p.travel.swim,false);assert.ok(p.travel.y>1.2)
})
