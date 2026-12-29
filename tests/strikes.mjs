import {voyage,wait} from './harness.mjs'
import assert from 'node:assert/strict'
const bank=!!process.env.BANK
const v=await voyage('strikes',({p,w})=>{
 p.travel=null;p.atYard=false;p.first={s:6};w.time=630
 Object.assign(p.ship,{active:true,anchor:true,...bank?{x:4400,z:-6500,yaw:0}:{x:-26854,z:981,yaw:.17},speed:0,sail:0,canvas:0,grace:1e8,ambush:1e8})
},{width:1280,height:720})
try{
 await v.key('KeyW',1500)
 await v.page.waitForFunction(()=>kw.p.ship.aground||kw.p.ship.hp<155,null,{timeout:22000})
 await v.snap('impact');await wait(390);await v.snap('spray');await wait(1110);await v.snap('stopped')
 const state=()=>v.page.evaluate(()=>kw.p.ship)
 const s=await state()
 console.log(s.speed,s.aground,s.anchor,s.hp)
 assert.ok(s.anchor&&s.hp<155)
 if(bank){
  assert.ok(s.aground)
  await v.key('KeyF');await wait(1200);await v.snap('pole')
  await wait(3700);assert.ok(!(await state()).aground)
 }
 assert.deepEqual(v.errors,[])
}finally{await v.close()}
