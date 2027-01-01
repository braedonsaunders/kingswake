// Two crew aboard a Tern at sea: the gunner on the bow gun sees water and
// targets cleanly above the bow timber and bowsprit, and deckhands yield on
// both bow and broadside gun stations.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {voyage,known,pulse,wait} from './harness.mjs'
import {vessel} from '../shared/navy.js'
import {form} from '../shared/hullDeck.js'
import {district} from '../shared/streets.js'

const shotDir=process.env.SHOT_DIR||''
let seaX=0,seaZ=0
const v=await voyage('bow-gun-view',({world,p,w})=>{
 const q=world.add('iris','Iris');w.time=480
 p.shipless=false;q.shipless=false;p.gold=200;q.gold=200
 // Find open deep water away from land and harbour batteries.
 const port=world.atlas.ports.find(o=>o.id==='west')
 seaX=0;seaZ=0
 outer:for(let rz=-4000;rz<=4000;rz+=250)for(let rx=-4000;rx<=4000;rx+=250){
  if(world.atlas.ports.some(o=>Math.hypot(o.x-rx,o.z-rz)<1200))continue
  let ok=true
  for(const [dx,dz] of [[0,0],[0,-120],[120,0],[-120,0],[0,120],[85,-85],[-85,-85]]){
   if(world.atlas.height(rx+dx,rz+dz)>-6){ok=false;break}
  }
  if(ok){seaX=rx;seaZ=rz;break outer}
 }
 Object.assign(p.ship,{active:true,hull:'swift',x:seaX,z:seaZ,yaw:0,sail:1,speed:0,anchor:true,crew:6,pilotage:null,port:'west'})
 p.travel=null;p.atYard=false;p.district=''
 Object.assign(q.ship,{active:false,port:'west'})
 const sp=district(world.atlas.source,port).spawn
 q.travel={...sp,pitch:0,steps:0};q.atYard=false;q.district='west'
},{width:960,height:600})
const {page:a}=v,ctx=await a.context().browser().newContext({viewport:{width:960,height:600}}),b=await ctx.newPage()
b.on('pageerror',e=>/WebSocket closed/.test(e.message)||v.errors.push('B:'+e.stack))
b.on('console',m=>{if(m.type()==='error'&&!/vite|24678/.test(m.text()))v.errors.push('B:'+m.text().slice(0,200))})
await b.addInitScript(pulse);await b.addInitScript(()=>{localStorage.kwOptions=JSON.stringify({quality:'balanced',mute:true})})

const st=p=>p.evaluate(()=>{
 const t=JSON.parse(window.render_game_to_text())
 return {
  mode:t.mode,navPage:t.nav?.page,active:t.player?.ship?.active,
  job:t.nav?.deck?.job,aim:t.nav?.aim,eye:t.nav?.eye,
  drawn:t.nav?.drawn,stations:t.nav?.ship?.stations
 }
})

const shots=[]
async function capture(name){
 if(!shotDir)return
 shots.push([name,await a.screenshot(),await b.screenshot()])
}
async function flushShots(){
 if(!shotDir||!shots.length)return
 fs.mkdirSync(shotDir,{recursive:true})
 const c=await ctx.newPage()
 await c.setViewportSize({width:1920,height:600})
 for(const [name,left,right] of shots){
  await c.setContent(`<style>body{margin:0;display:flex;background:#000}img{width:960px;height:600px;display:block}</style><img src="data:image/png;base64,${left.toString('base64')}"><img src="data:image/png;base64,${right.toString('base64')}">`)
  await c.screenshot({path:path.join(shotDir,name)})
 }
 await c.close()
}

try{
 // Place two pirate ships cleanly in front of the bow and off the starboard beam.
 v.enemy(Object.assign(vessel(-900301,{x:seaX,z:seaZ-62,yaw:Math.PI/2},'brig'),{name:'Bow Target',company:1,anchor:true,active:true,sail:0,speed:0,ready:{left:2000,right:2000,deck:2000,stern:2000}}))
 v.enemy(Object.assign(vessel(-900302,{x:seaX+62,z:seaZ,yaw:0},'brig'),{name:'Beam Target',company:1,anchor:true,active:true,sail:0,speed:0,ready:{left:2000,right:2000,deck:2000,stern:2000}}))

 await known(b,a.url(),'Iris');await b.goto(a.url());await b.click('[data-do="continue"]')
 for(let i=0;i<150;i++){const s=await st(b).catch(()=>({}));if(s.mode==='play')break;await wait(200)}
 await b.keyboard.press('Escape');await wait(400)
 await b.locator('button',{hasText:'Sail with Rowan'}).click()
 for(let i=0;i<120;i++){const s=await st(b);if(s.mode==='nav'&&s.navPage==='helm'&&s.active)break;await wait(150)}
 await wait(1600)

 // Passenger mans the Bow gun via C jobs menu.
 for(let i=0;i<20;i++){await b.keyboard.press('KeyC');await wait(250);if((await st(b)).navPage==='jobs')break}
 await b.locator('[data-nav="station/deck"]').click()
 for(let i=0;i<60;i++){const s=await st(b);if(s.job==='deck'&&s.aim?.source==='post')break;await wait(150)}
 await wait(1200)
 const bow=await st(b)
 assert.equal(bow.job,'deck')
 assert.equal(bow.aim?.source,'post')
 const f=form('swift'),bowRail=f.sheer(-1)+f.wall(-1)
 assert.ok(bow.eye&&bow.eye[1]>bowRail+.7,`bow gun camera height ${bow.eye?.[1]} must clear bow rail ${bowRail.toFixed(2)}`)
 // Camera must sit near the bow, ahead of the bow gun pedestal (-5.53 m).
 const dzBow=bow.eye[2]-bow.drawn.z
 assert.ok(dzBow<-6.0,`bow gun camera local z ${dzBow.toFixed(2)} must sit ahead of bow gun pedestal`)
 await capture('item3-bowgun-both.png')

 // Leave bow gun and switch to Starboard guns, verifying starboard eye + clear sightline.
 await b.keyboard.press('KeyE')
 for(let i=0;i<40;i++){if(!(await st(b)).job)break;await wait(120)}
 for(let i=0;i<20;i++){await b.keyboard.press('KeyC');await wait(250);if((await st(b)).navPage==='jobs')break}
 await b.locator('[data-nav="station/right"]').click()
 for(let i=0;i<60;i++){const s=await st(b);if(s.job==='right'&&s.aim?.source==='post')break;await wait(150)}
 await wait(1200)
 const stbd=await st(b)
 assert.equal(stbd.job,'right')
 assert.equal(stbd.aim?.source,'post')
 assert.ok(stbd.eye&&stbd.eye[0]>stbd.drawn.x+.5,`starboard gun camera must sit on starboard side`)
 await capture('item3-stbdgun-both.png')
 await flushShots()

 assert.deepEqual(v.errors,[])
 console.log('bowGunView ok',{bowEye:bow.eye,stbdEye:stbd.eye})
}finally{await v.close()}
