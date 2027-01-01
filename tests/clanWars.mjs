// Sail the real patrol up to the comparison of the two accounts. Use the
// raven for the close view so that no participant has to take a side.
import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {tickNavy} from '../server/navy.js'
import {yearStartFor} from '../shared/season.js'
import {iceHeight} from '../shared/ice.js'
import {supply} from '../shared/navy.js'
const low=!!process.env.FRAMES
const v=await voyage('clan-wars',({w,p,world,ashore})=>{
 p.god=true;p.shipless=false;p.atYard=false
 if(low){
  p.travel=null;p.ship.hull='brig';supply(p.ship)
  Object.assign(p.ship,{active:true,x:24100,z:1780,anchor:true,grace:1e8,ambush:1e8,yaw:0})
  w.fleet.hunts={needle:{lost:{},saved:{},grudge:p.id,course:{x:8550,z:-1900,yaw:0,speed:0,to:1}}}
 }else ashore(19400,-6350,0)
 for(let i=0;i<=(low?760:1540);i++){
  w.time=(low?8300:3050)+i/10
  tickNavy(world)
 }
 const f=w.fleet
 assert.equal(f.enemies.filter(e=>e.battle).length,low?8:6)
 if(process.env.CONTROL){
  for(const e of f.enemies)if(e.battle){delete e.battle;e.testing=true}
  delete f.battle
 }
},{width:low?1280:1920,height:low?720:1080,quality:low?'low':'high'})
const {page}=v
try{
 if(low){
  await v.until(s=>s.mode==='nav'&&s.nav?.page==='helm')
  await wait(4200)
  console.log(await page.evaluate(async()=>{
   const t=[],start=performance.now()
   let now=start
   while(now-start<10000){
    await new Promise(requestAnimationFrame)
    const next=performance.now();t.push(next-now);now=next
   }
   t.sort((a,b)=>a-b)
   return {frames:t.length,mean:(now-start)/t.length,median:t[t.length>>1],p95:t[Math.floor(t.length*.95)],ships:kw.w.fleet.enemies.map(o=>o.name)}
  }))
  await v.snap(process.env.CONTROL?'patrols':'battle')
 }else{
  await v.key('F4')
  await page.waitForFunction(()=>window.kw?.soar?.body)
  await page.evaluate(()=>{document.querySelector('#soar').style.visibility='hidden'})
  async function look(x,z,y,yaw,pitch,file){
   await page.evaluate(o=>Object.assign(kw.soar.body,o),{x,z,y,yaw,pitch})
   await wait(1700)
   console.log(file,await page.evaluate(()=>[kw.w.fleet.battle?.age,kw.w.fleet.enemies.filter(e=>e.battle).length,!!kw.scenery.getObjectByName('Company freight')]))
   await v.snap(file)
  }
  await look(19400,-6220,68,0,-.26,'01-crossing')
  const o=await page.evaluate(()=>kw.w.fleet.battle.boat)
  await look(o.x+19,o.z+15,6,Math.atan2(-19,15),-.18,'02-hawser')
  await look(o.x-Math.sin(o.yaw)*10,o.z+Math.cos(o.yaw)*10,3.1,o.yaw,-.07,'03-receipts')
  await look(19430,-6420,10,.67,-.11,'04-chain')
  await page.waitForFunction(()=>kw.w.fleet.battle?.age>=185,null,{timeout:65000})
  await look(o.x-8,o.z-11,3,Math.atan2(8,-11),-.05,'04b-stamp')
  await page.waitForFunction(()=>kw.w.fleet.battle?.age>=200,null,{timeout:55000})
  await look(o.x-Math.sin(o.yaw)*11,o.z+Math.cos(o.yaw)*11,4,o.yaw,-.14,'05-torn')
 }
 assert.deepEqual(v.errors,[])
}finally{await v.close()}
if(!low){
 const ice=await voyage('clan-wars',({w,p,ashore})=>{
  p.god=true;p.shipless=false;p.ship.active=false;w.time=3050;w.yearStart=yearStartFor(w.time,1,7)
  ashore(19400,-6460,iceHeight)
 },{quality:'high',width:1920,height:1080})
 try{
  await ice.key('F4')
  await ice.page.waitForFunction(()=>window.kw?.soar?.body&&kw.w.fleet.battle?.ice)
  await ice.page.evaluate(()=>{
   document.querySelector('#soar').style.visibility='hidden'
   const {x,z}=kw.w.fleet.battle.boat
   Object.assign(kw.soar.body,{x:x+4,z:z+13,y:2,yaw:-.31,pitch:-.07})
  })
  await wait(1900)
  await ice.snap('06-runners')
  assert.deepEqual(ice.errors,[])
 }finally{await ice.close()}
}
