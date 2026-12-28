// Every corner of every dock, cut at every angle, walking and running. The towns
// are dealt out to corners.1.test.js to corners.6.test.js, which run at once.
import test from 'node:test'
import assert from 'node:assert/strict'
import {loadAtlas} from '../server/atlas.js'
import {realmLand,stride} from '../shared/lakeside.js'
import {district} from '../shared/streets.js'
export const parts=6
const atlas=loadAtlas(),chart=realmLand(atlas,[])
export const share=k=>atlas.ports.filter((_,i)=>i%parts===k-1)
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
export function corners(part){
 let walked=0
 for(const port of share(part))test('no corner cut at '+port.id+' ends in the lake',()=>{
  let n=0;const wet=[],d=district(atlas,port)
  for(const pier of d.piers.filter(p=>p.back<9))for(const side of [-1,1])for(const speed of [4.8,8.1])for(const start of [15,12,10.2])for(const turn of [-.5,-.2,.1,.4,.7,1])for(const dt of [1/60,1/24]){
   const x=pier.x+side*(pier.w/2-.95),from=[x,start],to=[x+side*5*Math.cos(turn),start-5*Math.sin(turn)]
   if(d.blocked(...Object.values(d.world(...from))))continue
   n++;const s=stroll(d,from,to,speed,{dt});if(s)wet.push([port.id,side,speed,start,turn,s.x.toFixed(2),s.z.toFixed(2)].join(' '))
   if(turn!==.1)continue
   const back=stroll(d,[x+side*3,6.8],[pier.x,start],speed,{dt});if(back)wet.push(['back',port.id,side,speed,start,back.x.toFixed(2),back.z.toFixed(2)].join(' '))
  }
  walked+=n;assert.deepEqual(wet.slice(0,8),[],wet.length+' of '+n+' got wet')
 })
 test('enough of them were walked',()=>assert(walked>1500*share(part).length/atlas.ports.length*.6,'walks '+walked))
}
