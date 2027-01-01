// The moving picture behind the title page, filmed in the game itself.
//   node tools/film.mjs <shot> [out folder]      STILL=1 takes three pictures instead
// Then tools/film.sh puts the shots together.
process.env.VITE_DIAG='1'
import {writeFileSync,mkdirSync} from 'node:fs'
import {voyage,wait} from '../tests/harness.mjs'
import {supply} from '../shared/navy.js'
// from and to are where the camera is and what it looks at, in metres; y is
// above the lake. ship is x, z, heading.
const shots={
 // The bay at sunset, and the brig coming in past the inn.
 bay:{time:1290,secs:15,hull:'brig',ship:[-20962,490,-1.9],sail:1,from:[[-20944,9,556],[-21097,18,384],49],to:[[-20949,7.6,549],[-21100,18,384],46]},
 quay:{time:1312,secs:13,from:[[-21196,3.2,452],[-21131,13,378],46],to:[[-21184,3.8,447],[-21130,13,378],46]},
 mast:{time:1296,secs:13,hull:'brig',ship:[-20968,486,-1.15],sail:2,from:[[-20918,15,508],[-21096,8,444],44],to:[[-20931,13,504],[-21104,9,438],43]},
 above:{time:1300,secs:14,hull:'schooner',ship:[-21130,470,-1.3],sail:1,from:[[-21010,46,560],[-21172,4,404],46],to:[[-21032,42,550],[-21176,5,400],46]},
 galley:{time:1300,secs:13,hull:'packet',ship:[-21150,472,-1.9],sail:2,from:[[-21060,4.2,512],[-21230,12,470],40],to:[[-21064,4.4,508],[-21236,12,468],40]}
}
const name=process.argv[2]||'bay',out=process.argv[3]||process.env.HOME+'/.scratch/tmp/kingswake/film',s=shots[name],W=+process.env.W||2560,H=+process.env.H||1440
mkdirSync(out,{recursive:true})
const v=await voyage('film',({p,w,world,ashore})=>{
 const [x,,z]=s.from[0];w.time=s.time;p.shipless=false;p.god=true;ashore(x,z,Math.max(world.atlas.height(x,z),.2))
 if(s.ship){Object.assign(p.ship,{active:true,port:'',hull:s.hull,x:s.ship[0],z:s.ship[1],yaw:s.ship[2],sail:s.sail??1,canvas:1,speed:s.speed??2,anchor:false,grace:1e9,ambush:1e9});supply(p.ship)}
},{quality:'high',width:W,height:H,options:{fov:70}})
const {page}=v
try{
 page.setDefaultTimeout(120000);await wait(3500)
 await page.addStyleTag({content:'body>*:not(canvas):not(#game):not(:has(canvas)){opacity:0!important}#hud,#prompt,.hud{opacity:0!important}'})
 await page.evaluate(({from,to,secs})=>{
  const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),film=window.film={t:0,on:false,secs,frames:[],last:0}
  const pose=()=>{const [e,l,f]=[mix(from[0],to[0],film.t),mix(from[1],to[1],film.t),from[2]+(to[2]-from[2])*film.t];return {e,l,f}}
  const hold=()=>{const {e,l}=pose();if(kw.walker){kw.walker.x=e[0]+(e[0]-l[0])/12;kw.walker.z=e[2]+(e[2]-l[2])/12}}
  setInterval(hold,8);kw.clean=true
  kw.night.pose=c=>{
   const now=performance.now();if(film.on){film.t=Math.min(1,(now-film.at)/1000/secs);film.frames.push(now-film.last)}film.last=now
   const {e,l,f}=pose();hold();c.position.set(...e);c.near=.3;c.fov=f;c.lookAt(...l);return true
  }
 },s)
 await wait(7000)
 if(process.env.STILL){for(const t of [0,.5,1]){await page.evaluate(t=>{film.t=t},t);await wait(900);await page.screenshot({path:out+'/'+name+'-'+t*2+'.jpg',type:'jpeg',quality:92})}}
 else{
  const [data,frames]=await page.evaluate(async({secs})=>{
   const canvas=[...document.querySelectorAll('canvas')].sort((a,b)=>b.width*b.height-a.width*a.height)[0]
   const type=['video/webm;codecs=vp9','video/mp4;codecs=avc1.640033','video/webm'].find(t=>MediaRecorder.isTypeSupported(t))
   const rec=new MediaRecorder(canvas.captureStream(60),{mimeType:type,videoBitsPerSecond:120e6}),parts=[];rec.ondataavailable=e=>parts.push(e.data)
   const done=new Promise(r=>{rec.onstop=r});rec.start();film.at=performance.now();film.on=true
   await new Promise(r=>setTimeout(r,secs*1000+200));rec.stop();await done
   const blob=new Blob(parts),url=await new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(blob)})
   const f=film.frames.slice(5).sort((a,b)=>a-b);return [url.split(',')[1],{canvas:canvas.width+'x'+canvas.height,type,n:f.length,median:f[f.length>>1],p99:f[Math.floor(f.length*.99)],worst:f.at(-1)}]
  },s)
  writeFileSync(out+'/'+name+'.webm',Buffer.from(data,'base64'));console.log(name,JSON.stringify(frames))
 }
 console.log(v.errors.length?v.errors.slice(0,3):'ok film')
}catch(e){console.log(e.stack.slice(0,500))}
await v.close()
