// Photographs the finished trees from the air: sixteen kinds, from two sides and
// four heights, once for their colour and once for which way each leaf faces.
//  node tools/forest/crowns.mjs <work dir> [dev server]
// then  PART=crowns build.py …  packs the result.
import {chromium} from 'playwright'
import {writeFileSync} from 'node:fs'
import {crownAngles,crownWidth,crownMid,crownLean} from '../../src/crowns.js'
const work=process.argv[2],url=process.argv[3]||'http://127.0.0.1:4181/'
const browser=await chromium.launch({channel:'chrome',headless:true})
const timeout=setTimeout(()=>browser.close(),240000)
try{
const page=await browser.newPage({viewport:{width:640,height:480}})
page.on('pageerror',e=>console.log(e.message))
page.on('console',m=>console.log(m.text()))
await page.route('**/bake.html',r=>r.fulfill({contentType:'text/html',body:'<body></body>'}))
await page.goto(url+'bake.html')
const data=await page.evaluate(async({angles,width,mid,lean})=>{
 const {T,preview}=await import('/tools/preview.js')
 const {shape,branchCard}=await import('/src/woodlandTrees.js')
 const {transcoder}=await import('/src/surfaces.js')
 const renderer=await preview(true)
 renderer.outputColorSpace=T.SRGBColorSpace
 // The game streams progressively. A still needs the full sheets
 // before the first render, without waiting for an animation tick.
 const ktx=transcoder(renderer)
 const [sprays,pine,birch]=await Promise.all(['/forest/sprays.ktx2','/materials/pine.c.ktx2','/materials/birch.c.ktx2'].map(path=>ktx.loadAsync(path)))
 for(const t of [sprays,pine,birch]){
  t.colorSpace=T.SRGBColorSpace
  t.wrapS=t.wrapT=T.RepeatWrapping
 }
 const {portrait}=await import('/tools/forest/portraits.js')
 // Resolve the sprays into twigs for the photograph alone. A single
 // branch card can span forty pixels on the bank across a narrow bay.
 const {streetRandom}=await import('/shared/streets.js')
 const random=streetRandom(127)
 function shoots(g,from,to,across,out,w,bow,form,shade,steps,crown,clump,sag){
  if(form%4!==0)return branchCard(g,from,to,across,out,w,bow,form,shade,steps,crown,clump,sag)
  const rise=new T.Vector3(0,1,0)
  for(let i=0;i<12;i++){
   const side=i%2?1:-1,t=(i+random())*.061,end=Math.min(1,t+.23+.15*random())
   const root=from.clone().lerp(to,t).addScaledVector(rise,4*bow*t*(1-t))
   const tip=from.clone().lerp(to,end).addScaledVector(rise,4*bow*end*(1-end)+w*(random()-.38)*.16)
   tip.addScaledVector(across,side*w*(.15+.26*random())*(1-.34*t))
   const axis=across.clone().addScaledVector(out,-side*.42).addScaledVector(rise,random()-.5).normalize()
   branchCard(g,root,tip,axis,out,w*(.24+.16*random()),bow*.2,form,shade*(.71+.58*random()),1,crown,tip)
  }
 }
 const spread=[]
 const forms=Array.from({length:16},(_,form)=>shape(form,2,null,shoots).map((geometry,i)=>{
  const g=geometry.clone(),p=g.attributes.position,rs=[]
  for(let k=0;k<p.count;k++){p.setX(k,p.getX(k)-lean[form]*p.getY(k)/15);if(i)rs.push(Math.hypot(p.getX(k),p.getZ(k)))}
  if(i)spread.push(rs.sort((a,b)=>a-b)[Math.floor(rs.length*.985)].toFixed(2))
  const map=i?sprays:form%4===1?birch:pine
  return {g,m:[portrait(map,i,'crown'),portrait(map,i,'normal')]}
 }))
 console.log('crown radius '+spread.join(' '))
 const size=512,over=3,out={}
 renderer.setSize(size*over,size*over,false)
 for(const pass of [0,1]){
  renderer.outputColorSpace=pass?T.LinearSRGBColorSpace:T.SRGBColorSpace
  const sheet=document.createElement('canvas');sheet.width=size*16;sheet.height=size*8;const c=sheet.getContext('2d');c.imageSmoothingQuality='high'
  for(let form=0;form<16;form++)for(const side of [0,1])for(const [e,deg] of angles.entries()){
   const a=deg*Math.PI/180,W=width[form],H=8.45*Math.cos(a)+W*Math.sin(a)*.98,scene=new T.Scene(),cam=new T.OrthographicCamera(-W,W,H,-H,.1,200)
   cam.position.set(0,mid+80*Math.sin(a),80*Math.cos(a));cam.up.set(0,Math.cos(a),-Math.sin(a));cam.lookAt(0,mid,0)
   for(const {g,m} of forms[form]){const mesh=new T.Mesh(g,m[pass]);mesh.frustumCulled=false;mesh.rotation.y=side*2.1;scene.add(mesh)}
   renderer.setClearColor(0,0);renderer.render(scene,cam)
   c.drawImage(renderer.domElement,form*size,(side*4+e)*size,size,size)
  }
  out[pass?'crown.n':'crown.c']=sheet.toDataURL('image/png')
 }
 return out
},{angles:crownAngles,width:crownWidth,mid:crownMid,lean:crownLean}).catch(e=>{throw e})
for(const [name,url] of Object.entries(data))writeFileSync(`${work}/${name}.png`,Buffer.from(url.split(',')[1],'base64'))
}finally{clearTimeout(timeout);await browser.close()}
