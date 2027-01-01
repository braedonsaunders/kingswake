// A staged track on the lake, using the live wildlife, water and fog.
import {chromium} from 'playwright'
import {createServer} from 'vite'
const app=await createServer({server:{port:4286,host:'127.0.0.1',strictPort:true},logLevel:'error'})
let browser
try{
 await app.listen()
 browser=await chromium.launch({channel:'chrome'})
 const page=await browser.newPage({viewport:{width:1360,height:780}})
 page.on('pageerror',console.error)
 page.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,400))})
 await page.route('**/src/main.js*',r=>r.fulfill({body:'',contentType:'text/javascript'}))
 await page.routeWebSocket('**/*',()=>{})
 await page.goto('http://127.0.0.1:4286')
 await page.evaluate(async()=>{
  const [{loadAtlas},{province},{realmLand},{viewport},{stageWorld,settleView,mooredShip}]=await Promise.all([
   import('/src/atlas.js'),import('/src/province.js'),import('/shared/lakeside.js'),import('/src/viewport.js'),import('/tests/studio.mjs')])
  document.querySelector('#front').hidden=true
  const chart=realmLand(await loadAtlas(),[])
  const p={id:1,ship:mooredShip(chart,chart.ports[0])}
  const land={builds:[],logs:{},felled:{},damage:{},tracks:{}}
  const g=stageWorld({mode:'play',p,players:[p],options:{fov:60,quality:'balanced'},w:{time:360,province:land,fleet:{enemies:[],wrecks:[],shots:[],events:[]}},clock:360})
  const {renderer,mount}=g.view=await viewport(g)
  mount()
  const view=await province(renderer,chart,g,{send(){}})
  const {dens}=await import('/shared/greatBeasts.js')
  window.shot=async (kind)=>{
   const den=dens[kind],{x,z}=den,id='den:'+kind+'/0'
   const e=land.tracks[id]={id,den:kind,kind,group:'den:'+kind,name:den.name,x,y:.4,z,yaw:-.39,speed:4,scale:1,target:1,hp:400,maxHp:900,beast:true,move:'upstrike',open:365,swung:359.86}
   const {camera}=view
   const render=()=>{
    g.clock+=.025
    camera.position.set(x+7,1.38,z-6);camera.lookAt(x,.36,z-2);camera.updateProjectionMatrix()
    view.render(.025,{x,z,ashore:true,speed:0,yaw:0,wind:1.35})
   }
   await settleView(g,render)
   console.log(g.wild.live.has(id))
   return [g.wild.live.has(id),renderer.info.render]
  }
 })
 for(const k of (process.env.SHOTS||'ironjaw').split(',')){
  console.log(k,await page.evaluate(k=>window.shot(k),k))
  await page.screenshot({path:process.env.OUT+'/'+k+'.png'})
 }
}finally{await browser?.close();await app.close()}
