import {voyage,wait} from './harness.mjs'
import {fakePad,thumbs} from './gamepad.mjs'
import {vessel,offset} from '../shared/navy.js'
import {form} from '../shared/hullDeck.js'
import {cabinOf} from '../shared/cabins.js'
import {pullUp} from '../server/navy.js'
import assert from 'node:assert/strict'
const hull=process.env.HULL||'frigate',c=cabinOf(hull)
const v=await voyage('cabin',({p,w,world})=>{
 w.time=640;p.stores.table=1;p.travel=null;p.atYard=false;p.shipless=false
 Object.assign(p.ship,vessel(p.id,{id:'west',x:-17000,z:1500,yaw:.35},hull),{active:true,anchor:false,sail:3,canvas:1,speed:12,ambush:1e8,grace:1e8})
 if(process.env.PIER){
  pullUp(world,p.ship,world.atlas.ports.find(o=>o.id==='west'))
  const s=p.ship
  p.travel={...offset(s,c.x,c.z-1.4),y:c.sill,yaw:s.yaw+Math.PI,pitch:.14,steps:0,aboard:true}
  p.district='west'
 }
},{width:1440,height:860,init:fakePad})
const {page}=v,key=k=>page.keyboard.press(k)
const limit=setTimeout(()=>page.close().catch(()=>{}),115000)
// Look about until there is room for it, and put it down.
const put=async turn=>{
 const said=()=>page.evaluate(()=>document.getElementById('build-action')?.innerText)
 for(let i=0;i<14&&!/Place/.test(await said());i++){turn?await turn(i):await page.evaluate(i=>window.dispatchEvent(new MouseEvent('mousemove',{movementX:i%2?-230*i:230*i,movementY:i===5?90:0})),i);await wait(220)}
 console.log('says',await said());await v.snap('ghost')
 await page.mouse.down();await page.mouse.up()
 await v.until(q=>q.player.ship.furniture?.some(f=>f.kind==='table'),4000)
}
try{
 if(process.env.PIER){
  await v.until(s=>s.mode==='play',60000)
  await wait(800);await v.snap('door')
  assert.match((await v.state()).prompt,/Open cabin door/)
  await key('e');await v.until(s=>s.player.ship.cabinOpen,4000)
  await wait(550);await v.snap('stair')
  await page.keyboard.down('w');await wait(1250);await page.keyboard.up('w')
  await wait(600);await v.snap('room')
  assert.ok(Math.abs((await v.state()).travel.y-c.floor)<.32)
  const s=(await v.state()).player.ship
  await v.face(s.yaw-.98,-.35)
  await wait(450);await v.snap('port')
  await v.face(s.yaw+Math.PI*.62,-.5)
  await key('b');await wait(2600);await v.snap('furnish')
  assert.equal((await v.state()).mode,'survey')
  await put(i=>v.face(s.yaw+Math.PI*.62+i*.45,-.5));await v.snap('placed')
  await key('Escape');await wait(300);assert.equal((await v.state()).mode,'play')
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
   // Come down the quarterdeck stair before crossing to the cabin door.
   const {stairs,run}=form(hull),x=stairs[0].x
   await walk(x<0?'a':'d','x',[x-.21,x+.21])
   await walk('w','z',[0,c.z-run-.68])
   await walk('d','x',[c.x-.15,5])
   await walk('s','z',[c.z-1.25,c.z])
   await page.evaluate(()=>window.dispatchEvent(new MouseEvent('mousemove',{movementX:1496})))
   await wait(600);await v.snap('companionway')
   await key('e');await v.until(s=>s.player.ship.cabinOpen,3000)
   await walk('w','z',[c.z+2.17,c.end])
   await wait(500);await v.snap('under-sail')
   // The same bar as ashore, while she goes on sailing.
   await page.evaluate(()=>window.dispatchEvent(new MouseEvent('mousemove',{movementY:170})))
   const from=(await v.state()).player.ship.x
   await key('b');await wait(1300);await v.snap('furnish-at-sea')
   assert.equal((await v.state()).mode,'nav');assert(await page.isVisible('#build-bar'))
   assert.equal(await page.locator('#build-pages button').count(),1)
   await put();await v.snap('placed-at-sea')
   assert.notEqual((await v.state()).player.ship.x,from,'she is still under way')
   await key('Escape');await wait(200);assert(!await page.isVisible('#build-bar'));assert.equal((await v.state()).mode,'nav')
   await v.snap('return-to-cabin')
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
}catch(e){console.log((await v.state()).nav?.deck);await v.snap('error');throw e}finally{clearTimeout(limit);await v.close()}
