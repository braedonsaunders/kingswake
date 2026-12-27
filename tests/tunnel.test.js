import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {walk} from '../src/motion.js'

// A crooked, narrow cut with a low roof at the sides, such as a spade makes.
test('nobody gets wedged under the roof of a home-made tunnel',()=>{
 let tried=0
 for(let shape=0;shape<8;shape++){
 const g=new World(),t=g.t
 for(let z=9;z>-9;z-=.45)t.edit({x:.6+Math.sin(z*.7+shape)*.5,y:.1+.25*Math.sin(z*1.9+shape*2),z,r:1.15+.05*shape+.35*Math.sin(z*1.3+shape)})
 let seed=5+shape;const rnd=()=>(seed=seed*16807%2147483647)/2147483647
 const game=p=>({t,p,w:g.w,nodes:[],mode:'play',vx:0,vz:0,vy:0,breath:100,steps:0,lastStep:0,grounded:true,pace:0,sound:{play(){}},keys:new Set()})
 for(let k=0;k<60;k++){
  const x=.6+(rnd()-.5)*2,z=(rnd()-.5)*12;if(!t.water(x,z)||t.solid(x,-.55+1.48,z)||t.solid(x,-.55+.65,z)||t.solid(x,-.4,z))continue
  const p={x,y:-.55,z,yaw:rnd()*7,pitch:0,depth:0,gear:{},perks:{},food:100,hp:100},a=game(p);tried++
  for(let i=0;i<30;i++){p.yaw=rnd()*7;for(let n=0;n<14;n++)walk(a,{fwd:1,right:0},1/60)}
  let far=0;for(let d=0;d<8;d++){const at={x:p.x,z:p.z};p.yaw=d*Math.PI/4;for(let n=0;n<20;n++)walk(a,{fwd:1,right:0},1/60);far=Math.max(far,Math.hypot(p.x-at.x,p.z-at.z))}
  assert.ok(far>.12,`stuck at ${p.x.toFixed(2)}, ${p.y.toFixed(2)}, ${p.z.toFixed(2)}`)
 }
 }
 assert.ok(tried>30,'only '+tried)
})
