// Drops a plumb line all over a town and lists any two floors lying in the same place.
//  TOWNS=west,oak STEP=.45 node tests/floors.mjs
import {chromium} from 'playwright'
import {writeFileSync} from 'node:fs'
const url=process.env.URL||'http://127.0.0.1:4181/',towns=(process.env.TOWNS||'west').split(','),step=+process.env.STEP||.45,gap=+process.env.GAP||.012
const browser=await chromium.launch({channel:'chrome',args:['--use-angle=metal','--ignore-gpu-blocklist']})
try{
 const page=await browser.newPage({viewport:{width:900,height:560}});page.setDefaultTimeout(600000)
 page.on('pageerror',e=>console.log('PAGE',e.message.slice(0,900)))
 await page.route(/\/src\/main\.js/,r=>r.fulfill({contentType:'text/javascript',body:"import '/src/style.css'"}))
 await page.routeWebSocket('**/*',()=>{})
 await page.goto(url)
 await page.evaluate(async quality=>{
  document.querySelector('#front').hidden=true
  const at=x=>import(x),{viewport}=await at('/src/viewport.js'),{warmStone}=await at('/src/wildStone.js'),{World}=await at('/server/world.js').catch(()=>({}));await warmStone()
  const {vessel}=await at('/shared/navy.js'),{loadAtlas}=await at('/src/atlas.js'),{realmLand}=await at('/shared/lakeside.js'),chart=realmLand(await loadAtlas(),[])
  const {stageWorld}=await import('/tests/studio.mjs')
  const p={id:1,name:'A',tool:'hands',gear:{},perks:{},skills:{},ship:vessel(1,chart.ports[0]),travel:{}},g=window.g=stageWorld({w:{time:700,province:{builds:[],logs:{},felled:{},damage:{},enemies:[]},felled:{},fleet:{enemies:[],wrecks:[],shots:[]}},p,players:[p],options:{fov:72,quality},mode:'play',clock:0,homeEdits:[],clean:true})
  const {province,engine:T}=await at('/src/province.js'),{district}=await at('/shared/streets.js'),view=g.view=await viewport(g),env=await province(view.renderer,chart,g,{send(){}});view.mount();g.hold=view.hold
  window.flips=async(id,x,z,a,b)=>{
   const port=chart.ports.find(q=>q.id===id),d=district(chart,port),yaw=port.yaw+a,W=900,H=560
   const put=t=>{const p=d.world(x+Math.sin(a)*t,z-Math.cos(a)*t);g.walker={x:p.x,z:p.z,y:d.ground(p.x,p.z),yaw,pitch:b,steps:0,lift:0}}
   put(0);for(let i=0;i<240;i++){g.clock+=.02;env.onFoot(i<150?0:.02,g.walker);if(i%4===0)await new Promise(r=>setTimeout(r,14))}
   const c=document.createElement('canvas');c.width=W;c.height=H;const q=c.getContext('2d',{willReadFrequently:true}),src=view.renderer.domElement
   const grab=()=>{q.drawImage(src,0,0,W,H);const p=q.getImageData(0,0,W,H).data,l=new Float32Array(W*H);for(let i=0;i<l.length;i++)l[i]=.3*p[i*4]+.6*p[i*4+1]+.1*p[i*4+2];return l}
   const run=async move=>{const sum=new Float32Array(W*H);let A,B;for(let i=0;i<26;i++){g.clock+=1/60;if(move)put(i*.004);env.onFoot(1/60,g.walker);const C=grab();if(A&&B)for(let k=0;k<C.length;k++){const u=B[k]-A[k],v=C[k]-B[k];if(u*v<0&&Math.min(Math.abs(u),Math.abs(v))>9)sum[k]++}A=B;B=C}return sum}
   const still=await run(false),moved=await run(true),shot=c.toDataURL('image/png'),im=q.createImageData(W,H);let n=0,m=0
   for(let k=0;k<moved.length;k++){const v=moved[k]>=4?255:moved[k]*30;im.data[k*4]=v;im.data[k*4+1]=still[k]>=4?255:0;im.data[k*4+2]=0;im.data[k*4+3]=255;n+=moved[k]>=4;m+=still[k]>=4}
   q.putImageData(im,0,0);return {shot,flip:c.toDataURL('image/png'),n,still:m}
  }
  window.scan=async(id,step,gap)=>{
   const port=chart.ports.find(q=>q.id===id),d=district(chart,port),q=d.spawn
   g.walker={x:q.x,z:q.z,y:q.y,yaw:port.yaw,pitch:-.1,steps:0,lift:0}
   for(let i=0;i<220;i++){g.clock+=.02;env.onFoot(i<150?0:.02,g.walker);if(i%4===0)await new Promise(r=>setTimeout(r,14))}
   const list=[];env.scene.updateMatrixWorld()
   const box=new T.Box3(),around=new T.Box3().setFromCenterAndSize(new T.Vector3(q.x,5,q.z),new T.Vector3(320,60,320))
   function visit(o){
    if(!o.isMesh||o.isStageBatch||!o.geometry?.attributes?.position?.array?.length||o.isSkinnedMesh)return
    const m=[].concat(o.material)[0];if(!m||m.colorWrite===false||m.depthWrite===false)return
    if(!o.isInstancedMesh){box.setFromObject(o);if(!box.intersectsBox(around)||/water|sea|sky/i.test(o.name+m.name))return}
    list.push(o)
   }
   // Staged walls and paving retain their triangles for picking.
   env.scene.traverseVisible(visit)
   g.towns.pick(visit);g.sites.pick(visit)
   // Every upward triangle, hashed by the metre.
   const cells=new Map(),A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3(),n=new T.Vector3(),e=new T.Vector3(),M=new T.Matrix4();let tris=0
   for(const [w,o] of list.entries()){
    const g0=o.geometry,P=g0.attributes.position,I=g0.index,from=g0.drawRange.start,to=Math.min(from+g0.drawRange.count,I?I.count:P.count),names=[].concat(o.material)
    for(let k=0;k<(o.isInstancedMesh?o.count:1);k++){
     if(o.isInstancedMesh){o.getMatrixAt(k,M);M.premultiply(o.matrixWorld);A.setFromMatrixPosition(M);if(!around.containsPoint(A))continue}else M.copy(o.matrixWorld)
     for(let i=from;i+2<to;i+=3){
      A.fromBufferAttribute(P,I?I.getX(i):i).applyMatrix4(M);B.fromBufferAttribute(P,I?I.getX(i+1):i+1).applyMatrix4(M);C.fromBufferAttribute(P,I?I.getX(i+2):i+2).applyMatrix4(M)
      n.subVectors(B,A).cross(e.subVectors(C,A));const L=n.length();if(L<1e-7)continue
      const m=names.length>1?names[g0.groups.find(q=>i>=q.start&&i<q.start+q.count)?.materialIndex||0]:names[0]
      if(Math.abs(n.y)/L<.8||n.y<0&&m.side===T.FrontSide)continue
      const x0=Math.min(A.x,B.x,C.x),x1=Math.max(A.x,B.x,C.x),z0=Math.min(A.z,B.z,C.z),z1=Math.max(A.z,B.z,C.z);if(x1<q.x-150||x0>q.x+150||z1<q.z-150||z0>q.z+150)continue
      const t={a:A.toArray(),b:B.toArray(),c:C.toArray(),o:w,m:m.name||m.type,off:m.polygonOffset?m.polygonOffsetUnits:0};tris++
      for(let X=Math.max(Math.floor(x0/2),Math.floor((q.x-150)/2));X<=Math.min(Math.floor(x1/2),(q.x+150)/2);X++)for(let Z=Math.max(Math.floor(z0/2),Math.floor((q.z-150)/2));Z<=Math.min(Math.floor(z1/2),(q.z+150)/2);Z++){const key=X+','+Z;let l=cells.get(key);if(!l)cells.set(key,l=[]);l.push(t)}
     }
    }
   }
   const hit=(t,x,z)=>{const [ax,ay,az]=t.a,[bx,by,bz]=t.b,[cx,cy,cz]=t.c,D=(bz-cz)*(ax-cx)+(cx-bx)*(az-cz);if(Math.abs(D)<1e-9)return null;const u=((bz-cz)*(x-cx)+(cx-bx)*(z-cz))/D,v=((cz-az)*(x-cx)+(ax-cx)*(z-cz))/D;return u<0||v<0||u+v>1?null:u*ay+v*by+(1-u-v)*cy}
   const found=new Map();let looked=0
   for(let x=q.x-140;x<q.x+140;x+=step)for(let z=q.z-140;z<q.z+140;z+=step){
    const px=x+.137*step,pz=z+.071*step,l=cells.get(Math.floor(px/2)+','+Math.floor(pz/2));if(!l)continue
    const hits=[];for(const t of l){const y=hit(t,px,pz);if(y!==null)hits.push({y,t})}
    if(hits.length<2)continue;looked++
    hits.sort((a,b)=>b.y-a.y)
    // Only what can be seen: nothing within a hand above it.
    for(let i=0;i+1<hits.length;i++){const a=hits[i],b=hits[i+1];if(i&&hits[i-1].y-a.y<.12&&hits[i-1].y-a.y>gap)continue;if(a.y-b.y>gap||a.t.off!==b.t.off)continue;if(a.t.o===b.t.o&&a.t.m===b.t.m&&a.y-b.y<1e-5&&false)continue
     const p=d.local(px,pz),key=[list[a.t.o].name+'/'+a.t.m,list[b.t.o].name+'/'+b.t.m].sort().join('  ×  '),r=found.get(key)||{n:0,at:[],dy:[1,0]};r.n++;r.dy=[Math.min(r.dy[0],a.y-b.y),Math.max(r.dy[1],a.y-b.y)];r.lots??={};const k0=a.y.toFixed(1)+(a.y-b.y<1e-6?'=':'~');r.lots[k0]=r.lots[k0]||[0,p.x,p.x,p.z,p.z];const q0=r.lots[k0];q0[0]++;q0[1]=Math.min(q0[1],p.x);q0[2]=Math.max(q0[2],p.x);q0[3]=Math.min(q0[3],p.z);q0[4]=Math.max(q0[4],p.z);if(r.at.length<5||Math.random()<.02)r.at.push([p.x,p.z,a.y].map(v=>+v.toFixed(2)));found.set(key,r)}
   }
   return {meshes:list.length,tris,looked,found:[...found].sort((a,b)=>b[1].n-a[1].n).map(([k,r])=>({k,n:r.n,lots:Object.entries(r.lots).sort((a,b)=>b[1][0]-a[1][0]).slice(0,7).map(([y,q])=>y+' ×'+q[0]+' ['+q.slice(1).map(v=>v.toFixed(0))+']').join('  '),dy:r.dy.map(v=>+v.toFixed(4)),at:r.at.slice(-6)}))}
  }
 },process.env.QUALITY||'balanced')
 // LOOK=x,z,yaw,pitch (town measure): walks on slowly from there and marks what flips back and forth.
 if(process.env.LOOK){
  const out=process.env.OUT||'/tmp/floors';(await import('node:fs')).mkdirSync(out,{recursive:true})
  for(const [n,line] of process.env.LOOK.split(';').entries()){
   const [x,z,a,b]=line.split(',').map(Number)
   const r=await page.evaluate(async([id,x,z,a,b])=>flips(id,x,z,a,b),[towns[0],x,z,a,b])
   for(const k of ['shot','flip'])writeFileSync(`${out}/${towns[0]}_${n}_${k}.png`,Buffer.from(r[k].split(',')[1],'base64'));console.log(line,'flips',r.n,'still',r.still)
  }
  process.exitCode=0;await browser.close();process.exit()
 }
 for(const id of towns){
  const r=await page.evaluate(([id,s,g])=>scan(id,s,g),[id,step,gap]);console.log('==',id,'meshes',r.meshes,'triangles',r.tris,'columns',r.looked)
  for(const q of r.found.slice(0,+process.env.TOP||14))console.log(String(q.n).padStart(6),q.k,'Δ',q.dy.join('–'),JSON.stringify(q.at.slice(0,2)),'\n        ',q.lots)
 }
}finally{await browser.close()}
