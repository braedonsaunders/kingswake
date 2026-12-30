// The wash behind other people's boats, from the air and from the water.
//  ONLY=yawl,steamer HOUR=700 OUT=dir node tests/wakes.mjs
import {townSpot} from './townSpot.mjs'
process.env.VITE_DIAG='1'
const {voyage,wait}=await import('./harness.mjs'),{sin,cos}=Math
const only=(process.env.ONLY||'yawl,racer,skiff,trader,steamer').split(','),quality=process.env.QUALITY||'balanced'
const v=await voyage('wakes',o=>{o.w.time=+(process.env.HOUR||700);o.p.god=true;const q=townSpot('west',0,0);o.ashore(q.x,q.z,q.y,0)},{quality,width:1440,height:860}),{page}=v
try{
 await wait(3500);await page.keyboard.press('F4');await wait(1000);await page.keyboard.press('F2')
 const where=k=>page.evaluate(k=>{const g=window.kw,b=window.kw.soar.body;if(k==='steamer'){const l=g.steamers.list.filter(l=>Math.abs(l.at.speed)>3).sort((a,b)=>a.d-b.d)[0];return l&&{x:l.at.x,z:l.at.z,yaw:l.at.yaw+(l.at.way<0?Math.PI:0),v:l.at.speed,L:47}}
  let id=window.pick;const live=id&&g.traffic.live.get(id);if(live?.x!==undefined&&live.o.k===k)return {x:live.x,z:live.z,yaw:live.yaw,v:live.v,L:9};const f=g.traffic.find(k,b.x,b.z,g.w.time);if(!f)return null;window.pick=f.o.id;return {x:f.s.x,z:f.s.z,yaw:f.s.yaw,v:f.s.speed,L:9}},k)
 const views=(process.env.VIEWS||'air,low').split(',')
 for(const k of only)for(const how of views){
  let q
  for(let i=0;i<(how===views[0]?4:2);i++){
   q=await where(k);if(!q)break;const big=k==='steamer'?3.2:k==='trader'?1.6:1,[back,side,high,pitch]=how==='air'?[30*big,14*big,20*big,-.52]:how==='top'?[14*big,0,46*big,-1.5]:[17*big,9*big,2.6*big,-.1]
   const x=q.x-sin(q.yaw)*back+cos(q.yaw)*side,z=q.z+cos(q.yaw)*back+sin(q.yaw)*side
   await page.evaluate(([x,y,z,yaw,pitch])=>Object.assign(window.kw.soar.body,{x,y,z,yaw,pitch}),[x,high,z,Math.atan2(q.x-sin(q.yaw)*back*.35-x,z-(q.z+cos(q.yaw)*back*.35)),pitch]);await wait(i?500:900)
  }
  if(!q){console.log('no',k);continue}
  console.log(k,how,'at',q.v?.toFixed(1),'m/s');await v.snap(k+'-'+how)
 }
 if(process.env.MAP)console.log(await page.evaluate(()=>{const t=window.kw.trails;return JSON.stringify([...t.tracks].slice(0,6).map(([k,q])=>[k,q.list.length,+q.v.toFixed(1),+q.s.toFixed(0)]))}))
}finally{await v.close()}
