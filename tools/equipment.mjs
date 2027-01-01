// Regenerate the belt from the same physical tools used in first person.
import {mkdirSync,writeFileSync} from 'node:fs'
import {chromium} from 'playwright'
import {cargoKeys} from '../shared/goods.js'
import {tools} from '../shared/rules.js'
import {supplies} from '../shared/kit.js'
import {armourKeys} from '../shared/armour.js'
import {guns} from '../shared/arms.js'
const dir=process.env.OUT||'public/art/gear'
mkdirSync(dir,{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
 const page=await browser.newPage()
 await page.route('**/blank*',r=>r.fulfill({contentType:'text/html',body:'<body></body>'}))
 await page.goto((process.env.URL||'http://127.0.0.1:4181/')+'blank')
 const items=await page.evaluate(async ([keys,size,guns])=>{
  const {viewport}=await import('/src/viewport.js'),{renderer}=await viewport({options:{quality:'balanced'},p:{},clean:true})
  const {loadProps}=await import('/src/props.js'),{loadSurfaces}=await import('/src/surfaces.js'),{loadPlants}=await import('/src/foliage.js')
  const {sharedLight}=await import('/src/webgpu/light.js');sharedLight(renderer)
  const {dressFigures}=await import('/src/figures.js');dressFigures(renderer)
  await Promise.all([loadProps(renderer),loadSurfaces(renderer),loadPlants(renderer)])
  const {dressGuns}=await import('/src/firearms.js');await dressGuns(renderer,guns)
  const {turntable}=await import('/src/pack.js')
  const stage=turntable(),output={},c=document.createElement('canvas'),g=c.getContext('2d')
  c.width=c.height=size
  // Once over to call for every picture, then again when they have come.
  for(const pass of [0,1]){if(pass)await new Promise(r=>setTimeout(r,7000));for(const kind of keys){
   const canvas=stage.attach(document.body,kind==='steel'?'sword':kind==='oak'?'axe':kind,{steel:kind==='steel',axe:kind==='oak',...(['pistol','scatter','musket'].includes(kind)&&{[kind]:8})},{look:{sex:'m'}})
   // WebGPU finishes its readback asynchronously. The previous item
   // may still be on the canvas until the new picture is delivered.
   if(pass)await new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>reject(Error('Missing picture for '+kind)),8000)
    stage.render(.28,image=>{clearTimeout(timer);if(image)resolve();else reject(Error('Could not render '+kind))})
   })
   else{canvas.remove();continue}
   g.clearRect(0,0,size,size)
   g.imageSmoothingQuality='high'
   g.filter='brightness(1.12) saturate(1.08)'
   g.drawImage(canvas,0,0,size,size)
   output[kind]=c.toDataURL('image/webp',.95).split(',')[1]
   canvas.remove()
  }}
  return output
 },[process.env.ONLY?.split(',')||[...tools,...Object.keys(supplies),...cargoKeys,'glass','bayonet','gold','fed','rest','both','edge','steel','oak',...armourKeys,'peg','bar','leather','spirit','ink'],+process.env.SIZE||192,Object.keys(guns)])
 for(const [key,data] of Object.entries(items))writeFileSync(dir+'/'+key+'.webp',Buffer.from(data,'base64'))
}finally{await browser.close()}
