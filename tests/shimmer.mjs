// Stands still, watches the picture, and marks every point that flips back and forth.
//  AT="x,z,up,yaw,pitch;…" (metres, radians) OUT=dir CLOCK=700 SWAP='file.js|old|new' node tests/shimmer.mjs
import {chromium} from 'playwright'
import {writeFileSync,mkdirSync} from 'node:fs'
const url=process.env.URL||'http://127.0.0.1:4181/',out=process.env.OUT||'/tmp/shimmer',spots=(process.env.AT||'-21190,560,2,2.2,-.02').split(';').map(s=>s.split(',').map(Number))
mkdirSync(out,{recursive:true})
const browser=await chromium.launch({channel:'chrome',args:['--use-angle=metal','--ignore-gpu-blocklist']})
try{
 const page=await browser.newPage({viewport:{width:900,height:560},deviceScaleFactor:+process.env.DPR||1});page.setDefaultTimeout(100000)
 page.on('pageerror',e=>console.log('PAGE',e.message.slice(0,600)))
 await page.route(/\/src\/main\.js/,r=>r.fulfill({contentType:'text/javascript',body:"import '/src/style.css'"}))
 for(const s of (process.env.SWAP||'').split('@@').filter(Boolean)){const [file,a,b]=s.split('|');await page.route(new RegExp('/src/'+file.replace('.','\\.')),async r=>{const q=await r.fetch(),t=await q.text();if(!t.includes(a))console.log('NOT FOUND',a);await r.fulfill({response:q,body:t.split(a).join(b)})})}
 await page.goto(url)
 await page.evaluate(async([quality,clock])=>{
  document.querySelector('#front').hidden=true
  const at=x=>import(x),{viewport}=await at('/src/viewport.js'),{warmStone}=await at('/src/wildStone.js');await warmStone()
  const {vessel}=await at('/shared/navy.js'),{loadAtlas}=await at('/src/atlas.js'),{realmLand}=await at('/shared/lakeside.js'),chart=realmLand(await loadAtlas(),[])
  const p={id:1,name:'A',tool:'hands',gear:{},perks:{},skills:{},ship:vessel(1,chart.ports[0]),travel:{}},g=window.g={safe:(k,f)=>f(),w:{time:clock,province:{builds:[],logs:{},felled:{},damage:{},enemies:[]},felled:{},fleet:{enemies:[],wrecks:[],shots:[]},stock:{}},p,players:[p],options:{fov:72,quality},mode:'play',clock:0,pace:0,steps:0,swings:{},swing:0,earth:[],sound:{play(){},near(){},say(){},bark(){},emit(){}},scope:{k:0,lens:(dt,f)=>f,turn:()=>1,aloft(){},draw(){}},report(){},clean:true}
  const {province}=await at('/src/province.js'),view=viewport(g),env=await province(view.renderer,chart,g);view.mount()
  window.watch=async(x,z,up,yaw,pitch)=>{
   const W=900,H=560;g.walker={x,z,y:Math.max(0,chart.height(x,z))+up,yaw,pitch,steps:0,lift:0}
   const step=dt=>{g.clock+=dt;g.w.time+=dt;env.onFoot(dt,g.walker)}
   for(let i=0;i<200;i++){step(1/60);if(i%4===0)await new Promise(r=>setTimeout(r,12))}
   const c=document.createElement('canvas');c.width=W;c.height=H;const q=c.getContext('2d',{willReadFrequently:true}),src=view.renderer.domElement
   const grab=()=>{q.drawImage(src,0,0,W,H);const p=q.getImageData(0,0,W,H).data,l=new Float32Array(W*H);for(let i=0;i<l.length;i++)l[i]=.3*p[i*4]+.6*p[i*4+1]+.1*p[i*4+2];return l}
   const N=40,sum=new Float32Array(W*H);let A,B
   for(let i=0;i<N;i++){step(1/60);const C=grab();if(A&&B)for(let k=0;k<C.length;k++){const u=B[k]-A[k],v=C[k]-B[k];if(u*v<0)sum[k]+=Math.min(Math.abs(u),Math.abs(v))};A=B;B=C}
   const shot=c.toDataURL('image/png'),im=q.createImageData(W,H),rows=[]
   for(let y=0;y<H;y++){let s=0;for(let x=0;x<W;x++){const k=y*W+x,v=sum[k]/(N-2);s+=v;im.data[k*4]=v*90;im.data[k*4+1]=v>2?255:0;im.data[k*4+3]=255}rows.push(s/W)}
   q.putImageData(im,0,0);return {shot,flip:c.toDataURL('image/png'),rows}
  }
 },[process.env.QUALITY||'balanced',+process.env.CLOCK||700])
 for(const [i,s] of spots.entries()){
  const r=await page.evaluate(s=>window.watch(...s),s);for(const k of ['shot','flip'])writeFileSync(`${out}/${i}-${k}.png`,Buffer.from(r[k].split(',')[1],'base64'))
  const band=[];for(let y=0;y<560;y+=20)band.push(r.rows.slice(y,y+20).reduce((a,b)=>a+b)/20)
  console.log(i,s.join(),'all',(r.rows.reduce((a,b)=>a+b)/560).toFixed(3),'bands',band.map(b=>b.toFixed(2)).join(' '))
 }
}finally{await browser.close()}
