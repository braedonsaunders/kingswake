// Every kind of thing that is a picture further out and a model close by, from the
// same eye as both, to see that they are of a size and a colour.
//  AT="x,z,yaw" OUT=dir node tests/saplings.mjs
process.env.VITE_DIAG='1'
const {voyage,wait}=await import('./harness.mjs')
import {writeFileSync} from 'node:fs'
import {loadAtlas} from '../server/atlas.js'
import {held as before} from './held.mjs'
const env=process.env,atlas=loadAtlas(),[X,Z,yaw]=(env.AT||'4080,-10752,.7').split(',').map(Number)
const v=await voyage('saplings',({p,w})=>{w.time=+env.CLOCK||700;p.god=true;p.shipless=false;p.travel={x:X,z:Z,y:atlas.height(X,Z),yaw,pitch:0,steps:0};p.district=''},{quality:env.QUALITY||'balanced',before,source:true})
try{
 await wait(4500)
 const out=await v.page.evaluate(async({X,Z,far})=>{
  const g=window.kw,cam=window.kwCam(),R=window.KWR,c=R.domElement,W=c.width,H=c.height;window.kwBench=true;await new Promise(r=>setTimeout(r,300))
  // The stage owns the visible grass. The woodland rings retain the
  // original stems even after a tile leaves the scene graph.
  const young=[]
  for(const ring of window.kwBeds)for(const {mesh} of ring.cache.values()){
   const a=mesh?.geometry.attributes
   if(!a?.spray||!a.stem||mesh.name!=='Bracken, meadow and marsh')continue
   for(let i=0;i<a.spray.count;i++){
    const k=a.spray.getZ(i)%32
    if((k===14||k===15)&&a.stem.getW(i)>1.2)young.push({k,x:a.stem.getX(i),y:a.stem.getY(i),z:a.stem.getZ(i),h:a.stem.getW(i)})
   }
  }
  const big=document.createElement('canvas');big.width=W;big.height=H;const b=big.getContext('2d',{willReadFrequently:true}),out=[],clock=g.clock
  for(const o of young.filter(o=>Math.hypot(o.x-X,o.z-Z)<45).slice(0,14)){
   const ys=[.3,1.9,3.5,5.1],shots=[]
   for(const a of ys){const x=o.x+Math.sin(a)*8,z=o.z-Math.cos(a)*8,yaw=Math.atan2(o.x-x,z-o.z);g.walker.x=x;g.walker.z=z;window.kwPose=[x,o.y+1.2,z,yaw]
    const take=h=>{for(let i=0;i<3;i++){window.kwHold=h;g.clock=clock;R.shadowMap.needsUpdate=true;window.kwPaint(0)}b.drawImage(c,0,0);const r=o.h/8/(2*Math.tan(cam.fov*Math.PI/360))*H,x0=W/2-r*.5|0,y0=H/2+r*(1.2/o.h)-r*1.02|0,w=r|0,h_=r*1.02|0;return {d:b.getImageData(x0,Math.max(0,y0),w,h_),w,h:h_}}
    const near=take([o.x+Math.sin(a)*8,o.y+1.2,o.z-Math.cos(a)*8]),out_=take([o.x+Math.sin(a)*40,o.y+1.2,o.z-Math.cos(a)*40])
    shots.push([near,out_])}
   const sum=k=>{let s=[0,0,0],n=0;for(const p of shots){const q=p[k].d.data;for(let i=0;i<q.length;i+=4){s[0]+=q[i];s[1]+=q[i+1];s[2]+=q[i+2];n++}}return s.map(v=>+(v/n).toFixed(1))}
   const tile=document.createElement('canvas');tile.width=640;tile.height=160;const t=tile.getContext('2d');shots.forEach((p,i)=>p.forEach((q,k)=>{const s=document.createElement('canvas');s.width=q.w;s.height=q.h;s.getContext('2d').putImageData(q.d,0,0);t.drawImage(s,(i*2+k)*80,0,80,160)}))
   out.push({k:o.k,h:o.h,model:sum(0),card:sum(1),img:tile.toDataURL('image/jpeg',.92)})
  }
  return out
 },{X,Z})
 if(!out.length)throw Error('No saplings in view')
 out.forEach((o,i)=>{console.log(o.k,o.h.toFixed(2),'model',o.model.join(' '),'card',o.card.join(' '));writeFileSync(v.out+'/y'+i+'.jpg',Buffer.from(o.img.split(',')[1],'base64'))})
}finally{await v.close()}
