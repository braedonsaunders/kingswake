// Dev-only art review. Build a deterministic lake from the same simulation
// and renderer as a real voyage. No sockets, edits to saves or fixture hooks
// in the shipped game.
import {chromium} from 'playwright'
import {mkdirSync} from 'node:fs'
import {World} from '../server/world.js'
import {footing} from '../shared/foundation.js'
import {plans} from '../shared/rules.js'
import {sites} from '../shared/discover.js'
import assert from 'node:assert/strict'

const out=process.env.OUT||'output/scenes'
mkdirSync(out,{recursive:true})
const quality=process.env.QUALITY||'balanced'
const g=new World()
const {w}=g,p=g.add('wayfarer','Sable')
Object.assign(w.stock,{wood:320,stone:240,ore:48,gold:300})
for(const [kind,x,z,r=0,trestle=false,rise=0] of [
 ['cottage',7,4,0,true],['smithy',-13,28],['watchtower',-19,27],['cottage',13,28],
 ['beacon',-11,17,1,true],['canopy',9,17,0,true],['arch',9,15,0,true],['deck',9,13,0,true],
 ['rail',7,13,1,true],['window',11,13,1,true],['deck',9,10,0,true],['keep',0,46,2]
]){
 const count=w.builds.length
 g.action(p,{type:'plan',kind,x,z,r,trestle,rise})
 if(w.builds.length===count){console.log('invalid fixture',kind,x,z);continue}
 const b=w.builds.at(-1)
 while(!b.done)assert.ok(g.work(b))
 assert.equal(footing(b,g.t,plans[b.kind]).y,b.y)
}
w.guild='glass';w.lit=true;w.secured=true
const browser=await chromium.launch({channel:'chrome',headless:true})
const errors=[]
try{
 const page=await browser.newPage({viewport:{width:+process.env.WIDTH||1440,height:+process.env.HEIGHT||900}})
 page.on('console',m=>{if(['warning','error','log'].includes(m.type()))console.log(m.text().slice(0,1200));if(m.type()==='error')errors.push(m.text())})
 page.on('pageerror',e=>{console.log(e.message);errors.push(e.message)})
 if(process.env.PROFILE)await page.route('**/src/view.js',async route=>{
  const response=await route.fetch()
  const original=await response.text()
  const body=original
   .replace('  compose(scene)',`
   const gl=renderer.getContext()
   const data=window.measure??={scene,renderer,camera,gl}
   if(data.stage==='no shadows')renderer.shadowMap.needsUpdate=false
   const water=scene.children.find(m=>m.isWater)
   if(water&&data.stage==='no water')water.visible=false
   if(data.stage==='bare') {renderer.clear();renderer.render(scene,camera)}
   else if(data.stage==='empty')return
   else compose(scene)`)
  await route.fulfill({response,body})
 })
 await page.goto(process.env.URL||'http://127.0.0.1:4181')
 await page.evaluate(async ({w,p,quality})=>{
  const [{createView},{Terrain},{resources}]=await Promise.all([import('/src/view.js'),import('/shared/terrain.js'),import('/shared/rules.js')])
  const t=new Terrain()
  document.querySelector('#front').hidden=true
  const game=window.artGame={w,p,players:[p],t,nodes:resources(t),options:{fov:69,quality},mode:'play',clock:0,pace:0,steps:0,swings:{},swing:0,sound:{play(){}}}
  window.artView=await createView(game,()=>{})
  const gl=window.artView.canvas.getContext('webgl2')
  console.log(gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL))
 },{w,p,quality})
 const shots=[
  ['start',0,34,0,-.08,28],['cliff',-1,13.2,.74,.65,41,'boat'],['pier',4,17,2.03,.03,210],['hearth',13,29.42,0,-.16,86,'inside'],
  ['forge',-12.8,30,0,-.08,201,'inside'],['home',12,34,.18,.12,400],
  ['city',0,-15,0,.23,34,'boat'],['night',-.2,-18,0,.24,1800,'boat'],
  ['bay',35,11,-1.07,.17,1330,'boat'],['cove',-26,13,1.42,.08,1500,'boat'],
  ['sunset',1,34,2.85,.04,1405],['hill',-18,-48,2.48,-.11,209],
  ['pier-night',2.5,15,1.68,.03,1790],['record',sites[0].x-2,sites[0].z-1,2.05,-.17,208],
 ]
 for(const [label,x,z,yaw,pitch,clock,mode] of shots){
  if(process.env.SHOTS&&!process.env.SHOTS.split(',').includes(label))continue
  const result=await page.evaluate(async ({x,z,yaw,pitch,clock,mode})=>{
   const game=window.artGame,{t,p,w}=game
   game.clock=clock;w.time=clock
   const y=mode==='inside'?w.builds.find(b=>b.x===Math.round(x)&&Math.abs(b.z-z)<2.5).y:mode==='boat'?0:t.height(x,z)
   Object.assign(p,{x,y,z,yaw,pitch,tool:'lantern',boat:mode==='boat'})
   const go=()=>new Promise(resolve=>requestAnimationFrame(resolve))
   for(let i=0;i<9;i++){await go();game.clock+=.035;window.artView.render(.035)}
   if(window.measure){
    const m=window.measure
    for(const stage of ['empty','normal','bare','no shadows','no water','half']){
     m.stage=stage
     if(stage==='half')m.renderer.setPixelRatio(.5)
     const t0=performance.now()
     const costs=[]
     const flush=()=>m.gl.readPixels(0,0,1,1,m.gl.RGBA,m.gl.UNSIGNED_BYTE,new Uint8Array(4))
     for(let n=0;n<36;n++){
      const t1=performance.now()
      game.clock+=.022;window.artView.render(.022)
      costs.push(performance.now()-t1)
     }
     flush()
     console.log(stage,Math.round(36000/(performance.now()-t0)),(costs.reduce((a,b)=>a+b)/36).toFixed(1),JSON.stringify(window.artView.stats()))
    }
    const geos=[]
    m.scene.traverseVisible(o=>{if(o.isMesh)geos.push([Math.round((o.geometry.index||o.geometry.attributes.position).count*(o.count||1)/3),o.count||1,o.name,o.parent.name,o.material.name,o.material.type])})
    console.log(JSON.stringify(geos.sort((a,b)=>b[0]-a[0]).slice(0,18)))
   }
   const t0=performance.now()
   for(let i=0;i<10;i++){await go();game.clock+=.016;window.artView.render(.016)}
   return [Math.round(10000/(performance.now()-t0)),p.y.toFixed(2),window.artView.stats()]
  },{x,z,yaw,pitch,clock,mode})
  console.log(label,result)
  await page.screenshot({path:out+'/'+label+'.jpg',quality:93})
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
