// The crowd in a studio: each movement at several moments. The upper row is the
// crowd's version and the lower row the real figure. CLIPS=chop,dig node tests/throng.mjs
import {chromium} from 'playwright'
import {mkdirSync} from 'node:fs'
const url=process.env.URL||'http://127.0.0.1:4181',out=process.env.OUT||'output/throng';mkdirSync(out,{recursive:true})
const list=(process.env.CLIPS||'chop,hammer,dig,saw').split(','),who=process.env.WHO||'docker'
const props={chop:'axe',hammer:'hammer',dig:'spade',saw:'saw',sow:'seed',reap:'scythe',hoe:'hoe',angle:'rod',tally:'books',stir:'pan',sweep:'broom',crate:'crate',shoulder:'sack',pail:'bucket',barrow:'wheelbarrow',lute:'lute',browse:'handbasket',haul:''}
const browser=await chromium.launch({channel:'chrome',args:['--use-angle=metal','--enable-gpu']})
try{
 const page=await browser.newPage({viewport:{width:1800,height:940}})
 page.on('pageerror',e=>console.log('PAGE',e.message.slice(0,900)));page.on('console',m=>['error','warning'].includes(m.type())&&!/WebSocket|403|useProgram/.test(m.text())&&console.log(m.text().slice(0,1500)))
 await page.route('**/blank',r=>r.fulfill({contentType:'text/html',body:'<body style="margin:0;background:#444"></body>'}))
 await page.goto(url+'/blank')
 await page.evaluate(async({who,props})=>{
  await import('/src/light.js')
  const T=await import('/node_modules/.vite/deps/three.js').catch(()=>import('three')),{dressFigures,person,watchFrom}=await import('/src/figures.js'),{loadProps}=await import('/src/props.js'),{makeThrong,clips}=await import('/src/throng.js')
  const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(innerWidth,innerHeight);document.body.append(r.domElement);r.toneMapping=T.ACESFilmicToneMapping;dressFigures(r);await loadProps(r)
  const s=new T.Scene();s.background=new T.Color(0x77726a);s.add(new T.HemisphereLight(0xcfe0ff,0x6a5a44,2.2));const k=new T.DirectionalLight(0xfff0d8,4);k.position.set(5,9,-6);s.add(k)
  const floor=new T.Mesh(new T.PlaneGeometry(40,40).rotateX(-Math.PI/2),new T.MeshStandardMaterial({color:0x6d675c}));
  const c=new T.PerspectiveCamera(19,innerWidth/innerHeight,.1,100);c.position.set(0,2.6,-16);c.lookAt(0,1.0,3)
  const crowd=makeThrong(s,{quality:'high'});crowd.update.hurry=true
  const make=()=>[...Array(8)].map((_,i)=>crowd.add({as:who,dye:[null,0x5a788c,0xa4422a,0xd59241][i%4]})),front=make(),side=make()
  // A second crowd whose reach for the real figure is long enough for all of them.
  const real=makeThrong(s,{quality:'high',close:40,most:9}),true_=[...Array(8)].map(()=>real.add({as:who}))
  window.shoot=async(name,back)=>{
   const L=clips[name].walk?.905:clips[name].secs
   for(let n=0;n<40;n++){
    const at=(q,i,z,y,a)=>q.put(4.9-i*1.4,y,z,a,name,i*L/8,props[name]||null)
    front.forEach((q,i)=>at(q,i,3,1.95,0));side.forEach((q,i)=>at(q,i,3,-.05,1.4));true_.forEach((q,i)=>at(q,i,3,-2.05,1.4))
    watchFrom(c);crowd.update(.05,c,n*.05);real.update(.05,c,n*.05);r.render(s,c);await new Promise(f=>setTimeout(f,person(who).ready&&n>5&&crowd.update.shown===16&&!crowd.busy()?6:60))}
   return [crowd.update.shown,real.update.shown,r.info.render.calls]
  }
 },{who,props})
 for(const n of list){console.log(n,JSON.stringify(await page.evaluate(n=>shoot(n),n)));await page.screenshot({path:out+'/'+n+'.png'})}
}finally{await browser.close()}
