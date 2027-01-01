// Open a real game, then join it from another browser context. The receipt
// belongs to the first captain. A second ship should still be free to help.
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
import {chromium} from 'playwright'
import {testLake,known,steady,pulse} from './harness.mjs'
import {looked} from './skipOpening.mjs'

const dir=process.env.OUT||'output/watch'
mkdirSync(dir,{recursive:true})
const state=page=>page.evaluate(()=>JSON.parse(render_game_to_text()))
const click=(page,key)=>page.click('[data-do="'+key+'"]:visible')
async function trial(id){
 const browser=await chromium.launch({channel:'chrome',args:steady})
 const {url,close}=await testLake(browser)
 const errors=[]
 async function enter(){
  const page=await browser.newPage({viewport:{width:1440,height:810}})
  page.setDefaultTimeout(65000)
  page.on('pageerror',e=>{if(!e.message.includes('WebSocket closed without opened'))errors.push(e.message)})
  await page.addInitScript(pulse)
  await page.addInitScript(()=>localStorage.kwOptions=JSON.stringify({quality:'high',mute:true}))
  return page
 }
 async function ready(page){
  await page.waitForSelector('#game-mark')
  await page.waitForSelector('#loading',{state:'hidden'})
  await page.waitForFunction(()=>document.querySelector('#dialog.mirror .mr')||JSON.parse(render_game_to_text()).mode==='nav')
  if(await page.locator('#dialog.mirror .mr').count())await looked(page)
  await page.waitForFunction(()=>JSON.parse(render_game_to_text()).mode==='nav')
 }
 const host=await enter(),guest=await enter()
 try{
  await known(host,url,'Rowan')
  await host.goto(url)
  await click(host,'games')
  await click(host,'game-new')
  await click(host,'game-pick-'+id)
  await host.fill('#game-name','The receipt')
  await host.click('#new-game button')
  await ready(host)
  const stars=id==='six-stars'?6:3
  assert.equal((await state(host)).player.justice.level,stars)
  await host.keyboard.press('Escape');await click(host,'game-invite')
  const link=await host.inputValue('#game-link')
  await host.keyboard.press('Escape');await click(host,'resume')
  await guest.goto(link)
  await guest.fill('#name','Iris');await guest.fill('#pass','red canoe');await guest.click('#start-btn')
  const second=ready(guest)
  await host.waitForFunction(()=>document.body.innerText.includes('The Long Account'),null,{timeout:50000})
  await host.waitForTimeout(4400)
  await host.screenshot({path:dir+'/'+id+'.png',style:'body > :not(#game){visibility:hidden!important}'})
  await second
  for(const p of [host,guest])assert.deepEqual((await state(p)).players.sort(),['Iris','Rowan'])
  assert.ok(!(await state(guest)).player.justice?.level)
  await host.screenshot({path:dir+'/'+id+'-pair.jpg'})
  console.log(id,'Two helms, only Rowan wanted.',errors)
  assert.deepEqual(errors,[])
 }catch(e){
  for(const [i,p] of [host,guest].entries())await p.screenshot({path:dir+'/'+id+'-error'+i+'.jpg'}).catch(()=>{})
  throw e
 }finally{await close()}
}
for(const id of process.argv.length>2?process.argv.slice(2):['three-stars','six-stars'])await trial(id)
