// Use the same scaled frame as a player. A 4K viewport by itself skips it.
import {voyage,wait} from './harness.mjs'
import {fakePad,thumbs} from './gamepad.mjs'
import {leaveLoot} from '../server/loot.js'
import {byRoad} from '../shared/marches.js'
import assert from 'node:assert/strict'
const width=+(process.env.WIDTH||3840),height=+(process.env.HEIGHT||2160),uiSize=+(process.env.SIZE||100)
const sea=process.argv.includes('helm')
const v=await voyage('consoleUI',({w,world,p,ashore})=>{
 w.time=670;p.first={s:5};p.tool='sword'
 if(sea){
  p.travel=null;p.atYard=false
  Object.assign(p.ship,{active:true,anchor:true,x:-21800,z:900,yaw:.4,speed:0,sail:0,canvas:0})
  return
 }
 const c=byRoad.get('road-ash'),x=c.x-6,z=c.z+9
 ashore(x,z)
 p.travel.pitch=-.7;p.district=''
 leaveLoot(world,{x,z:z-1.25,y:world.atlas.height(x,z-1.25),name:'Guard of the Line',kind:'outrider',gun:'musket'})
},{width,height,framed:true,init:fakePad,options:{uiSize,resolution:'full'}})
const {page,frame,snap}=v,{press,down}=thumbs(frame,snap)
async function measure(name){
 await wait(400)
 const sizes=await frame.evaluate(()=>{
  const nodes=document.querySelectorAll('#dialog,.panel,.iv,.iv-side,.iv-bar,.iv-grid,.iv>footer,.iv-belt,.two,.loot-all,.action')
  return [...nodes].filter(n=>n.clientWidth).map(n=>{
   const b=n.getBoundingClientRect()
   return [n.className||n.id,Math.round(b.left),Math.round(b.right),Math.round(b.bottom),n.scrollWidth-n.clientWidth,n.scrollHeight-n.clientHeight]
  })
 })
 console.log(name,JSON.stringify(sizes))
 await snap(name+'-'+uiSize)
 return sizes
}
try{
 await wait(900)
 await press('R3')
 if(sea){
  await down('LT');await wait(850)
  console.log(await frame.locator('#navy').innerText())
  const keys=await frame.locator('#navy kbd:visible').allInnerTexts()
  assert.equal(keys.filter(k=>k==='Y').length,1)
  assert(!keys.some(k=>k==='L3'||k==='R3'))
  await snap('helm')
 }else{
  await press('Menu')
  await frame.locator('#dialog [data-do=settings]').click({timeout:3500})
  await press('Down')
  const settings=await measure('settings')
  assert.equal(settings[1][5],0,'scrolling settings')
  await press('B');await press('B')
  await wait(400)
  console.log(await frame.locator('#prompt').innerText())
  await press('X',550)
  await frame.waitForSelector('.loot-all',{timeout:3500})
  const rows=await measure('body')
  for(const [name,l,r,b,dx] of rows){
   assert(l>=0&&r<=rows[0][2]&&dx===0,'overflow '+name)
   assert(b<=rows[0][3],'off screen '+name)
  }
  await press('B');await wait(500)
  const coins=await frame.locator('#prompt').innerText()
  assert(!coins.includes('RT'))
  await press('X');await wait(600)
  assert.equal(await frame.locator('.loot-all:visible').count(),0)
  assert(!/Take all/.test(await frame.locator('#prompt').innerText()))
  await snap('collected-'+uiSize)
 }
 assert.deepEqual(v.errors,[])
}finally{await v.close()}
