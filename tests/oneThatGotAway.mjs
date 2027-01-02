// Play the actual invitation, one keyboard at the rod and an Xbox pad at the net.
import assert from 'node:assert/strict'
import {mkdirSync,existsSync} from 'node:fs'
import {chromium} from 'playwright'
import {testLake,known,steady,pulse} from './harness.mjs'
import {looked} from './skipOpening.mjs'

const dir=process.env.OUT||'output/one-that-got-away'
mkdirSync(dir,{recursive:true})
const browser=await chromium.launch({channel:'chrome',args:steady})
const {url,close}=await testLake(browser)
const errors=[]
const click=(page,key)=>page.click('[data-do="'+key+'"]:visible')
async function open(){
 const page=await browser.newPage({viewport:{width:1280,height:720}})
 page.on('pageerror',e=>{if(!e.message.includes('WebSocket closed without opened'))errors.push(e.message)})
 page.setDefaultTimeout(50000)
 await page.addInitScript(pulse)
 await page.addInitScript(()=>{
  localStorage.kwOptions=JSON.stringify({quality:'balanced',mute:true})
  window.viewState=()=>JSON.parse(render_game_to_text())
  window.padButtons=Array.from({length:17},()=>({pressed:false,value:0}))
  const pad={index:0,mapping:'standard',connected:true,buttons:padButtons,axes:[0,0,0,0]}
  Object.defineProperty(navigator,'getGamepads',{value:()=>[pad]})
 })
 return page
}
async function ready(page){
 await page.waitForSelector('#game-mark')
 await page.waitForSelector('#loading',{state:'hidden'})
 await page.waitForFunction(()=>document.querySelector('#dialog.mirror .mr')||viewState().mode==='play')
 if(await page.locator('#dialog.mirror .mr').count())await looked(page)
 await page.waitForFunction(()=>viewState().mode==='play')
}
const host=await open(),guest=await open()
const key=k=>host.keyboard.press(k)
const snap=async(name,p=host)=>{if(name.startsWith('error')||!existsSync(dir+'/'+name+'.jpg'))await p.screenshot({path:dir+'/'+name+'.jpg',quality:91})}
const phase=s=>host.waitForFunction(k=>document.querySelector('#angling').dataset.phase===k,s,{timeout:19000})
const pad=(page,i)=>page.evaluate(async i=>{
 padButtons[i]={pressed:true,value:1}
 await new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(ok))))
 padButtons[i]={pressed:false,value:0}
},i)
try{
 await known(host,url,'Rowan')
 await host.goto(url)
 for(const k of ['games','game-new','game-pick-one-that-got-away'])await click(host,k)
 await host.fill('#game-name','Brass Button')
 await host.click('#new-game button')
 await ready(host)
 await key('Escape')
 await click(host,'game-invite')
 const link=await host.inputValue('#game-link')
 await key('Escape')
 await guest.goto(link)
 await guest.fill('#name','Iris');await guest.fill('#pass','red canoe');await guest.click('#start-btn')
 await ready(guest)
 await click(host,'resume')
 for(const p of [host,guest]){
  await p.waitForFunction(()=>viewState().players.length===2)
  await p.keyboard.press('k')
  await p.waitForSelector('#angling[data-phase=ready]',{timeout:15000})
 }
 await host.waitForFunction(()=>document.querySelector('#angling header').textContent.includes('Brass Button'),null,{timeout:6000})
 await key('Tab');await key('ArrowRight')
 await host.waitForSelector('.fish-year .current')
 await host.waitForTimeout(450)
 await snap('seasons')
 await key('ArrowRight');await key('ArrowRight')
 await host.waitForTimeout(400);await snap('tale')
 await key('Tab')
 await phase('ready')
 // Follow the visible marks. No world writes or synthetic catches.
 for(let attempt=0;attempt<3;attempt++){
  const mark=await host.evaluate(()=>parseFloat(document.querySelector('.fish-dial').style.getPropertyValue('--mark'))/100)
  await host.keyboard.down('Space')
  await host.waitForTimeout(Math.acos(1-2*mark)*1320/Math.PI)
  await host.keyboard.up('Space')
  await phase('wait')
  if(await host.evaluate(()=>viewState().player.fishing?.trail==='perch')){
   await host.waitForFunction(()=>document.querySelector('.fish-dial').textContent.includes('now · tempt'),null,{timeout:4000})
   await key('e')
   await host.waitForFunction(()=>viewState().player.fishing?.tug!=null,null,{timeout:2200})
   const cast=await host.evaluate(()=>viewState().player.fishing)
   console.log('Lift',cast)
   if(cast.worked)break
  }
  await key('r');await phase('ready')
 }
 assert.ok(await host.evaluate(()=>viewState().player.fishing?.worked))
 await phase('bite')
 await key('Space')
 await phase('fight')
 // Give line on the runs. Read the same tension and direction the HUD uses.
 await host.evaluate(()=>{
  let held=false,lean
  const send=(code,on)=>document.body.dispatchEvent(new KeyboardEvent(on?'keydown':'keyup',{code,bubbles:true,cancelable:true}))
  const play=setInterval(()=>{
   const f=viewState().player.fishing
   if(f?.phase!=='fight'){clearInterval(play);if(lean)send(lean,false);return}
   const dir=f.side===1?'KeyA':'KeyD'
   if(lean!==dir){if(lean)send(lean,false);send(dir,true);lean=dir}
   if(held&&f.tension>.6||!held&&f.tension<.36){held=!held;send('Space',held)}
  },70)
 })
 await pad(host,13)
 await host.waitForFunction(()=>viewState().player.fishing?.drag===-1,null,{timeout:3200})
 await key('ArrowUp')
 if(!existsSync(dir+'/running.jpg'))await host.waitForFunction(()=>viewState().player.fishing?.run,null,{timeout:3600})
 await snap('running')
 if(!existsSync(dir+'/one-that-got-away.png'))await host.screenshot({path:dir+'/one-that-got-away.png',style:'body > :not(#game){visibility:hidden!important}'})
 await phase('net')
 for(const code of ['Space','a','d'])await host.keyboard.up(code)
 const netBefore=await guest.evaluate(()=>viewState().player.growth.xp.fishing)
 await guest.waitForFunction(()=>document.querySelector('.fish-dial').textContent.includes('Net it for Rowan'),null,{timeout:2100})
 await snap('net',guest)
 await pad(guest,0)
 await phase('caught')
 await host.waitForTimeout(400)
 await snap('landed')
 const fish=await host.evaluate(()=>viewState().player.angling.catch)
 assert.ok(fish.great&&fish.netter==='Iris')
 assert.equal(await guest.evaluate(()=>viewState().player.growth.xp.fishing),netBefore+3)
 console.log('Landed',fish)
 await key('3')
 await phase('ready')
 await key('k')
 await host.waitForSelector('#angling',{state:'hidden'})
 // Turn back to the timber behind the angler and select Furniture / Decor.
 await host.keyboard.down('ArrowRight')
 await host.waitForFunction(()=>Math.cos(viewState().travel.yaw)>.976,null,{timeout:6000})
 await host.keyboard.up('ArrowRight')
 await key('b')
 await host.waitForFunction(()=>viewState().mode==='survey')
 for(const k of ['page-rooms','shelf-Decor','room-replica-perch']){
  const btn=host.locator('[data-do="'+k+'"]').first()
  await btn.waitFor({state:'attached',timeout:5000})
  await btn.evaluate(el=>el.click())
 }
 if(await host.evaluate(()=>viewState().survey.palette))await key('Enter')
 await host.waitForFunction(()=>viewState().survey.room?.hung,null,{timeout:4500})
 await snap('fitting')
 // The first click only takes the pointer if it was not already captured.
 if(!await host.evaluate(()=>!!document.pointerLockElement)){
  await host.mouse.click(640,360)
  await host.waitForFunction(()=>!!document.pointerLockElement)
 }
 await host.mouse.click(640,360)
 await host.waitForFunction(()=>viewState().outposts.some(o=>o.furniture?.some(f=>f.hung)),null,{timeout:5000})
 await key('b')
 await host.waitForTimeout(1300)
 await snap('mounted')
 assert.deepEqual(errors,[])
 console.log('Two anglers and one mounted fish.')
}catch(e){
 for(const [i,p] of [host,guest].entries()){
  await snap('error'+i,p).catch(()=>{})
  console.log(await p.evaluate(()=>{const v=viewState();return [v.mode,v.player.fishing,v.travel,v.survey?.room?.error,document.querySelector('.fish-dial')?.innerText]}).catch(()=>{}))
 }
 console.log(errors)
 throw e
}finally{await close()}
