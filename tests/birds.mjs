// The heron and the eagle through their motions. OUT=<png> node tests/birds.mjs
import {chromium} from 'playwright'
const url=process.env.URL||'http://127.0.0.1:4181'
const browser=await chromium.launch({channel:'chrome'})
try{
 const page=await browser.newPage({viewport:{width:1900,height:1500}})
 page.on('pageerror',e=>console.log(e.message));page.on('console',m=>['error','warning'].includes(m.type())&&!/WebSocket|403/.test(m.text())&&console.log(m.text().slice(0,900)))
 await page.route('**/blank',r=>r.fulfill({contentType:'text/html',body:'<body style="margin:0;background:#444"></body>'}))
 await page.goto(url+'/blank')
 await page.evaluate(async()=>{
  const {T,r,photo}=await (await import('/tests/studio.mjs')).studio()
  const {dressBeasts,beast}=await import('/src/beasts.js'),{makeBird,warmBirds}=await import('/src/wildfowl.js')
  dressBeasts(r)
  // A flock shares the two poses even when each bird is at a
  // different point of the stroke. Count actual builds on this device.
  const builds=new Map(),create=r.backend.createNodeBuilder
  r.backend.createNodeBuilder=function(...args){
   const node=create.apply(this,args),build=node.build
   node.build=function(...args){
    const key=this.material?.kw?.key
    if(key)builds.set(key,(builds.get(key)||0)+1)
    return build.apply(this,args)
   }
   return node
  }
  const s=new T.Scene();s.background=new T.Color(0x8fa3b0);s.add(new T.HemisphereLight(0xcfe0ff,0x6a5a44,2.6));const k=new T.DirectionalLight(0xfff0d8,4);k.position.set(5,6,8);s.add(k)
  // Count the sailing samples and the full skins together. Each
  // posture must be built just once, including the first sighting.
  const samples=new T.Group()
  warmBirds(samples,true)
  s.add(samples)
  const beat=PI=>Array.from({length:6},(_,i)=>({air:true,power:1,beat:i/6*Math.PI*2}))
  const rows=[
   ['heron',[{},{nod:.5},{nod:1.4},{nod:2.35},{nod:-.25,turn:.9},{turn:-1.2,stride:1.2,go:1}]],['heron',beat()],
   ['eagle',[{},{turn:1.5},{turn:-1.5},{nod:.5},{nod:1.4},{nod:1,turn:.6}]],['eagle',beat()],['eagle',[{air:true},{air:true,tuck:.5},{air:true,tuck:1},{air:true,glide:.25},{air:true,power:.4,beat:1},{air:true,power:.4,beat:4}]]]
  await Promise.all(['heron','heronfly','eagleperch','eaglefly'].map(w=>new Promise(y=>{const p=beast(w);p.ready?y():p.waiting.push(y)})))
  rows.forEach(([kind,list],j)=>list.forEach((p,i)=>{const b=makeBird(kind);Object.assign(b.pose,p);b.draw(0,5);b.group.rotation.set(p.air?.12:-.3*Math.max(0,(p.nod||0)-.5)/1.85,p.air?.5:1.1,0,'YXZ');b.group.position.set((i-2.5)*2.05,(2-j)*1.62-(p.air?0:.55),0);s.add(b.group)}))
  const h=6.3*innerHeight/innerWidth*1.0,c=new T.OrthographicCamera(-6.3,6.3,h,-h,.1,60);c.position.set(0,1.5,14);c.lookAt(0,-.05,0);photo(s,c)
  for(const pose of ['bird neck','bird wing']){
   if(builds.get(pose)!==1)throw Error(pose+' built '+(builds.get(pose)||0)+' times')
  }
  // The sun uses a different material from the painted bird. Exercise
  // the one-vertex sailing samples under that material too.
  const {sunShadow}=await import('/src/light.js')
  const shadowScene=new T.Scene()
  shadowScene.add(samples)
  k.castShadow=true
  const sun=sunShadow(r,k,{span:10,reach:25,depth:60})
  sun.follow(new T.Vector3(),k.position.clone().normalize())
  builds.clear()
  r.updateFrame(1/60)
  sun.draw(shadowScene,c)
  if(!builds.has('bird neck'))throw Error('The standing bird did not cast')
 })
 await page.waitForTimeout(300);await page.screenshot({path:process.env.OUT||'birds.png'})
}finally{await browser.close()}
