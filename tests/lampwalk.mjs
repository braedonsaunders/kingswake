// Comes up to street lamps at night along one straight line and measures the same
// two metres of ground beside each from every distance. Ground does not get
// darker, or suddenly lighter, because somebody walks up to it.
//  SCENE=town TOWN=west node tests/lampwalk.mjs      SCENE=hold node tests/lampwalk.mjs
import {loadAtlas} from '../server/atlas.js'
import {district} from '../shared/streets.js'
import {settle} from './settle.mjs'
process.env.VITE_DIAG='1'
const {voyage,wait}=await import('./harness.mjs'),scene=process.env.SCENE||'town',port=process.env.TOWN||'west',{sin,cos,PI,hypot,max,min,abs,atan2,log2}=Math
const steps=(process.env.AT||'60,45,34,26,20,16,13,10,8,6').split(',').map(Number),tilt=.33
const atlas=loadAtlas(),d=scene==='town'&&district(atlas,atlas.ports.find(p=>p.id===port));let lamps=[]
const v=await voyage('lampwalk-'+(d?port:scene),o=>{
 const {p,w,ashore}=o;w.time=+process.env.CLOCK||1650;p.tool='hands';p.god=true
 if(d){const q=d.world(0,d.street-3);ashore(q.x,q.z,d.ground(q.x,q.z),d.yaw);p.district=port;lamps=d.lots.filter(l=>l.type==='lamp').map(l=>{const q=d.world(l.x,l.z);return {x:q.x,z:q.z,y:d.ground(q.x,q.z)}})}
 else{const {made}=settle(o,['lamp','cabin','lamp','store','lamp','tavern'],{grade:4});w.time=+process.env.CLOCK||1650;lamps=made.filter(b=>b.kind==='lamp').map(b=>({x:b.x,z:b.z,y:max(b.y||0,atlas.height(b.x,b.z))}))}
},{quality:process.env.QUALITY||'balanced'}),{page}=v
let bad=0
try{
 await wait(3500);await page.keyboard.press('F4');await wait(800);await page.keyboard.press('F2')
 const shut=(x,z)=>d?d.blocked(x,z):false
 const plan=lamps.map(l=>{let best=null;for(let i=0;i<16;i++){const a=i*PI/8,s=sin(a),c=cos(a),at={x:l.x+s*2,z:l.z+c*2};if(shut(at.x,at.z)||d&&abs(d.ground(at.x,at.z)-l.y)>.3)continue;let n=0;for(let r=1;r<60;r++)if(!shut(at.x+s*r,at.z+c*r)||r*Math.tan(tilt)>14)n++;else break;if(!best||n>best.n)best={n,a,at,l}}return best}).filter(Boolean).sort((a,b)=>b.n-a.n).slice(0,+process.env.N||3)
 for(const [i,{a,at,l}] of plan.entries()){
  const look=async r=>{const x=at.x+sin(a)*r*cos(tilt),z=at.z+cos(a)*r*cos(tilt),y=l.y+r*sin(tilt)-1.67;await page.evaluate(([x,y,z,yaw,pitch])=>{Object.assign(window.kw.soar.body,{x,y,z,yaw,pitch})},[x,y,z,atan2(at.x-x,z-at.z),-tilt])}
  // SIDE: metres off to one side, where a lamp's light runs out.
  const off=+process.env.SIDE||0,mx=at.x+cos(a)*off,mz=at.z-sin(a)*off,quad=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,w])=>[mx+u,(d?l.y:atlas.height(mx,mz))+.03,mz+w]),seen=[]
  for(const r of steps){
   await look(r);await wait(r===steps[0]?2600:1000)
   seen.push(await page.evaluate(async quad=>{
    const next=()=>new Promise(requestAnimationFrame),canvas=window.KWR.domElement,cam=window.kwCam();let sum=0
    const c=document.createElement('canvas');c.width=c.height=24;const g=c.getContext('2d',{willReadFrequently:true})
    for(let n=0;n<8;n++){
     await next();const P=quad.map(c=>{const v=cam.position.clone().set(...c).project(cam);return [(v.x+1)/2*canvas.width,(1-v.y)/2*canvas.height]}),X=P.map(p=>p[0]),Y=P.map(p=>p[1]),x0=Math.min(...X),y0=Math.min(...Y)
     g.drawImage(canvas,x0,y0,Math.max(...X)-x0,Math.max(...Y)-y0,0,0,24,24);const e=g.getImageData(0,0,24,24).data;let s=0;for(let i=0;i<e.length;i+=4)s+=.3*e[i]+.59*e[i+1]+.11*e[i+2];sum+=s/576
    }
    return sum/8
   },quad))
   if(process.env.LIST)console.log(r,await page.evaluate(()=>{const o=[];window.kw.scenery.traverseVisible(l=>{if(l.isLight&&l.intensity>.001)o.push((l.name||l.type)+' '+l.intensity.toFixed(1)+(l.distance?' d'+l.distance:''))});return o.join(', ')+' | exposure '+window.KWR.toneMappingExposure+' dark '+window.kw.lamps.dark.toFixed(2)}))
   if(process.env.SNAPS&&i<1)await v.snap(String(r).padStart(3,'0'))
  }
  const swing=max(...seen)/min(...seen)-1;let jump=0;for(let k=1;k<seen.length;k++)jump=max(jump,abs(log2(seen[k]/seen[k-1])));if(swing>.35)bad++
  console.log('lamp',i+1,' ',steps.map((r,k)=>r+'m '+seen[k].toFixed(0)).join('  '),' lightest over darkest +'+(swing*100).toFixed(0)+'%, largest step '+((2**jump-1)*100).toFixed(0)+'%')
 }
 if(!plan.length){console.log('no lamps');bad++}
}finally{await v.close()}
console.log(bad?'NOT EVEN: '+bad:'even at every distance');process.exitCode=bad?1:0
