import {chromium} from 'playwright'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const out=process.env.OUT||'output/port'
mkdirSync(out,{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless:true})
const errors=[]
try{
 const page=await browser.newPage({viewport:{width:1360,height:800}})
 page.on('pageerror',e=>{errors.push(e.message);console.log(e.message.slice(0,800))})
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text());if(['warning','error'].includes(m.type()))console.log(m.text().slice(0,1100))})
 await page.goto('http://127.0.0.1:4181')
 await page.evaluate(async quality=>{
  const [{loadAtlas},{province},{district},{vessel},T]=await Promise.all([
   import('/src/atlas.js'),import('/src/province.js'),import('/shared/streets.js'),import('/shared/navy.js'),import('/src/province.js').then(m=>m.engine)
  ])
  document.querySelector('#front').hidden=true
  const chart=await loadAtlas(),renderer=new T.WebGLRenderer({powerPreference:'high-performance'})
  renderer.setSize(innerWidth,innerHeight)
  renderer.autoClear=false;renderer.info.autoReset=false
  renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false
  renderer.shadowMap.type=T.PCFShadowMap
  renderer.toneMapping=T.ACESFilmicToneMapping
  document.querySelector('#game').append(renderer.domElement)
  const p={id:1},g={p,players:[p],options:{fov:69,quality},w:{time:60,province:{builds:[],logs:{},felled:{},damage:{}}},clock:80}
  const view=await province(renderer,chart,g)
  window.renderPort=async (id,mode,hour)=>{
   const port=chart.ports.find(k=>k.id===id)
   const town=district(chart,port)
   p.ship=vessel(1,port)
   const {camera}=view
   g.w.time=hour
   let q=town.spawn
   let x=port.x,z=port.z,y=6
   if(mode==='deck'){
    x+=Math.sin(port.yaw)*28;z-=Math.cos(port.yaw)*28
   }else if(mode==='hill'){
    x+=Math.sin(port.yaw)*145;z-=Math.cos(port.yaw)*145;y=83
   }
   const yaw=Math.atan2(port.landX-x,z-port.landZ)
   const show=()=>{
    g.clock+=.025
    if(mode==='foot')view.onFoot(.025,{...q,steps:0,pitch:-.06})
    else{
     camera.position.set(x,y,z);camera.lookAt(port.landX,8,port.landZ);camera.updateProjectionMatrix()
     view.render(.025,{x,z,ashore:true,speed:0,yaw,wind:1.35})
    }
   }
   const costs=[]
   for(let i=0;i<26;i++){
    await new Promise(r=>requestAnimationFrame(r))
    const start=performance.now()
    show()
    costs.push(Math.round(10*(performance.now()-start))/10)
   }
   return [id,mode,view.coast.stats(),renderer.info.render,costs.slice(0,4),costs.slice(-6)]
  }
 },process.env.QUALITY||'balanced')
 for(const shot of (process.env.SHOTS||'west-deck-88,west-foot-95,crown-hill-120,white-deck-760').split(',')){
  const [id,mode,hour]=shot.split('-')
  console.log(await page.evaluate(([id,m,h])=>window.renderPort(id,m,+h),[id,mode,hour]))
  await page.screenshot({path:out+'/'+shot+'.jpg',quality:92})
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
