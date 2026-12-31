// Run against the production files. Even the speculative loader must not
// download a painting, title script or stylesheet on an unsupported device.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'

const url=process.argv[2]
let browser
const limit=setTimeout(()=>browser?.close(),180000)
try{
 browser=await chromium.launch({channel:'chrome',timeout:90000})
 for(const failure of ['missing','adapter','device']){
  const page=await browser.newPage()
  const requests=[],errors=[]
  page.on('request',r=>requests.push(r.url()))
  page.on('pageerror',e=>errors.push(e.message))
  await page.addInitScript(failure=>{
   const gpu={requestAdapter:async()=>failure==='adapter'?null:{requestDevice:async()=>{throw new DOMException('Blocked','NotAllowedError')}}}
   Object.defineProperty(navigator,'gpu',{value:failure==='missing'?undefined:gpu})
  },failure)
  await page.goto(url,{waitUntil:'networkidle',timeout:30000})
  const help=page.getByRole('dialog',{name:'Kingswake needs WebGPU'})
  await help.waitFor({state:'visible',timeout:10000})
  assert.equal(await page.locator('#graphics-title').textContent({timeout:10000}),'Kingswake needs WebGPU')
  assert.match(await page.locator('#graphics-help p').textContent(),{missing:/does not provide/,adapter:/no compatible/,device:/blocked/}[failure])
  const steps=await help.locator('ol').innerText()
  for(const advice of ['HTTPS','Chrome','Edge','Safari','Firefox','graphics acceleration'])assert.ok(steps.includes(advice),advice)
  // Escape must not reveal an empty game. Retry must work even if the
  // adapter is still unavailable after the browser reloads.
  await page.keyboard.press('Escape')
  assert.ok(await help.isVisible())
  assert.deepEqual(errors,[])
  assert.deepEqual(requests,[new URL(url).href])
  if(process.env.OUT)await page.screenshot({path:process.env.OUT+'/'+failure+'.jpg'})
  await Promise.all([page.waitForEvent('framenavigated',{timeout:20000}),help.getByRole('button',{name:'Try again'}).click({timeout:10000})])
  await help.waitFor({state:'visible',timeout:10000})
  assert.deepEqual(requests,[new URL(url).href,new URL(url).href])
  assert.deepEqual(errors,[])
  await page.close()
 }
 console.log('WebGPU help needs only the page')
}finally{
 clearTimeout(limit)
 await browser?.close()
}
