import {voyage,wait} from './harness.mjs'
import assert from 'node:assert/strict'
const bank=!!process.env.BANK
const v=await voyage('strikes',({p,w})=>{
 p.travel=null;p.atYard=false;p.shipless=false;w.time=630
 Object.assign(p.ship,{active:true,anchor:true,...bank?{x:4400,z:-6500,yaw:0}:{x:-26854,z:981,yaw:.17},speed:0,sail:0,canvas:0,grace:1e8,ambush:1e8})
},{width:1280,height:720})
try{
 const hp=await v.page.evaluate(()=>kw.p.ship.hp)
 await v.key('KeyW',1500)
 await v.page.waitForFunction(hp=>kw.p.ship.aground||kw.p.ship.hp<hp,hp,{timeout:22000})
 await v.snap('impact');await wait(390);await v.snap('spray');await wait(1110);await v.snap('stopped')
 const state=()=>v.page.evaluate(()=>kw.p.ship)
 const s=await state()
 console.log(s.speed,s.aground,s.anchor,s.hp)
 assert.ok(s.hp<hp)
 if(bank){
  assert.ok(s.anchor&&s.aground)
  await v.key('KeyF');await wait(1200);await v.snap('pole')
  await wait(3700);assert.ok(!(await state()).aground)
 }else{
  // At a pier the fenders slow the ship. The crew keep the sails up
  // so the helm can still steer her clear.
  assert.ok(!s.anchor&&!s.aground&&s.sail>0)
  assert.ok(Math.abs(s.speed)<1,'still driving into the pier')
 }
 assert.deepEqual(v.errors,[])
}finally{await v.close()}
