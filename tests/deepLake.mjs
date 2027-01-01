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
   const tow=kind==='keel'||kind==='sturgeon'
   const ring=kind==='rings',below=kind==='bell'
   if(ring||below)kind='drowned'
   const den=tow?{x:20700,z:-3400}:dens[kind],{x,z}=den,id='den:'+kind+'/0'
   const e=land.tracks[id]={id,den:kind,kind,group:'den:'+kind,name:den.name,x,y:.4,z,yaw:-.39,speed:4,scale:1,target:1,hp:400,maxHp:900,beast:true,move:'upstrike',open:365,swung:359.86}
   if(kind==='drowned'){
    if(ring||below)delete land.tracks[id]
    else Object.assign(e,{yaw:3.22,y:-.64,tide:.12,swung:0,wind:2212,launch:2212,move:'sound',mark:{x,z:z+9}})
   }
   g.w.time=kind==='drowned'&&!ring&&!below?2211:360
   g.clock+=2
   g.w.meetings=[]
   if(tow){
    delete land.tracks[id]
    g.w.meetings=[{kind,id,who:1,hands:[1],t0:348,pt:360,ttl:28,x0:x,z0:z-28,yaw:0,side:2.7,state:'knock'}]
   }
   const {camera}=view
   const render=()=>{
    g.clock+=.025
    camera.position.set(x+7,1.38,z-6);camera.lookAt(x,.36,z-2);if(ring){camera.position.set(x+16,6.5,z+30);camera.lookAt(x,1.5,z+6)}
    else if(below){camera.position.set(x+.94,-1.36,z+14);camera.lookAt(x,-1.3,z+11)}
    else if(kind==='drowned'){camera.position.set(x+10,3.1,z+9);camera.lookAt(x,2.7,z+3)}
    else if(kind==='keel'){camera.position.set(x+11,2.7,z-18);camera.lookAt(x,.68,z-9)}
    else if(kind==='sturgeon'){camera.position.set(x+6,.71,z-30);camera.lookAt(x+2.7,-.11,z-28)}
    camera.updateProjectionMatrix()
    view.render(.025,{x,z,ashore:true,speed:0,yaw:0,wind:1.35})
   }
   await settleView(g,render)

   return [g.wild.live.has(id),renderer.info.render]
  }
 })
 for(const k of (process.env.SHOTS||'ironjaw').split(',')){
  console.log(k,await page.evaluate(k=>window.shot(k),k))
  await page.screenshot({path:process.env.OUT+'/'+k+'.png'})
 }
}finally{await browser?.close();await app.close()}
