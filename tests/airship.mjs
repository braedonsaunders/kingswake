import assert from 'node:assert/strict'
import {fakePad,thumbs} from './gamepad.mjs'
import {voyage,wait} from './harness.mjs'
import {vessel} from '../shared/navy.js'

process.env.VITE_DIAG='1'
const v=await voyage('airship',({p,w})=>{
 w.time=600;p.travel=null;p.atYard=false;p.shipless=false
 Object.assign(p.ship,vessel(p.id,{id:'west',x:-17000,z:1500},'packet'),{active:true,grace:1e9,ambush:1e9,total:9000})
},{init:fakePad,preload:'./tests/fightFixture.mjs',before:async page=>{
 // Follow the approaching animal for a close view once the helm test ends.
 await page.route('**/src/road.js*',async route=>{
  const r=await route.fetch()
  await route.fulfill({response:r,body:(await r.text()).replace('if(e.wyvern){a.soar',`
   if(e.wyvern&&window.followWings){
    const at=a.group.position
    camera.position.set(at.x+10,at.y+3,at.z+8);camera.lookAt(at)
    window.sawWings=a.group.children[0].visible
   }
   if(e.wyvern){a.soar`)})
 })
}})
const {page}=v,t=thumbs(page,v.snap)
try{
 await v.until(s=>s.mode==='nav')
 await wait(1500)
 await v.key('KeyU')
 await page.waitForFunction(()=>window.kw.p.ship.lift>0)
 await v.ask('({w,p})=>{p.ship.ballast.at=w.time-p.ship.ballast.time+1}')
 await page.waitForFunction(()=>window.kw.p.ship.lift===190)
 await wait(1500)
 await v.snap('at-height')
 await t.press('Y')
 await t.lean('Land')
 await page.waitForFunction(()=>window.kw.p.ship.lift<189)
 await v.snap('lowering')
 await page.evaluate(()=>window.followWings=true)
 assert.equal(await v.ask(`({world,p,w,shadow})=>{
  const s=p.ship
  w.time=500;Object.assign(s,{x:39900,z:4450,yaw:0,lift:190,speed:0,anchor:true})
  delete s.ballast
  return shadow(world,{...s,isShip:true,key:'S:'+s.id,members:[p],p})
 }`),true)
 await page.waitForFunction(()=>window.sawWings)
 await wait(1900)
 await v.snap('ridge')
 assert.deepEqual(v.errors,[])
 console.log('Keyboard lift and Xbox wheel landing passed')
}finally{await v.close()}
