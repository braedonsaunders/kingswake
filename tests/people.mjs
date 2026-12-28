// The cast in a row of poses. OUT=<png> [WHO=sailor] [LOD=0] node tests/people.mjs
import {chromium} from 'playwright'
const url=process.env.URL||'http://127.0.0.1:4181',{WHO='sailor',LOD='0',VIEW='front',KIND='player',ZOOM='1',AT='1.05',ONLY='',CARRY='',ACT='',STEP='.11',LOOT='',FACES=''}=process.env
const browser=await chromium.launch({channel:'chrome',args:['--use-angle=metal','--enable-gpu']})
try{
 const page=await browser.newPage({viewport:{width:1920,height:+(process.env.H||620)}})
 page.on('pageerror',e=>console.log(e.message));page.on('console',m=>['error','warning'].includes(m.type())&&!/WebSocket|403/.test(m.text())&&console.log(m.text().slice(0,900)))
 await page.route('**/blank',r=>r.fulfill({contentType:'text/html',body:'<body style="margin:0;background:#444"></body>'}))
 await page.goto(url+'/blank')
 const drawn=await page.evaluate(async({WHO,LOD,VIEW,KIND,ZOOM,AT,ONLY,CARRY,ACT,STEP,LOOT,FACES})=>{
  await import('/src/light.js')
  const T=await import('/node_modules/.vite/deps/three.js').catch(()=>import('three'))
  const {dressFigures,nearness,wear}=await import('/src/figures.js'),{makePerson}=await import('/src/people.js')
  const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(innerWidth,innerHeight);document.body.append(r.domElement)
  r.toneMapping=T.ACESFilmicToneMapping;dressFigures(r)
  const s=new T.Scene();s.background=new T.Color(0x77726a)
  s.add(new T.HemisphereLight(0xcfe0ff,0x6a5a44,2.4));const k=new T.DirectionalLight(0xfff0d8,4);k.position.set(3,5,-6);s.add(k);const k2=k.clone();k2.position.set(-4,3,7);k2.intensity=2;s.add(k2)
  const GAP=+AT>1.5?.5:1.15
  const poses=[
   ['rest',a=>{}],
   ['stand',a=>{for(let i=0;i<9;i++)a.update(i*.1,0,0,false,{tool:'hands'},i*.1)}],
   ['walk',a=>{for(let i=0;i<14;i++)a.update(i*.1,1,0,false,{tool:'hands'},i*.1)}],
   ['walk 2',a=>{for(let i=0;i<17;i++)a.update(i*.1,1,0,false,{tool:'hands'},i*.1)}],
   ['axe',a=>{for(let i=0;i<9;i++)a.update(i*.1,0,0,false,{tool:'axe'},i*.1)}],
   ['strike',a=>{for(let i=0;i<9;i++)a.update(i*.1,0,.45,false,{tool:'sword'},i*.1)}],
   ['guard',a=>{for(let i=0;i<9;i++)a.update(i*.1,0,0,true,{tool:'sword',skills:{fighting:3}},i*.1)}],
   ['bow',a=>{for(let i=0;i<19;i++)a.update(i*.1,0,0,false,{tool:'bow',aim:true},i*.1)}],
   ['shovel',a=>{for(let i=0;i<9;i++)a.update(i*.1,0,0,false,{tool:'shovel'},i*.1)}],
   ['swim',a=>{for(let i=0;i<25;i++)a.update(i*.1,1,0,false,{swim:true,depth:0},i*.1);a.group.position.y=.6}],
   ['peace',a=>{for(let i=0;i<40;i++)a.update(i*.1,0,0,false,{target:0,tool:'hands'},i*.1)}],
   ['beat 1',a=>{for(let i=0;i<40;i++)a.update(i*.1,.82,0,false,{target:0},i*.1)}],
   ['beat 2',a=>{for(let i=0;i<43;i++)a.update(i*.1,.82,0,false,{target:0},i*.1)}],
   ['beat 3',a=>{for(let i=0;i<45;i++)a.update(i*.1,.82,0,false,{target:0},i*.1)}],
   ['drawing',a=>{for(let i=0;i<40;i++)a.update(i*.05,0,0,false,{target:0},i*.05);for(let i=40;i<42;i++)a.update(i*.05,0,0,false,{target:1},i*.05)}],
   ['ready',a=>{for(let i=0;i<40;i++)a.update(i*.1,0,0,false,{target:1},i*.1)}],
   ['threat',a=>{for(let i=0;i<40;i++)a.update(i*.1,0,0,true,{target:1,id:1},i*.1)}],
   ['fallen',a=>{a.update(0,0,0,false,{});a.update(1,0,0,false,{fall:.95})}]
  ],who=WHO.split(',')
  if(who.length>1)poses.splice(0,99,...who.map((w,i)=>[w,a=>{for(let i=0;i<9;i++)a.update(i*.1,0,0,false,{tool:'hands',id:i},i*.1)}]))
  // ACT=wave: one thing people do, at eight moments of it.
  if(ACT){const {errand}=await import('/src/errands.js');poses.splice(0,99,...Array.from({length:8},(_,k)=>[ACT+' '+k,a=>{for(let i=0;i<9;i++)a.update(i*.1,0,0,false,{},i*.1);a.grasp(1,.0);errand(a.group).do(ACT,1,k*+STEP,{since:k*+STEP,first:true})}]))}
  if(ONLY)poses.splice(0,99,...poses.filter(p=>ONLY.split(',').includes(p[0])))
  const kinds=KIND.split(',')
  const cast=poses.map(([name,pose],i)=>{
   const a=makePerson(kinds[i%kinds.length],who[i%who.length],false,CARRY||undefined);s.add(a.group)
   a.group.position.x=-(i-(poses.length-1)/2)*GAP;if(name!=='rest')pose(a)
   const x=a.group.position.x,y=a.group.position.y;a.group.rotation.y=VIEW==='back'?Math.PI:VIEW==='side'?-Math.PI/2:-.25
   const d=document.createElement('div');d.textContent=name;d.style.cssText=`position:absolute;color:#fff;font:13px sans-serif;top:4px;left:${(i+.3)/poses.length*100}%`;document.body.append(d)
   return a
  })
  const skins=cast.map(a=>a.group.children[0]);if(FACES)cast.forEach((a,i)=>wear(a,'somebody'+i))
  for(let n=0;n<300&&!skins.every(m=>m.material.userData.cut.ready);n++)await new Promise(f=>setTimeout(f,40));await new Promise(f=>setTimeout(f,900))
  // LOOT=sack: what a raider runs off with.
  if(LOOT){const {loadProps,whenReady}=await import('/src/props.js'),{shouldered}=await import('/src/throng.js');loadProps(r);await new Promise(f=>whenReady(f));const {errand}=await import('/src/errands.js');for(const a of cast){a.group.getObjectByName('chest').add(shouldered(LOOT));a.grasp(1,.2);errand(a.group).do('sling',1,1,{since:1})}}
  const tris=cast.map(a=>{a.group.getObjectByName('hips').visible=true;const b=a.group.children[0];nearness('',b);b.geometry=b.material.userData.cut.levels[+LOD];return b.geometry.index.count/3})
  const w=poses.length*GAP/2/ZOOM,h=w*innerHeight/innerWidth,c=new T.OrthographicCamera(-w,w,h,-h,.1,40);c.position.set(0,+AT,-12);c.lookAt(0,+AT,0)
  r.render(s,c);r.render(s,c)
  return tris[0]
 },{WHO,LOD,VIEW,KIND,ZOOM,AT,ONLY,CARRY,ACT,STEP,LOOT,FACES})
 console.log(drawn,'triangles')
 await page.waitForTimeout(300)
 await page.screenshot({path:process.env.OUT||'people.png'})
}finally{await browser.close()}
