import {voyage,wait} from './harness.mjs'
import {fakePad,thumbs} from './gamepad.mjs'
import {rails} from '../shared/roads.js'
import {ahead,machines,wrap} from '../shared/transport.js'
import assert from 'node:assert/strict'
for(const kind of process.env.KINDS?.split(',')||Object.keys(machines)){
 const q=rails.find(o=>o.port==='west'&&o.kind===kind)
 if(!q)continue
 const {x,z}=ahead(q,0,-q.side*1.7)
 const v=await voyage('transport',({w,p,ashore,world})=>{
  p.first={s:3};p.gold=200;w.time=660
  ashore(x,z,world.atlas.height(x,z),Math.atan2(q.x-x,z-q.z))
 },{width:1600,height:900,init:fakePad})
 const {page,snap,key,until,state}=v,pad=thumbs(page,snap)
 try{
  await wait(1000)
  await pad.press('A');await snap(kind+'-at-rail')
  if(kind==='buggy'||kind==='horse')await pad.press('X',1050)
  else await key('KeyE',1050)
  const start=(await until(s=>s.travel?.ride,5000)).travel
  await wait(750)
  const byPad=kind==='buggy'||kind==='horse'
  if(byPad)await pad.down('RT')
  else{await page.keyboard.down('KeyW');await page.keyboard.down('ShiftLeft')}
  await wait(1320)
  const target=q.yaw+q.side*.44
  for(let i=0;i<11;i++){
   const dy=wrap(target-(await state()).travel.yaw)
   if(Math.abs(dy)<.09)break
   if(byPad)await pad.push('L',Math.sign(dy)*.74,0,Math.min(310,Math.abs(dy)*900))
   else await key(dy>0?'KeyD':'KeyA',Math.min(250,Math.abs(dy)*720))
   await wait(240)
  }
  await wait(860)
  await snap(kind)
  const at=(await state()).travel
  const dist=Math.hypot(at.x-start.x,at.z-start.z)
  console.log(kind,dist,start.x,start.z,at.yaw,await page.evaluate(()=>Object.values(window.kw.w.province.vehicles).map(v=>v.v)))
  await pad.push('R',.89,-.12,620)
  await snap(kind+'-side')
  const ui=await page.evaluate(()=>({
   icons:document.querySelectorAll('#ride-ui .pb').length,
   readout:document.querySelector('.ride-readout').innerText,
   gap:document.querySelector('.ride-readout').getBoundingClientRect().left-document.querySelector('.ride-help').getBoundingClientRect().right
  }))
  assert(ui.gap>0&&ui.icons>=4&&/km.h/i.test(ui.readout),JSON.stringify(ui))
  await pad.down('RT',0);await page.keyboard.up('KeyW');await page.keyboard.up('ShiftLeft')
  await pad.press('A',1290)
  await pad.press('X')
  await until(s=>!s.travel.ride,5000)
  assert(dist>2,kind+' did not move')
  assert.deepEqual(v.errors,[])
 }catch(e){console.log('errors',v.errors.map(String).slice(0,3).map(s=>s.slice(0,230)));await snap('failure');throw e}finally{await v.close()}
}
