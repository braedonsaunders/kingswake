import {patterns} from '../shared/iceFleet.js'
// The same studio, readback and final size as equipment.mjs, with a clear
// three-quarter view of each complete rig and its standing shelter.
import {chromium} from 'playwright'
import {createServer} from 'vite'
import {writeFileSync} from 'node:fs'

const server=await createServer({server:{host:'127.0.0.1',port:0,hmr:false}})
let browser
try{
 await server.listen()
 browser=await chromium.launch({channel:'chrome',headless:true})
 const page=await browser.newPage()
 await page.route('**/blank',r=>r.fulfill({contentType:'text/html',body:'<body></body>'}))
 await page.goto(server.resolvedUrls.local[0]+'blank')
 const items=await page.evaluate(async keys=>{
  const {viewport}=await import('/src/viewport.js')
  const {renderer}=await viewport({options:{quality:'balanced'},p:{},clean:true})
  const {sharedLight}=await import('/src/webgpu/light.js');sharedLight(renderer)
  const {easel}=await import('/src/easel.js'),{canvas,scene,paint}=easel()
  const {shop}=await import('/src/carriages.js'),{skiff}=await import('/src/runnerSkiff.js'),{towHut}=await import('/src/iceHut.js')
  const {coalScuttle}=await import('/src/iceEngines.js')
  const {rigs}=await import('/shared/iceFleet.js')
  const T=await import('/node_modules/three/build/three.module.js')
  const camera=new T.OrthographicCamera(-1,1,1,-1,.05,60)
  camera.position.z=22
  const c=document.createElement('canvas'),g=c.getContext('2d'),out={}
  c.width=c.height=192
  for(const key of keys){
   const hut=Object.values(rigs).find(r=>key===r.hut)
   const o=key==='forgeCoal'?coalScuttle(shop):hut?towHut(true,hut):skiff(shop,Number(key.match(/\d+$/)[0])).root
   if(hut)o.traverse(m=>{if(m.name==='night')m.visible=false})
   const stand=new T.Group()
   stand.add(o);stand.rotation.set(.3,hut?-.68:-2.07,0,'XYZ')
   const bounds=new T.Box3().setFromObject(stand,true)
   const size=bounds.getSize(new T.Vector3()),scale=1.87/Math.max(size.x,size.y)
   stand.position.copy(bounds.getCenter(new T.Vector3())).multiplyScalar(-scale)
   stand.scale.setScalar(scale);scene.add(stand)
   await new Promise((resolve,reject)=>paint(camera,574,550,image=>image?resolve():reject(Error(key))))
   g.clearRect(0,0,192,192);g.imageSmoothingQuality='high'
   g.filter='brightness(1.12) saturate(1.08)'
   g.drawImage(canvas,0,0,192,192)
   const alpha=g.getImageData(0,0,192,192).data
   if(alpha[3]||alpha.filter((v,i)=>i%4===3&&v>128).length<450)throw Error('Bad transparency for '+key)
   out[key]=c.toDataURL('image/webp',.95).split(',')[1]
   stand.removeFromParent()
  }
  return out
 },process.argv.slice(2).length?process.argv.slice(2):Object.keys(patterns()))
 for(const [k,data] of Object.entries(items))writeFileSync('public/art/gear/'+k+'.webp',Buffer.from(data,'base64'))
}finally{try{await browser?.close()}finally{await server.close()}}
