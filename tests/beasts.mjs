// The animals in a row of paces. OUT=<png> KIND=bear node tests/beasts.mjs
import {chromium} from 'playwright'
const url=process.env.URL||'http://127.0.0.1:4181',{KIND='bear'}=process.env
const browser=await chromium.launch({channel:'chrome',args:['--use-angle=metal','--enable-gpu']})
try{
 const page=await browser.newPage({viewport:{width:1900,height:360*KIND.split(',').length}})
 page.on('pageerror',e=>console.log(e.message));page.on('console',m=>['error','warning'].includes(m.type())&&!/WebSocket|403/.test(m.text())&&console.log(m.text().slice(0,900)))
 await page.route('**/blank',r=>r.fulfill({contentType:'text/html',body:'<body style="margin:0;background:#444"></body>'}))
 await page.goto(url+'/blank')
 await page.evaluate(async KIND=>{
  await import('/src/light.js')
  const T=await import('/node_modules/.vite/deps/three.js').catch(()=>import('three'))
  const {dressBeasts,beast,makeBeast,manners}=await import('/src/beasts.js')
  const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(innerWidth,innerHeight);document.body.append(r.domElement)
  r.toneMapping=T.ACESFilmicToneMapping;dressBeasts(r)
  const s=new T.Scene();s.background=new T.Color(0x8a867c)
  s.add(new T.HemisphereLight(0xcfe0ff,0x6a5a44,2.6));const k=new T.DirectionalLight(0xfff0d8,4);k.position.set(5,6,-3);s.add(k)
  const list=KIND.split(',')
  await Promise.all(list.map(w=>new Promise((yes,no)=>{const p=beast(w);if(p.ready)yes();else p.waiting.push(yes);setTimeout(()=>no(Error('nobody')),15000)})))
  const run=(b,n,speed,want)=>{for(let i=0;i<n;i++)b.update(i/30,1/30,speed,want,3)}
  const paces=[['still',b=>run(b,20,0)],['walk',b=>run(b,40,b.way.walk)],['walk 2',b=>run(b,50,b.way.walk)],['walk 3',b=>run(b,58,b.way.walk)],['run',b=>run(b,40,b.way.run)],['run 2',b=>run(b,46,b.way.run)],['graze',b=>run(b,60,0,{graze:1})],['rear',b=>run(b,70,0,{rear:1})],['swim',b=>run(b,60,0,{swim:1})]]
  const gap=2.35
  for(const [j,w] of list.entries())for(const [i,[name,go]] of paces.entries()){
   const b=makeBeast(w,{seed:.0});s.add(b.group)
   const bb=beast(w).levels[0].boundingSphere.radius,z=1.15/bb;b.group.scale.setScalar(z);go(b)
   b.group.position.set((i-(paces.length-1)/2)*gap,-j*2.35,0);b.group.rotation.y=-Math.PI/2-.35
   if(!j){const d=document.createElement('div');d.textContent=name;d.style.cssText=`position:absolute;color:#fff;font:13px sans-serif;top:4px;left:${(i+.3)/paces.length*100}%`;document.body.append(d)}
  }
  const wide=paces.length*gap/2,h=wide*innerHeight/innerWidth,c=new T.OrthographicCamera(-wide,wide,h,-h,.1,60);c.position.set(0,1-h+1.05+2,-14);c.lookAt(0,1-h+1.05,0)
  c.scale.x=1;s.scale.x=1
  r.render(s,c);r.render(s,c)
 },KIND)
 await page.waitForTimeout(300)
 await page.screenshot({path:process.env.OUT||'beasts.png'})
}finally{await browser.close()}
