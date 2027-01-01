// The whole game from an Xbox controller. No key and no mouse is touched.
import {chromium} from 'playwright'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import {steady,pulse} from './harness.mjs'
import {fakePad,thumbs} from './gamepad.mjs'
const out=process.env.OUT||'output/pad',url=process.env.URL||'http://127.0.0.1:4181/'
mkdirSync(out,{recursive:true})
const browser=await chromium.launch({channel:'chrome',headless:true,args:steady})
const page=await browser.newPage({viewport:{width:1440,height:860}}),errors=[]
page.setDefaultTimeout(60000)
page.on('pageerror',e=>{if(/WebSocket closed/.test(e.message))return;console.log(e.stack.slice(0,900));errors.push(e.message)})
page.on('console',m=>{if(m.type()==='error'&&!/vite|24678/.test(m.text())){console.log(m.text().slice(0,600));errors.push(m.text())}})
await page.addInitScript(pulse)
await page.addInitScript(fakePad)
await page.addInitScript(()=>{if(!localStorage.kwOptions)localStorage.kwOptions=JSON.stringify({quality:'balanced',mute:true})})
const {wait,down,press,stick,push,at,reach,lean}=thumbs(page,n=>snap(n))
const state=()=>page.evaluate(()=>JSON.parse(window.render_game_to_text()))
const snap=n=>page.screenshot({path:out+'/'+n+'.jpg',quality:92})
async function until(test,t=20000){const end=Date.now()+t;let s;while(Date.now()<end){s=await state();if(test(s))return s;await wait(80)}await snap('stuck');throw Error('Timeout '+test+' '+JSON.stringify([s.mode,s.page,s.prompt,errors]))}
try{
 await page.goto(url);await wait(2500);await page.goto(url);await page.evaluate(()=>document.fonts.ready);await wait(900)
 assert.equal(await page.evaluate(()=>document.body.classList.contains('pad')),false)
 await press('A');await wait(300);assert.equal((await state()).page,'');await snap('title')
 assert.equal(await page.evaluate(()=>document.body.classList.contains('pad')),true)
 await reach('name')
 await press('A');await wait(200);await snap('letters')
 await press('X',1300)
 for(const c of ['r','o','w']){await reach(c);await press('A')}
 await press('Menu');console.log('typed',await page.inputValue('#name'))
 assert.equal(await page.inputValue('#name'),'Row')
 await reach('pass');await press('A');await wait(200);for(const c of ['o','a','r','o','a','r']){await reach(c);await press('A')}
 await press('Menu');assert.equal(await page.inputValue('#pass'),'oaroar');await snap('signed')
 await reach('start-btn');await press('A')
 await until(s=>s.mode==='play'||s.mode==='nav',90000)
 await page.waitForSelector('#loading',{state:'hidden'})
 const creator=async()=>{await wait(1200);if(await page.locator('.mr-foot .action').isVisible().catch(()=>false)){await snap('character');await reach('Start');await press('A');await wait(1500)}}
 await creator();if(await page.locator('#opening').count()){await press('X');await creator();if(await page.locator('#opening').count())await press('X');await until(s=>s.mode==='play')}
 await wait(1500);await snap('ashore')
 // Buy the boat with the controller before walking away from Osric.
 await until(s=>/Talk to Osric/.test(s.prompt))
 await press('X')
 for(const re of [/a button for it/,/do with a boat/,/will light it/,/Goodbye, Osric/]){
  const reply=page.locator('.replies button').filter({hasText:re})
  await reply.waitFor()
  await reach(await reply.evaluate(b=>b.dataset.do||b.textContent.trim().slice(0,40)))
  await press('A')
 }
 await until(s=>s.mode==='play'&&s.player.first.s===1)
 const first=(await state()).travel
 await push('L',0,-1,1500)
 const after=(await state()).travel;console.log('walked',Math.hypot(after.x-first.x,after.z-first.z).toFixed(1));assert.ok(Math.hypot(after.x-first.x,after.z-first.z)>3)
 await push('R',1,0,500);const turned=(await state()).travel;console.log('turned',(turned.yaw-after.yaw).toFixed(2));assert.ok(turned.yaw-after.yaw>.6)
 await push('R',0,-.7,300);await push('R',0,.7,300)
 await press('LB');console.log('tool',(await state()).player?.tool);await snap('tool')
 await press('View');await until(s=>s.page==='pack');await press('B');await until(s=>s.mode==='play')
 await press('Left');await until(s=>s.page==='lakebook');await wait(900);await snap('book')
 for(let i=0;i<5;i++){await press('RB');await wait(450);await snap('book-'+i)}
 await press('B');await until(s=>s.mode==='play')
 await press('Menu');await until(s=>s.mode==='dialog');await wait(300);await snap('pause');await press('B');await until(s=>s.mode==='play')
 await press('Right');await wait(500);await snap('gear');await push('R',1,0,400);await press('B');await until(s=>s.mode==='play')
 await press('Left');await wait(900);await snap('standing');await push('R',.6,.3,500);await wait(200);await snap('standing-cursor');await press('B');await until(s=>s.mode==='play')
 await press('R3');await wait(700);await snap('glass');await press('RB');await press('RB');await wait(400);await snap('glass-near');await press('B');await wait(300)
 await lean('Quests');await until(s=>s.mode==='dialog');await wait(500);await snap('quests');await press('B');await until(s=>s.mode==='play')
 await lean('Workshop');await until(s=>s.mode==='workshop');await wait(900);await snap('workshop');await press('RB');await wait(500);await snap('workshop-2');await press('B');await until(s=>s.mode==='play')
 await press('Down');await until(s=>s.mode==='survey');await wait(700);await push('R',.4,.2,400);await wait(300);await snap('survey')
 await press('RB');await wait(400);await press('View');await wait(300);await snap('survey-panel');await press('View');await press('B');await until(s=>s.mode==='play')
 await lean('Ship');await until(s=>s.mode==='nav',60000);await wait(2500);await snap('yard');console.log('yard at',await at())
 await push('R',1,0,700);await press('RB');await wait(500);await snap('yard-2')
 await reach('depart');await press('A');await until(s=>s.travel?.aboard)
 await stick('L',0,-1)
 try{await until(s=>/Cast off/.test(s.prompt),5000)}finally{await stick('L',0,0)}
 await press('X');await until(s=>s.nav?.page==='helm'&&!s.player.ship.pilotage,40000)
 await wait(1500);await snap('helm')
 const was=(await state()).nav.ship
 await press('Up');await press('Up');await push('L',.8,0,3000);const now=(await state()).nav.ship
 console.log('sail',was.sail,now.sail,'yaw',was.yaw.toFixed(2),now.yaw.toFixed(2),'speed',now.speed.toFixed(1));assert.ok(now.sail>was.sail)
 await down('LT');await wait(400);await push('R',.6,0,500);await snap('aim');await press('RT');await wait(300);await snap('fire');await down('LT',0)
 await press('L3');await wait(1200);await snap('helm-first');await press('L3');await press('L3')
 await press('Left');await wait(900);await snap('chart');await press('RB');await wait(400);await snap('chart-port');await press('B');await wait(300)
 await lean('Controls');await wait(400);await snap('orders');await press('B')
 await lean('Orders');await wait(400);await snap('ordnance');await press('B')
 await press('R3');await wait(800);await push('R',.5,0,600);await snap('sea-glass');await press('B')
 await press('Menu');await until(s=>s.mode==='dialog');await wait(300);await snap('sea-pause')
 await reach('settings');await press('A');await wait(300);await snap('settings')
 await reach('fullscreen');await press('Right');await reach('bind');await press('A');await wait(400);await snap('layout');await press('RB');await wait(300);await snap('layout-sea')
 await press('B');await press('B');await wait(200);await press('B');await until(s=>s.mode==='nav')
 const felt=await page.evaluate(()=>window.__felt.length);console.log('rumbles',felt);assert.ok(felt>10)
 assert.deepEqual(errors,[])
 console.log('pad ok')
}catch(e){console.log(e.stack);await snap('failed');process.exitCode=1}
finally{await browser.close()}
