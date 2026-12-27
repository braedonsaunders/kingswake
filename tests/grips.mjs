// What the player sees of their own hands. OUT=x.jpg [ONLY=axe,sword] [AT=0,.3,.5] [COAT=1 STEEL=1 GUARD=1 AIM=1 FIGHT=3] node tests/grips.mjs
import {chromium} from 'playwright'
const e=process.env,url=e.URL||'http://127.0.0.1:4181',only=(e.ONLY||'hands,axe,hammer,shovel,pick,sword,drill,lantern,bow').split(','),at=(e.AT||'0,.2,.46').split(',').map(Number)
const w=+(e.W||620),h=Math.round(w*9/16)
const browser=await chromium.launch({channel:'chrome',args:['--use-angle=metal','--enable-gpu']})
try{
 const page=await browser.newPage({viewport:{width:w*Math.min(3,at.length*only.length),height:h*Math.ceil(only.length*at.length/3)}})
 page.on('pageerror',e=>console.log(e.message));page.on('console',m=>m.type()==='error'&&!/WebSocket|403|404/.test(m.text())&&console.log(m.text().slice(0,500)))
 await page.route('**/blank',r=>r.fulfill({contentType:'text/html',body:'<body style="margin:0;background:#444"></body>'}))
 await page.goto(url+'/blank')
 await page.evaluate(async([only,at,w,h,e])=>{
  await import('/src/light.js')
  const T=await import('/node_modules/.vite/deps/three.js').catch(()=>import('three'))
  const {loadProps}=await import('/src/props.js'),{loadSurfaces}=await import('/src/surfaces.js'),{makeHands}=await import('/src/hands.js')
  const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(innerWidth,innerHeight);document.body.append(r.domElement);r.toneMapping=T.ACESFilmicToneMapping;r.setScissorTest(true)
  await Promise.all([loadProps(r),loadSurfaces(r)]);await new Promise(f=>setTimeout(f,1500))
  let i=0
  for(const kind of only)for(const s of at){
   const hands=makeHands(),game={w:{time:9},p:{gear:{steel:!!e.STEEL,coat:!!e.COAT},skills:{fighting:+(e.FIGHT||0)},guard:!!e.GUARD,lamp:20},day:1,aim:!!e.AIM,drawWeight:e.AIM?1:undefined}
   for(let k=0;k<60;k++)hands.update(1/60,k/60,kind,0,0,w/h,game)
   for(let k=1;k<=20&&s;k++)hands.update(1/60,1+k/60,kind,s*k/20,0,w/h,game)
   hands.scene.background=new T.Color(0x8b9a90)
   hands.scene.add(new T.HemisphereLight(0xcfe0ff,0x6a5a44,2.4));const sun=new T.DirectionalLight(0xfff0d8,3.6);sun.position.set(-3,5,4);hands.scene.add(sun)
   const X=i%3*w,Y=innerHeight-h*(1+Math.floor(i/3));i++
   r.setViewport(X,Y,w,h);r.setScissor(X,Y,w,h);r.render(hands.scene,hands.camera)
  }
 },[only,at,w,h,{STEEL:e.STEEL,COAT:e.COAT,FIGHT:e.FIGHT,GUARD:e.GUARD,AIM:e.AIM}])
 await page.screenshot({path:e.OUT,type:'jpeg',quality:88})
}finally{await browser.close()}
