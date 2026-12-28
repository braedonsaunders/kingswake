import test from 'node:test'
import assert from 'node:assert/strict'
import {readdirSync} from 'node:fs'
import {parts,share} from './corners.js'
import {loadAtlas} from '../server/atlas.js'
import {realmLand,stride,walkable} from '../shared/lakeside.js'
import {district} from '../shared/streets.js'

const atlas=loadAtlas(),chart=realmLand(atlas,[])
test('every town has the corners of its docks walked',()=>{
 const files=readdirSync(new URL('.',import.meta.url)).filter(f=>/^corners\.\d+\.test\.js$/.test(f)).map(f=>+f.split('.')[1]).sort((a,b)=>a-b)
 assert.deepEqual(files,Array.from({length:parts},(_,i)=>i+1));assert.deepEqual(files.flatMap(share).map(p=>p.id).sort(),atlas.ports.map(p=>p.id).sort())
})
test('a mooring post is stepped round, and a wall is not',()=>{
 const d=district(atlas,atlas.ports.find(p=>p.id==='west')),a=d.world(3.1,13.6),to=d.world(3.6,8.5),l=Math.hypot(to.x-a.x,to.z-a.z)
 const q={x:a.x,z:a.z,y:d.ground(a.x,a.z),swim:false,depth:0}
 for(let i=0;i<150;i++)stride(chart,q,(to.x-a.x)/l*4.8,(to.z-a.z)/l*4.8,1/60)
 const s=d.local(q.x,q.z);assert(!q.swim&&s.z<9.5,JSON.stringify(s))
})
test('the lake can still be walked into from a beach, and jumped into from a dock',()=>{
 const d=district(atlas,atlas.ports.find(p=>p.id==='west')),a=d.world(0,20),q={x:a.x,z:a.z,y:d.ground(a.x,a.z),swim:false,depth:0}
 const to=d.world(9,20);for(let i=0;i<60;i++)walkable(chart,q,q.x+(to.x-a.x)/60,q.z+(to.z-a.z)/60)
 assert(q.swim)
 // Somewhere with a slope into the water, away from any town.
 let swum=0,tries=0
 for(let x=-24000;x<34000&&tries<12;x+=1370)for(let z=-9000;z<9000&&tries<12;z+=60){
  if(!(chart.height(x,z)>.3&&chart.height(x,z)<1.4&&chart.water(x,z+18)&&chart.height(x,z+18)<-1.2))continue
  tries++;const q={x,z,y:chart.height(x,z),swim:false,depth:0}
  for(let i=0;i<460&&!q.swim;i++)stride(chart,q,0,4.8,1/60)
  swum+=q.swim;break
 }
 assert(tries>5,'beaches '+tries);assert(swum/tries>.8,swum+' of '+tries)
})
