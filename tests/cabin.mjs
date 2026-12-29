import {voyage,wait} from './harness.mjs'
import {fakePad,thumbs} from './gamepad.mjs'
import {vessel,offset} from '../shared/navy.js'
import {cabinOf} from '../shared/cabins.js'
import {pullUp} from '../server/navy.js'
import assert from 'node:assert/strict'
const hull=process.env.HULL||'frigate',c=cabinOf(hull)
const v=await voyage('cabin',({p,w,world})=>{
 w.time=640;p.stores.table=1;p.travel=null;p.atYard=false;p.first={s:9}
 Object.assign(p.ship,vessel(p.id,{id:'west',x:-17000,z:1500,yaw:.35},hull),{active:true,anchor:false,sail:3,canvas:1,speed:12,ambush:1e8,grace:1e8})
 if(process.env.PIER){
  pullUp(world,p.ship,world.atlas.ports.find(o=>o.id==='west'))
  const s=p.ship
  p.travel={...offset(s,c.x,c.z-1.4),y:c.sill,yaw:s.yaw+Math.PI,pitch:.14,steps:0,aboard:true}
  p.district='west'
 }
},{width:1440,height:860,init:fakePad})
const {page}=v,key=k=>page.keyboard.press(k)
try{
 if(process.env.PIER){
  await v.until(s=>s.mode==='play',60000)
  await wait(800);await v.snap('door')
  assert.match((await v.state()).prompt,/Open cabin door/)
  await key('e');await v.until(s=>s.player.ship.cabinOpen,4000)
  await wait(550);await v.snap('stair')
  await page.keyboard.down('w');await wait(1250);await page.keyboard.up('w')
  await wait(600);await v.snap('room')
  assert.ok(Math.abs((await v.state()).travel.y-c.floor)<.1)
  const s=(await v.state()).player.ship
  await v.face(s.yaw-.98,-.35)
  await wait(450);await v.snap('port')
  await key('b');await wait(600);await v.snap('plans')
  assert.equal((await v.state()).mode,'workshop')
  await page.locator('[data-wk="place:stores"]').click({timeout:3000})
  await wait(300);await v.snap('arrange')
  await key('Enter')
  await v.until(q=>q.player.ship.furniture?.some(f=>f.kind==='table'),4000)
  await key('Escape');await wait(500);await v.snap('placed')
 }else{
  await v.until(s=>s.mode==='nav',60000)
  await wait(950);await v.snap('underway')
  await key('e')
  await v.until(s=>s.nav?.deck,4000)
  await wait(790);await v.snap('wheel')
  assert.equal((await v.state()).nav.deck.near,'wheel')
  if(process.env.WALK){
   const walk=async(code,k,test)=>{
    await page.keyboard.down(code)
    try{
     await page.waitForFunction(([field,min,max])=>{
      const at=JSON.parse(window.render_game_to_text()).nav.deck[field]
      return at>min&&at<max
     },[k,...test],{timeout:3700})
    }finally{await page.keyboard.up(code)}
    await wait(160)
   }
   await walk('d','x',[1.24,5])
   await walk('w','z',[0,7.94])
   await walk('d','x',[c.x-.15,5])
   await walk('s','z',[c.z-1.25,c.z])
   await page.evaluate(()=>window.dispatchEvent(new MouseEvent('mousemove',{movementX:1496})))
   await wait(600);await v.snap('companionway')
   await key('e');await v.until(s=>s.player.ship.cabinOpen,3000)
   await walk('w','z',[c.z+2.17,c.end])
   await wait(500);await v.snap('under-sail')
   await key('b');await v.until(s=>s.mode==='workshop',3000)
   await page.locator('[data-wk="place:stores"]').click({timeout:3000})
   await key('Enter')
   await v.until(q=>q.player.ship.furniture?.some(f=>f.kind==='table'),4000)
   await key('Escape');await v.until(s=>s.mode==='nav',3000)
   await wait(550);await v.snap('return-to-cabin')
  }else{
  await key('e');await v.until(s=>!s.nav?.deck,3000)
  const pad=thumbs(page,v.snap)
  await pad.down('A',0);await wait(750)
  await pad.press('X');await v.until(s=>s.nav?.deck,4000)
  await wait(600);await v.snap('xbox')
  await pad.press('X');await v.until(s=>!s.nav?.deck,3000)
  await wait(650);await v.snap('return')
  }
 }
 assert.deepEqual(v.errors,[])
}catch(e){console.log((await v.state()).nav?.deck);await v.snap('error');throw e}finally{await v.close()}
