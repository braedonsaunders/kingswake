// PLAYWRIGHT_SKIP_BROWSER_GC=1 node tests/workshop.visual.js
// Exercise the production UI and World together with a disposable in-memory
// room. Only the WebSocket transport is bridged, never edit a server save.
import {chromium} from 'playwright'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {tech} from '../shared/workshop.js'
import {nearbyGrove} from '../shared/grove.js'
const out=process.env.OUT||process.env.HOME+'/.scratch/tmp/kw-workshop'
mkdirSync(out,{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless:true})
let timer
try{
 const errors=[]
 const page=await browser.newPage({viewport:{width:1360,height:820}})
 page.on('pageerror',e=>{if(/WebSocket/.test(e.message))return;errors.push(e.message);console.error(e)})
 page.on('console',e=>{if(e.type()==='error'&&!/vite|24678/.test(e.text())){errors.push(e.text());console.error(e.text())}})
 page.setDefaultTimeout(12000)
 let world,player,b
 const shot=async name=>{
  await page.waitForTimeout(240)
  await page.screenshot({path:out+'/'+name+'.jpg',quality:93,animations:'disabled'})
 }
 const click=k=>page.click('[data-wk="'+k+'"]')
 const wait=k=>page.waitForSelector('[data-wk="'+k+'"]')
 const press=k=>page.keyboard.press(k)
 await page.routeWebSocket('**/lake',socket=>{
  const send=data=>socket.send(JSON.stringify(data))
  world=new World(null,send)
  const w=world.w
  player=world.add('a','Birch')
  player.gold=47;Object.assign(player.goods,{wood:42,stone:16,food:18,ore:9})
  b={id:++w.serial,x:-20992,z:373,r:0,y:4.13,kind:'cottage',done:true,paid:{},owner:player.id,furniture:[]}
  player.travel={x:b.x,y:b.y,z:b.z+.5,pitch:-.29,yaw:0,steps:0}
  player.district='west'
  w.province.builds.push(b)
  for(const tree of nearbyGrove(world.atlas.source,b.x,b.z,13))if(Math.max(Math.abs(tree.x-b.x),Math.abs(tree.z-b.z))<2.88)w.province.felled[tree.id]=-1
  socket.onMessage(data=>{
   const a=JSON.parse(data)
   if(a.type==='join'){
    send({type:'welcome',id:player.id,code:'0'.repeat(24),earth:[],...world.snap()})
    timer=setInterval(()=>{world.tick();send({type:'state',...world.snap()})},100)
   }else world.action(player,a)
  })
 })
 // Nobody stands at the door of a lake like this one.
 await page.route('**/health',r=>r.fulfill({body:'Kingswake'}))
 await page.route('**/me/new',r=>r.fulfill({json:{name:'Birch'}}))
 await page.goto(process.env.URL||'http://127.0.0.1:4181/')
 await page.fill('#pass','red canoe');await page.fill('#name','Birch')
 await page.click('#start-btn')
 await page.waitForFunction(()=>JSON.parse(window.render_game_to_text()).mode==='play',null,{timeout:36000})
 await press('o')
 await wait('design:table')
 await shot('catalog')
 await click('place:make')
 await press('r');await press('ArrowRight');await press('r');await press('r');await press('r')
 await shot('layout')
 const plan=await page.locator('.wk-plan').boundingBox()
 await page.mouse.move(plan.x+plan.width*.45,plan.y+plan.height*.52)
 await page.mouse.down()
 assert.ok(await page.locator('[data-wk=confirm]').isDisabled())
 await page.mouse.move(plan.x+plan.width*.45,plan.y+plan.height*.27,{steps:5});await page.mouse.up()
 await press('Enter')
 await wait('move')
 assert.equal(b.furniture[0].kind,'table')
 await press('o')
 await shot('room')
 await press('e')
 await wait('recipe:pins')
 await click('craft')
 await page.waitForFunction(()=>JSON.parse(window.render_game_to_text()).workshop?.parts.peg===3)
 await shot('recipes')
 await click('tab:Research');await click('trade:join');await shot('research')
 await click('study')
 await page.waitForFunction(()=>JSON.parse(window.render_game_to_text()).workshop?.known.join)
 world.w.workshop.known=Object.fromEntries(Object.keys(tech).map(k=>[k,true]))
 await click('tab:Furnish');await click('design:bench')
 await shot('bench')
 await click('place:buy')
 await click('confirm')
 await wait('move')
 await click('move')
 await press('Escape')
 await click('store')
 await page.waitForFunction(()=>JSON.parse(window.render_game_to_text()).workshop?.stores.bench===1)
 await click('tab:Furnish');await click('group:Stores');await click('place:stores');await click('confirm')
 await wait('move')
 assert.equal(player.gold,39)
 await click('station:'+b.furniture[1].id);await click('recipe:edge');await click('craft')
 await page.waitForFunction(()=>JSON.parse(window.render_game_to_text()).player.workshop?.edge>0)
 await shot('temper')
 for(const id of ['lamp','cot','runner','pine']){
  await click('tab:Furnish')
  await click('group:'+({lamp:'Lighting',cot:'Rest',runner:'Decor',pine:'Decor'})[id])
  await click('design:'+id);await click('place:buy')
  await click('confirm');await wait('move')
 }
 await shot('decorated')
 await click('tab:Furnish')
 for(const group of ['Living','Storage','Lighting','Rest','Decor','Stations']){
  await click('group:'+group);await shot(group)
 }
 await page.setViewportSize({width:1024,height:640})
 await click('design:bench');await shot('small')
 await click('tab:Research');await click('trade:master');await shot('master')
 await page.setViewportSize({width:390,height:844});await shot('mobile')
 await page.setViewportSize({width:1360,height:820})
 await press('Escape');await shot('home')
 assert.equal(b.furniture.length,6)
 assert.deepEqual(errors,[])
 console.log('Workshop checks passed')
}catch(e){await browser.contexts()[0]?.pages()[0]?.screenshot({path:(process.env.OUT||'/tmp')+'/failure.jpg'}).catch(()=>{});throw e}finally{
 clearInterval(timer)
 await browser.close()
}
