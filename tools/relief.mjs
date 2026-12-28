// The model of the lake that stands in the Lake Room: a painted picture of the
// ground and a sheet of heights to push it up with. Run against a dev server:
//   node tools/relief.mjs http://127.0.0.1:4181 <work dir>
// It leaves relief.png in the work dir, for tools/ktx.py, and writes
// public/lake/model.bin itself.
import {writeFileSync} from 'node:fs'
import {chromium} from 'playwright'
import {relief} from '../shared/quayRooms.js'
const [url,work]=process.argv.slice(2),W=3072,H=1280
const b=await chromium.launch({channel:'chrome'}),page=await b.newPage()
page.on('console',m=>console.log(m.text()));page.on('pageerror',e=>console.log(e.message))
await page.goto(url)
const out=await page.evaluate(async([R,W,H])=>{
 const [{loadAtlas},{realmLand},{chartTiles},{places}]=await Promise.all(['/src/atlas.js','/shared/lakeside.js','/src/chartTiles.js','/shared/gazetteer.js'].map(p=>import(p)))
 const chart=realmLand(await loadAtlas(),[]),land=(chart.source||chart).country,tiles=chartTiles(chart)
 const sx=x=>(x-R.x0)/(R.x1-R.x0)*W,sz=z=>(z-R.z0)/(R.z1-R.z0)*H,scale=W/(R.x1-R.x0)
 const canvas=()=>Object.assign(document.createElement('canvas'),{width:W,height:H}),layers={dry:canvas().getContext('2d',{willReadFrequently:true}),wet:canvas().getContext('2d',{willReadFrequently:true})}
 // The chart only keeps so many of its squares at once, so it is done in strips.
 for(let s=0;s<4;s++){
  const a={x:R.x0+(R.x1-R.x0)*s/4,z:R.z0},b={x:R.x0+(R.x1-R.x0)*(s+1)/4,z:R.z1};let lay
  for(let i=0;i<4000;i++){lay=tiles.plan(a,b,scale*1.9);if(!tiles.busy&&i>2)break;tiles.work(150);await new Promise(r=>setTimeout(r,2))}
  await new Promise(r=>setTimeout(r,300));lay=tiles.plan(a,b,scale*1.9)
  for(const k in layers){const x=layers[k];x.save();x.beginPath();x.rect(Math.round(W*s/4),0,Math.round(W/4),H);x.clip();x.scale(1/1.9,1/1.9);lay(x,k,v=>sx(v)*1.9,v=>sz(v)*1.9);x.restore()}
 }
 const dry=layers.dry.getImageData(0,0,W,H),wet=layers.wet.getImageData(0,0,W,H),c=canvas(),x=c.getContext('2d'),o=x.createImageData(W,H)
 const h=chart.fast||chart.height,px=(R.x1-R.x0)/W
 for(let j=0;j<H;j++){for(let i=0;i<W;i++){
  let n=0;for(const [u,v] of [[.25,.25],[.75,.25],[.25,.75],[.75,.75]])if(h(R.x0+(i+u)*px,R.z0+(j+v)*px)>0)n+=.25
  const p=(j*W+i)*4
  // Brighter than a chart: somebody has been at it with a very small brush.
  for(let k=0;k<3;k++){const d=dry.data[p+k],w=wet.data[p+k],g=[1.4,1.5,1.36][k],e=[.62,.86,1.02][k];o.data[p+k]=Math.min(255,d*g)*n+Math.min(255,w*e)*(1-n)}
  if(n>.1&&n<.95)for(let k=0;k<3;k++)o.data[p+k]=o.data[p+k]*.55+[206,190,146][k]*.45
  o.data[p+3]=255}
  if(j%64===0)await new Promise(r=>setTimeout(r))}
 x.putImageData(o,0,0)
 // Rivers and ponds, with one hair.
 x.save();x.scale(scale,scale);x.translate(-R.x0,-R.z0);x.lineCap=x.lineJoin='round'
 for(const q of land.streams){if(q.half<2.2)continue;const p=q.points;x.beginPath();x.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)x.lineTo(p[i],p[i+1]);x.lineWidth=Math.max(q.half*2,(q.half>8?2:1.3)/scale);x.strokeStyle='#2f6f86';x.stroke()}
 for(const w of land.waters){if(w.gone||w.area<16000)continue;x.beginPath();for(const p of w.rings){x.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)x.lineTo(p[i],p[i+1]);x.closePath()}x.fillStyle='#2b6a84';x.fill('evenodd')}
 x.restore()
 // Names, in the hand of somebody who did not hurry.
 await document.fonts.load('500 22px Lora').catch(()=>{})
 const put=[],fits=(a,b,w,h)=>{for(const q of put)if(Math.abs(q[0]-a)<(q[2]+w)/2&&Math.abs(q[1]-b)<(q[3]+h)/2)return false;put.push([a,b,w,h]);return true}
 for(const p of chart.ports){const X=sx(p.x),Y=sz(p.z);put.push([X,Y,34,30])}
 for(const p of [...places].sort((a,b)=>b.weight-a.weight)){
  if(p.weight<2)continue
  const isle=p.kind==='isle'||p.kind==='cape'||p.kind==='cliff',size=[0,0,17,22,27][p.weight]||27,X=sx(p.x),Y=sz(p.z)
  if(X<60||X>W-60||Y<24||Y>H-24)continue
  x.font=(isle?'500 ':'italic 500 ')+size+'px Lora, Georgia, serif';x.letterSpacing=isle?'0px':'1.5px';x.textAlign='center';x.textBaseline='middle'
  const w=x.measureText(p.name).width,spots=[[X,Y],[X,Y-size*1.3],[X,Y+size*1.3],[X+w/2+20,Y],[X-w/2-20,Y]],at=spots.find(([a,b])=>a-w/2>8&&a+w/2<W-8&&fits(a,b,w+6,size))
  if(!at)continue
  x.lineWidth=4;x.lineJoin='round';x.strokeStyle='#0c1d26b0';x.strokeText(p.name,...at);x.fillStyle=isle?'#fff1cd':'#d9ecec';x.fillText(p.name,...at)
 }
 const grid=new Uint8Array(R.nx*R.nz)
 for(let j=0;j<R.nz;j++)for(let i=0;i<R.nx;i++){const X=R.x0+(R.x1-R.x0)*i/(R.nx-1),Z=R.z0+(R.z1-R.z0)*j/(R.nz-1),s=60;let y=0;for(const [u,v] of [[0,0],[s,0],[-s,0],[0,s],[0,-s]])y+=Math.max(0,h(X+u,Z+v))/5;grid[j*R.nx+i]=Math.min(255,Math.round(y))}
 return {png:c.toDataURL('image/png').split(',')[1],grid:Array.from(grid)}
},[relief,W,H])
writeFileSync(work+'/relief.png',Buffer.from(out.png,'base64'));writeFileSync(new URL('../public/lake/model.bin',import.meta.url),Buffer.from(out.grid));await b.close()
console.log('heights to',Math.max(...out.grid))
