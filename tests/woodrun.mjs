// Run through thick wood in small steps, and see how much of the picture changes
// for no other reason than that the trees have been told how near we are. Each
// step is drawn twice from the same eye: once with the wood still arranged for the
// step before, and once arranged for this one.
//  AT="x,z,yaw" STEPS=130 STEP=.3 QUALITY=balanced OUT=dir node tests/woodrun.mjs
process.env.VITE_DIAG='1'
const {voyage,wait}=await import('./harness.mjs')
import {writeFileSync} from 'node:fs'
import {loadAtlas} from '../server/atlas.js'
import {nearbyGrove} from '../shared/grove.js'
import {held as before} from './held.mjs'
const atlas=loadAtlas(),src=atlas.source||atlas,env=process.env
const [X,Z,yaw]=(env.AT||'4080,-10752,.7').split(',').map(Number),STEP=+env.STEP||.3,STEPS=+env.STEPS||130,W=1440,H=860
const at=i=>[X+Math.sin(yaw)*STEP*i,Z-Math.cos(yaw)*STEP*i]
const path=Array.from({length:STEPS+1},(_,i)=>{const [x,z]=at(i);return [x,atlas.height(x,z)+1.67,z]})
const mid=at(STEPS/2),trees=nearbyGrove(src,mid[0],mid[1],STEPS*STEP/2+150).filter(n=>n.type==='tree').map(n=>[n.x,n.y,n.z,n.s,n.form])
const v=await voyage('woodrun',({p,w})=>{w.time=+env.CLOCK||700;p.god=true;p.shipless=false;p.travel={x:X,z:Z,y:atlas.height(X,Z),yaw,pitch:0,steps:0};p.district=''},{quality:env.QUALITY||'balanced',width:W,height:H,before,source:true}),{page}=v
try{
 await wait(+env.SETTLE||5000)
 const out=await page.evaluate(async({path,trees,yaw,W,H,keep,cost})=>{
  const g=window.kw,cam=window.kwCam(),renderer=window.KWR,canvas=renderer.domElement,w=W/2,h=H/2
  window.kwBench=true;await new Promise(r=>setTimeout(r,300))
  const mk=(a,b)=>{const c=document.createElement('canvas');c.width=a;c.height=b;return c}
  const small=mk(w,h),s2=small.getContext('2d',{willReadFrequently:true}),big=mk(W,H),b2=big.getContext('2d')
  const Q=g.walker;let clock=g.clock
  const paint=(p,h0)=>{Q.x=p[0];Q.z=p[2];window.kwPose=[...p,yaw];window.kwHold=h0;g.clock=clock;renderer.shadowMap.needsUpdate=true;window.kwPaint(0)}
  const read=()=>{s2.drawImage(canvas,0,0,w,h);const d=s2.getImageData(0,0,w,h).data,o=new Float32Array(w*h);for(let i=0;i<o.length;i++)o[i]=d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11;return o}
  const shot=()=>{b2.drawImage(canvas,0,0,W,H);return big.toDataURL('image/jpeg',.9)}
  // Everything that streams in comes first: walk it once.
  for(let i=0;i<path.length;i+=2){for(let k=0;k<3;k++)paint(path[i],path[i]);await new Promise(r=>setTimeout(r,4))}
  for(let k=0;k<60;k++){paint(path[0],path[0]);await new Promise(r=>setTimeout(r,4))}
  const rows=[],worst=[];let noise=0
  for(let i=1;i<path.length;i++){
   const p=path[i];paint(p,path[i-1]);paint(p,path[i-1]);const A=read(),pa=keep?shot():null;if(i%20===1){paint(p,path[i-1]);const N=read();let n=0;for(let k=0;k<N.length;k++)n+=Math.abs(N[k]-A[k]);noise=Math.max(noise,n/N.length)}
   paint(p,p);const B=read()
   // Differences by blocks, so that grain counts for little and a bough for a lot.
   const B8=8,bw=w/B8|0,bh=h/B8|0,D=new Float32Array(bw*bh);let all=0
   for(let y=0;y<bh;y++)for(let x=0;x<bw;x++){let a=0,b=0;for(let v=0;v<B8;v++)for(let u=0;u<B8;u++){const k=(y*B8+v)*w+x*B8+u;a+=A[k];b+=B[k]}const d=Math.abs(a-b)/(B8*B8);D[y*bw+x]=d;all+=d}
   cam.updateMatrixWorld();let top=[0]
   for(const [tx,ty,tz,s,form] of trees){
    const d=Math.hypot(tx-p[0],tz-p[2]);if(d>150||d<2)continue
    const q=[0,15*s].map(e=>{const c=cam.position.clone().set(tx,ty+e,tz).project(cam);return c});if(q[0].z>1||q[0].z<-1)continue
    const x=(q[0].x*.5+.5)*bw,y0=(.5-.5*q[1].y)*bh,y1=(.5-.5*q[0].y)*bh,r=Math.max(1,(y1-y0)*.16);if(x+r<0||x-r>bw)continue
    let sum=0,n=0;for(let y=Math.max(0,y0|0);y<=Math.min(bh-1,y1);y++)for(let u=Math.max(0,x-r|0);u<=Math.min(bw-1,x+r);u++){sum+=D[y*bw+u];n++}
    if(n>=4&&sum/n>top[0])top=[sum/n,d,form,s,x*B8*2,(y0+y1)*B8]
   }
   rows.push([i,all/D.length,...top])
   if(keep){worst.push({i,v:top[0],pa,pb:shot(),top});worst.sort((a,b)=>b.v-a.v);worst.length=Math.min(worst.length,keep)}
   if(i%10===0)await new Promise(r=>setTimeout(r,2))
  }
  let ms=null
  if(cost){const t=[];for(let k=0;k<200;k++){const p=path[k*2%path.length];const a=performance.now();paint(p,p);await renderer.backend.device.queue.onSubmittedWorkDone();t.push(performance.now()-a)}t.sort((a,b)=>a-b);ms={best:t[20],median:t[100],p90:t[180],calls:renderer.info.render.drawCalls,tris:renderer.info.render.triangles}}
  return {rows,noise,worst,ms}
 },{path,trees,yaw,W,H,keep:+(env.KEEP??4),cost:env.COST!=='0'})
 const r=out.rows,s=(k,q)=>{const l=r.map(o=>o[k]).sort((a,b)=>a-b);return l[Math.min(l.length-1,Math.floor(l.length*q))].toFixed(2)}
 console.log('whole picture per step: median',s(1,.5),'worst',s(1,1),' noise',out.noise.toFixed(2))
 console.log('most changed tree per step: median',s(2,.5),'p90',s(2,.9),'worst',s(2,1),'of 255')
 for(const o of [...r].sort((a,b)=>b[2]-a[2]).slice(0,8))console.log('  step',o[0],'change',o[2].toFixed(1),'at',o[3]?.toFixed(1)+' m','form',o[4],'s',o[5]?.toFixed(2))
 console.log('cost',JSON.stringify(out.ms))
 for(const [k,o] of out.worst.entries())for(const [n,d] of [['a',o.pa],['b',o.pb]])writeFileSync(v.out+`/w${k}${n}.jpg`,Buffer.from(d.split(',')[1],'base64'))
 writeFileSync(v.out+'/rows.json',JSON.stringify({rows:r,worst:out.worst.map(o=>[o.i,o.top])}))
}finally{await v.close()}
