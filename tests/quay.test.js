import test from 'node:test'
import assert from 'node:assert/strict'
import {loadAtlas} from '../server/atlas.js'
import {realmLand,stride,walkable} from '../shared/lakeside.js'
import {district} from '../shared/streets.js'

// Every corner of every dock, cut at every angle, walking and running.
const atlas=loadAtlas(),chart=realmLand(atlas,[])
function stroll(d,from,to,speed,{dt=1/60,t=3.2}={}){
 const a=d.world(...from),b=d.world(...to),l=Math.hypot(b.x-a.x,b.z-a.z),q={x:a.x,z:a.z,y:d.ground(a.x,a.z),swim:false,depth:0};let y=q.y
 for(let i=0;i<t/dt;i++){
  stride(chart,q,(b.x-a.x)/l*speed,(b.z-a.z)/l*speed,dt)
  // Wading in down a slope is allowed. Dropping in is not.
  if(q.swim){if(y<.1)return;return {...d.local(q.x,q.z),at:i}}
  y=q.y
 }
 // Letting go at the edge: the last of the stride dies away, whichever way.
 for(let i=0,k=1;i<40;i++,k*=.7){stride(chart,q,(b.x-a.x)/l*speed*k*(i%2?-1:1),(b.z-a.z)/l*speed*k,dt);if(q.swim)return y<.1?undefined:{...d.local(q.x,q.z),at:'rest'};y=q.y}
}
test('a corner cut between the dock and the quay does not end in the lake',()=>{
 let n=0;const wet=[]
 for(const port of atlas.ports){
  const d=district(atlas,port)
  for(const pier of d.piers.filter(p=>p.back<9))for(const side of [-1,1])for(const speed of [4.8,8.1])for(const start of [15,12,10.2])for(const turn of [-.5,-.2,.1,.4,.7,1])for(const dt of [1/60,1/24]){
   const x=pier.x+side*(pier.w/2-.95),from=[x,start],to=[x+side*5*Math.cos(turn),start-5*Math.sin(turn)]
   if(d.blocked(...Object.values(d.world(...from))))continue
   n++;const s=stroll(d,from,to,speed,{dt});if(s)wet.push([port.id,side,speed,start,turn,s.x.toFixed(2),s.z.toFixed(2)].join(' '))
   if(turn!==.1)continue
   const back=stroll(d,[x+side*3,6.8],[pier.x,start],speed,{dt});if(back)wet.push(['back',port.id,side,speed,start,back.x.toFixed(2),back.z.toFixed(2)].join(' '))
  }
 }
 assert(n>1500,'walks '+n);assert.deepEqual(wet.slice(0,8),[],wet.length+' of '+n+' got wet')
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
