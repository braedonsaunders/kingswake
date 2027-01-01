// Along a galley's promenade at night, measuring the same planks further on from
// every step of the way. A lamp does not go up or down for whoever walks past it.
process.env.VITE_DIAG='1'
const {voyage,wait}=await import('./harness.mjs')
import {loadAtlas} from '../server/atlas.js'
import {shipOf,galleyAt} from '../shared/galleys.js'
import {toWorld,Y1} from '../shared/galleyDeck.js'
const A=loadAtlas(),S=shipOf.get('augusta'),{log2,abs,max,min}=Math,X=3.9,y=Y1
// A moment of the night when she is well out and going straight.
let T=1660;for(let t=1640;t<2200;t+=5){const s=galleyAt(A,S,t);if(!s.port&&s.eta>60&&s.speed>7){T=t;break}}
const v=await voyage('decklights',({p,w})=>{w.time=T;const s=galleyAt(A,S,T),z=-11,q=toWorld(s,X,z);p.god=true;p.travel={x:q.x,z:q.z,y,yaw:s.yaw+Math.PI,pitch:-.18,steps:0,deck:{id:'augusta',x:X,z,y,yaw:Math.PI}};p.district='';p.line={paid:'augusta'}},{quality:process.env.QUALITY||'balanced'}),{page}=v
let bad=0
try{
 await wait(5000);const spots=[[3.9,8],[3.9,12],[3.9,15]],seen=spots.map(()=>[]),walk=[-11,-8,-5.5,-3,-1,1,3,5,6.5]
 for(const z of walk){
  await page.evaluate(([x,z])=>{const q=window.kw.walker;Object.assign(q.deck,{x,z});q.pitch=-.12},[X,z]);await wait(700)
  const m=await page.evaluate(async([spots,y])=>{
   const next=()=>new Promise(requestAnimationFrame),canvas=window.KWR.domElement,cam=window.kwCam(),l=window.kw.galleys.list.find(l=>l.s.id==='augusta'),c=document.createElement('canvas');c.width=c.height=16;const g=c.getContext('2d',{willReadFrequently:true}),out=spots.map(()=>0)
   for(let n=0;n<8;n++){await next();const s=l.at,co=Math.cos(s.yaw),si=Math.sin(s.yaw)
    spots.forEach(([X,Z],i)=>{const P=[[-.5,-.6],[.5,-.6],[.5,.6],[-.5,.6]].map(([a,b])=>{const x=X+a,z=Z+b,v=cam.position.clone().set(s.x+x*co-z*si,y+.02,s.z+x*si+z*co).project(cam);return [(v.x+1)/2*canvas.width,(1-v.y)/2*canvas.height]}),U=P.map(p=>p[0]),V=P.map(p=>p[1]),x0=Math.min(...U),y0=Math.min(...V)
     g.drawImage(canvas,x0,y0,Math.max(...U)-x0,Math.max(...V)-y0,0,0,16,16);const e=g.getImageData(0,0,16,16).data;let t=0;for(let k=0;k<e.length;k+=4)t+=.3*e[k]+.59*e[k+1]+.11*e[k+2];out[i]+=t/256/8})}
   return out},[spots,y])
  m.forEach((b,i)=>{if(spots[i][1]-z>2.4)seen[i].push(b)});if(process.env.SNAPS)await v.snap('z'+String(z+20).padStart(4,'0'))
 }
 seen.forEach((s,i)=>{let jump=0;for(let k=1;k<s.length;k++)jump=max(jump,abs(log2(s[k]/s[k-1])));const swing=max(...s)/min(...s)-1;if(swing>.45||jump>.36)bad++;console.log('planks at',spots[i][1],s.map(b=>b.toFixed(0)).join(' '),' +'+(swing*100).toFixed(0)+'%, largest step '+((2**jump-1)*100).toFixed(0)+'%')})
}finally{await v.close()}
console.log(bad?'NOT EVEN: '+bad:'even all the way along');process.exitCode=bad?1:0
