import {setRank} from '../shared/growth.js'
// A live fight on the cleared ground outside Ash. Use the belt and game
// controls, including a simulated Xbox controller. Only the save is seeded.
import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {fakePad,thumbs} from './gamepad.mjs'
import {byRoad} from '../shared/marches.js'
import {nearbyGrove} from '../shared/grove.js'
import {loadTime} from '../shared/arms.js'
import {fighters} from '../shared/combat.js'
process.env.VITE_DIAG='1'
const camp=byRoad.get('road-ash'),kind=process.env.FOE||'captain',latency=Number(process.env.DELAY??150)
const v=await voyage('duel',({world,p,w,ashore})=>{
 w.time=700;p.shipless=false;setRank(p,'block',20);p.tool='sword'
 Object.assign(p.goods,{ammo:3})
 p.gear.pistol=true;p.belt=['axe','pick','shovel','sword','pistol','hammer',null,'lantern']
 const x=camp.x-6,z=camp.z+9,Z=z-2.58
 ashore(x,z);p.district=''
 for(const n of nearbyGrove(world.atlas.source,camp.x,camp.z,40))w.province.felled[n.id]=-1
 Object.assign(w.province.encounters[camp.id],{spawned:true,looted:false,cleared:false,discovered:true})
 w.province.enemies.push({id:++w.serial,hp:fighters[kind].hp,name:fighters[kind].name,kind,gun:fighters[kind].gun,wild:true,index:0,group:camp.id,x,z:Z,y:world.atlas.height(x,Z),angle:Math.PI,walk:0,stun:790,next:790,wind:0,beat:0})
},{width:1280,height:720,init:fakePad,network:latency?{latency,downloadThroughput:-1,uploadThroughput:-1}:undefined})
const {page,key,snap}=v,pad=thumbs(page,snap)
const read=()=>page.evaluate(()=>{
 const {p,walker:q,w,feedback:f}=window.kw,e=w.province.enemies[0]
 return {time:w.time,hp:p.hp,tool:p.tool,reload:!!p.reload,loaded:p.loaded?.pistol,shot:p.goods.ammo,foe:e?.hp,move:e?.move,
  remaining:e?.wind?e.wind-w.time:0,yaw:e&&Math.atan2(e.x-q.x,q.z-e.z),d:e&&Math.hypot(e.x-q.x,e.z-q.z),feedback:f?.kind,heavy:p.heavyAt}
})
try{
 await pad.down('LT',0);await wait(160)
 await key('Digit5');await wait(400)
 console.log(await read())
 await page.mouse.down();await page.mouse.up()
 await wait(loadTime('pistol')*500);await snap('load')
 console.log(await read())
 await page.waitForFunction(()=>window.kw.p.loaded?.pistol,null,{timeout:9000})
 assert.equal((await read()).loaded,3)
 await page.mouse.down({button:'right'})
 await v.face((await read()).yaw,-.125)
 await wait(340);await snap('sight')
 await page.mouse.down();await page.mouse.up()
 await wait(latency+135);await snap('fire')
 await page.mouse.up({button:'right'});await wait(240)
 const after=await read()
 console.log(after)
 assert.equal(after.shot,0)
 assert.equal(after.loaded,2)
 assert.ok(after.foe<fighters[kind].hp)
 await key('Digit4');await wait(380)
 let guard=false,heavy=false,sawParry=false,returned=false
 for(let i=0;i<85;i++){
  const s=await read()
  if(!s.foe)break
  if(s.d>15)break
  if(s.remaining>.87&&!guard&&!returned){await snap('wind');returned=true}
  if(!guard&&s.remaining>0&&s.remaining<=.28+latency/1000){
   console.log('LT',s.remaining);await pad.down('LT');guard=true
   await snap('guard')
  }
  if(guard&&!heavy&&s.remaining<=0){
   await wait(130);sawParry=(await read()).feedback==='parry'
   await snap('answer');await pad.down('LT',0)
   await wait(350)
   await pad.press('R3',210);heavy=true;await wait(235);await snap('heavy')
   console.log('R3',await read())
  }else if(heavy&&!s.heavy){
   await pad.press('R3',220)
  }else if(heavy&&s.heavy&&s.time-s.heavy>1){
   if(s.d>2.75)await key('KeyW',170)
   await page.mouse.down();await page.mouse.up()
  }
  if(!s.remaining&&s.d>1)await v.face(s.yaw,-.13)
  await wait(48)
 }
 await snap('end')
 const end=await read()
 console.log({end,sawParry,rumble:await page.evaluate(()=>window.__felt),errors:v.errors})
 assert.ok(end.hp>0&&!end.foe&&end.heavy)
 if(kind==='captain'&&latency===150)assert.ok(sawParry,'the guard reached the server in time')
 assert.ok(await page.evaluate(()=>window.__felt.length),'controller feedback')
 assert.deepEqual(v.errors,[])
}finally{await v.close()}
