import assert from 'node:assert/strict'
import {voyage,known,wait,pulse} from './harness.mjs'
import {placePlayer,starts} from '../server/starts.js'
import {yearStartFor} from '../shared/season.js'
import {ahead} from '../shared/transport.js'
import {checkIce} from '../server/ice.js'
process.env.VITE_DIAG='1'
let h
const game=await voyage('saddle',({world,w,p})=>{
 const point=starts.get('bridle'),r=world.add('iris','Iris')
 w.time=point.time;w.yearStart=yearStartFor(w.time,7,9);checkIce(world)
 placePlayer(world,p,0,point);placePlayer(world,r,1,point)
 h=Object.values(w.province.vehicles).find(o=>o.owner===p.id)
},{width:1280,height:760,quality:'balanced'})
const {page:a,until,key,snap}=game
const lock=async()=>{if(!await a.evaluate(()=>!!document.pointerLockElement))await a.mouse.click(730,410)}
const bridle=async()=>{
 await lock()
 await until(s=>/Name or ride|Tend /.test(s.prompt))
 await key('KeyE');await a.locator('#horse-name').waitFor({timeout:6000})
}
try{
 console.log('Rowan loaded')
 await a.waitForFunction(id=>{
  let ready=false
  kw.transport.rootOf(id)?.traverse(o=>{if(o.isSkinnedMesh&&o.visible)ready=true})
  return ready
 },h.id,{timeout:50000})
 console.log('Horse ready')
 await key('F2')
 await a.evaluate(([eye,h])=>{
  window.savedPose=kw.night.pose
  kw.night.pose=cam=>{cam.position.set(eye.x,h.y+1.29,eye.z);cam.lookAt(h.x,h.y+1.08,h.z);return false}
 },[ahead(h,1.97,3.2),h])
 await wait(1350);await snap('bridle')
 await a.evaluate(()=>{kw.night.pose=window.savedPose})
 await key('F2')
 const ctx=await a.context().browser().newContext({viewport:{width:900,height:550}}),b=await ctx.newPage()
 b.on('pageerror',e=>{if(!/WebSocket closed without opened/.test(e.message))game.errors.push(e.message)})
 await b.addInitScript(pulse)
 await b.addInitScript(()=>{localStorage.kwOptions=JSON.stringify({quality:'balanced',mute:true})})
 await known(b,a.url(),'Iris');await b.goto(a.url());await b.click('[data-do="continue"]')
 await b.waitForFunction(()=>window.kw?.mode==='play'&&document.getElementById('loading')?.hidden,null,{timeout:60000})
 console.log('Iris loaded')
 await a.bringToFront();await bridle()
 await a.locator('#horse-name').fill('Sorrel')
 await a.locator('#horse-name-save').click()
 await until(s=>s.player.mount===h.id)
 await b.waitForFunction(id=>kw.w.province.vehicles[id].name==='Sorrel',h.id)
 await bridle()
 await a.locator('#horse-brush').click()
 await b.waitForFunction(id=>kw.w.province.vehicles[id].care===14,h.id)
 await wait(850);await snap('brush')
 await wait(2800);await bridle()
 await snap('care')
 await a.locator('#horse-feed').click()
 await b.waitForFunction(id=>kw.w.province.vehicles[id].care===29,h.id)
 await lock();await key('KeyS',860)
 await key('Minus')
 await b.waitForFunction(id=>kw.w.province.vehicles[id].called,h.id)
 await b.waitForFunction(id=>!kw.w.province.vehicles[id].coming,h.id)
 await bridle()
 await a.locator('#horse-ride').click()
 await until(s=>s.travel.ride===h.id)
 await key('KeyW',1600)
 await b.waitForFunction(id=>kw.w.province.vehicles[id].together>1,h.id)
 await snap('ride')
 await key('KeyE')
 await until(s=>!s.travel.ride)
 await ctx.close()
 assert.deepEqual(game.errors,[])
 console.log('Sorrel named, brushed, fed, called, ridden and dismounted. Iris saw each change.')
}catch(e){
 console.error(e.message)
 await a.screenshot({path:game.out+'/failed.jpg',timeout:6000}).catch(()=>{})
 const s=await game.state();console.error(s.mode,s.prompt,s.travel,s.player.mount,game.errors)
 throw e
}finally{await game.close()}
