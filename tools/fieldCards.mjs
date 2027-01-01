import {tradeGoods} from '../shared/tradeGoods.js'
import {valuables} from '../shared/goods.js'
import {mealNames} from '../shared/meals.js'
// Photograph the actual hand models on a transparent inventory card.
import {writeFile} from 'node:fs/promises'
import {createServer} from 'vite'
import {chromium} from 'playwright'
import {arms,expendables} from '../shared/weapons.js'
// ONLY=hemlockarrow,bodkin for a few of them.
const keys=process.argv.includes('--trade')?Object.keys(tradeGoods):process.argv.includes('--coins')?['silverPenny','copperPenny','mixedCoin','gold']:process.argv.includes('--valuables')?Object.keys(valuables):process.env.ONLY?process.env.ONLY.split(','):process.argv.includes('--meals')?Object.keys(mealNames):[...Object.keys(arms),...Object.keys(expendables),'plain']
const server=await createServer({configFile:false,server:{watch:null,hmr:false,host:'127.0.0.1',port:0}})
let browser
try{
 await server.listen()
 browser=await chromium.launch({channel:'chrome'})
 const page=await browser.newPage()
 page.on('pageerror',e=>console.error(e))
 await page.route('**/blank',r=>r.fulfill({contentType:'text/html',body:'<html></html>'}))
 await page.goto(server.resolvedUrls.local[0]+'blank')
 const images=await page.evaluate(async keys=>{
  const {T,preview}=await import('/tools/preview.js')
  const cooking=keys.includes('meat')
  const money=keys.some(k=>/(Bar|Piece|Pouch)$/.test(k))
  const coins=keys.includes('silverPenny')
  const trade=keys.includes('lampwick')
  const make=trade?(await import('/src/tradeModels.js')).sample:coins?(await import('/src/pennies.js')).pennies:money?(await import('/src/valuables.js')).valuableModel:cooking?(await import('/src/meals.js')).mealModel:(await import('/src/armsHands.js')).weaponHand
  const renderer=await preview(true)
  renderer.setSize(256,256)
  const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.01,12)
  cam.position.set(0,0,4)
  for(const [x,y,z,c,i] of [[-4,5,2,0xfff3da,3.4],[3,1,-1,0xffd58f,2.1],[2,0,3,0xcde4ff,1.2]]){
   const a=new T.DirectionalLight(c,i);a.position.set(x,y,z);scene.add(a)
  }
  scene.add(new T.HemisphereLight(0xe3f3ff,0xcab198,1.5))
  const out={}
  for(const k of keys){
   const m=make(k)
   if(trade)m.rotation.set(k==='blueSalt'?.52:.14,.33,-.23)
   else if(coins)m.rotation.set(k.endsWith('Penny')?-.17:-.78,.13,0)
   else if(money&&k.endsWith('Bar'))m.rotation.set(-.78,.49,.36)
   else if(money&&k.endsWith('Piece'))m.rotation.set(-.19,-.25,.08)
   else if(money)m.rotation.set(.2,-.23,-.1)
   else if(cooking)m.rotation.set(.7,.32,-.08)
   else if(['firepot','smokepot','grenade','snare','deadfall','tripbell','spikes'].includes(k))
    m.rotation.set(['snare','spikes'].includes(k)?.84:.34,.47,-.08)
   else m.rotation.set(.08,-1.35,.76,'ZXY')
   scene.add(m)
   const bounds=new T.Box3().expandByObject(m,true),size=bounds.getSize(new T.Vector3())
   m.position.sub(bounds.getCenter(new T.Vector3()))
   cam.zoom=1.78/Math.max(size.x,size.y)
   cam.updateProjectionMatrix();renderer.render(scene,cam)
   out[k]=renderer.domElement.toDataURL('image/webp',.96).split(',')[1]
   scene.remove(m)
  }
  renderer.dispose()
  return out
 },keys)
 for(const [key,data] of Object.entries(images))await writeFile('public/art/gear/'+key+'.webp',Buffer.from(data,'base64'))
 console.log(keys.join(' '))
}finally{await browser?.close();await server.close()}
