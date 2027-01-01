// Somebody on their way is stopped for a talk. When it is over they walk on
// from where they stand: no jump to where they would have been by now.
//   WHO=west:market,cairn:court TALK=12 node tests/afterTalk.mjs
process.env.VITE_DIAG='1'
import {loadAtlas} from '../server/atlas.js'
import {district} from '../shared/streets.js'
import {attend} from '../shared/attend.js'
const {voyage,wait}=await import('./harness.mjs'),atlas=loadAtlas(),secs=+(process.env.TALK||12);let bad=0
await Promise.all((process.env.WHO||'west:market').split(',').map(async who=>{
 const [port,role]=who.split(':'),d=district(atlas,atlas.ports.find(p=>p.id===port)),n=d.npc.find(q=>q.role===role);let clock=0
 for(let t=1380;t<1760&&!clock;t+=1){attend(d,t);if(n.walk){attend(d,t+22);if(n.walk)clock=t+4}}
 if(!clock)return console.log(who,'never walks')
 attend(d,clock+3);let at=null;for(let r=1.7;r<3&&!at;r+=.3)for(let k=0;k<16&&!at;k++){const a=k*Math.PI/8,x=n.x+Math.sin(a)*r,z=n.z+Math.cos(a)*r;if(!d.blocked(x,z)&&Math.abs(d.ground(x,z)-n.y)<.3)at={x,z,y:d.ground(x,z),yaw:Math.atan2(-Math.sin(a),Math.cos(a))}}
 const v=await voyage('after-'+port+'-'+role,({p,w,ashore})=>{w.time=clock;p.shipless=false;ashore(at.x,at.z,at.y,at.yaw);p.district=port;p.tool='hands'}),{page}=v
 try{
  const i=d.npc.findIndex(q=>q.role===role)
  await page.evaluate(([port,i])=>{const g=window.kw,out=window.__path=[];const look=()=>{const a=g.towns.person(port,i)?.actor;if(a)out.push([performance.now(),a.group.position.x,a.group.position.z,a.group.visible,g.mode,g.w.time]);requestAnimationFrame(look)};look()},[port,i])
  for(let k=0;k<12&&await page.evaluate(()=>window.kw.mode)!=='dialog';k++){await page.keyboard.press('KeyE');await wait(350)}
  await wait(secs*1000);await v.snap('talk')
  for(let k=0;k<6&&await page.evaluate(()=>window.kw.mode)==='dialog';k++){await page.keyboard.press('Escape');await wait(400)}
  await wait(9000);await v.snap('after')
  const path=await page.evaluate(()=>window.__path),from=path.findIndex(q=>q[4]==='dialog'),to=path.findLastIndex(q=>q[4]==='dialog')
  if(from<0){bad++;return console.log(who,'did not talk')}
  const leap=(a,b)=>{let most=0,at=0,fast=0;for(let j=Math.max(1,a);j<b;j++){const s=Math.hypot(path[j][1]-path[j-1][1],path[j][2]-path[j-1][2]),dt=(path[j][0]-path[j-1][0])/1000;if(s>most){most=s;at=(path[j][0]-path[to][0])/1000}fast=Math.max(fast,s/Math.max(dt,.016))}return `largest step ${most.toFixed(2)} m at ${at.toFixed(1)} s, fastest ${fast.toFixed(1)} m/s`}
  const after=leap(to,path.length),seen=path.slice(to).filter(q=>!q[3]).length;console.log(who,'at',clock,'talked',((path[to][0]-path[from][0])/1000).toFixed(1)+'s','| during:',leap(from,to),'| after:',after,'hidden frames',seen);if(+after.match(/step ([\d.]+)/)[1]>.25)bad++
 }finally{await v.close()}
}))
process.exit(bad?1:0)
