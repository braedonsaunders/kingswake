import test from 'node:test'
import assert from 'node:assert/strict'
import {loadAtlas} from '../server/atlas.js'
import {realmLand,stride} from '../shared/lakeside.js'

// A crooked, narrow cut with a low roof at the sides, such as a spade makes,
// through a ridge that stands in the lake.
test('nobody gets wedged under the roof of a home-made tunnel',()=>{
 let tried=0
 const ridge={...loadAtlas(),height:(x,z)=>Math.abs(z)<8?4:-2,water:(x,z)=>Math.abs(z)>=8,still:null}
 for(let shape=0;shape<8;shape++){
  const t=realmLand(ridge)
  for(let z=9;z>-9;z-=.45)t.apply({x:.6+Math.sin(z*.7+shape)*.5,y:.1+.25*Math.sin(z*1.9+shape*2),z,r:1.15+.05*shape+.35*Math.sin(z*1.3+shape)})
  let seed=5+shape;const rnd=()=>(seed=seed*16807%2147483647)/2147483647
  for(let k=0;k<60;k++){
   const x=.6+(rnd()-.5)*2,z=(rnd()-.5)*12;if(!t.water(x,z)||t.solid(x,-.4,z))continue
   const q={x,y:Math.max(-.59,t.floor(x,.35,z)),z,yaw:0,depth:0},go=(yaw,n)=>{for(let i=0;i<n;i++)stride(t,q,2.5*Math.sin(yaw),-2.5*Math.cos(yaw),1/60)}
   const room=()=>{let far=0;for(let d=0;d<8;d++){const at={x:q.x,z:q.z};go(d*Math.PI/4,20);far=Math.max(far,Math.hypot(q.x-at.x,q.z-at.z))}return far}
   if(room()<.12)continue // nobody could have come in here
   tried++
   for(let i=0;i<30;i++)go(rnd()*7,14)
   assert.ok(room()>.12,`stuck at ${q.x.toFixed(2)}, ${q.y.toFixed(2)}, ${q.z.toFixed(2)}`)
  }
 }
 assert.ok(tried>100,'only '+tried)
})
