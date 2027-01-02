// A captain on the Ironclad's foredeck and a second client on the ice.
import assert from 'node:assert/strict'
import {voyage,known,wait,pulse} from './harness.mjs'
import {starts,placePlayer} from '../server/starts.js'
import {yearStartFor} from '../shared/season.js'
import {checkIce} from '../server/ice.js'

let id
const game=await voyage('ice-hoist',({p,world,w})=>{
 const point=starts.get('iron-yard')
 w.time=point.time;w.yearStart=yearStartFor(w.time,point.month,point.day);checkIce(world)
 placePlayer(world,p,0,point)
 placePlayer(world,world.add('iris','Iris'),1,point)
 id=Object.values(w.province.vehicles).find(o=>o.kind==='steam').id
},{width:1550,height:920,quality:'high'})
const {page,key,snap,out}=game
const ctx=await page.context().browser().newContext({viewport:{width:1550,height:920}})
try{
 const b=await ctx.newPage()
 b.on('pageerror',e=>{if(!/WebSocket closed without opened/.test(e.message))game.errors.push(e.message)})
 await b.addInitScript(pulse)
 await b.addInitScript(()=>localStorage.kwOptions=JSON.stringify({quality:'high',mute:true}))
 await known(b,page.url(),'Iris');await b.goto(page.url());await b.click('[data-do="continue"]')
 await b.waitForFunction(()=>window.kw?.mode==='play'&&document.getElementById('loading')?.hidden,null,{timeout:70000})
 await b.waitForFunction(()=>kw.players.length===2)
 await b.keyboard.press('F2')
 await b.evaluate(()=>{
  window.onIce=kw.night.pose
  kw.night.pose=cam=>{
   cam.position.set(-21739,10.4,398)
   cam.lookAt(-21755,3,390);return false
  }
 })
 const see=async name=>{
  await b.screenshot({path:out+'/'+name+'.jpg',quality:94})
 }
 // Changing tabs can release pointer lock and open the pause menu.
 async function foreground(tab){
  await tab.bringToFront()
  const resume=tab.locator('#dialog [data-do="resume"]')
  if(await resume.isVisible())await resume.click()
  await tab.waitForFunction(()=>kw.mode==='play',null,{timeout:8000})
 }
 async function order(op){
  await foreground(page);await key('KeyO')
  await page.locator('[data-wk="'+op+':'+id+'"]').first().click({timeout:5000})
 }
 await wait(900);await see('before')
 await order('hoist')
 await page.waitForFunction(()=>kw.p.ship.iceLoad?.motion?.progress>.265,null,{timeout:8000})
 await see('swing')
 await page.waitForFunction(()=>kw.p.ship.iceLoad&&!kw.p.ship.iceLoad.motion,null,{timeout:8000})
 await wait(700);await see('lashed')
 await page.evaluate(()=>{
  window.normalCamera=kw.night.pose
  kw.night.pose=cam=>{
   cam.position.set(-21753,6.6,395.6)
   cam.lookAt(-21758.7,5.18,390);return false
  }
 })
 await key('F2');await wait(650);await snap('deck')
 await page.evaluate(()=>kw.night.pose=window.normalCamera)
 await key('F2')
 await b.waitForFunction(()=>kw.scenery.getObjectByName('Ice tackle')?.visible,null,{timeout:6000})
 await order('lower')
 await page.waitForFunction(id=>!kw.p.ship.iceLoad&&kw.w.province.vehicles[id]?.onIce,id,{timeout:10000})
 await wait(750);await see('down')
 assert.equal(await b.evaluate(id=>kw.w.province.vehicles[id]?.id,id),id)
 await foreground(b)
 await b.evaluate(()=>kw.night.pose=window.onIce)
 await b.keyboard.press('F2')
 if(!await b.evaluate(()=>!!document.pointerLockElement))await b.mouse.click(510,420)
 await b.waitForFunction(()=>document.getElementById('prompt').textContent.includes('Ride'),null,{timeout:6000})
 await b.keyboard.press('KeyE',{delay:90})
 await b.waitForFunction(()=>kw.w.province.vehicles[kw.walker?.ride]?.kind==='yacht',null,{timeout:7000})
 await page.waitForFunction(()=>kw.players.some(p=>kw.w.province.vehicles[p.travel?.ride]?.kind==='yacht'),null,{timeout:7000})
 assert.deepEqual(game.errors,[])
 console.log('Two views, one hoist, returned rig',id)
}catch(e){
 await snap('failed').catch(()=>{})
 for(const tab of [page,...ctx.pages()])console.error(await tab.evaluate(()=>[kw.mode,kw.walker?.aboard,kw.p.ship.uid,kw.p.ship.iceLoad,document.getElementById('prompt').textContent]))
 throw e
}finally{try{await ctx.close()}finally{await game.close()}}
