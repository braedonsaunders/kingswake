// Two players arrive through the same Games start, each picks a different
// pup. Only the camera for the card is posed. All the orders are real input.
import assert from 'node:assert/strict'
import {voyage,known,wait,pulse} from './harness.mjs'
import {starts,placePlayer} from '../server/starts.js'
import {yearStartFor} from '../shared/season.js'
import {byFold} from '../shared/keptAnimals.js'
import {checkIce} from '../server/ice.js'
process.env.VITE_DIAG='1'
let eye,at
const game=await voyage('companions',({world,w,p})=>{
 const point=starts.get('litter'),r=world.add('iris','Iris')
 w.time=point.time;w.yearStart=yearStartFor(w.time,point.month,9);checkIce(world)
 placePlayer(world,p,0,point);placePlayer(world,r,1,point)
 eye=byFold(world.atlas,-.28,11.12);at=byFold(world.atlas,0,7.68)
},{width:1600,height:950,quality:'high'})
const {page:a,snap,until,key}=game
const lock=async page=>{if(!await page.evaluate(()=>!!document.pointerLockElement))await page.mouse.click(700,380)}
try{
 await until(s=>s.prompt.includes('Bracken'),50000)
 await wait(1250)
 await key('F2')
 await a.evaluate(([eye,at])=>{
  window.savedPose=kw.night.pose
  kw.night.pose=cam=>{
   cam.position.set(eye.x,at.y+.83,eye.z)
   cam.lookAt(at.x,at.y+.44,at.z);return false
  }
 },[eye,at])
 await wait(1400)
 await snap('litter')
 await a.evaluate(()=>{kw.night.pose=window.savedPose})
 await key('F2')
 const ctx=await a.context().browser().newContext({viewport:{width:1280,height:760}}),b=await ctx.newPage()
 b.on('pageerror',e=>{if(!/WebSocket closed without opened/.test(e.message))game.errors.push(e.message)})
 await b.addInitScript(pulse)
 await b.addInitScript(()=>{localStorage.kwOptions=JSON.stringify({quality:'balanced',mute:true})})
 await known(b,a.url(),'Iris');await b.goto(a.url());await b.click('[data-do="continue"]')
 await b.waitForFunction(()=>window.kw?.mode==='play'&&document.getElementById('loading')?.hidden&&document.getElementById('prompt')?.textContent.includes('Pip'),null,{timeout:60000})
 await lock(b);await b.keyboard.press('KeyE')
 await b.waitForFunction(()=>kw.p.companion?.coat===2)
 await lock(a);await key('KeyE')
 await until(s=>s.player.companion?.coat===0)
 await b.waitForFunction(()=>kw.players.some(p=>p.companion?.coat===0))
 await a.waitForFunction(()=>kw.players.some(p=>p.companion?.coat===2))
 await snap('choice')
 await key('Backslash');await until(s=>s.player.companion?.wait&&s.prompt.includes('dig'))
 await key('KeyE');await until(s=>s.player.companion?.dig)
 await snap('dig')
 await until(s=>!s.player.companion.dig&&s.player.gold===81)
 await key('Backslash')
 await until(s=>!s.player.companion.wait)
 await key('KeyS',870)
 await until(s=>Math.hypot(s.travel.x-s.player.companion.x,s.travel.z-s.player.companion.z)<1.8)
 await b.waitForFunction(()=>kw.players.filter(p=>p.companion).length===2)
 await snap('heel')
 await ctx.close()
 assert.deepEqual(game.errors,[])
 console.log('Two pups seen by both players. Wait, dig, find and heel passed.')
}catch(e){await snap('failed');console.error(game.errors);throw e}
finally{await game.close()}
