import assert from 'node:assert/strict'
import {fakePad,thumbs} from './gamepad.mjs'
import {voyage,wait} from './harness.mjs'
import {colours} from '../shared/colours.js'
import {vessel} from '../shared/navy.js'
const v=await voyage('colours',({p,w})=>{
 w.time=650;p.travel=null;p.shipless=false;p.atYard=false
 if(p.first)p.first.s=3
 Object.assign(p.ship,vessel(p.id,{id:'west',x:-17000,z:1500,yaw:.6},'swift'),{active:true,grace:1e8,ambush:1e8,total:9000,anchor:false,canvas:.6,sail:2,speed:3})
 p.jobs.flags=Object.keys(colours)
},{init:fakePad,width:1920,height:1080,quality:'high'})
const {page}=v
try{
 await v.until(s=>s.mode==='nav')
 await wait(2200)
 await v.snap('home')
 for(const flag of ['elf','gral','krell','vesk','dwarf','orc','human','down']){
  await v.key('Tab')
  const button=page.locator('[data-nav="ensign/'+flag+'"]')
  await button.waitFor({timeout:4500})
  if(flag==='elf')await v.snap('locker')
  await button.click({timeout:3500})
  await page.waitForFunction(id=>kw.p.ship.ensign===id,flag==='down'?'':flag,{timeout:3500})
  if(flag==='elf')await page.mouse.wheel(0,-394)
  await wait(1050)
  await v.snap(flag)
 }
 const pad=thumbs(page,v.snap)
 await pad.press('A',210)
 await pad.lean('Orders')
 await pad.reach('ensign/elf')
 await v.snap('pad')
 await pad.press('A',180)
 await page.waitForFunction(()=>kw.p.ship.ensign==='elf',null,{timeout:4500})
 await wait(650);await v.snap('pad-aloft')
 assert.deepEqual(v.errors,[])
}catch(error){
 console.error(v.errors,await page.evaluate(()=>[kw.p.ship.active,kw.p.ship.ensign,kw.p.jobs.flags,document.querySelector('#navy')?.textContent.slice(-190)]))
 await v.snap('problem')
 throw error
}finally{await v.close()}
