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
 const errors=[],office=id==='harbour-office',barge=id==='empty-box',mode=office||barge?'play':'nav'
 const picture=page=>page.screenshot({path:dir+'/'+id+'.png',style:'body > :not(#game){visibility:hidden!important}'})
 const snap=async(name,page=host)=>{
  await page.waitForTimeout(400)
  await page.screenshot({path:dir+'/'+id+'-'+name+'.jpg'})
 }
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
  await page.waitForFunction(m=>document.querySelector('#dialog.mirror .mr')||JSON.parse(render_game_to_text()).mode===m,mode)
  if(await page.locator('#dialog.mirror .mr').count())await looked(page)
  await page.waitForFunction(m=>JSON.parse(render_game_to_text()).mode===m,mode)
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
  if(barge){
   await host.waitForTimeout(1500)
   await picture(host)
   await host.keyboard.press('e')
   await host.locator('[data-say="extra/shroud/west"]').waitFor({timeout:9000})
   await snap('hem')
   await host.click('[data-say="extra/shroud/west"]')
   await snap('receipt')
   await click(host,'stamp-shroud')
   await host.waitForFunction(()=>JSON.parse(render_game_to_text()).player.justice.towns.west.fine===0,null,{timeout:6000})
   assert.deepEqual(errors,[])
   console.log('Hem took only the distant entry.')
   return
  }
  const stars=id==='six-stars'?6:3
  assert.equal((await state(host)).player.justice.level,stars)
  await host.keyboard.press('Escape');await click(host,'game-invite')
  const link=await host.inputValue('#game-link')
  await host.keyboard.press('Escape');if(!office)await click(host,'resume')
  await guest.goto(link)
  await guest.fill('#name','Iris');await guest.fill('#pass','red canoe');await guest.click('#start-btn')
  await Promise.all([ready(guest),(async()=>{
   if(office)return
   await host.waitForFunction(()=>document.body.innerText.includes('The Long Account'),null,{timeout:50000})
   await host.waitForTimeout(4400)
   await picture(host)
  })()])
  for(const p of [host,guest])assert.deepEqual((await state(p)).players.sort(),['Iris','Rowan'])
  assert.ok(!(await state(guest)).player.justice?.level)
  if(office){
   await click(host,'resume')
   await host.waitForTimeout(800)
   await picture(host)
   await host.keyboard.press('Escape')
   await click(host,'writ')
   await click(host,'writ-office')
   await snap('petition')
   for(const step of ['bribe','deed']){
    await click(host,'hear-'+step)
    await snap(step)
    await click(host,'hear-office')
   }
   await click(host,'hear-surrender');await snap('pin')
   await click(host,'stamp-surrender')
   await host.waitForFunction(()=>JSON.parse(render_game_to_text()).player.justice.boards,null,{timeout:5000})
   await snap('stocks',guest)
   await guest.keyboard.press('Escape')
   await guest.locator('[data-do^="free-"]').click({timeout:5000})
   await host.waitForFunction(()=>!JSON.parse(render_game_to_text()).player.justice.boards,null,{timeout:5000})
   assert.equal((await state(host)).player.gold,80)
  }
  await snap('pair')
  console.log(id,'Two players, only Rowan wanted.',errors)
  assert.deepEqual(errors,[])
 }catch(e){
  for(const [i,p] of [host,guest].entries())await p.screenshot({path:dir+'/'+id+'-error'+i+'.jpg'}).catch(()=>{})
  throw e
 }finally{await close()}
}
for(const id of process.argv.length>2?process.argv.slice(2):['three-stars','six-stars','harbour-office','empty-box'])await trial(id)
