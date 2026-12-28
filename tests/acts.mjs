// Everything people do with their hands, close up and with the thing in them.
// OUT=<png> [ACTS=shoulder:log:docker,crate:crate] [VIEW=front|side|back|three] [T=1.2] node tests/acts.mjs
import {chromium} from 'playwright'
const url=process.env.URL||'http://127.0.0.1:4181',{VIEW='three',T='1.2',ZOOM='1',AT='1.05',ACTS='shoulder:log:docker,shoulder:plank:sailor,sling:sack:docker,crate:crate:docker,crate:basket:goodwife,crate:fishbasket:crone,crate:hay:deckhand,crate:grain:docker,pail:bucket:maid,barrow:wheelbarrow:docker,browse:handbasket:goodwife,sit::elder,lute:lute:rover,fiddle:fiddle:sailor,wheel::captain,lift:crate:docker,read:books:clerk,tally::clerk,steer::sailor,mend::deckhand'}=process.env
const browser=await chromium.launch({channel:'chrome',args:['--use-angle=metal','--enable-gpu']})
try{
 const page=await browser.newPage({viewport:{width:+(process.env.W||1900),height:+(process.env.H||1000)}});page.setDefaultTimeout(60000)
 page.on('pageerror',e=>console.log(e.message));page.on('console',m=>m.type()==='error'&&!/WebSocket|403|404/.test(m.text())&&console.log(m.text().slice(0,600)))
 await page.route('**/blank',r=>r.fulfill({contentType:'text/html',body:'<body style="margin:0;background:#444"></body>'}));await page.goto(url+'/blank')
 console.log(await page.evaluate(async({ACTS,VIEW,T:at,ZOOM,AT})=>{
  await import('/src/light.js')
  const T=await import('/node_modules/.vite/deps/three.js').catch(()=>import('three')),{dressFigures,watchFrom}=await import('/src/figures.js'),{makeThrong}=await import('/src/throng.js'),{outfit}=await import('/src/wardrobe.js'),{loadProps,whenReady}=await import('/src/props.js'),{seeded}=await import('/shared/rules.js')
  const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setPixelRatio(1);r.setSize(innerWidth,innerHeight);document.body.append(r.domElement);r.toneMapping=T.ACESFilmicToneMapping;r.shadowMap.enabled=true;dressFigures(r);loadProps(r);await new Promise(f=>whenReady(f))
  const s=new T.Scene();s.background=new T.Color(0x8a857c);s.add(new T.HemisphereLight(0xcfe0ff,0x8a7a64,2.6));const k=new T.DirectionalLight(0xfff0d8,3.6);k.position.set(3,6,-6);s.add(k)
  const list=ACTS.split(',').map(a=>a.split(':')),n=list.length,cols=Math.ceil(n/Math.ceil(n/7)),rows=Math.ceil(n/cols),throng=makeThrong(s,{quality:'high',most:40,close:60})
  const people=list.map(([clip,prop,as='sailor',when],i)=>{const rnd=seeded(i*37+11);rnd();return {clip,prop:prop||null,who:throng.add({as,look:outfit(as,rnd),thing:prop||null,hat:null}),i,at:when===undefined?+at:+when}})
  const c=new T.PerspectiveCamera(20,innerWidth/cols/(innerHeight/rows),.1,60),yaw={front:0,three:-.75,left:.75,side:-Math.PI/2,back:Math.PI}[VIEW]??+VIEW
  const place=()=>{for(const p of people)p.who.put((p.i%cols)*30,0,Math.floor(p.i/cols)*30,yaw,p.clip,p.at,p.prop)}
  let shown=0
  for(let f=0;f<130;f++){place();c.position.set(0,1.4,-6);throng.update(.1,c,f*.1);await new Promise(f=>setTimeout(f,18))}
  r.autoClear=false;r.setScissorTest(true)
  const draw=()=>{for(const p of people){const x=(p.i%cols)*30,z=Math.floor(p.i/cols)*30;c.position.set(x,+AT+.15,z-7/+ZOOM);c.lookAt(x,+AT,z);c.updateMatrixWorld();watchFrom(c);for(let i=0;i<3;i++){place();throng.update(.1,c,20);s.updateMatrixWorld(true)}const w=innerWidth/cols,h=innerHeight/rows,u=(p.i%cols)*w,v=innerHeight-(Math.floor(p.i/cols)+1)*h;r.setViewport(u,v,w,h);r.setScissor(u,v,w,h);watchFrom(c);r.clear();r.render(s,c);shown+=throng.actor(p.who)?1:0}}
  draw();await new Promise(f=>setTimeout(f,1200));shown=0;draw()
  for(const p of people){const d=document.createElement('div');d.textContent=p.clip+' '+(p.prop||'');d.style.cssText=`position:absolute;color:#fff;font:14px sans-serif;top:${Math.floor(p.i/cols)*innerHeight/rows+4}px;left:${(p.i%cols)*innerWidth/cols+6}px`;document.body.append(d)}
  return shown+' of '+n+' close up'
 },{ACTS,VIEW,T,ZOOM,AT}))
 await page.waitForTimeout(200);await page.screenshot({path:process.env.OUT||'acts.png'})
}finally{await browser.close()}
