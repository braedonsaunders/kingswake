import assert from 'node:assert/strict'
import {voyage,known,wait,pulse} from './harness.mjs'
import {placePlayer,starts} from '../server/starts.js'
import {yearStartFor} from '../shared/season.js'
import {checkIce} from '../server/ice.js'
import {nestAt} from '../shared/campHens.js'
process.env.VITE_DIAG='1'
let camp
const game=await voyage('campHens',({world,w,p})=>{
 const point=starts.get('nest'),r=world.add('iris','Iris')
 w.time=point.time;w.yearStart=yearStartFor(w.time,7,9);checkIce(world)
 placePlayer(world,p,0,point);placePlayer(world,r,1,point)
 camp=w.province.builds.find(o=>o.kind==='camp')
},{width:1280,height:760,quality:'balanced'})
const {page:a,until,key,snap}=game
const open=async page=>{
 await page.bringToFront()
 if(!await page.evaluate(()=>!!document.pointerLockElement))await page.mouse.click(415,350)
 await page.waitForFunction(()=>document.getElementById('prompt').textContent.includes('Camp hens'),null,{timeout:10000})
 await page.keyboard.press('KeyE',{delay:90})
 await page.locator('#eggs').waitFor({timeout:5000})
}
const visible=id=>kw.stockyards?.live.get(id)?.yard.root.children.some(o=>o.isInstancedMesh&&o.visible&&o.count===2)
try{
 await until(s=>s.prompt.includes('Camp hens'))
 await a.waitForFunction(visible,camp.id,{timeout:40000})
 await key('F2')
 await a.evaluate(n=>{
  window.savedPose=kw.night.pose
  kw.night.pose=cam=>{
   cam.position.set(n.x-.84,n.y+.79,n.z+2.77)
   cam.lookAt(n.x+.2,n.y+.39,n.z+.51);return false
  }
 },nestAt(camp))
 await wait(1350);await snap('nest')
 await a.evaluate(()=>{kw.night.pose=window.savedPose})
 await key('F2')
 const ctx=await a.context().browser().newContext({viewport:{width:960,height:570}}),b=await ctx.newPage()
 b.on('pageerror',e=>{if(!/WebSocket closed without opened/.test(e.message))game.errors.push(e.message)})
 await b.addInitScript(pulse)
 await b.addInitScript(()=>{localStorage.kwOptions=JSON.stringify({quality:'balanced',mute:true})})
 await known(b,a.url(),'Iris');await b.goto(a.url());await b.click('[data-do="continue"]')
 await b.waitForFunction(()=>window.kw?.mode==='play'&&document.getElementById('loading')?.hidden,null,{timeout:60000})
 await b.waitForFunction(visible,camp.id)
 const food=await b.evaluate(()=>kw.p.goods.food)
 await open(b)
 await b.locator('#eggs').click()
 await b.waitForFunction(n=>kw.p.goods.food===n+4,food)
 await a.waitForFunction(()=>kw.w.province.builds.some(b=>b.roost?.eggs===0))
 await open(a)
 assert.ok(await a.locator('#eggs').isDisabled())
 await snap('menu')
 await a.locator('#scatter').click()
 await b.waitForFunction(id=>kw.stockyards.live.get(id).yard.herd.animals.every(h=>h.mode==='feed'&&h.graze>.4),camp.id)
 await wait(320);await snap('feeding')
 await ctx.close()
 assert.deepEqual(game.errors,[])
 console.log('Two hens on both screens. Iris gathered four eggs. Rowan saw the empty nest and scattered grain. Both hens pecked.')
}catch(e){
 console.error(e.message,game.errors)
 await a.screenshot({path:game.out+'/failed.jpg',timeout:6000}).catch(()=>{})
 throw e
}finally{await game.close()}
