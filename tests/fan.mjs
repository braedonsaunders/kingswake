// Somebody turns up, follows on foot, stands where told, and is shown the view.
import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {district} from '../shared/streets.js'
const v=await voyage('fan',({p,w,world})=>{
 const at=district(world.atlas.source,world.atlas.ports.find(k=>k.id==='west')).spawn
 p.travel={x:at.x,y:at.y,z:at.z,yaw:at.yaw,pitch:-.05,steps:0};p.district='west';w.time=+process.env.CLOCK||880;p.beat=['west']
})
const fan=async()=>(await v.state()).fans?.find(f=>f.here)
try{
 await wait(15000);await v.snap('0')
 // Up the pier and into town, with somebody behind.
 for(let i=0;i<9&&!await fan();i++){await v.key('KeyW',1300);await wait(300)}
 const f=await fan();assert.ok(f,'nobody came');await wait(3500)
 const meet=async()=>{const s=await v.state(),f=await fan();if(!f)return;await v.face(Math.atan2(f.x-s.travel.x,s.travel.z-f.z),0)};await meet();await wait(900);await v.snap('1')
 await v.page.keyboard.press('KeyE');await wait(1900);await v.snap('2')
 await v.page.click('[data-to=board]');await wait(1100);await v.snap('3')
 if(await v.page.$('[data-to=view]')){await v.page.click('[data-to=view]');for(let i=4;i<9;i++){await meet().catch(()=>{});await wait(330)}
  for(let i=4;i<14;i++)await v.snap(String(i));await v.until(s=>s.fans?.some(f=>f.state==='follow'),70000);const home=(await v.state()).travel;await v.face(home.yaw-1.6,0);await v.key('KeyW',2600);await wait(300);await v.key('KeyW',1400);await wait(5500);await meet();await wait(500);await v.snap('15')}
 else {await v.page.click('[data-to=wait]');await wait(600);await v.page.click('[data-to=x]');console.log('no edge here')}
 assert.deepEqual(v.errors,[]);console.log('ok fan')
}catch(e){await v.snap('failed');throw e}finally{await v.close()}
