// The little pictures on the pages of the mirror: every face, every garment as it
// hangs with nobody in it, and every hat. URL=<a server running --dev> node tools/people/cards.mjs [faces] [wear] [hats]
import {chromium} from 'playwright'
import {writeFileSync} from 'node:fs'
const url=process.env.URL||'http://127.0.0.1:4181',want=process.argv.slice(2),browser=await chromium.launch({channel:'chrome',args:['--use-angle=metal','--enable-gpu']})
const sheets={faces:[10,6,144],wear:[8,4,176],hats:[5,2,144]}
async function sheet(what){
 const [nx,ny,S]=sheets[what],page=await browser.newPage({viewport:{width:nx*S,height:ny*S},deviceScaleFactor:2});page.setDefaultTimeout(110000)
 page.on('pageerror',e=>console.log(e.message.slice(0,600)));page.on('console',m=>['error','warning'].includes(m.type())&&!/WebSocket|403/.test(m.text())&&console.log(m.text().slice(0,900)))
 await page.route('**/blank',r=>r.fulfill({contentType:'text/html',body:'<body style="margin:0;background:transparent"></body>'}));await page.goto(url+'/blank')
 const data=await page.evaluate(async({what,nx,ny,S})=>{
  const L=await import('/src/light.js'),T=await import('/node_modules/.vite/deps/three.js'),shop=await import('/src/tailorShop.js'),C=await import('/src/cloth.js'),K=await import('/src/kinds.js'),P=await import('/src/props.js'),{hats}=await import('/shared/looks.js')
  const r=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});r.setPixelRatio(2);r.setSize(innerWidth,innerHeight);document.body.append(r.domElement);r.toneMapping=T.ACESFilmicToneMapping;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;r.autoClear=false;r.setClearColor(0,0);C.bringCloth(r)
  const s=new T.Scene();s.add(new T.HemisphereLight(0xdfe6ee,0x8f6f4e,2.2));const k=new T.DirectionalLight(0xffeed6,3.7);k.castShadow=true;k.shadow.bias=-.0005;s.add(k,k.target);const cast=L.sunShadow(r,k,{span:1.4,reach:5,depth:14}),rim=new T.DirectionalLight(0xa9c8f2,2.4);rim.position.set(-2.6,3.4,4.6);s.add(rim)
  const wait=async f=>{for(let n=0;n<400&&!f();n++)await new Promise(y=>setTimeout(y,25))},sun=new T.Vector3(2.3,3.3,-4.2).normalize(),c=new T.PerspectiveCamera(16,1,.05,20)
  const shoot=(i,o,at,far)=>{const x=i%nx*S,y=innerHeight-(Math.floor(i/nx)+1)*S;s.add(o);c.position.set(at.x,at.y+far*.03,at.z-far);c.lookAt(at);r.setScissorTest(true);r.setViewport(x,y,S,S);r.setScissor(x,y,S,S);cast.follow(at,sun);L.lightData[50]=.012/2.8;L.lightData[4*4+3]=-1;r.shadowMap.needsUpdate=true;r.clear();r.render(s,c);s.remove(o)}
  const figure=async(spec,dyes,only)=>{
   const cut=shop.tailored(spec);C.fetchCloth([spec.sex==='m'?'m':'w',...spec.wear]);await wait(()=>cut.ready);if(spec.head){const f=C.faceMaps(spec.head);await wait(()=>f.ready)}
   let geo=cut.levels[0];if(only!=null){geo=geo.clone();const p=geo.attributes.part,ix=cut.levels[0].index.array,keep=[];for(let i=0;i<ix.length;i+=3)if(p.getX(ix[i])===only)keep.push(ix[i],ix[i+1],ix[i+2]);geo.setIndex(keep)}
   const m=C.fabric({face:spec.head,dyes});m.side=T.DoubleSide;const mesh=new T.SkinnedMesh(geo,m);mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false
   const rig=shop.rigOf(spec.sex),bones={};for(const [n,[up,x,y,z]] of Object.entries(rig)){const b=bones[n]=new T.Bone();b.name=n;const [,a,d,e]=up?rig[up]:[0,0,0,0];b.position.set((x-a)*.01,(y-d)*.01,(z-e)*.01);(bones[up]||mesh).add(b)}
   mesh.bind(new T.Skeleton(Object.values(bones),cut.inverses),new T.Matrix4());for(const q of [-1,1]){bones['arm'+q].rotation.z=q*.16;bones['elbow'+q].rotation.x=.12}
   const g=new T.Group();g.add(mesh);g.userData={cut,geo};return g
  }
  if(what==='faces')for(const [i,h] of K.heads.entries()){
   const g=await figure({sex:h.sex,shape:h.age===3?{age:.8}:{},wear:h.sex==='c'?['smock','trousers','boots'].map(n=>n):h.sex==='w'?['blouse','trousers','boots']:['shirt','trousers','boots'],head:h.id},{top:0x8f8672,bottom:0x333333});g.rotation.y=.3;await new Promise(y=>setTimeout(y,60))
   const y=h.sex==='c'?1.655:1.665;shoot(i,g,new T.Vector3(0,y,0),h.sex==='c'?1.38:1.34)
  }
  if(what==='wear')for(const [i,[n,w]] of Object.entries(K.garments).entries()){
   const sex=w.sex==='w'?'w':'m',dye={top:n==='robe'?0x5a4632:n==='suit'?0x3c4048:n==='waistcoat'?0x4a4038:n==='tunic'?0x6a4c34:n==='gansey'?0x3b5068:n==='cable'?0xb9ab8c:n==='stripes'?0x55708a:0xc4b596,bottom:n==='gown'?0x6a2f33:n==='dress'?0x3f5a45:n==='frockdress'?0x7c5a66:n==='skirt'?0x5a3f4a:n==='overalls'?0x3a4a60:0x5a4632,second:n==='apron'?0xc9bea2:n==='bodice'?0x3a4a35:n==='wintercoat'?0x6a3226:n==='frock'?0x33383f:0x4a4a3c}
   const g=await figure({sex,shape:{},wear:K.dress([n]),head:null},dye,shop.garmentNo(n));await wait(()=>w.layer==null||C.cloths[0].image?.depth);await new Promise(y=>setTimeout(y,160))
   // As big as it goes in the picture, measured the way it hangs.
   const mesh=g.children[0],geo=g.userData.geo,v=new T.Vector3(),b=new T.Box3();g.updateMatrixWorld(true);mesh.skeleton.update();const seen=new Set(geo.index.array);for(const q of seen){v.fromBufferAttribute(geo.attributes.position,q);mesh.applyBoneTransform(q,v);b.expandByPoint(v)}
   const mid=b.getCenter(new T.Vector3()),d=b.getSize(new T.Vector3());g.position.set(-mid.x,0,-mid.z);const pivot=new T.Group();pivot.add(g);pivot.rotation.y=w.kind==='feet'?.75:.35
   shoot(i,pivot,new T.Vector3(0,mid.y,0),Math.max(d.y,(d.x+d.z*.5)*(w.kind==='feet'?1.05:.98))*.56/Math.tan(8*Math.PI/180))
  }
  if(what==='hats'){
   P.loadProps(r);await new Promise(f=>P.whenReady(f));for(const [i,n] of hats.entries()){const g=new T.Group();g.add(P.stock([P.piece('hat_'+n,0,0,0,0,1,n==='felt'?0x5a4c40:n==='tuque'?0xa33a30:n==='bonnet'?0x5c6e78:null)]));g.rotation.y=.7;await new Promise(y=>setTimeout(y,60));shoot(i,g,new T.Vector3(0,n==='topper'?.05:n==='tuque'||n==='fur'?.06:.03,0),n==='straw'||n==='felt'||n==='souwester'?1.85:1.45)}
  }
  const o=document.createElement('canvas'),q=o.getContext('2d');o.width=nx*S;o.height=ny*S;q.imageSmoothingQuality='high';q.drawImage(r.domElement,0,0,o.width,o.height);return o.toDataURL('image/webp',.86)
 },{what,nx,ny,S})
 await page.close();writeFileSync('public/folk/'+what+'.webp',Buffer.from(data.split(',')[1],'base64'))
}
try{for(const w of want.length?want:Object.keys(sheets))await sheet(w)}finally{await browser.close()}
