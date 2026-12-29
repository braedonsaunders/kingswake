// PEOPLE='[{sex,shape,wear,head,dyes}]' VIEWS=front,back,neck,.. OUT=png : a row of people standing still, straight from the tailor
import {readFileSync} from 'node:fs'
import {chromium} from 'playwright'
const url=process.env.URL||'http://127.0.0.1:4395',{VIEWS='front,neck',OUT='/tmp/look.png'}=process.env,list=JSON.parse(process.env.PEOPLE||readFileSync(process.env.FILE,'utf8'))
const browser=await chromium.launch({channel:'chrome',args:['--use-angle=metal','--enable-gpu']})
try{
 const views=VIEWS.split(','),S=+(process.env.S||300),H=+(process.env.H||S)
 const page=await browser.newPage({viewport:{width:S*list.length,height:H*views.length}});page.setDefaultTimeout(50000)
 page.on('pageerror',e=>console.log(e.message.slice(0,900)));page.on('console',m=>['error','warning'].includes(m.type())&&!/WebSocket|403/.test(m.text())&&console.log(m.text().slice(0,2500)))
 await page.route('**/blank',r=>r.fulfill({contentType:'text/html',body:'<body style="margin:0;background:#444"></body>'}));await page.goto(url+'/blank')
 const out=await page.evaluate(async({list,views,S,H,POSE})=>{
  const L=await import('/src/light.js')
  const T=await import('/node_modules/.vite/deps/three.js'),shop=await import('/src/tailorShop.js'),C=await import('/src/cloth.js'),K=await import('/src/kinds.js')
  const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setPixelRatio(1);r.setSize(innerWidth,innerHeight);document.body.append(r.domElement);r.toneMapping=T.ACESFilmicToneMapping;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.autoClear=false;C.bringCloth(r)
  const s=new T.Scene();s.background=new T.Color(0x5d645f);s.add(new T.HemisphereLight(0xcfe0ff,0x6a5a44,2.1));const k=new T.DirectionalLight(0xfff0d8,4.2);k.position.set(2.2,3.2,-4);k.castShadow=true;k.shadow.bias=-.0005;s.add(k,k.target);const cast=L.sunShadow(r,k,{span:2,reach:6,depth:20});const k2=new T.DirectionalLight(0xdfe8ff,1.6);k2.position.set(-3,3,6);s.add(k2)
  const floor=new T.Mesh(new T.CircleGeometry(3,40).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:0x7d7a70}));floor.receiveShadow=true;s.add(floor)
  const wait=async f=>{for(let n=0;n<240&&!f();n++)await new Promise(y=>setTimeout(y,50))},notes=[]
  for(const [i,o] of list.entries()){
   const spec=o.kind?K.measure(o.kind,o.look):o.crowd?K.together(o.crowd,o.style||0):{sex:o.sex||'m',shape:o.shape||{},wear:K.dress(o.wear||[]),head:o.head};const cut=shop.tailored(spec);C.fetchCloth([spec.sex==='m'?'m':'w',...spec.wear]);await wait(()=>cut.ready);if(spec.head){const f=C.faceMaps(spec.head);await wait(()=>f.ready)}
   const m=C.fabric({face:spec.head,dyes:o.dyes||{},sex:spec.sex}),mesh=new T.SkinnedMesh(cut.levels[o.level||0],m);mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false
   const rig=shop.rigOf(spec.sex),bones={};for(const [n,[up,x,y,z]] of Object.entries(rig)){const b=bones[n]=new T.Bone();b.name=n;const [,a,c,d]=up?rig[up]:[0,0,0,0];b.position.set((x-a)*.01,(y-c)*.01,(z-d)*.01);(bones[up]||mesh).add(b)}
   mesh.bind(new T.Skeleton(Object.values(bones),cut.inverses),new T.Matrix4());if(!o.stiff)for(const s2 of [-1,1]){bones['arm'+s2].rotation.z=s2*.14;bones['curl'+s2].rotation.z=-s2*.25;bones['tip'+s2].rotation.z=-s2*.3;bones['elbow'+s2].rotation.x=.16}
   for(const [n,q] of Object.entries(o.pose||{}))bones[n].rotation.set(...q)
   const g=new T.Group();g.add(mesh);if(o.tall)g.scale.setScalar(o.tall)
   await new Promise(y=>setTimeout(y,350))
   for(const [j,v] of views.entries()){
    const [vn,turn]=v.split('@');const c=new T.PerspectiveCamera(30,S/H,.05,20),Q={front:[0,1.02,-3.9,.92],back:[0,1.05,3.9,.92],side:[3.9,1.05,0,.92],neck:[0,1.6,-1.15,1.53],nape:[0,1.66,1.15,1.52],cheek:[1.05,1.6,-.35,1.55],face:[0,1.68,-.95,1.66],hand:[.75,.95,-.55,.83],feet:[.7,.5,-1.1,.15],chest:[.2,1.35,-1.35,1.2]}[vn];const h=spec.sex==='w'?0:0
    c.position.set(Q[0],Q[1]+h,Q[2]);c.lookAt(vn==='hand'?.17:0,Q[3]+h,0);g.rotation.y=turn?+turn:.25;if(['back','nape','side'].includes(vn)&&!turn)g.rotation.y=.2
    if(vn==='feet'||vn==='hand')g.rotation.y=turn?+turn:0
    s.add(g);r.setScissorTest(true);r.setViewport(i*S,innerHeight-(j+1)*H,S,H);r.setScissor(i*S,innerHeight-(j+1)*H,S,H);cast.follow(new T.Vector3(0,.9,0),new T.Vector3(2.2,3.2,-4).normalize());L.lightData[50]=.012/4;L.lightData[19]=-1;r.shadowMap.needsUpdate=true;r.clear();r.render(s,c);s.remove(g)
   }
   notes.push([spec.head,spec.wear.join('+'),cut.levels.map(l=>l.index.count/3).join('/')].join(' '))
  }
  return notes
 },{list,views,S,H})
 console.log(out.join('\n'));await page.waitForTimeout(100);await page.screenshot({path:OUT})
}finally{await browser.close()}
