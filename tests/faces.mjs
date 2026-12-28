// Faces close up: at rest, blinking, and talking. OUT=png WHO=captain,merchant TURN=.35 node tests/faces.mjs
// DYE=1 gives the hair and garments bright colours so a stray texel shows up.
import {chromium} from 'playwright'
const url=process.env.URL||'http://127.0.0.1:4181',{WHO='captain,merchant,maid,clerk,docker'}=process.env
const browser=await chromium.launch({channel:'chrome',args:['--use-angle=metal','--enable-gpu']})
try{
 const rows=WHO.split(',').length,page=await browser.newPage({viewport:{width:1800,height:360*rows}});page.setDefaultTimeout(50000)
 page.on('pageerror',e=>console.log(e.message.slice(0,500)));page.on('console',m=>['error','warning'].includes(m.type())&&!/WebSocket|403/.test(m.text())&&console.log(m.text().slice(0,1500)))
 await page.route('**/blank',r=>r.fulfill({contentType:'text/html',body:'<body style="margin:0;background:#444"></body>'}));await page.goto(url+'/blank')
 await page.evaluate(async({WHO,TURN,DYE})=>{
  await import('/src/light.js')
  const T=await import('/node_modules/.vite/deps/three.js'),{dressFigures,person,dyed}=await import('/src/figures.js'),{makePerson}=await import('/src/people.js')
  const who=WHO.split(','),r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(innerWidth,innerHeight);document.body.append(r.domElement);r.toneMapping=T.ACESFilmicToneMapping;dressFigures(r);r.autoClear=false
  const s=new T.Scene();s.background=new T.Color(0x5d645f);s.add(new T.HemisphereLight(0xcfe0ff,0x6a5a44,2.2));const k=new T.DirectionalLight(0xfff0d8,4);k.position.set(2,2.4,-5);s.add(k)
  const states=[[0,0],[.5,0],[1,0],[0,.45],[0,1]]
  for(const [j,w] of who.entries()){
   const a=makePerson('settler',w);await new Promise(y=>{const p=person(w);p.ready?y():p.waiting.push(y)});await new Promise(y=>setTimeout(y,150))
   if(DYE)a.group.children[0].material=dyed(w,{hair:0x50bd56,top:0xc43131,second:0x2378de,bottom:0xe4b320,skin:4})
   for(const [i,[b,o]] of states.entries()){
    const scene=s;for(let n=0;n<9;n++)a.update(n*.1,0,0,false,{id:0},n*.1)
    const L=a.group.getObjectByName('lids'),J=a.group.getObjectByName('jaw');L.scale.set(1+b,1+o,1);J.rotation.x=-.115*o;a.group.rotation.y=+TURN;scene.add(a.group)
    const c=new T.PerspectiveCamera(24,1,.05,20);c.position.set(0,1.69,-1.05);c.lookAt(0,1.68,0)
    r.setScissorTest(true);r.setViewport(i*360,innerHeight-(j+1)*360,360,360);r.setScissor(i*360,innerHeight-(j+1)*360,360,360);r.render(scene,c);r.render(scene,c);scene.remove(a.group)
   }
  }
 },{WHO,TURN:process.env.TURN||'.3',DYE:process.env.DYE==='1'})
 await page.waitForTimeout(200);await page.screenshot({path:process.env.OUT||'/tmp/faces.png'})
}finally{await browser.close()}
