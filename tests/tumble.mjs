// How a body falls: one row for each blow, one column for each moment.
// WHO=bandit,captain OUT=png SLOPE=.3 TIMES=0,.1,.2 FLINCH=1 (a blow that does not kill)
import {chromium} from 'playwright'
const url=process.env.URL||'http://127.0.0.1:4181',E=process.env,times=(E.TIMES||'0,.1,.2,.3,.4,.55,.8,2.4').split(',').map(Number)
const browser=await chromium.launch({channel:'chrome',args:['--use-angle=metal','--enable-gpu']})
try{
 const who=(E.WHO||'bandit,outrider,captain,vanguard,archer').split(','),W=260,H=230,page=await browser.newPage({viewport:{width:W*times.length,height:H*who.length}});page.setDefaultTimeout(50000)
 page.on('pageerror',e=>console.log(e.message.slice(0,500)));page.on('console',m=>['error','warning'].includes(m.type())&&!/WebSocket|403/.test(m.text())&&console.log(m.text().slice(0,900)))
 await page.route('**/blank',r=>r.fulfill({contentType:'text/html',body:'<body style="margin:0;background:#444"></body>'}));await page.goto(url+'/blank')
 console.log(await page.evaluate(async({who,times,W,H,slope,flinch,away})=>{
  await import('/src/light.js')
  const T=await import('/node_modules/.vite/deps/three.js'),{dressFigures,person,present}=await import('/src/figures.js'),{makePerson}=await import('/src/people.js'),{ragdoll}=await import('/src/ragdoll.js')
  const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(innerWidth,innerHeight);document.body.append(r.domElement);r.toneMapping=T.ACESFilmicToneMapping;dressFigures(r);r.autoClear=false
  const s=new T.Scene();s.background=new T.Color(0x5d645f);s.add(new T.HemisphereLight(0xcfe0ff,0x6a5a44,2.2));const k=new T.DirectionalLight(0xfff0d8,4);k.position.set(3,6,-4);s.add(k)
  const height=(x,z)=>slope*z*-1,ground=new T.Mesh(new T.PlaneGeometry(14,14,14,14).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:0x7a7f62}));{const p=ground.geometry.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,height(p.getX(i),p.getZ(i)));ground.geometry.computeVertexNormals()}ground.receiveShadow=true;s.add(ground,new T.GridHelper(14,14,0x444,0x555))
  const casting={bandit:'cutthroat',archer:'archer',captain:'brute',vanguard:'captain',outrider:'raider'}
  // Blows come from in front, which is -Z for the figure.
  const ways=[{x:-.5,z:.86,force:3,twist:-1},{x:.5,z:.86,force:4.4,twist:1},{x:0,z:1,force:4.7,lift:1,twist:0},{x:0,z:1,force:3.3,high:1.62},{x:.1,z:away?-1:1,force:3,high:1.25}]
  const out=[]
  for(const [j,w] of who.entries()){
   const a=makePerson(w);await new Promise(y=>{const p=person(casting[w]);p.ready?y():p.waiting.push(y)});await new Promise(y=>setTimeout(y,150))
   s.add(a.group);for(let n=0;n<12;n++)a.update(n*.1,0,0,false,{id:0,kind:w},n*.1)
   const b=flinch?null:ragdoll(a,ways[j%ways.length],height);let t=0,clock=1.1
   if(flinch)a.struck(ways[j%5].x,ways[j%5].z,[1,1.65,1.8,1.7,1.15][j%5],0)
   for(const [i,until] of times.entries()){
    while(t<until-1e-6){t+=1/60;clock+=1/60;if(b)b.update(1/60);else a.update(clock,0,0,false,{id:0,kind:w},clock)}
    const c=new T.PerspectiveCamera(30,W/H,.05,40);c.position.set(3.6,1.7,-4.2);c.lookAt(0,.75,.5)
    r.setScissorTest(true);const y=innerHeight-(j+1)*H;r.setViewport(i*W,y,W,H);r.setScissor(i*W,y,W,H);r.render(s,c)
   }
   if(b){const t0=performance.now();for(let i=0;i<60;i++)b.update(1/60);out.push([w,b.asleep,((performance.now()-t0)/60).toFixed(3)+' ms']);b.dispose()}else s.remove(a.group)
  }
  return JSON.stringify(out)
 },{who,times,W,H,slope:+E.SLOPE||0,flinch:!!E.FLINCH,away:!!E.AWAY}))
 await page.waitForTimeout(200);await page.screenshot({path:E.OUT||'/tmp/tumble.png'})
}finally{await browser.close()}
