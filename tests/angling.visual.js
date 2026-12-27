// OUT="$HOME/.scratch/tmp/kingswake-angler" PLAYWRIGHT_SKIP_BROWSER_GC=1 node tests/angling.visual.js
// Uses a fresh, disposable voyage on the isolated development server only.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
const out=process.env.OUT
assert.ok(out)
mkdirSync(out,{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless:true})
const errors=[]
try{
 const width=+(process.env.WIDTH||1360),height=+(process.env.HEIGHT||810)
 async function open(){
  const page=await browser.newPage({viewport:{width,height}})
  page.on('pageerror',e=>{errors.push(e.message);console.error(e)})
  page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text().slice(0,200))}})
  page.setDefaultTimeout(32000)
  return page
 }
 const page=await open()
 let friend
 const key=k=>page.keyboard.press(k)
 const snapshot=async name=>{
  await page.screenshot({path:out+'/'+name+'.jpg',quality:94,animations:'disabled'})
 }
 const state=()=>page.evaluate(()=>JSON.parse(window.render_game_to_text()))
 const phase=async name=>page.waitForFunction(s=>document.querySelector('#angling').dataset.phase===s,name,{timeout:14000})
 await page.goto('http://127.0.0.1:4181/')
 await page.click('[data-do=new]')
 await page.fill('#name','Fisher')
 const home=process.env.HOME_PORT||process.env.CREW
 if(home)await page.selectOption('#arrival','home')
 await page.click('#start-btn')
 await page.waitForFunction(()=>JSON.parse(window.render_game_to_text()).mode==='play')
 if(process.env.CREW){
  friend=await open()
  const invite=await page.evaluate(()=>location.origin+'/#'+localStorage.kwLake)
  await friend.goto(invite)
  await friend.click('[data-do=enter]')
  await friend.fill('#name','Larkin')
  await friend.click('#start-btn')
  await friend.waitForFunction(()=>JSON.parse(window.render_game_to_text()).mode==='play')
  console.log('Second angler joined')
  await friend.keyboard.down('w')
  await friend.waitForFunction(()=>JSON.parse(window.render_game_to_text()).player.z<17)
  await friend.keyboard.up('w')
  await friend.keyboard.down('a')
  await friend.waitForFunction(()=>JSON.parse(window.render_game_to_text()).player.x< -1.96)
  await friend.keyboard.up('a')
  await friend.keyboard.down('w')
  await friend.waitForFunction(()=>JSON.parse(window.render_game_to_text()).player.z<12)
  await friend.keyboard.up('w')
  assert.equal((await state()).players.length,2)
  console.log('Larkin on the jetty')
 }
 if(home){
  await page.keyboard.down('w')
  await page.waitForFunction(()=>JSON.parse(window.render_game_to_text()).player.z<15.5)
  await page.keyboard.up('w')
  await page.waitForFunction(()=>{
   const p=JSON.parse(window.render_game_to_text()).player
   const settled=p.y===window.lastY&&p.z<15.5
   window.lastY=p.y
   return settled
  },null,{polling:90,timeout:2200})
  if(process.env.SKIFF){
   await key('e')
   await page.waitForFunction(()=>JSON.parse(window.render_game_to_text()).player.boat)
  }
 }
 await key('k')
 await page.waitForSelector('#angling[data-phase=ready]',{timeout:2600}).catch(async e=>{
  const {x,y,z,yaw,boat}= (await state()).player
  console.log('Position',{x,y,z,yaw,boat},await page.locator('#notices').textContent())
  await snapshot('failed')
  throw e
 })
 await page.waitForFunction(()=>document.querySelector('.fish-focus')?.textContent.includes('m'))
 await key('Tab')
 await key('ArrowRight')
 await page.waitForSelector('.fish-plate canvas')
 await snapshot('folio')
 await key('Tab')
 await page.waitForSelector('#angling:not(.is-open)')
 await snapshot('bank')
 await page.keyboard.down('Space')
 await phase('wind')
 await snapshot('wind')
 await page.waitForFunction(()=>parseFloat(document.querySelector('.fish-dial').style.getPropertyValue('--value'))>45)
 await page.keyboard.up('Space')
 await phase('wait')
 await snapshot('wait')
 await page.waitForFunction(()=>document.querySelector('.fish-dial').textContent.includes('now · tempt'),null,{timeout:4800})
 await key('e')
 await page.waitForFunction(()=>JSON.parse(window.render_game_to_text()).player.fishing?.tug!=null,null,{timeout:1500})
 assert.ok((await state()).player.fishing?.worked)
 console.log('Worked lure at depth')
 await phase('nibble')
 if(friend){
  await friend.keyboard.press('k')
  await friend.waitForSelector('#angling[data-phase=ready]',{timeout:2200})
  await friend.keyboard.press('2')
  await friend.mouse.down()
  await friend.waitForSelector('#angling[data-phase=wind]',{timeout:2000})
 }
 await snapshot('nibble')
 await phase('bite')
 await page.keyboard.down('Space')
 await phase('fight')
 if(friend){
  await friend.mouse.up()
  await page.waitForFunction(()=>JSON.parse(window.render_game_to_text()).player.fishing?.helper==='Larkin',null,{timeout:1200})
  console.log('Partner active on lake')
 }
 await snapshot('fight')
 let reel=true,lean='',begin=Date.now(),together=false
 while(Date.now()-begin<50000){
  const p=(await state()).player,f=p.fishing
  if(!f||f.phase==='lost')throw Error('Lost hook '+JSON.stringify(f))
  if(f.phase==='net'){await snapshot('net');await key('e');break}
  if(f.tension>.59&&reel){await page.keyboard.up('Space');reel=false}
  if(f.tension<.39&&!reel){await page.keyboard.down('Space');reel=true}
  const to=f.side===1?'a':'d'
  if(lean!==to){if(lean)await page.keyboard.up(lean);lean=to;await page.keyboard.down(lean)}
  if(friend&&!together&&f.helper&&Date.now()-begin>1700){
   await snapshot('crew')
   together=true
  }
  await page.waitForFunction(t=>JSON.parse(window.render_game_to_text()).player.fishing?.tension!==t,f.tension,{timeout:1500}).catch(()=>{})
 }
 if(lean)await page.keyboard.up(lean)
 await page.keyboard.up('Space')
 await phase('lift')
 const liftStart=await page.evaluate(()=>performance.now())
 await page.waitForFunction(start=>performance.now()-start>.63*1000,liftStart)
 await snapshot('lift')
 await phase('caught')
 await page.waitForSelector('.fish-plate canvas')
 await snapshot('caught')
 const before=await state()
 console.log('landed',before.player.angling.catch)
 assert.ok(before.player.angling.catch.worked)
 if(friend){
  assert.ok(together)
  await friend.waitForFunction(()=>document.querySelector('.fish-top').textContent.includes('Fisher'))
  if(!['lost','ready'].includes(await friend.getAttribute('#angling','data-phase')))await friend.keyboard.press('r')
  await friend.keyboard.press('Tab')
  await friend.waitForSelector('.fish-columns ol')
  assert.match(await friend.locator('.fish-columns').innerText(),/Fisher/)
  await friend.screenshot({path:out+'/shared.jpg',quality:94,animations:'disabled'})
 }
 await key('Tab')
 await key('ArrowLeft')
 await page.waitForSelector('.fish-columns ol')
 await snapshot('records')
 await key('Tab')
 await key('1')
 await phase('ready')
 const after=await state()
 assert.ok(after.stock.food>before.stock.food)
 assert.equal(after.player.angling.landed,1)
 if(friend){
  await friend.waitForFunction(n=>JSON.parse(window.render_game_to_text()).stock.food===n,after.stock.food)
  assert.equal(await friend.evaluate(()=>JSON.parse(window.render_game_to_text()).player.angling.landed),0)
 }
 await key('k')
 await page.waitForSelector('#angling',{state:'hidden'})
 assert.equal((await state()).mode,'play')
 assert.deepEqual(errors,[])
}finally{await browser.close()}
