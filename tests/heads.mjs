// Everybody with a name, dressed as the game dresses them, hat and all.
//  OUT=png PART=0/3 TURN=.3 OPEN=0 node tests/heads.mjs   (needs a dev server at URL)
import {chromium} from 'playwright'
const url=process.env.URL||'http://127.0.0.1:4181',[part,of]=(process.env.PART||'0/1').split('/').map(Number),size=+(process.env.SIZE||300)
const browser=await chromium.launch({channel:'chrome',args:['--use-angle=metal','--enable-gpu']})
try{
 const page=await browser.newPage({viewport:{width:size*6,height:size*3}});page.setDefaultTimeout(60000)
 page.on('pageerror',e=>console.log(e.message.slice(0,500)));page.on('console',m=>['error','warning'].includes(m.type())&&!/WebSocket|403/.test(m.text())&&console.log(m.text().slice(0,900)))
 await page.route('**/blank',r=>r.fulfill({contentType:'text/html',body:'<body style="margin:0;background:#444"></body>'}));await page.goto(url+'/blank')
 const names=await page.evaluate(async({part,of,size,TURN,OPEN,BARE,ONLY})=>{
  await import('/src/light.js')
  const T=await import('/node_modules/.vite/deps/three.js'),{dressFigures,person,dressed}=await import('/src/figures.js'),{makePerson}=await import('/src/people.js'),{visage}=await import('/src/visages.js'),{folk}=await import('/src/portsCitizens.js'),{realmNPC}=await import('/shared/realm.js'),{loadProps,whenReady}=await import('/src/props.js')
  const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(innerWidth,innerHeight);document.body.append(r.domElement);r.toneMapping=T.ACESFilmicToneMapping;dressFigures(r);r.autoClear=false;await loadProps(r)
  let all=Object.entries(folk).flatMap(([port,l])=>l.split(' ').slice(0,3).map((as,i)=>({as,name:realmNPC(port,['court','market','local'][i]).name})))
  if(ONLY)all=all.filter(p=>ONLY.split(',').some(o=>p.name.includes(o)||p.as===o))
  all=all.filter((_,i)=>ONLY||i%of===part)
  const s=new T.Scene();s.background=new T.Color(0x5d645f);s.add(new T.HemisphereLight(0xcfe0ff,0x6a5a44,2.2));const k=new T.DirectionalLight(0xfff0d8,4);k.position.set(2,2.4,-5);s.add(k)
  for(const [n,p] of all.slice(0,18).entries()){
   const a=makePerson('settler',p.as);await new Promise(y=>{const q=person(p.as);q.ready?y():q.waiting.push(y)})
   dressed(a.group,p.as,visage(p.name,p.as),BARE?'':p.name);await new Promise(y=>setTimeout(y,60))
   for(let i=0;i<9;i++)a.update(i*.1,0,0,false,{id:0},i*.1)
   const L=a.group.getObjectByName('lids'),J=a.group.getObjectByName('jaw');L.scale.set(1,1+ +OPEN,1);J.rotation.x=-.115*OPEN;a.group.rotation.y=+TURN;s.add(a.group)
   const c=new T.PerspectiveCamera(24,1,.05,20);c.position.set(0,1.72,-1.15);c.lookAt(0,1.7,0);const x=n%6*size,y=innerHeight-(Math.floor(n/6)+1)*size
   r.setScissorTest(true);r.setViewport(x,y,size,size);r.setScissor(x,y,size,size);r.render(s,c);r.render(s,c);s.remove(a.group)
  }
  return all.map(p=>p.name+' ('+p.as+')')
 },{part,of,size,TURN:process.env.TURN||'.3',OPEN:process.env.OPEN||'0',BARE:process.env.BARE==='1',ONLY:process.env.ONLY||''})
 for(let i=0;i<names.length;i+=6)console.log(names.slice(i,i+6).join(' | '))
 await page.waitForTimeout(200);await page.screenshot({path:process.env.OUT||'/tmp/heads.png'})
}finally{await browser.close()}
