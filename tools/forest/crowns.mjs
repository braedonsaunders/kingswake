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
 const {treeModels}=await import('/src/woodlandTrees.js')
 const {plate,loadPlants}=await import('/src/foliage.js')
 const {loadSurfaces,whenLoaded}=await import('/src/surfaces.js')
 const renderer=await preview(true)
 renderer.outputColorSpace=T.SRGBColorSpace
 loadSurfaces(renderer)
 await Promise.all([loadPlants(renderer),new Promise(r=>whenLoaded('pine',r))])
 const clock={time:{value:0},contact:{value:new T.Vector3()},grassRange:{value:new T.Vector3()},heading:{value:new T.Vector2(1,0)},survey:{value:new T.Vector3()}}
 const {portrait}=await import('/tools/forest/portraits.js')
 const {trees}=treeModels(plate('sprays'),clock,()=>{},40,(_name,_g,_m,_n,_shadow,levels)=>levels[0].object)
 const spread=[]
 const forms=trees.map(([bole,crown],form)=>[bole,crown].map((part,i)=>{
  const g=part.geometry.clone(),p=g.attributes.position,rs=[]
  for(let k=0;k<p.count;k++){p.setX(k,p.getX(k)-lean[form]*p.getY(k)/15);if(i)rs.push(Math.hypot(p.getX(k),p.getZ(k)))}
  if(i)spread.push(rs.sort((a,b)=>a-b)[Math.floor(rs.length*.985)].toFixed(2))
  const map=i?plate('sprays'):part.material.map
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
