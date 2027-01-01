import {voyage,wait} from './harness.mjs'
import {fakePad,thumbs} from './gamepad.mjs'
// An open stretch of the road from Still Water to Hammer Point.
const open={x:-22005.4,z:-889.6,yaw:.461,side:1}
import {ahead,machines,vehicle,wrap} from '../shared/transport.js'
import assert from 'node:assert/strict'
for(const kind of process.env.KINDS?.split(',')||Object.keys(machines)){
 if(kind==='plane')continue
 const q=open
 const {x,z}=ahead(q,0,-q.side*1.7)
 const v=await voyage('transport',({w,p,ashore,world})=>{
  p.shipless=false;p.gold=200;w.time=660
  w.province.vehicles={[++w.serial]:vehicle(w.serial,kind,p.id,{...q,y:world.atlas.height(q.x,q.z)})}
  ashore(x,z,world.atlas.height(x,z),Math.atan2(q.x-x,z-q.z))
 },{width:1600,height:900,init:fakePad,options:{controlHints:'always'}})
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
  console.log(kind,dist,start.x,start.z,at.yaw)
  await pad.push('R',.89,-.12,620)
  await snap(kind+'-side')
  const ui=await page.evaluate(()=>({
   icons:document.querySelectorAll('#ride-ui .pb').length,
   readout:document.querySelector('.ride-readout').innerText,
   gap:document.querySelector('.ride-readout').getBoundingClientRect().left-document.querySelector('.ride-help').getBoundingClientRect().right
  }))
  assert(ui.gap>0&&ui.icons>=2&&/km.h/i.test(ui.readout),JSON.stringify(ui))
  await pad.down('RT',0);await page.keyboard.up('KeyW');await page.keyboard.up('ShiftLeft')
  await pad.press('X')
  await until(s=>!s.travel.ride,7000)
  assert(dist>2,kind+' did not move')
  assert.deepEqual(v.errors,[])
 }catch(e){console.log('errors',v.errors.map(String).slice(0,3).map(s=>s.slice(0,230)));await snap('failure');throw e}finally{await v.close()}
}
