// The same controller remains connected through the whole test.
import assert from 'node:assert/strict'
import {fakePad,thumbs} from './gamepad.mjs'
import {byRoad} from '../shared/marches.js'
process.env.VITE_DIAG='1'
const {voyage,wait}=await import('./harness.mjs')
const v=await voyage('gun-pad',({p,w,ashore})=>{
 const c=byRoad.get('road-ash')
 ashore(c.x-6,c.z+9)
 Object.assign(w.province.encounters[c.id],{cleared:true,spawned:true,looted:true})
 p.first={s:9};w.time=700
 Object.assign(p.gear,{rifle:true,musket:true})
 p.belt=['rifle','musket','sword','axe','lantern']
 Object.assign(p.goods,{shot:24,powder:24})
 p.loaded={rifle:0,musket:1}
},{width:1280,height:720,quality:'low',init:fakePad})
try{
 const {page}=v,pad=thumbs(page,v.snap)
 const until=fn=>page.waitForFunction(fn,null,{timeout:6000})
 await page.evaluate(()=>{
  const send=WebSocket.prototype.send
  WebSocket.prototype.send=function(packet){
   setTimeout(()=>{if(this.readyState===1)send.call(this,packet)},window.delay||0)
  }
 })
 await v.key('Digit1',140)
 await until(()=>kw.p.tool==='rifle')
 await pad.down('LT',0);await wait(260)
 await pad.down('LT')
 await until(()=>kw.gun.scoped>.95)
 await pad.press('X')
 await until(()=>kw.gun.left()===1)
 for(const ms of [0,60,150]){
  await page.evaluate(t=>window.delay=t,ms)
  await pad.down('LT')
  await until(()=>kw.gun.scoped>.95)
  await pad.press('RT',130)
  await until(()=>kw.p.reload?.k==='rifle')
  assert.ok(await page.evaluate(()=>kw.gun.scoped>.9&&!kw.gun.left()))
  if(ms===0){
   await v.key('Digit2',130);await until(()=>kw.p.tool==='musket'&&!kw.p.reload)
   await v.key('Digit1',130)
  }else if(ms===60){
   await pad.press('Menu');await until(()=>kw.mode==='dialog')
   // Buttons held across a menu stay with the old page until released.
   await pad.down('LT',0);await wait(300)
   await pad.press('Menu');await until(()=>kw.mode==='play')
   await pad.down('LT')
  }else{
   await pad.stick('L',0,-1);await pad.press('L3')
   await until(()=>kw.sprinting&&!kw.p.reload)
   await pad.stick('L',0,0)
  }
  // Changing weapons and sprinting cancel the reload. Start it again
  // while sighting through the telescope, with the same controller.
  await until(()=>kw.p.tool==='rifle'&&!kw.sprinting)
  if(await page.evaluate(()=>!kw.p.reload&&!kw.gun.left())){
   // X is ignored during the draw animation and the recoil of the shot.
   await until(()=>kw.clock-kw.gun.taken>.28&&kw.clock-kw.gun.fired>.35)
   await pad.press('X')
  }
  await until(()=>kw.gun.scoped>.95&&kw.gun.left()===1&&kw.p.tool==='rifle')
  await pad.down('LT',0);await until(()=>kw.gun.scoped<.01)
 }
 assert.deepEqual(await page.evaluate(()=>[kw.gun.shots,kw.p.goods.shot,kw.p.goods.powder]),[3,20,20])
 assert.deepEqual(v.errors,[])
 console.log('ok gun pad · 0, 60, 150 ms')
}finally{await v.close()}
