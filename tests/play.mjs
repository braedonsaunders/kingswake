import {atPier,castOff} from './castOff.mjs'
// A returning sailor from the front page, starting on the pier
// at Still Water, the pages, a flight, the survey on an empty shore, the yard.
// OUT=dir node tests/play.mjs
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {chromium} from 'playwright'
import {testLake,known,steady,pulse,wait} from './harness.mjs'
const shore={x:-21240,z:-300}
const out=resolve(process.env.OUT||'output/play');mkdirSync(out,{recursive:true})
const errors=[]
let home
const browser=await chromium.launch({channel:'chrome',headless:true,args:steady})
const {url,close}=await testLake(browser,'Rowan')
const page=await browser.newPage({viewport:{width:1280,height:760}})
page.on('pageerror',e=>/WebSocket/.test(e.message)||errors.push(e.stack.slice(0,600)))
page.on('console',m=>{if(m.type()==='error'&&!/vite|24678/.test(m.text()))errors.push(m.text().slice(0,300))})
page.on('response',r=>{if(r.status()===404)errors.push('404 '+r.url())})
await page.addInitScript(pulse);await page.addInitScript(()=>{localStorage.kwOptions??=JSON.stringify({quality:'low',mute:true,flying:true})})
const state=()=>page.evaluate(()=>JSON.parse(window.render_game_to_text())),snap=n=>page.screenshot({path:out+'/'+n+'.jpg',quality:88})
const key=async(k,ms=60)=>{await page.keyboard.down(k);await wait(ms);await page.keyboard.up(k)}
async function until(test,t=30000){for(const end=Date.now()+t;Date.now()<end;await wait(90)){const s=await state();if(test(s))return s}throw Error('Timeout '+test+' '+JSON.stringify(await state()).slice(0,400))}
const step=async(name,work)=>{const t=Date.now();const said=await work();await snap(name);assert.deepEqual(errors,[],name);console.log('ok',name,((Date.now()-t)/1000).toFixed(1)+' s',said||'')}
try{
 await known(page,url,'Rowan');await page.goto(url);await wait(700)
 await step('landfall',async()=>{
  await page.click('[data-do="continue"]')
  await page.waitForFunction(()=>window.render_game_to_text&&document.querySelector('#loading')?.hidden,null,{timeout:60000})
  const s=await until(s=>s.mode==='play');assert.ok(s.travel,'on foot');home=s.travel;assert.equal(s.district,'west');await atPier(page)
 })
 await step('walked',async()=>{
  await wait(1500);await page.mouse.click(640,380);await wait(600)
  const a=(await state()).travel;await key('KeyW',1800);await wait(300);const b=(await state()).travel,d=Math.hypot(a.x-b.x,a.z-b.z);assert.ok(d>3,'walks, '+d);return d.toFixed(1)+' m'
 })
 await step('pages',async()=>{
  await page.keyboard.press('Tab');await until(s=>s.mode==='dialog');const seen=[]
  for(const leaf of await page.$$eval('#ledger [data-leaf]',l=>l.map(b=>b.dataset.leaf))){await page.click(`#ledger [data-leaf="${leaf}"]`);await wait(350);assert.equal((await state()).mode,'dialog');assert.ok((await page.innerText('#dialog')).length>40,leaf);seen.push(leaf)}
  await page.keyboard.press('Escape');await until(s=>s.mode==='play');await page.keyboard.press('KeyC');await until(s=>s.page==='journal');await page.click('#ledger [data-leaf="crafting"]');assert.ok(await page.$('[data-do="craft-bow"]'));await page.keyboard.press('KeyC');await until(s=>s.mode==='play');return seen.join(' ')
 })
 await step('flight',async()=>{
  const a=(await state()).travel;await page.keyboard.press('F4');await until(s=>s.mode==='fly');await page.keyboard.down('KeyW');await key('Space',2200);await page.keyboard.up('KeyW');const up=(await state()).soar;assert.ok(up.y>a.y+8);await snap('aloft')
  await page.keyboard.press('F4');const s=await until(s=>s.mode==='play');assert.ok(Math.hypot(s.travel.x-a.x,s.travel.z-a.z)<1)
  // Set down on an empty shore, well outside any town.
  await page.keyboard.press('F4');await until(s=>s.mode==='fly');await page.evaluate(to=>Object.assign(kw.soar.body,to),{x:shore.x,z:shore.z})
 })
 await step('survey',async()=>{
  await key('Enter');await until(s=>s.mode==='play'&&!s.soar);await wait(2500);await page.keyboard.press('KeyB');await until(s=>s.mode==='survey');await wait(1500);const s=await state();assert.ok(s.survey.ghost,'a plan under the pointer');await snap('planner');await page.keyboard.press('KeyB');await until(s=>s.mode==='play');return s.survey.kind+' '+(s.survey.error||'may stand here')
 })
 await step('yard',async()=>{
  // The ship is where they left her, so that is where the yard is.
  await page.keyboard.press('F4');await until(s=>s.mode==='fly')
  await page.evaluate(to=>Object.assign(kw.soar.body,to),{x:home.x,z:home.z});await key('Enter');await until(s=>s.mode==='play'&&!s.soar&&s.district==='west');await wait(1500)
  await page.keyboard.press('KeyN');await until(s=>s.nav?.page==='yard',20000);await wait(1500)
 })
 await step('sail',async()=>{
  await page.click('[data-nav="depart"]');await castOff(page);await until(s=>s.player.ship.active);await key('KeyW',200);await wait(4000);const s=await state();assert.ok(s.player.ship.sail>0);return Math.hypot(s.player.ship.vx||0,s.player.ship.vz||s.player.ship.speed||0).toFixed(1)+' m/s'
 })
 console.log('ok play')
}catch(e){await snap('failed').catch(()=>{});console.log(errors.slice(0,5));throw e}finally{
 await close()
}
