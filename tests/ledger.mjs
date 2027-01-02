import {voyage,wait} from './harness.mjs'
import {fakePad,thumbs} from './gamepad.mjs'
import assert from 'node:assert/strict'
const [width,height]=(process.env.SIZE||'1280x720').split('x').map(Number)
const v=await voyage('ledger',({w,p,ashore})=>{
 p.shipless=false;w.time=560
 if(!process.env.LAND){ashore(-20528,-679,0);p.district='';p.travel.swim=true}
 Object.assign(p.goods,{wood:37,stone:15,food:16,ore:5,cloth:4,fish:2,grain:7,ammo:9,tools:3})
 p.gold=190
},{width,height,framed:true,options:{uiSize:+process.env.SCALE||100},init:fakePad})
const {frame:f,snap}=v,{press,down}=thumbs(f,snap)
const leaf=()=>f.evaluate(()=>document.querySelector('#ledger .active')?.dataset.leaf)
const check=async label=>{
 await wait(280)
 assert.equal(await leaf(),label)
 const fit=await f.evaluate(()=>{
  const panel=document.querySelector('#dialog>.panel'),r=panel.getBoundingClientRect()
  const focus=document.querySelector('.pad-at')
  return {width:innerWidth-r.width,extra:panel.scrollWidth-panel.clientWidth,bottom:innerHeight-r.bottom,top:r.top,focus:focus?.dataset.cell}
 })
 console.log(label,fit)
 assert(fit.width<2&&fit.extra<2&&fit.bottom>=-1&&fit.bottom<48)
 await snap(label)
}
const cell=async id=>assert.equal(await f.evaluate(()=>document.querySelector('.pad-at')?.dataset.cell),'pack/'+id)
try{
 if(!process.env.LAND)assert((await v.state()).swim)
 await down('A',0);await wait(450)
 await press('View');await check('gear');await cell(0)
 await press('Down');await cell(6)
 await press('Right');await cell(7)
 await press('A');await wait(180)
 assert(await f.locator('.iv-pop .pad-at').count());await snap('chosen')
 await press('B');await cell(7)
 await press('Menu');await wait(180)
 assert(await f.locator('.iv-pop .pad-at').count())
 await press('Menu');await cell(7)
 await press('Up');await press('Up');await press('Up')
 assert.equal(await f.locator('.close.pad-at').count(),0)
 await press('B');await v.until(s=>s.mode==='play',3000)
 await press('Left');await check('map')
 await press('RB');await check('quests')
 await press('LB');assert.equal(await leaf(),'map')
 await press('LB');await check('standing')
 await press('RB');await press('RB');await press('RB');await cell(0)
 for(const page of ['crafting','skills','holdings','bounties','standing']){
  await press('RB');await check(page)
 }
 await press('View');await v.until(s=>s.mode==='play',3000)
 assert.deepEqual(v.errors,[])
}finally{await v.close()}
