// Two separate browsers. Use the public door, the pause page and the real reload.
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {testLake} from './harness.mjs'
import {fakePad,thumbs} from './gamepad.mjs'

const practice=process.env.KINGSWAKE_PRACTICE==='1'
const browser=await chromium.launch({channel:'chrome'})
const {url,close}=await testLake(browser)
const errors=[],pages=[]
const snap=(page,name)=>page.screenshot({path:'output/practice-'+name+'.jpg'})
async function enter(name){
 const page=await browser.newPage({viewport:{width:1280,height:800}})
 pages.push(page)
 page.setDefaultTimeout(60000)
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,250))})
 await page.addInitScript(fakePad)
 await page.addInitScript(()=>localStorage.kwOptions=JSON.stringify({quality:'low',mute:true}))
 const requests=[]
 page.on('request',r=>{if(r.url().includes('/practice'))requests.push(r.url())})
 await page.goto(url)
 await page.waitForSelector(practice?'#practice-mark':'#name')
 await page.fill('#name',name);await page.fill('#pass','red canoe');await page.click('#start-btn')
 await page.waitForSelector(practice?'.practice-list':'#opening,.mr-foot')
 if(!practice){
  assert.deepEqual(requests,[])
  assert.equal(await page.locator('#practice-mark,.practice-list').count(),0)
 }
 return page
}
try{
 if(!practice)await enter('Rowan')
 else{
  const a=await enter('Rowan'),b=await enter('Iris')
  await snap(a,'list')
  const {press}=thumbs(a)
  await press('A')
  await a.waitForSelector('.practice-detail')
  await press('B')
  await a.waitForSelector('.practice-list')
  await a.click('[data-do=practice-ice]')
  await snap(a,'choose')
  const t=Date.now(),loaded=pages.map(p=>p.waitForEvent('load'))
  await a.keyboard.press('Enter')
  await Promise.all(loaded)
  for(const page of pages){
   await page.waitForFunction(()=>window.render_game_to_text&&document.querySelector('#loading').hidden&&JSON.parse(window.render_game_to_text()).players?.length===2)
   const s=await page.evaluate(()=>JSON.parse(window.render_game_to_text()))
   console.log(s.mode,s.travel,s.players,(Date.now()-t)/1000)
   assert.ok(Math.abs(s.travel.x+21758)<3)
  }
  await snap(a,'hut')
  await a.keyboard.press('Escape')
  await a.click('[data-do=practice]')
  await a.waitForSelector('.practice-list')
 }
 assert.deepEqual(errors,[])
}catch(e){
 console.log(errors)
 for(const [i,p] of pages.entries())await snap(p,'failed'+i).catch(()=>{})
 throw e
}finally{await close()}
