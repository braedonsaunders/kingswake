// The moving picture behind the title page, filmed in the game itself.
//   node tools/film.mjs <shot> [out folder]      STILL=1 takes three pictures instead
// Then tools/film.sh puts the shots together.
process.env.VITE_DIAG='1'
import {writeFileSync,mkdirSync} from 'node:fs'
import {voyage,wait} from '../tests/harness.mjs'
import {supply} from '../shared/navy.js'
import {loadAtlas} from '../server/atlas.js'
import {district} from '../shared/streets.js'
// A shot belongs to a town: x is along its quay, z out over the water from it
// and y above the lake. from and to are where the camera is, what it looks at and
// how wide it sees. ship is x, z and heading, 0 straight at the town.
const shots={
 // Out of the dark with the sun coming up, past the lamps of the dwarves.
 keel:{town:'lamp',time:1470,secs:15,hull:'liner',trim:'dwarf',ship:[34,150,.5],sail:1,from:[[96,7,172],[-20,20,-40],48],to:[[84,8,160],[-22,22,-40],45]},
 elves:{town:'bell',time:1455,secs:13,hull:'schooner',trim:'elf',ship:[-40,120,-.5],sail:1,from:[[-70,4,150],[10,16,-30],46],to:[[-62,4.6,142],[12,17,-30],45]},
 orcs:{town:'thorn',time:1500,secs:13,hull:'frigate',trim:'orc',ship:[30,118,.4],sail:1,from:[[58,5,140],[-8,16,-30],45],to:[[50,5.6,132],[-10,17,-30],44]},
 reeds:{town:'veil',time:330,secs:13,from:[[-24,3,96],[6,14,-40],46],to:[[-16,3.4,88],[6,15,-40],45]},
 anchor:{town:'crown',time:1480,secs:14,hull:'brig',trim:'human',ship:[-60,210,-.35],sail:2,from:[[-110,24,250],[20,20,-60],44],to:[[-96,20,236],[22,22,-60],43]},
 // A portrait for the front page of the repository, taken as a still.
 warden:{town:'white',time:700,secs:3,role:'court'}
}
const name=process.argv[2]||'bay',out=process.argv[3]||process.env.HOME+'/.scratch/tmp/kingswake/film',plan=shots[name],W=+process.env.W||2560,H=+process.env.H||1440
mkdirSync(out,{recursive:true})
const A=loadAtlas(),d=district(A,A.ports.find(p=>p.id===plan.town)),spot=([x,y,z])=>{const q=d.world(x,z);return [q.x,y,q.z]},view=([e,l,f])=>[spot(e),spot(l),f]
const close=(x,y,z,yaw,r,h,f)=>{const c=[x+Math.sin(yaw)*r,y+h,z+Math.cos(yaw)*r];return [c,[x,y+h-.06,z],f]}
const n=plan.role&&d.npc.find(n=>n.role===plan.role)
const pose=n?close(n.x,n.y,n.z,n.yaw+.35,2.3,1.62,34):null
const s={...plan,from:pose||view(plan.from),to:pose||view(plan.to)}
if(plan.ship){const [x,z,turn]=plan.ship,q=d.world(x,z),o=d.world(x+Math.sin(turn)*10,z-Math.cos(turn)*10);s.ship=[q.x,q.z,Math.atan2(o.x-q.x,q.z-o.z)]}
const v=await voyage('film',({p,w,world,ashore})=>{
 const [x,,z]=s.from[0];w.time=s.time;p.shipless=false;p.god=true;ashore(x,z,Math.max(world.atlas.height(x,z),.2))
 if(s.ship){Object.assign(p.ship,{active:true,port:'',hull:s.hull,fit:{...p.ship.fit,paint:s.trim},x:s.ship[0],z:s.ship[1],yaw:s.ship[2],sail:s.sail??1,canvas:1,speed:s.speed??2,anchor:false,grace:1e9,ambush:1e9});supply(p.ship)}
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
