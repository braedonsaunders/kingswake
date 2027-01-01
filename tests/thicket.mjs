// Walk straight at a tree of every sort with the keys, and see where one is stopped
// and what is on the screen by then.
//  OUT=dir node tests/thicket.mjs
process.env.VITE_DIAG='1'
const {voyage,wait}=await import('./harness.mjs')
import {loadAtlas} from '../server/atlas.js'
import {nearbyGrove,bulk,treeNames} from '../shared/grove.js'
const env=process.env,atlas=loadAtlas(),src=atlas.source||atlas,{sin,cos,hypot,atan2}=Math
const all=[];for(const [x,z] of [[4080,-10752],[5160,-11304],[-18720,11568]])all.push(...nearbyGrove(src,x,z,60).filter(n=>n.type==='tree'))
// One with clear ground on some side of it, big enough to matter.
const pick=(form,lo,hi)=>{for(const n of all.filter(n=>n.form===form&&n.s>lo&&n.s<hi))for(let a=0;a<6.2;a+=.5){let ok=true;for(let d=1;d<5&&ok;d+=.5){const x=n.x+sin(a)*d,z=n.z-cos(a)*d;ok=Math.abs(atlas.height(x,z)-n.y)<.3+d*.25&&!nearbyGrove(src,x,z,3).some(o=>o!==n&&hypot(o.x-x,o.z-z)<bulk(o)+.5)}if(ok)return {n,a}}}
const list=[[11,.3,.6],[7,.3,.7],[3,.3,.6],[0,.9,1.6],[2,.7,1.2],[9,.6,1.2]].map(p=>pick(...p)).filter(Boolean)
const v=await voyage('thicket',({p,w})=>{const {n,a}=list[0];w.time=700;p.god=true;p.shipless=false;const x=n.x+sin(a)*4.4,z=n.z-cos(a)*4.4;p.travel={x,z,y:atlas.height(x,z),yaw:atan2(n.x-x,z-n.z),pitch:0,steps:0};p.district=''},{quality:env.QUALITY||'balanced'})
try{
 await wait(3500)
 for(const [i,{n,a}] of list.entries()){
  const x=n.x+sin(a)*4.4,z=n.z-cos(a)*4.4
  if(i){await v.page.keyboard.press('F4');await wait(700);await v.page.evaluate(([x,z,yaw])=>window.kwSend('soar',{op:'land',x,z,yaw}),[x,z,atan2(n.x-x,z-n.z)]);await v.until(o=>o.mode==='play');await wait(1500)}
  const at=(await v.state()).travel;await v.face(atan2(n.x-at.x,at.z-n.z),0);await v.snap(i+'a');await v.key('KeyW',1500);await wait(300);await v.snap(i+'b')
  const q=(await v.state()).travel;console.log(treeNames[n.form],'s',n.s.toFixed(2),'stopped at',hypot(q.x-n.x,q.z-n.z).toFixed(2),'m, body',bulk(n).toFixed(2),'was',(n.radius+.11).toFixed(2))
 }
}finally{await v.close()}
