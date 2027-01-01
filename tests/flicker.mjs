// Does the picture blink? Every frame that is drawn is taken down small, and a
// patch that is bright or dark for one frame only, or a whole screen that
// steps from one frame to the next, is counted.
//   WAY=fly|walk|stand HOUR=1560 SIZE=1920x1080 DPR=2 node tests/flicker.mjs
process.env.VITE_DIAG='1'
import {writeFileSync} from 'node:fs'
const {voyage,wait}=await import('./harness.mjs'),{townSpot}=await import('./townSpot.mjs')
const [W,H]=(process.env.SIZE||'1920x1080').split('x').map(Number),way=process.env.WAY||'fly',secs=+(process.env.SECS||14),speed=+(process.env.SPEED||110)
const spot=townSpot(process.env.TOWN||'west',+(process.env.X||0),+(process.env.Z||6),+(process.env.TURN||Math.PI))
const v=await voyage(process.env.NAME||'flicker-'+way,({w,p})=>{w.time=+(process.env.HOUR||1560);p.shipless=false;p.travel={x:spot.x,z:spot.z,y:spot.y,yaw:spot.yaw,pitch:-.02,steps:0};p.district=process.env.TOWN||'west'},
 {width:W,height:H,dpr:+(process.env.DPR||2),quality:process.env.QUALITY||'balanced',init:()=>{
  const own=window.requestAnimationFrame.bind(window),c=document.createElement('canvas');c.width=96;c.height=54;const x=c.getContext('2d',{willReadFrequently:true});let last=-1
  window.__rec=[];window.requestAnimationFrame=f=>own(t=>{
   if(window.__each&&t!==last)window.__each(t);f(t)
   if(!window.__on||t===last)return;last=t;queueMicrotask(()=>{
   const from=document.querySelector('#game canvas');if(!from)return
   x.imageSmoothingQuality='high';x.drawImage(from,0,0,96,54);const d=x.getImageData(0,0,96,54).data,L=new Array(96*54);for(let i=0;i<L.length;i++)L[i]=d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11|0
   // The warm light in the middle of the picture, where a town is flown at.
   const q=window.__q??=Object.assign(document.createElement('canvas'),{width:240,height:100}).getContext('2d',{willReadFrequently:true});q.imageSmoothingQuality='high'
   q.drawImage(from,from.width*.375,from.height*.40,from.width*.25,from.height*.185,0,0,240,100);const w=q.getImageData(0,0,240,100).data;let warm=0;for(let i=0;i<w.length;i+=4)warm+=Math.max(0,w[i]-w[i+2]-24)
   const g=window.kw;window.__rec.push({t,L,warm:warm/24000,s:g.renderScale,lamps:g.lamps?.info?.().runs,n:g.lamps?.info?.().n,size:from.width+'x'+from.height})})
  })
 }}),{page}=v
try{
 await wait(+(process.env.SETTLE||5000))
 if(way==='fly'){
  await page.evaluate(()=>window.kw.soar.start());await wait(900)
  await page.evaluate(([x,z,far,speed,high])=>{const b=window.kw.soar.body,a=2.2;let q=0;window.__each=t=>{q||=t;const r=Math.max(40,far-(t-q)/1000*speed);b.x=x+Math.sin(a)*r;b.z=z+Math.cos(a)*r;b.y=high;b.yaw=Math.atan2(x-b.x,b.z-z);b.pitch=-Math.atan2(high-6,r)}},[spot.x,spot.z,+(process.env.FAR||1500),speed,+(process.env.UP||70)])
 }
 if(way==='walk')await page.keyboard.down('KeyW')
 await page.evaluate(()=>{window.__on=true})
 const shots=+(process.env.SHOTS||0);for(let i=0;i<shots;i++){await wait(secs*1000/shots);await v.snap('at'+i)}if(!shots)await wait(secs*1000)
 const rec=await page.evaluate(()=>{window.__on=false;window.__each=null;return window.__rec}),n=96*54,mean=rec.map(r=>r.L.reduce((a,b)=>a+b,0)/n),out=[];let blinks=0
 for(let i=1;i<rec.length-1;i++){
  let k=0;for(let j=0;j<n;j++){const a=rec[i-1].L[j],b=rec[i].L[j],c=rec[i+1].L[j];if(Math.abs(2*b-a-c)-Math.abs(c-a)>10)k++}
  const step=mean[i]-mean[i-1];blinks+=k;if(k>60||Math.abs(step)>1.5||rec[i].s!==rec[i-1].s||rec[i].lamps!==rec[i-1].lamps)out.push([i,((rec[i].t-rec[0].t)/1000).toFixed(2),'blinks '+k,'mean '+mean[i-1].toFixed(1)+'→'+mean[i].toFixed(1),'scale '+rec[i].s.toFixed(3),'lampmap '+rec[i].lamps+'/'+rec[i].n].join('  '))
 }
 const still=[];for(let i=1;i<rec.length;i++){let s=0;for(let j=0;j<n;j++)s+=Math.abs(rec[i].L[j]-rec[i-1].L[j]);still.push(s/n)}
 console.log(out.slice(0,+(process.env.LINES||60)).join('\n'));console.log(way,rec[0]?.size,'frames',rec.length,'fps',(rec.length*1000/(rec.at(-1).t-rec[0].t)).toFixed(1),'blinks/frame',(blinks/rec.length).toFixed(2),'events',out.length,'mean change/frame',(still.reduce((a,b)=>a+b,0)/still.length).toFixed(3),'scale',rec.at(-1).s)
 const w=rec.map(r=>r.warm),hop=[];for(let i=1;i<w.length-1;i++){const d=Math.abs(2*w[i]-w[i-1]-w[i+1])-Math.abs(w[i+1]-w[i-1]);if(d>.06*w[i]+.08)hop.push(((rec[i].t-rec[0].t)/1000).toFixed(2)+': '+w.slice(i-1,i+2).map(x=>x.toFixed(2)).join(' '))}
 const steps=[];for(let i=1;i<w.length;i++)if(Math.abs(w[i]-w[i-1])>.12*w[i]+.12)steps.push(((rec[i].t-rec[0].t)/1000).toFixed(2)+': '+w[i-1].toFixed(2)+'→'+w[i].toFixed(2)+(rec[i].lamps!==rec[i-1].lamps?' map':''))
 console.log('WARM blinks',hop.length,hop.slice(0,14).join(' | '));console.log('WARM steps',steps.length,steps.slice(0,24).join(' | '))
 writeFileSync(v.out+'/rec.json',JSON.stringify(rec.map((r,i)=>({t:r.t,mean:mean[i],warm:r.warm,s:r.s,lamps:r.lamps}))))
}finally{await v.close()}
