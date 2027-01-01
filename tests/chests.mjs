// Two independent sessions. One hand is still on a stack when the other takes it.
// OUT=dir VITE_DIAG=1 node tests/chests.mjs
import assert from 'node:assert/strict'
import {voyage,known,wait,pulse} from './harness.mjs'
import {fakePad,thumbs} from './gamepad.mjs'
const viewport={width:1280,height:720}
let id,guest
const v=await voyage('chests',({world,w,p,ashore})=>{
 const x=-21010,z=383
 w.time=740
 ashore(x+4,z);p.district='';p.shipless=false
 Object.assign(p.goods,{wood:20,stew:6})
 world.action(p,{type:'expedition',op:'plan',kind:'smallChest',x,z,r:0})
 const b=w.province.builds.at(-1)
 for(let i=0;i<12&&!b.done;i++)assert.ok(world.work(b,p))
 assert.ok(b.done);id=b.id;b.goods.stone=8
 const other=world.add('elm','Elm')
 other.shipless=false;other.district=''
 for(const [u,off] of [[p,-.64],[other,.71]]){
  u.tool='hands'
  u.travel={x:x+off,y:world.atlas.height(x+off,z+1.95),z:z+1.95,yaw:Math.atan2(-off,1.95),pitch:-.49,steps:0}
 }
},{...viewport,init:fakePad})
const {page,snap,errors}=v,control=thumbs(page,snap)
const state=p=>p.evaluate(()=>JSON.parse(window.render_game_to_text()))
const stock=p=>p.evaluate(id=>{
 const {w,players,p}=window.kw,b=w.province.builds.find(b=>b.id===id)
 return {goods:p.goods,box:b.goods,lay:b.lay,lids:players.filter(p=>p.chest===id).length,locked:b.locked}
},id)
const waitFor=async(p,fn)=>{
 const end=Date.now()+8000
 while(Date.now()<end){if(fn(await stock(p)))return;await wait(90)}
 throw Error('Timeout '+fn+' '+JSON.stringify(await stock(p)))
}
const center=async loc=>{const r=await loc.boundingBox();return [r.x+r.width/2,r.y+r.height/2]}
const side='.iv-grid[data-grid="side"]',stone=pg=>pg.locator(side+' [aria-label="Stone, 8"]')
try{
 const url=new URL('/',page.url()).href
 guest=await page.context().browser().newPage({viewport})
 guest.on('pageerror',e=>errors.push(e.message))
 await guest.addInitScript(pulse)
 await guest.addInitScript(()=>{localStorage.kwName='Elm';localStorage.kwOptions=JSON.stringify({quality:'balanced',mute:true})})
 await known(guest,url,'Elm');await guest.goto(url)
 await guest.click('[data-do="continue"]')
 await guest.waitForFunction(()=>window.render_game_to_text&&document.getElementById('loading')?.hidden&&JSON.parse(window.render_game_to_text()).mode==='play',null,{timeout:60000})
 await control.down('A',0);await wait(600)
 assert.match((await state(page)).prompt,/Open small chest/)
 await snap('closed')
 await guest.bringToFront()
 if(!await guest.evaluate(()=>!!document.pointerLockElement))await guest.mouse.click(640,360)
 await guest.waitForFunction(()=>window.render_game_to_text&&JSON.parse(window.render_game_to_text()).prompt.includes('Open small chest'),null,{timeout:5000})
 await guest.keyboard.press('KeyE');await stone(guest).waitFor({timeout:5000})
 await waitFor(page,c=>c.lids===1);await wait(1800);await snap('open')
 await page.bringToFront();await wait(300);await control.press('X',160)
 await stone(page).waitFor({timeout:5000})
 await waitFor(guest,c=>c.lids===2)
 await snap('two-sides')
 console.log('Both players opened the same chest using E and Xbox X')
 await guest.mouse.move(...await center(stone(guest)));await guest.mouse.down()
 await guest.mouse.move(...await center(guest.locator('[data-cell="pack/4"]')),{steps:8})
 await guest.waitForSelector('.iv-ghost',{timeout:2000})
 await guest.screenshot({path:v.out+'/drag.jpg'})
 await stone(page).click({modifiers:['Shift']})
 await waitFor(page,c=>c.goods.stone===8&&c.box.stone===0)
 await page.locator('[data-grid="pack"] [aria-label*="tew, 6"]').click({modifiers:['Shift'],timeout:5000})
 await waitFor(guest,c=>c.lay[0]?.[0]==='stew'&&c.box.stew===6)
 await guest.mouse.up();await wait(700)
 const a=await stock(page),b=await stock(guest)
 assert.deepEqual([a.goods.stone,b.goods.stone,a.box.stone],[8,0,0])
 assert.deepEqual([a.goods.stew,b.goods.stew,b.box.stew],[0,0,6])
 assert.equal(await guest.locator('.iv-ghost').count(),0)
 assert.equal(await guest.locator(side+' [aria-label*="tew, 6"]').count(),1)
 console.log('Only one player got the stone. The replacement stack stayed put.')
 await page.click('[data-iv="lock"]')
 await waitFor(guest,c=>c.locked&&c.lids===1)
 await guest.locator(side).waitFor({state:'detached',timeout:4000})
 await guest.bringToFront();await guest.keyboard.press('KeyI')
 await wait(300)
 if(!await guest.evaluate(()=>!!document.pointerLockElement))await guest.mouse.click(640,360)
 await guest.waitForFunction(()=>window.render_game_to_text&&JSON.parse(window.render_game_to_text()).prompt.includes('Locked by Rowan.'),null,{timeout:5000})
 await guest.keyboard.press('KeyE');await wait(400)
 assert.equal((await state(guest)).mode,'play')
 await guest.screenshot({path:v.out+'/locked.jpg'})
 await page.bringToFront();await page.keyboard.press('KeyI')
 await v.until(s=>s.mode==='play',4000)
 await waitFor(guest,c=>!c.lids);await wait(700);await snap('shut')
 console.log('Locking removed access and the lid closed when the owner left')
 assert.deepEqual(errors,[])
}catch(e){
 await snap('failed')
 if(guest)await guest.screenshot({path:v.out+'/guest-failed.jpg'})
 throw e
}finally{await guest?.close();await v.close()}
process.exit()
