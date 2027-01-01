import assert from 'node:assert/strict'
import {fakePad,thumbs} from './gamepad.mjs'
import {voyage,wait} from './harness.mjs'
import {vessel} from '../shared/navy.js'

const v=await voyage('running',({p,w})=>{
 w.time=650;p.travel=null;p.shipless=false;p.atYard=false
 if(p.first)p.first.s=3
 Object.assign(p.ship,vessel(p.id,{id:'west',x:-17000,z:1500,yaw:.6},'swift'),{active:true,grace:1e8,ambush:1e8,total:9000,anchor:true,canvas:0,sail:0,speed:0})
 p.jobs.orders={shoalwalkers:{state:'joined',standing:13}}
 p.jobs.flags=['elf']
 p.ship.goods={...p.ship.goods,fish:100}
},{init:fakePad,width:1920,height:1080,quality:'high'})
const {page}=v
try{
 await v.until(s=>s.mode==='nav')
 await wait(1700)
 const pad=thumbs(page,v.snap)
 await pad.press('A',210)
 async function order(op,file){
  await pad.lean('Orders')
  await pad.reach('runCargo/'+op)
  await v.snap(file)
  await pad.press('A',180)
  await wait(800)
 }
 await order('fish','01-seal')
 await page.waitForFunction(()=>kw.p.ship.pocket?.n===100&&kw.p.ship.goods.fish===0,null,{timeout:5000})
 await order('dark','02-lights')
 await page.waitForFunction(()=>kw.p.ship.unlit,null,{timeout:5000})
 await order('open','03-release')
 await page.waitForFunction(()=>!kw.p.ship.unlit&&!kw.p.ship.pocket&&kw.p.ship.goods.fish===100,null,{timeout:5000})
 assert.deepEqual(v.errors,[])
 console.log('pad: sealed, shuttered, opened, cargo and lights restored')
}catch(error){
 console.error(v.errors,await page.evaluate(()=>[kw.p.ship.active,kw.p.ship.pocket,kw.p.ship.goods?.fish,document.querySelector('#navy')?.textContent.slice(-340)]))
 await v.snap('problem')
 throw error
}finally{await v.close()}
